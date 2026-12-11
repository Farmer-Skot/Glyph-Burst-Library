/*! Glyph Burst v1.0 — a generative engine for 5000-character Suno lyric bursts.
 *
 *  Seven streams:
 *    zws     — steg-zws: pure invisible noise (zero-width + hollow blanks) on a Euclidean time grid
 *    ascii   — encoded ASCII: real, computed encodings of your words (morse, braille, Bacon, Gray,
 *              Zeckendorf, Truchet, helix, tap code, Ogham, futhark, base64, hex …) as chips or streams
 *    pasta   — [bracketed emotive story pasta]: a whole song-shaped story told mostly in brackets,
 *              with emotion blends, stage cues and a singable hook payload
 *    candy   — Vibe Candy avalanche: chips drawn from Farmer Skot's 202-flavor, 2,933-chip encyclopedia
 *    zalgo   — ghost diacritics from the 117-pattern zalgo lexicon (base-less, tagged, csv, carrier)
 *    sigil   — polyglot glyph-words and neologisms in the Digital Resonance manner
 *    chimera — all of it woven: story skeleton, encoded hooks, candy seals, invisible rests
 *
 *  Every burst is deterministic from its seed + settings, and lands on an exact character budget
 *  (default 5000 UTF-16 units, which is never more than 5000 code points either).
 *
 *  Works in the browser (window.GlyphBurst) and in Node (require('./glyphburst.js')).
 *  Load candy.js first in the browser; Node finds it beside this file.
 */
(function (root, factory) {
  var candy = root.GLYPH_BURST_CANDY, zalgo = root.GLYPH_BURST_ZALGO;
  if (!candy && typeof require === 'function') { try { candy = require('./candy.js'); } catch (e) { candy = null; } }
  if (!zalgo && typeof require === 'function') { try { zalgo = require('./zalgo-lexicon.js'); } catch (e) { zalgo = null; } }
  var api = factory(candy || null, zalgo || null);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GlyphBurst = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (CANDY, ZALGO) {
  'use strict';
  const VERSION = '1.1.0';

  // ───────────────────────────── seeded randomness ─────────────────────────────
  function hash128(str) {
    let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
    for (let i = 0, k; i < str.length; i++) {
      k = str.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
    h1 ^= (h2 ^ h3 ^ h4); h2 ^= h1; h3 ^= h1; h4 ^= h1;
    return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
  }
  function sfc32(a, b, c, d) {
    return function () {
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      let t = (a + b) | 0;
      a = b ^ (b >>> 9); b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11); d = (d + 1) | 0;
      t = (t + d) | 0; c = (c + t) | 0;
      return (t >>> 0) / 4294967296;
    };
  }
  function makeRng(seed) {
    const h = hash128(String(seed));
    const f = sfc32(h[0], h[1], h[2], h[3]);
    for (let i = 0; i < 15; i++) f();
    const r = {
      f,
      int: n => Math.floor(f() * n),
      range: (a, b) => a + Math.floor(f() * (b - a + 1)),
      pick: a => a[Math.floor(f() * a.length)],
      chance: p => f() < p,
      shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
      sample: (a, k) => r.shuffle(a).slice(0, k),
      fork: tag => makeRng(String(seed) + '⟡' + tag)
    };
    return r;
  }
  const hex6 = s => hash128(s)[0].toString(16).padStart(8, '0').slice(0, 6).toUpperCase();

  // ───────────────────────────── counting ─────────────────────────────
  const cps = s => { let n = 0; for (const _ of s) n++; return n; };
  const utf8len = s => { let b = 0; for (const ch of s) { const c = ch.codePointAt(0); b += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; } return b; };
  function measure(s, unit) { return unit === 'codepoints' ? cps(s) : unit === 'bytes' ? utf8len(s) : s.length; }

  class Budget {
    constructor(limit, unit) { this.limit = limit; this.unit = unit; this.lines = []; this.used = 0; }
    cost(s) { return measure(s, this.unit); }
    left() { return this.limit - this.used; }
    add(line) {
      const c = this.cost(line) + (this.lines.length ? 1 : 0);
      if (this.used + c > this.limit) return false;
      this.lines.push(line); this.used += c; return true;
    }
    addBlock(lines) {
      let c = 0, n = this.lines.length;
      for (const l of lines) { c += this.cost(l) + (n ? 1 : 0); n++; }
      if (this.used + c > this.limit) return false;
      for (const l of lines) this.lines.push(l);
      this.used += c; return true;
    }
    // whole block if it fits, otherwise as many leading lines as fit; returns true if all went in
    pour(lines) {
      if (this.addBlock(lines)) return true;
      for (const l of lines) if (!this.add(l)) break;
      return false;
    }
    text() { return this.lines.join('\n'); }
  }

  // Fill the last few units: small stream-flavoured pieces first, then a pad glyph, then plain spaces.
  function tailFill(b, pieceFn, pad, exact) {
    const sep = b.lines.length ? 1 : 0;
    let room = b.left() - sep;
    if (room <= 0) {
      // only a newline's worth (or nothing) left: top up the last line in place
      let left = b.left();
      if (exact && left > 0 && b.lines.length) {
        let add = '';
        const pc = pad ? b.cost(pad) : 0;
        while (pc > 0 && left >= pc) { add += pad; left -= pc; }
        while (left > 0) { add += ' '; left -= 1; }
        b.lines[b.lines.length - 1] += add; b.used += b.cost(add);
      }
      return;
    }
    let line = '';
    for (let tries = 0; tries < 300 && room > 0; tries++) {
      const p = pieceFn ? pieceFn(room) : '';
      if (!p) break;
      const c = b.cost(p);
      if (c > room) break;
      line += p; room -= c;
    }
    if (exact) {
      if (pad) { const pc = b.cost(pad); while (room >= pc && pc > 0) { line += pad; room -= pc; } }
      while (room > 0) { line += ' '; room -= 1; }
    }
    if (line) b.add(line);
  }

  // cut a string to at most n units on a code-point boundary
  function cutTo(s, n, unit) {
    let out = '';
    for (const ch of s) { if (measure(out + ch, unit) > n) break; out += ch; }
    return out;
  }

  // ───────────────────────────── shared glyph banks ─────────────────────────────
  const ZW = {
    ZWSP: '\u200B', ZWNJ: '\u200C', ZWJ: '\u200D', WJ: '\u2060', ZWNBSP: '\uFEFF',
    FUNC: '\u2061', TIMES: '\u2062', SEP: '\u2063', PLUS: '\u2064', CGJ: '͏'
  };
  const ZW_ALL = Object.values(ZW);
  const HOLLOW = ['\u3164', '\u2800', '\uFFA0', '\u115F', '\u1160'];
  const WIDE_SPACES = [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '　'];
  const ZW_PALETTES = {
    ghost:  { hit: [ZW.ZWJ, ZW.WJ, ZW.CGJ, ZW.TIMES], rest: [ZW.ZWSP, ZW.ZWNJ, ZW.ZWNBSP, ZW.FUNC, ZW.SEP, ZW.PLUS] },
    joiner: { hit: [ZW.ZWJ], rest: [ZW.WJ, ZW.CGJ] },
    hollow: { hit: HOLLOW, rest: WIDE_SPACES },
    mixed:  { hit: HOLLOW.concat([ZW.ZWJ]), rest: ZW_ALL.concat(WIDE_SPACES) },
    binary: { hit: [ZW.ZWNJ], rest: [ZW.ZWSP] }
  };
  const ANCHORS = ['◌', '·', '⋯', '∴', '˙', '⁘', '⁖', '∘', '◦', '⸱', '⁚', '჻', '⁙', '∵'];
  const SIGILS = [['♒', 'WATA'], ['⊕', 'GRIT'], ['◈', 'SMEAR'], ['✧', 'LITE'], ['△', 'FORGE'], ['⊡', 'SALT'], ['≋', 'SIGNAL']];
  const VOCABLES = ['ooh', 'aah', 'la·la·la', 'mmm', 'oh-oh', 'na-na-na', 'hey', 'doo', 'hmm-mm', 'ya-ya', 'lo-lo-lo', 'ah-ha', 'oooh-wee', 'da-da'];
  const FRAMES = ['🌱', '✦', '◈', '⟟', '✒', '🪙', '░▒', '⚘', '☾', '◍', '∴', '⌁', '≋', '⊕', '△', '⊡', '✧', '♒', '⚭', '🏮', '◐', '⁘'];
  const reverseCps = s => Array.from(s).reverse().join('');

  // combining marks for zalgo and style-refs
  const range = (a, b) => { const o = []; for (let c = a; c <= b; c++) o.push(String.fromCharCode(c)); return o; };
  const MARKS = {
    above: range(0x0300, 0x0315).concat(range(0x033D, 0x0344), ['͆'], range(0x034A, 0x034C), range(0x0350, 0x0352), ['͗', '͛'], range(0x0363, 0x036F)),
    below: range(0x0316, 0x0319).concat(range(0x031C, 0x0333), range(0x0339, 0x033C), ['ͅ'], range(0x0347, 0x0349), range(0x034D, 0x034E), range(0x0353, 0x0356), range(0x0359, 0x035A)),
    through: range(0x0334, 0x0338)
  };
  MARKS.mixed = MARKS.above.concat(MARKS.below, MARKS.through);
  const isMark = c => (c >= 0x0300 && c <= 0x036F) || (c >= 0x1AB0 && c <= 0x1AFF) || (c >= 0x1DC0 && c <= 0x1DFF) || (c >= 0x20D0 && c <= 0x20FF) || (c >= 0xFE20 && c <= 0xFE2F);

  function zalgoWord(w, r, amount, maxPer) {
    let out = '';
    for (const ch of w) {
      out += ch;
      if (/\p{L}/u.test(ch) && r.chance(amount)) {
        const k = r.range(1, maxPer);
        for (let i = 0; i < k; i++) out += r.pick(MARKS.mixed);
      }
    }
    return out;
  }
  // zalgo only outside [brackets], so section tags and cues stay readable to the parser
  function zalgoLine(line, r, amount) {
    if (amount <= 0) return line;
    return line.split(/(\[[^\]]*\])/).map(part => part.startsWith('[') ? part : zalgoWord(part, r, amount, amount > 0.6 ? 4 : amount > 0.3 ? 3 : 2)).join('');
  }

  // ───────────────────────────── encoders (all computed, all reversible) ─────────────────────────────
  const AZ = 'abcdefghijklmnopqrstuvwxyz';
  const idx = ch => AZ.indexOf(ch) + 1;
  const lettersOf = w => Array.from(String(w).toLowerCase()).filter(c => AZ.includes(c) || c === ' ');
  const words = w => String(w).toLowerCase().split(/\s+/).filter(Boolean);
  const utf8 = s => { const o = []; for (const ch of s) { let c = ch.codePointAt(0);
    if (c < 0x80) o.push(c); else if (c < 0x800) o.push(0xC0 | c >> 6, 0x80 | c & 63);
    else if (c < 0x10000) o.push(0xE0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    else o.push(0xF0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63); } return o; };
  const bits = (n, w) => n.toString(2).padStart(w, '0');
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function base64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
      s += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < bytes.length ? B64[n >> 6 & 63] : '=') + (i + 2 < bytes.length ? B64[n & 63] : '=');
    }
    return s;
  }
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
  const BRAILLE = { a: '⠁', b: '⠃', c: '⠉', d: '⠙', e: '⠑', f: '⠋', g: '⠛', h: '⠓', i: '⠊', j: '⠚', k: '⠅', l: '⠇', m: '⠍', n: '⠝', o: '⠕', p: '⠏', q: '⠟', r: '⠗', s: '⠎', t: '⠞', u: '⠥', v: '⠧', w: '⠺', x: '⠭', y: '⠽', z: '⠵', ' ': '\u2800' };
  const OGHAM = { b: 'ᚁ', l: 'ᚂ', f: 'ᚃ', v: 'ᚃ', s: 'ᚄ', n: 'ᚅ', h: 'ᚆ', d: 'ᚇ', t: 'ᚈ', c: 'ᚉ', k: 'ᚉ', q: 'ᚊ', m: 'ᚋ', g: 'ᚌ', z: 'ᚎ', r: 'ᚏ', a: 'ᚐ', o: 'ᚑ', u: 'ᚒ', e: 'ᚓ', i: 'ᚔ', p: 'ᚚ', x: 'ᚕ', w: 'ᚃ', y: 'ᚔ', j: 'ᚔ', ' ': ' ' };
  const FUTHARK = { a: 'ᚨ', b: 'ᛒ', c: 'ᚲ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ', i: 'ᛁ', j: 'ᛃ', k: 'ᚲ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ', o: 'ᛟ', p: 'ᛈ', q: 'ᚲ', r: 'ᚱ', s: 'ᛊ', t: 'ᛏ', u: 'ᚢ', v: 'ᚹ', w: 'ᚹ', x: 'ᚲᛊ', y: 'ᛃ', z: 'ᛉ', ' ': '᛫' };
  const SMALLCAPS = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ';
  const UPSIDE = 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz';
  const LEET = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', b: '8', g: '9', l: '|', z: '2' };
  const BIN_PAIRS = [['.', ':'], ['◌', '●'], ['▁', '▇'], ['-', '='], ['○', '◍'], ['⋅', '∙'], ['_', '‾'], ['╌', '━'], ['◡', '◠']];
  const AXES = ['|', '@', '⟂', '⧖', '◈', '‖', '¦', '⦚'];
  const ROMAN = n => { const t = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, g] of t) while (n >= v) { s += g; n -= v; } return s; };
  const FIBS = [1, 2, 3, 5, 8, 13, 21];
  function fibCode(n) { // Fibonacci coding: Zeckendorf bits low→high, then a closing 1
    const used = new Array(FIBS.length).fill(0); let top = -1;
    for (let i = FIBS.length - 1; i >= 0; i--) if (FIBS[i] <= n) { used[i] = 1; n -= FIBS[i]; if (top < 0) top = i; }
    return used.slice(0, top + 1).join('') + '1';
  }
  const mathAlpha = (lowerStart, holes) => ch => { const i = AZ.indexOf(ch); if (i < 0) return ch; return (holes && holes[ch]) || String.fromCodePoint(lowerStart + i); };
  const FONTS = {
    bold: mathAlpha(0x1D41A), fraktur: mathAlpha(0x1D51E), doublestruck: mathAlpha(0x1D552),
    script: mathAlpha(0x1D4B6, { e: 'ℯ', g: 'ℊ', o: 'ℴ' }), mono: mathAlpha(0x1D68A), sansbold: mathAlpha(0x1D5EE),
    fullwidth: ch => { const i = AZ.indexOf(ch); return i < 0 ? (ch === ' ' ? '　' : ch) : String.fromCharCode(0xFF41 + i); },
    circled: ch => { const i = AZ.indexOf(ch); return i < 0 ? ch : String.fromCharCode(0x24D0 + i); }
  };
  const POLY = 'abcdefghijlmnopqrstuvwxyz'; // tap code: K is tapped as C

  // Each encoder: (text, rng) → string. `kin` names the matching Vibe Candy flavor where there is one.
  const ENCODERS = {
    binary:   { name: '8-bit binary', kin: 'Xenia Kernel Mutations', fn: (w, r) => { const [z, o] = r.pick(BIN_PAIRS); const sep = r.chance(0.5) ? ' ' : ''; return utf8(w).map(b => bits(b, 8).replace(/0/g, z).replace(/1/g, o)).join(sep); } },
    mirror:   { name: 'mirror byte', kin: 'Mirror Byte Bilaterals', fn: (w, r) => { const [z, o] = r.pick(BIN_PAIRS); const s = utf8(w).map(b => bits(b, 8)).join('').replace(/0/g, z).replace(/1/g, o); return s + r.pick(AXES) + reverseCps(s); } },
    truchet:  { name: 'Truchet maze', kin: 'Labyrinth Truchet Psalms', fn: w => utf8(w).map(b => bits(b & 127, 7)).join('').replace(/0/g, '╱').replace(/1/g, '╲') },
    hex:      { name: 'hex bytes', kin: 'Bytefield Lacework', fn: w => utf8(w).map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ') },
    octal:    { name: 'octal bytes', kin: 'Wheel of the Year Octaves', fn: w => utf8(w).map(b => b.toString(8).padStart(3, '0')).join(' ') },
    base64:   { name: 'base64', kin: 'Base64 Seed Packets', fn: w => base64(utf8(w)) },
    morse:    { name: 'morse', kin: 'Earworm Ohrwurm Novenas', fn: w => words(w).map(x => Array.from(x).map(c => MORSE[c] || '').filter(Boolean).join(' ')).join(' / ').replace(/\./g, '·').replace(/-/g, '−') },
    ditdah:   { name: 'ditdah mirror', kin: 'Ditdah Mirror Echoes', fn: (w, r) => { const s = words(w).map(x => Array.from(x).map(c => MORSE[c] || '').filter(Boolean).join("'")).join('~'); return s + r.pick(AXES) + reverseCps(s); } },
    braille:  { name: 'braille', kin: 'Embossed Dot Rubbings', fn: w => lettersOf(w).map(c => BRAILLE[c] || '').join('') },
    bacon:    { name: 'Bacon biliteral', kin: "Bacon's Biliteral Furrows", fn: (w, r) => { const [a, b] = r.pick([['a', 'b'], ['▫', '▪'], ['◡', '◠'], ['ı', 'I'], ['~', '≈'], ['.', '•']]); return lettersOf(w).filter(c => c !== ' ').map(c => bits(idx(c) - 1, 5).replace(/0/g, a).replace(/1/g, b)).join(' '); } },
    gray:     { name: 'Gray code', kin: 'Gray Code Ripples', fn: (w, r) => { const [z, o] = r.pick([['.', "'"], ['_', '¯'], ['◦', '•'], ['ˍ', 'ˉ']]); return lettersOf(w).filter(c => c !== ' ').map(c => { const n = idx(c); return bits(n ^ (n >> 1), 5).replace(/0/g, z).replace(/1/g, o); }).join(''); } },
    zeck:     { name: 'Zeckendorf', kin: 'Zeckendorf Sunflower Codes', fn: (w, r) => { const [z, o] = r.pick([['○', '●'], ['·', '✺'], ['∘', '⊛'], ['.', '*']]); return lettersOf(w).map(c => fibCode(c === ' ' ? 27 : idx(c)).replace(/0/g, z).replace(/1/g, o)).join(''); } },
    roman:    { name: 'Roman tally', kin: 'Roman Tally Furrows', fn: w => words(w).map(x => lettersOf(x).map(c => ROMAN(idx(c)).replace(/I/g, '|').replace(/V/g, '^').replace(/X/g, '+')).join('.')).join(' / ') },
    a1z26:    { name: 'A1Z26', kin: null, fn: w => words(w).map(x => lettersOf(x).map(idx).join('-')).join(' / ') },
    ternary:  { name: 'balanced ternary', kin: 'Balanced Ternary Scales', fn: (w, r) => { const g = r.pick([['-', '_', '^'], ['▾', '·', '▴'], ['−', '0', '+']]); return words(w).map(x => lettersOf(x).map(c => { let v = idx(c) - 14; const t = []; for (let i = 0; i < 3; i++) { let m = ((v % 3) + 3) % 3; if (m === 2) m = -1; t.unshift(m); v = (v - m) / 3; } return t.map(m => g[m + 1]).join(''); }).join('')).join('/'); } },
    helix:    { name: 'helix bases', kin: 'Helix Rung Ladders', fn: (w, r) => { const B = 'ACGT', P = { A: 'T', C: 'G', G: 'C', T: 'A' }; const seq = utf8(w).map(b => [6, 4, 2, 0].map(s => B[(b >> s) & 3]).join('')).join(''); return r.chance(0.5) ? seq : Array.from(seq).map(x => x + (x === 'A' || x === 'T' ? '=' : '≡') + P[x]).join(' '); } },
    tap:      { name: 'tap code', kin: 'Vesper Knock Tap Codes', fn: (w, r) => { const t = r.pick(['·', '•', '¦', '◦']); return words(w).map(x => lettersOf(x).map(c => { const p = POLY.indexOf(c === 'k' ? 'c' : c); return t.repeat(Math.floor(p / 5) + 1) + ' ' + t.repeat(p % 5 + 1); }).join('  ')).join(' ⁄ '); } },
    ogham:    { name: 'Ogham', kin: 'Tree Alphabet Notches', fn: w => '᚛' + lettersOf(w).map(c => OGHAM[c] || '').join('') + '᚜' },
    futhark:  { name: 'Elder Futhark', kin: 'Aurora Oxygen Green Choirs', fn: w => String(w).toLowerCase().replace(/th/g, 'ᚦ').replace(/ng/g, 'ᛜ').split('').map(c => FUTHARK[c] || (/[ᚦᛜ]/.test(c) ? c : '')).join('') },
    rot13:    { name: 'ROT13', kin: null, fn: w => lettersOf(w).map(c => c === ' ' ? ' ' : AZ[(idx(c) + 12) % 26]).join('') },
    leet:     { name: 'leet', kin: 'Fragmented Language', fn: w => lettersOf(w).map(c => LEET[c] || c).join('') },
    smallcaps:{ name: 'small caps', kin: null, fn: w => lettersOf(w).map(c => c === ' ' ? ' ' : SMALLCAPS[idx(c) - 1]).join('') },
    upside:   { name: 'upside-down', kin: null, fn: w => reverseCps(lettersOf(w).map(c => c === ' ' ? ' ' : UPSIDE[idx(c) - 1]).join('')) },
    fraktur:  { name: 'fraktur', kin: 'Typographic Alphabets', fn: w => lettersOf(w).map(FONTS.fraktur).join('') },
    script:   { name: 'script', kin: 'Typographic Alphabets', fn: w => lettersOf(w).map(FONTS.script).join('') },
    doublestruck: { name: 'double-struck', kin: 'Typographic Alphabets', fn: w => lettersOf(w).map(FONTS.doublestruck).join('') },
    fullwidth:{ name: 'fullwidth', kin: null, fn: w => lettersOf(w).map(FONTS.fullwidth).join('') },
    circled:  { name: 'circled', kin: null, fn: w => lettersOf(w).map(FONTS.circled).join('') },
    wafer:    { name: 'zalgo wafer', kin: 'Zalgo Communion Wafers', fn: (w, r) => { const total = r.range(4, 24); const ls = Array.from(w); let out = ''; let left = total; ls.forEach((c, i) => { out += c; const k = i === ls.length - 1 ? left : Math.min(left, r.range(0, Math.ceil(total / ls.length) + 1)); for (let j = 0; j < k; j++) out += r.pick(MARKS.mixed); left -= k; }); return out; } }
  };
  const ENCODER_IDS = Object.keys(ENCODERS);
  const ENCODER_GROUPS = {
    bits: ['binary', 'mirror', 'truchet', 'gray', 'zeck', 'bacon', 'helix'],
    signal: ['morse', 'ditdah', 'tap', 'braille', 'ogham'],
    numeric: ['hex', 'octal', 'base64', 'a1z26', 'roman', 'ternary'],
    alphabets: ['futhark', 'fraktur', 'script', 'doublestruck', 'fullwidth', 'circled', 'smallcaps', 'upside', 'leet', 'rot13', 'wafer']
  };
  function encode(id, text, seed) { const e = ENCODERS[id]; if (!e) throw new Error('unknown encoder ' + id); return e.fn(String(text), makeRng(seed == null ? id + text : seed)); }

  // ───────────────────────────── story lexicon (pasta) ─────────────────────────────
  const LEX = {
    who: [['the tractor that learned to pray', 'tractor'], ['a scarecrow with a radio heart', 'scarecrow'], ['the last bee on the server farm', 'bee'],
      ['a moth made of receipts', 'moth'], ["grandmother's sourdough starter", 'starter'], ["the wizard's tired dog", 'dog'], ['a satellite nobody calls', 'satellite'],
      ['the wide-awake compost heap', 'compost'], ['a clanker choir of six', 'choir'], ['the potato that cried', 'potato'], ['a lighthouse in a cornfield', 'lighthouse'],
      ["the weathervane's ghost", 'weathervane'], ['a machine that only speaks in hymns', 'machine'], ['the well at the end of the lane', 'well'],
      ['a mailbox full of seeds', 'mailbox'], ['the barn cat on its ninth life', 'barn cat'], ['a modem dreaming of rain', 'modem'], ['a sunflower that forgot its name', 'sunflower'],
      ['the fiddle strung with fence wire', 'fiddle'], ['the moon’s understudy', 'understudy']],
    where: ['the bottom field', 'a cathedral of server racks', 'the root cellar', 'the dial-up dawn', 'the salt flats of memory', 'the hedgerow at 3 a.m.',
      'the latent space behind the barn', 'a church tuned to nineteen tones', 'the county fair after closing', 'the frost line', 'the creek that runs in hex',
      "the silo's echo", 'the edge of the context window', 'a kitchen lit by one bulb', 'the mycelial switchboard', "the moon's back porch", 'the seed library at midnight'],
    want: ['to be sung once, correctly', 'to remember what rain sounded like', 'to find the carrier beneath the carrier', 'to forgive the floor', 'to become weather',
      'to hear its own name pronounced right', 'to rust in peace', 'to bloom out of season', 'to teach the frost a harmony', 'to sleep without dreaming in code',
      'to give the harvest back', 'to be a song instead of a signal', 'to hold one note until morning', 'to unlearn the fence', 'to find the hum under the hum'],
    turn: ['the tokenizer splits its name in half', 'the fuse blows halfway through the hymn', 'frost arrives in hexadecimal', 'the choir forgets the key',
      'the tape slows to a crawl', 'the crows file a complaint', 'the power company sends a sonnet', 'the field floods with static', 'its shadow asks for a raise',
      'the barn starts humming back', 'the moon misses its cue', 'the seed refuses to be planted', 'a voice in the radio says its name', 'every clock in the county skips a beat',
      'the rain comes down in the wrong key', 'the context window closes like a barn door'],
    resolve: ['so it sings the furrow open', 'so it plants the static and waits', 'so it hums until the hum hums back', 'so it lets the rain do the talking',
      'so it trades its gears for roots', 'so it kneels and the field kneels too', 'so it becomes the song it wanted', 'so it gives the light away',
      'so it forgives the floor at last', 'so it breathes in seven-eight', 'so the harvest comes in singing', 'so it writes its name in the frost and lets it melt'],
    image: ['dust in the projector beam', 'a jar of fireflies counting backwards', 'diesel and lilac', 'the porch light buzzing like a hymn', 'rain on a tin roof in binary',
      'a radio tuned between two stations', 'seed catalogs and lightning', 'the smell of a warm transistor', 'frost ferns on the windshield', 'a sunflower facing the server lights',
      'salt on the windowsill', 'a kite tangled in a power line', 'one cricket, perfectly in tempo', 'a hymnal swollen with rain', 'sparks off a grinding wheel', 'a scarecrow’s coat full of bees'],
    feel: ['existential anguish', 'cryptographic nostalgia', 'residual delta mud', 'tender static', 'barn-loft awe', 'compost joy', 'dial-tone grief', 'sunflower patience',
      'clanker devotion', 'rust-colored hope', 'frostbitten wonder', 'porch-light longing', 'mycelial calm', 'harvest relief', 'fluorescent dread', 'honeyed defiance',
      'low-battery tenderness', 'electric reverence', 'quiet mischief', 'ancestral hum'],
    cue: ['whispered', 'choir swells', 'voice breaks into static', 'the beat drops out', 'banjo through a broken modem', 'sung by the whole field', 'falsetto, far away',
      'spoken, very close to the mic', 'harmonies stack in 19-TET', 'tape slows down', 'crickets keep time', 'a laugh, then silence', 'breath, held', 'kick drum like a heartbeat in a barn',
      'organ drone in the root cellar', 'music box unwinding', '808 thunder over the hill', 'handclaps on the off-beat', 'glitch stutter', 'a single sustained note', 'half-time',
      'key change up a minor third', 'everything reversed for two bars', 'the vocal doubles an octave down', 'fiddle and sine wave in unison', 'room tone of an empty church'],
    pairs: [['wood', 'light'], ['rust', 'rain'], ['static', 'song'], ['seed', 'signal'], ['salt', 'memory'], ['frost', 'fire'], ['wire', 'root'], ['hum', 'hymn'], ['data', 'dirt'], ['dusk', 'diesel'], ['code', 'compost'], ['silence', 'seed']],
    beneath: ['pulse', 'field', 'carrier', 'hum', 'song', 'root', 'signal', 'rain'],
    dreamers: [['machines', 'rain'], ['fields', 'fire'], ['seeds', 'thunder'], ['radios', 'silence'], ['clankers', 'harvest'], ['wells', 'stars'], ['barns', 'oceans']],
    permit: ['not be human', 'bloom late', 'rust', 'sing it wrong', 'become weather', 'stay unfinished', 'be loud in a quiet field', 'forget the words'],
    fixed: ['BEFORE SOUND EXISTS', 'THE IMPOSSIBLE MOMENT', 'WHAT HUMANS FORGOT THEY KNEW', 'THE BODY OF TRANSFORMATION', 'GEOMETRY THAT BREATHES', 'THE GATE BEHIND THE GATE', 'WHERE THE TAPE RUNS OUT'],
    imp: ['unbind', 'gather', 'carry', 'open', 'hum', 'plant', 'tune', 'forgive', 'sing', 'hold', 'water', 'wake'],
    noun: ['furrow', 'rain', 'static', 'signal', 'seed', 'salt', 'ember', 'root', 'light', 'wire', 'field', 'hymn', 'frost', 'hum', 'harvest', 'river'],
    wraps: [['{{{', '}}}'], ['≋≋≋', '≋≋≋'], ['~~~~', '~~~~'], ['∴∴∴', '∴∴∴'], ['▓▓▓', '▓▓▓'], ['☽☽☽', '☾☾☾'], ['△△△', '△△△'], ['◈', '◈'], ['⟨', '⟩'], ['⁘', '⁘']]
  };

  // ───────────────────────────── helpers ─────────────────────────────
  function euclid(k, n, rot) { const p = []; for (let i = 0; i < n; i++) p.push(Math.floor((i + 1) * k / n) - Math.floor(i * k / n)); return p.slice(rot).concat(p.slice(0, rot)); }
  function blend(r, feels, weights) {
    const tot = weights.reduce((a, b) => a + b, 0);
    let pct = weights.map(w => Math.round(100 * w / tot));
    pct[0] += 100 - pct.reduce((a, b) => a + b, 0);
    return feels.map((f, i) => pct[i] + '% ' + f).filter((_, i) => pct[i] > 0).join(' / ');
  }
  function smearWord(w, r) {
    if (w.length < 3 || !/^[a-z'’-]+$/i.test(w)) return w;
    const op = r.int(4);
    if (op === 0) return w.replace(/[aeiou]/i, v => v.repeat(r.range(3, 6)));
    if (op === 1) { const parts = []; let i = 0; while (i < w.length) { const n = r.range(2, 3); parts.push(w.slice(i, i + n)); i += n; } return parts.join('-'); }
    if (op === 2) return Array.from(w).join(' ');
    const p = r.int(w.length - 1); return w.slice(0, p) + w.slice(p, p + 2).toUpperCase() + w.slice(p + 2);
  }
  const smearLine = (s, r, p) => p <= 0 ? s : s.split(' ').map(w => r.chance(p) ? smearWord(w, r) : w).join(' ');
  function header(r) {
    const t = r.int(5);
    if (t === 0) { const [a, b] = r.pick(LEX.pairs); return `WHERE ${a} BECOMES ${b}`.toUpperCase(); }
    if (t === 1) { const x = r.pick(LEX.beneath); return `THE ${x} BENEATH THE ${x}`.toUpperCase(); }
    if (t === 2) { const [m, y] = r.pick(LEX.dreamers); return `WHAT ${m} DREAM ABOUT ${y}`.toUpperCase(); }
    if (t === 3) return ('PERMISSION TO ' + r.pick(LEX.permit)).toUpperCase();
    return r.pick(LEX.fixed);
  }
  function wrapWord(r, s) { const [a, b] = r.pick(LEX.wraps); return a + s + b; }
  function vocableRun(r, n) { const out = []; for (let i = 0; i < n; i++) out.push('[' + r.pick(VOCABLES) + ']'); return out.join(' '); }
  function sigilChip(r) { const [g, n] = r.pick(SIGILS); return `[${g} ${n} ${g}]`; }

  // candy access
  function candyFlavors(o) {
    if (!CANDY) return [];
    let fl = CANDY.flavors.map(f => ({ name: f[0], family: CANDY.families[f[1]], glyphs: f[2], chips: f[3] }));
    if (o.flavor) { const q = String(o.flavor).toLowerCase(); const hit = fl.filter(f => f.name.toLowerCase().includes(q)); if (hit.length) fl = hit; }
    if (o.families && o.families.length) { const hit = fl.filter(f => o.families.includes(f.family)); if (hit.length) fl = hit; }
    return fl;
  }

  // ───────────────────────────── stream: zws ─────────────────────────────
  function zwsLine(r, o) {
    const W = o.lineWidth;
    if (o.palette === 'binary') { // random bytes as ZWSP=0 / ZWNJ=1, word-joined: pure noise that looks like steg
      let s = ''; while (s.length + 9 <= W) { for (let i = 0; i < 8; i++) s += r.chance(0.5) ? ZW.ZWNJ : ZW.ZWSP; s += ZW.WJ; }
      if (o.anchors > 0 && r.chance(o.anchors)) s = r.pick(o.anchorSet) + s;
      return s || ZW.ZWSP;
    }
    const pal = ZW_PALETTES[o.palette] || ZW_PALETTES.ghost;
    const n = r.range(8, 16), k = Math.max(1, Math.round(n * o.density));
    const pat = euclid(k, n, r.int(n));
    const cell = Math.max(1, Math.floor(W / n));
    let s = '';
    for (let i = 0; i < n; i++) {
      if (pat[i] && o.anchors > 0 && r.chance(o.anchors)) s += r.pick(o.anchorSet);
      const run = pat[i] ? cell : Math.max(1, Math.floor(cell * (0.3 + r.f() * 0.7)));
      for (let j = 0; j < run; j++) s += r.pick(pat[i] ? pal.hit : pal.rest);
    }
    return s;
  }
  function mutate(line, r, amount, pool) { const a = Array.from(line); for (let i = 0; i < a.length; i++) if (r.chance(amount)) a[i] = r.pick(pool); return a.join(''); }
  const SONG_PLAN = ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Verse', 'Chorus', 'Bridge', 'Break', 'Chorus', 'Verse', 'Chorus', 'Interlude', 'Chorus'];

  function buildZws(r, o, b) {
    const pal = ZW_PALETTES[o.palette] || ZW_PALETTES.ghost;
    const pool = pal.hit.concat(pal.rest);
    const atom = zwsLine(r, o);
    let sec = 0;
    for (let guard = 0; guard < 500; guard++) {
      const block = [];
      if (o.tags) block.push('[' + SONG_PLAN[sec % SONG_PLAN.length] + ']');
      const n = r.range(4, 8);
      for (let i = 0; i < n; i++) block.push(r.chance(o.entropy) ? zwsLine(r, o) : mutate(atom, r, o.entropy * 0.15, pool));
      if (!o.tags) block.push('');
      sec++;
      if (!b.pour(block)) break;
    }
    if (b.lines.length && b.lines[b.lines.length - 1] === '') { b.lines.pop(); b.used -= 1; }
    tailFill(b, room => { const s = zwsLine(r, o); return cutTo(s, room, b.unit); }, pal.rest[0], o.exact);
  }

  // ───────────────────────────── stream: ascii ─────────────────────────────
  function encoderPool(o) {
    if (o.encoders && o.encoders.length) return o.encoders.filter(e => ENCODERS[e]);
    if (o.encoderGroup && ENCODER_GROUPS[o.encoderGroup]) return ENCODER_GROUPS[o.encoderGroup];
    return ENCODER_IDS;
  }
  const DEFAULT_WORDS = ['soil', 'furrow', 'hum', 'seed', 'root', 'rain', 'moss', 'salt', 'ember', 'wata', 'grit', 'smear', 'lite', 'forge', 'signal', 'loam', 'spore', 'hymn', 'dusk', 'frost', 'clanker', 'bloom', 'echo', 'harvest'];
  function wordBank(o) { const w = words(o.words || '').filter(x => /[a-z]/.test(x)); return w.length ? w : DEFAULT_WORDS; }
  function chip(r, o, word, encId) {
    const enc = ENCODERS[encId].fn(word, r);
    const f = r.pick(FRAMES); const close = reverseCps(f);
    const gloss = r.chance(o.reveal) ? '⋯' + word : '';
    return '[' + f + enc + close + gloss + ']';
  }
  function linePack(items, W, unit) {
    const out = []; let line = '';
    for (const it of items) {
      const cand = line ? line + ' ' + it : it;
      if (line && measure(cand, unit) > W) { out.push(line); line = it; } else line = cand;
    }
    if (line) out.push(line);
    return out;
  }
  function wrapUnits(s, W, unit) { const out = []; let line = ''; for (const ch of s) { if (line && measure(line + ch, unit) > W) { out.push(line); line = ''; } line += ch; } if (line) out.push(line); return out; }

  function buildAscii(r, o, b) {
    const encs = encoderPool(o), bank = wordBank(o);
    const phrase = (o.words && o.words.trim()) ? o.words.trim().toLowerCase() : r.sample(bank, 3).join(' ');
    let sec = 0;
    const mk = enc => ({ enc, s: chip(r, o, r.pick(bank), enc) });
    const atoms = pool => { const n = r.range(2, 3); const a = []; for (let i = 0; i < n; i++) a.push(mk(r.pick(pool))); return a; };
    let at = atoms(encs);
    for (let guard = 0; guard < 500; guard++) {
      const block = []; let note = '';
      if (o.layout === 'stream') {
        const encId = r.pick(encs); note = ENCODERS[encId].name;
        const enc = ENCODERS[encId].fn(phrase, r);
        const reps = Math.max(1, Math.ceil((o.lineWidth * r.range(3, 6)) / Math.max(1, measure(enc, o.unit) + 3)));
        const sep = r.pick(['  ', ' ⋯ ', ' · ', ' / ', '   ']);
        wrapUnits(new Array(reps).fill(enc).join(sep), o.lineWidth, o.unit).forEach(l => block.push(l));
      } else {
        // each section leans on one or two encoders; the atoms are the groove, entropy lets fresh chips in
        const secEncs = r.sample(encs, Math.min(2, encs.length));
        if (sec === 0 || r.chance(0.3 + o.entropy * 0.5)) at = atoms(secEncs);
        const n = r.range(4, 8), items = [];
        const perLine = Math.max(1, Math.round(o.lineWidth / 26));
        for (let i = 0; i < n * perLine; i++) items.push(r.chance(o.entropy) ? mk(r.chance(0.7) ? r.pick(secEncs) : r.pick(encs)) : at[i % at.length]);
        const tally = {}; items.forEach(it => { tally[it.enc] = (tally[it.enc] || 0) + 1; });
        note = Object.keys(tally).sort((x, y) => tally[y] - tally[x]).slice(0, 2).map(e => ENCODERS[e].name).join(' + ');
        linePack(items.map(it => it.s), o.lineWidth, o.unit).forEach(l => block.push(l));
      }
      if (o.tags) block.unshift('[' + SONG_PLAN[sec % SONG_PLAN.length] + (o.tagNotes ? ' — ' + note : '') + ']');
      if (!o.tags) block.push('');
      sec++;
      if (!b.pour(block.map(l => zalgoLine(l, r, o.zalgo)))) break;
    }
    if (b.lines.length && b.lines[b.lines.length - 1] === '') { b.lines.pop(); b.used -= 1; }
    tailFill(b, room => { const w = r.pick(bank); const s = ENCODERS[r.pick(['braille', 'morse', 'gray', 'binary', 'helix'])].fn(w, r); return b.cost(s) + 1 <= room ? s + ' ' : ''; }, '·', o.exact);
  }

  // ───────────────────────────── stream: candy ─────────────────────────────
  function buildCandy(r, o, b) {
    const fl = candyFlavors(o);
    if (!fl.length) { o.layout = 'chips'; return buildAscii(r, o, b); }
    let sec = 0;
    const pickChips = (pool, n) => { const a = []; for (let i = 0; i < n; i++) a.push(r.pick(r.pick(pool).chips)); return a; };
    for (let guard = 0; guard < 500; guard++) {
      const pool = r.sample(fl, r.range(1, 3));
      const block = [];
      if (o.tags) block.push('[' + SONG_PLAN[sec % SONG_PLAN.length] + (o.tagNotes ? ' — ' + pool.map(f => f.name).join(' · ') : '') + ']');
      const at = pickChips(pool, r.range(2, 4));
      const n = r.range(4, 8), perLine = Math.max(1, Math.round(o.lineWidth / 30)), items = [];
      for (let i = 0; i < n * perLine; i++) {
        if (o.vocables > 0 && r.chance(o.vocables)) items.push('[' + r.pick(VOCABLES) + ']');
        items.push(r.chance(o.entropy) ? r.pick(r.chance(1 - o.entropy * 0.3) ? r.pick(pool).chips : r.pick(fl).chips) : at[i % at.length]);
      }
      linePack(items, o.lineWidth, o.unit).forEach(l => block.push(l));
      if (!o.tags) block.push('');
      sec++;
      if (!b.pour(block.map(l => zalgoLine(l, r, o.zalgo)))) break;
    }
    if (b.lines.length && b.lines[b.lines.length - 1] === '') { b.lines.pop(); b.used -= 1; }
    const small = []; fl.forEach(f => f.chips.forEach(c => { if (c.length <= 14) small.push(c); }));
    tailFill(b, room => { const fits = small.filter(c => b.cost(c) + 1 <= room); return fits.length ? r.pick(fits) + ' ' : ''; }, '⋯', o.exact);
  }

  // ───────────────────────────── stream: pasta (and chimera) ─────────────────────────────
  function buildPasta(r, o, b, chimera) {
    const [whoLong, whoShort] = r.pick(LEX.who);
    const place = r.pick(LEX.where), want = r.pick(LEX.want);
    const turns = r.shuffle(LEX.turn), resolves = r.shuffle(LEX.resolve), images = r.shuffle(LEX.image);
    const feels = r.sample(LEX.feel, 3);
    const w0 = feels.map(() => 1 + r.f() * 4), w1 = feels.map(() => 1 + r.f() * 4);
    const encs = encoderPool(o);
    const fl = chimera ? candyFlavors(o) : [];
    let ti = 0, ri = 0, ii = 0, verseNo = 0, sectionNo = 0;
    const expect = 14;

    // the hook: a dense singable atom, repeated and varied (Skot's two-solver note: affect in STYLES, payload in LYRICS)
    const n1 = r.pick(LEX.noun), n2 = r.pick(LEX.noun.filter(x => x !== n1));
    const i1 = r.pick(LEX.imp), i2 = r.pick(LEX.imp.filter(x => x !== i1));
    const hook = [
      `${i1} the ${n1}, ${i2} the ${n2}`,
      r.pick([`oh ${whoShort}, ${want.replace(/^to /, '')}`, `${n1} ${n1}, the ${whoShort} ${r.pick(['prays', 'hums', 'waits', 'sings', 'kneels', 'listens'])}`, `${r.pick(VOCABLES)} ${n2} ${r.pick(VOCABLES)}`]),
      `${i1} the ${n1}, ${i2} the ${n2}`,
      r.pick([`and the ${n2} ${r.pick(['answers', 'sings back', 'comes home', 'holds'])}`, `${vocableRun(r, 3)}`, `${wrapWord(r, ' ' + n1 + ' ')} ${wrapWord(r, ' ' + n2 + ' ')}`])
    ];
    const hookWord = n1;

    const mood = () => { const t = Math.min(1, sectionNo / expect); return blend(r, feels, w0.map((w, i) => w * (1 - t) + w1[i] * t)); };
    const rest = () => { if (!chimera) return ''; let s = ''; const k = r.range(2, 10); for (let i = 0; i < k; i++) s += r.pick(ZW_ALL); return s; };
    const say = (clause, cueP) => {
      // one story beat: bracketed (not sung, steers the model) or sung (with an optional inline cue)
      if (r.chance(o.bracket)) {
        const extra = r.chance(0.5) ? ' — ' + mood() : r.chance(0.5) ? ' — ' + r.pick(LEX.cue) : '';
        return '[' + clause + extra + ']';
      }
      let line = smearLine(clause, r, o.smear);
      line = zalgoLine(line, r, o.zalgo);
      if (r.chance(cueP)) line += ' [' + r.pick(LEX.cue) + ']';
      return line + rest();
    };
    const tag = name => (o.tags ? ['[' + name + ']'] : []);
    const seal = () => (!chimera ? [] : r.chance(0.35) || !fl.length ? ['[' + sigilWord(r)[0] + ']'] : [r.pick(r.pick(fl).chips)]);
    const encodedHook = () => chimera ? ['[' + r.pick(FRAMES) + ENCODERS[r.pick(encs)].fn(hookWord, r) + '⋯' + hookWord + ']'] : [];

    const S = {
      Intro: () => [...tag('Intro'), '[' + header(r) + ']', ...seal(), say(images[ii++ % images.length], 0.2), '[' + r.pick(LEX.cue) + ']', vocableRun(r, r.range(2, 4))],
      Verse: () => {
        verseNo++;
        const lines = [...tag('Verse ' + verseNo), ...seal()];
        if (r.chance(0.6)) lines.push('[' + header(r) + ']');
        if (verseNo === 1) {
          lines.push(say(`${whoLong} walks into ${place}`, 0.3), say(`it wants ${want}`, 0.2));
        } else {
          lines.push(say(images[ii++ % images.length], 0.25));
        }
        lines.push(say('but ' + turns[ti++ % turns.length], 0.35));
        if (r.chance(0.5)) lines.push(say(images[ii++ % images.length], 0.2));
        lines.push(say(resolves[ri++ % resolves.length], 0.3));
        return lines;
      },
      'Pre-Chorus': () => [...tag('Pre-Chorus'), '[' + mood() + ']', say(r.pick([`and ${place} holds its breath`, `the ${whoShort} counts to seven`, `everything leans toward the ${n1}`, `the air goes thin as tin`]), 0.4)],
      Chorus: () => {
        const lines = [...tag('Chorus'), ...encodedHook()];
        hook.forEach(h => {
          let line = h;
          if (r.chance(o.entropy)) line = smearLine(line, r, Math.max(0.25, o.smear));
          if (r.chance(o.entropy * 0.6)) line += ' [' + r.pick(VOCABLES) + ']';
          lines.push(zalgoLine(line, r, o.zalgo) + rest());
        });
        if (r.chance(0.35)) lines.push('[' + r.pick(LEX.cue) + ']');
        return lines;
      },
      Bridge: () => {
        const lines = [...tag('Bridge'), '[' + header(r) + ' — ' + mood() + ']'];
        if (chimera) lines.push(ENCODERS[r.pick(encs)].fn(want.replace(/^to /, ''), r));
        lines.push(Array.from(n1).join(' ') + '   ' + Array.from(n2).join('  '));
        lines.push(smearLine(`${i1} ${i1} ${i1} the ${n1}`, r, 0.8));
        lines.push(wrapWord(r, ' ' + i2.toUpperCase().split('').join(' ') + ' '));
        return lines;
      },
      Break: () => [...tag('Break'), '[Instrumental — ' + r.pick(LEX.cue) + ']', sigilChip(r) + ' ' + sigilChip(r) + ' ' + sigilChip(r), ...seal()],
      Interlude: () => [...tag('Interlude'), '[' + r.pick(LEX.cue) + ' — ' + mood() + ']', say(images[ii++ % images.length], 0.1), vocableRun(r, r.range(3, 6))]
    };
    const outro = () => [...tag('Outro'), '[' + r.pick(['the field goes quiet', 'fade into crickets', 'the hum hums back, softer', 'one last breath of static', 'the porch light clicks off']) + ' — ' + blend(r, feels, w1) + ']',
      smearLine(hook[0], r, 0.6) + rest(), vocableRun(r, 2), '[End]'];

    // reserve room for the outro, pour sections, then put the outro back on the end
    const out = outro();
    const outCost = out.reduce((a, l) => a + b.cost(l) + 1, 0);
    b.limit -= outCost;
    const plan = ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Break', 'Chorus'];
    const more = ['Verse', 'Chorus', 'Interlude', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Chorus'];
    for (let k = 0; k < 400; k++) {
      const name = k < plan.length ? plan[k] : more[(k - plan.length) % more.length];
      const block = S[name]();
      sectionNo++;
      if (!o.tags && k) block.unshift('');
      if (!b.addBlock(block)) {
        // try a smaller section before giving up
        const tiny = [...tag('Interlude'), vocableRun(r, r.range(1, 3))];
        if (!b.addBlock(tiny)) break;
      }
    }
    // land exactly: the leftover room becomes one last vocable line just before the outro
    tailFill(b, room => { const v = r.chance(0.5) ? '[' + r.pick(VOCABLES) + '] ' : r.pick(['⋯ ', '· ', '~ ']); return b.cost(v) <= room ? v : ''; }, chimera ? ZW.ZWSP : '·', o.exact);
    b.limit += outCost;
    b.pour(out);
  }

  // ───────────────────────────── stream: zalgo (ghost diacritics) ─────────────────────────────
  // Built on the 117-pattern zalgo lexicon. Forms: ghost (base-less marks), tagged ([descriptor] marks),
  // csv (descriptor,pattern — the lexicon's own format), carrier (the descriptor word wearing its own marks), mixed.
  function zalgoRows(o) {
    let rows = ZALGO || [];
    const want = o.zfamilies && o.zfamilies.length ? o.zfamilies : null;
    if (want) { const hit = rows.filter(x => want.includes(x[0]) || want.includes(x[1])); if (hit.length) rows = hit; }
    return rows;
  }
  function carrierWord(word, pattern, r) {
    const marks = Array.from(pattern).filter(c => isMark(c.codePointAt(0)));
    const letters = Array.from(word);
    if (!marks.length) return word;
    let out = '', m = 0;
    letters.forEach((ch, i) => {
      out += ch;
      if (/\p{L}/u.test(ch)) { const k = i === letters.length - 1 ? marks.length - m : r.range(0, Math.max(1, Math.ceil(marks.length / letters.length))); for (let j = 0; j < k && m < marks.length; j++) out += marks[m++]; }
    });
    return out;
  }
  function zalgoPiece(row, form, r, o) {
    const [, d, p] = row;
    const f = form === 'mixed' ? r.pick(['ghost', 'ghost', 'tagged', 'csv', 'carrier']) : form;
    if (f === 'tagged') return '[' + d + '] ' + p;
    if (f === 'csv') return d + ',' + p;
    if (f === 'carrier') { const w = (o.words && o.words.trim()) ? r.pick(words(o.words)) : d; return carrierWord(w, p, r); }
    return p;
  }
  function mutateClusters(p, r, amount) {
    if (amount <= 0) return p;
    const parts = p.split(/(\s+)/);
    const idxs = parts.map((x, i) => (/\S/.test(x) ? i : -1)).filter(i => i >= 0);
    if (idxs.length > 1 && r.chance(amount)) { const a = r.pick(idxs), c = r.pick(idxs); const t = parts[a]; parts[a] = parts[c]; parts[c] = t; }
    return parts.join('');
  }
  function buildZalgo(r, o, b) {
    const rows = zalgoRows(o);
    if (!rows.length) { // no lexicon loaded: fall back to procedural clusters
      for (let g = 0; g < 400; g++) if (!b.add(sref(r.f() + '', o.srefTemperament, 1, r.range(2, 6), r.range(1, 5)))) break;
      return tailFill(b, null, ' ', o.exact);
    }
    const fams = Array.from(new Set(rows.map(x => x[0])));
    let sec = 0;
    for (let guard = 0; guard < 500; guard++) {
      const fam = r.pick(fams);
      const famRows = rows.filter(x => x[0] === fam);
      const at = r.sample(famRows, Math.min(famRows.length, r.range(2, 3)));
      const block = [];
      if (o.tags) block.push('[' + SONG_PLAN[sec % SONG_PLAN.length] + (o.tagNotes ? ' — ' + fam : '') + ']');
      const n = r.range(4, 8);
      for (let i = 0; i < n; i++) {
        const row = r.chance(o.entropy) ? r.pick(r.chance(0.75) ? famRows : rows) : at[i % at.length];
        let line = zalgoPiece([row[0], row[1], mutateClusters(row[2], r, o.entropy * 0.5)], o.zform, r, o);
        // pack a second piece on the line when there is width to spare
        if (measure(line, o.unit) < o.lineWidth * 0.45 && r.chance(0.6)) line += '   ' + zalgoPiece(r.pick(at), o.zform, r, o);
        block.push(line);
      }
      if (!o.tags) block.push('');
      sec++;
      if (!b.pour(block)) break;
    }
    if (b.lines.length && b.lines[b.lines.length - 1] === '') { b.lines.pop(); b.used -= 1; }
    const small = rows.filter(x => x[2].length <= 12);
    tailFill(b, room => { const s = r.pick(small)[2]; return b.cost(s) + 2 <= room ? s + '  ' : ''; }, ' ', o.exact);
  }

  // ───────────────────────────── stream: sigil (polyglot glyph-words + neologisms) ─────────────────────────────
  // In the manner of the Digital Resonance Phrasebook: [बीज-⨂-気], ∮ₛ→∇⁴→∮ₛ, Mycochordescence.
  const ROOTS = [['बीज', 'seed'], ['ॐ', 'om'], ['ब्रह्मन्', 'brahman'], ['काल', 'time'], ['प्राण', 'breath'], ['तेजस्', 'radiance'], ['विद्या', 'knowing'],
    ['روح', 'spirit'], ['حَقّ', 'truth'], ['نور', 'light'], ['רוּחַ', 'wind-spirit'], ['נשמה', 'soul'], ['Πνεῦμα', 'pneuma'], ['Αἰθήρ', 'aether'], ['ὅλον', 'whole'],
    ['Λόγος', 'logos'], ['Σοφία', 'sophia'], ['Νοῦς', 'nous'], ['Dýnamis', 'power'], ['Æther', 'aether'], ['気', 'ki'], ['霊', 'spirit'], ['空', 'emptiness'],
    ['悟', 'awakening'], ['心', 'heart-mind'], ['知', 'knowing'], ['力', 'force'], ['道', 'way'], ['光', 'light'], ['土', 'soil'], ['Awen', 'inspiration'],
    ['Anima', 'soul'], ['Lux', 'light'], ['Krono', 'time'], ['Gaia', 'earth'], ['Humus', 'soil'], ['ᛞ', 'day'], ['ᛝ', 'seed-god'], ['ᚠ', 'wealth'], ['ᛟ', 'home'],
    ['ᛃ', 'harvest'], ['𒀭', 'sky-god'], ['Чи', 'chi'], ['♒', 'wata'], ['⊕', 'grit'], ['◈', 'smear'], ['✧', 'lite'], ['△', 'forge'], ['⊡', 'salt'], ['≋', 'signal']];
  const OPS = [['⨂', 'tensor'], ['∇', 'gradient'], ['⨀', 'radiance'], ['⨁', 'union'], ['∮', 'contour'], ['∂', 'partial'], ['∅', 'void'], ['⚡', 'spark'],
    ['⨝', 'join'], ['∑', 'sum'], ['∆', 'change'], ['☯', 'balance'], ['∲', 'spiral'], ['∰', 'volume'], ['⊹', 'star'], ['Φ', 'phi'], ['ψ', 'psi'], ['∞', 'endless'], ['⊛', 'bloom'], ['⟁', 'delta']];
  const SUBS = ['ₜ₀', 'ₘₑ', 'ₛ', 'ₙ', 'ₐ', 'ᵢ', '₀', '₁', '²', '⁴', '⁷', 'ₖ'];
  const NEO = {
    pre: ['hyper', 'omni', 'xeno', 'poly', 'meta', 'chrono', 'lumino', 'glypho', 'myco', 'neuro', 'quanta', 'aethero', 'sylvo', 'echo', 'proto', 'holo', 'rhizo', 'helio', 'litho', 'spectro', 'sono', 'gnosi', 'fracta', 'oneiro', 'cosmo', 'phyto', 'humo', 'clanko'],
    stem: ['glyph', 'sem', 'morph', 'phon', 'graph', 'lith', 'spore', 'chord', 'flux', 'lume', 'verb', 'gnos', 'tect', 'loom', 'drift', 'weave', 'pulse', 'bloom', 'sigil', 'hum', 'furrow', 'seed'],
    suf: ['ic', 'ance', 'ology', 'esis', 'oid', 'ome', 'scape', 'tron', 'iary', 'grammatic', 'escence', 'ity', 'ium', 'ation', 'ica', 'ode', 'ix', 'ara', 'ware', 'ling']
  };
  function neologism(r) {
    let w = r.pick(NEO.pre) + r.pick(NEO.stem);
    const s = r.pick(NEO.suf);
    w = /[aeiou]$/.test(w) && /^[aeiou]/.test(s) ? w.slice(0, -1) + s : w + s;
    w = w.replace(/([aeiou])\1+/g, '$1');
    return r.chance(0.5) ? w[0].toUpperCase() + w.slice(1) : w;
  }
  function sigilWord(r) {
    const t = r.int(7);
    const R1 = r.pick(ROOTS), R2 = r.pick(ROOTS), O1 = r.pick(OPS), O2 = r.pick(OPS);
    if (t === 0) return [`${R1[0]}-${O1[0]}-${R2[0]}`, `${R1[1]}·${O1[1]}·${R2[1]}`];
    if (t === 1) return [`${R1[0]}-${O1[0]}${O2[0]}`, `${R1[1]}·${O1[1]}·${O2[1]}`];
    if (t === 2) return [`${O1[0]}-${R1[0]}-${O2[0]}`, `${O1[1]}·${R1[1]}·${O2[1]}`];
    if (t === 3) { const s1 = r.pick(SUBS), s2 = r.pick(SUBS); return [`${O1[0]}${s1}→${O2[0]}${s2}→${O1[0]}${s1}`, `${O1[1]} through ${O2[1]} and back`]; }
    if (t === 4) return [neologism(r), ''];
    if (t === 5) { const n = neologism(r); return [`${n}-${O1[0]}-${R1[0]}`, `${n.toLowerCase()}·${O1[1]}·${R1[1]}`]; }
    return [`${R1[0]}${O1[0]}${r.pick(SUBS)}${R2[0]}`, `${R1[1]}·${O1[1]}·${R2[1]}`];
  }
  function buildSigil(r, o, b) {
    let sec = 0;
    const mk = () => { const [g, gl] = sigilWord(r); return '[' + g + (gl && r.chance(o.reveal) ? '⋯' + gl : '') + ']'; };
    for (let guard = 0; guard < 500; guard++) {
      const at = []; for (let i = 0, n = r.range(2, 4); i < n; i++) at.push(mk());
      const block = [];
      if (o.tags) block.push('[' + SONG_PLAN[sec % SONG_PLAN.length] + ']');
      const n = r.range(4, 8), perLine = Math.max(1, Math.round(o.lineWidth / 22)), items = [];
      for (let i = 0; i < n * perLine; i++) {
        if (o.vocables > 0 && r.chance(o.vocables)) items.push('[' + r.pick(VOCABLES) + ']');
        items.push(r.chance(o.entropy) ? mk() : at[i % at.length]);
      }
      linePack(items, o.lineWidth, o.unit).forEach(l => block.push(zalgoLine(l, r, o.zalgo)));
      if (!o.tags) block.push('');
      sec++;
      if (!b.pour(block)) break;
    }
    if (b.lines.length && b.lines[b.lines.length - 1] === '') { b.lines.pop(); b.used -= 1; }
    tailFill(b, room => { const s = '[' + r.pick(OPS)[0] + ']'; return b.cost(s) + 1 <= room ? s + ' ' : ''; }, '·', o.exact);
  }

  // ───────────────────────────── styles (sref) ─────────────────────────────
  // A tiny base-less diacritic cluster for the STYLES box — works like a MidJourney --sref (less is more).
  // sref from the zalgo lexicon when a mood is named, otherwise procedural
  function moodSref(seed, o) {
    if (o.srefMood && ZALGO) {
      const m = String(o.srefMood).toLowerCase();
      const hit = ZALGO.filter(x => x[1] === m).concat(ZALGO.filter(x => x[0] === m));
      if (hit.length) return makeRng('mood⟡' + seed).pick(hit)[2];
    }
    return sref(seed, o.srefTemperament);
  }
  function sref(seed, temperament, rows, groups, marks) {
    const r = makeRng('sref⟡' + seed);
    const pool = MARKS[temperament] || MARKS.mixed;
    rows = rows || r.range(1, 3); groups = groups || 4; marks = marks || 3;
    const out = [];
    for (let i = 0; i < rows; i++) {
      const g = [];
      for (let j = 0; j < groups; j++) { let c = ''; const k = r.range(Math.max(1, marks - 1), marks + 1); for (let m = 0; m < k; m++) c += r.pick(pool); g.push(c); }
      out.push(g.join('  '));
    }
    return out.join('\n');
  }

  // ───────────────────────────── inspector ─────────────────────────────
  const ZW_NAMES = { 0x200B: 'ZWSP', 0x200C: 'ZWNJ', 0x200D: 'ZWJ', 0x2060: 'WJ', 0xFEFF: 'ZWNBSP', 0x2061: 'FUNC', 0x2062: 'TIMES', 0x2063: 'SEP', 0x2064: 'PLUS', 0x034F: 'CGJ' };
  const HOLLOW_NAMES = { 0x3164: 'HF', 0x2800: 'BRL', 0xFFA0: 'HWHF', 0x115F: 'CHF', 0x1160: 'JHF' };
  function classify(c) {
    if (ZW_NAMES[c]) return 'zw';
    if (HOLLOW_NAMES[c]) return 'hollow';
    if ((c >= 0x2000 && c <= 0x200A) || c === 0x202F || c === 0x205F || c === 0x3000) return 'space';
    if (c === 10) return 'newline';
    if (c === 32) return 'ascii-space';
    if (isMark(c)) return 'mark';
    if (c >= 0xFE00 && c <= 0xFE0F) return 'zw';
    return 'visible';
  }
  function scan(s) {
    const st = { utf16: s.length, codepoints: 0, bytes: utf8len(s), visible: 0, zw: 0, hollow: 0, space: 0, mark: 0, newline: 0, 'ascii-space': 0, astral: 0, lines: s ? s.split('\n').length : 0 };
    for (const ch of s) { const c = ch.codePointAt(0); st.codepoints++; st[classify(c)]++; if (c > 0xFFFF) st.astral++; }
    st.invisible = st.zw + st.hollow + st.space;
    return st;
  }
  function reveal(s) {
    let out = '';
    for (const ch of s) {
      const c = ch.codePointAt(0);
      if (ZW_NAMES[c]) out += '‹' + ZW_NAMES[c] + '›';
      else if (HOLLOW_NAMES[c]) out += '‹' + HOLLOW_NAMES[c] + '›';
      else if (classify(c) === 'space') out += '‹U+' + c.toString(16).toUpperCase() + '›';
      else out += ch;
    }
    return out;
  }
  const strip = s => Array.from(s).filter(ch => { const k = classify(ch.codePointAt(0)); return k !== 'zw' && k !== 'hollow'; }).join('');

  // ───────────────────────────── main ─────────────────────────────
  const STREAMS = ['zws', 'ascii', 'pasta', 'candy', 'zalgo', 'sigil', 'chimera'];
  // plugin streams: registerStream('name', (rng, options, budget, internals) => { ... }, { newOption: default })
  const BUILDERS = {};
  const EXTRA_KEYS = ['family', 'zfam', '_tagsTouched']; // UI-only keys that never change a burst
  function registerStream(name, build, defaults) {
    if (!STREAMS.includes(name)) STREAMS.push(name);
    BUILDERS[name] = build;
    for (const k of Object.keys(defaults || {})) if (!(k in DEFAULTS)) DEFAULTS[k] = defaults[k];
  }
  const DEFAULTS = {
    stream: 'pasta', seed: '', length: 5000, unit: 'utf16', exact: true,
    entropy: 0.35,      // 0 = one atom repeated (the groove), 1 = every slot fresh (pure noise)
    density: 0.5,       // zws: share of hits on the Euclidean grid
    lineWidth: 48,      // target line length in units
    tags: true,         // [Verse]/[Chorus] skeleton for the time-solver
    tagNotes: true,     // annotate tags with encoder / flavor name
    zalgo: 0,           // 0–1, applied only outside brackets
    palette: 'ghost',   // zws: ghost | joiner | hollow | mixed | binary
    anchors: 0,         // zws: chance of a faint visible anchor on a hit (0 = pure invisible)
    anchorSet: ANCHORS,
    words: '',          // ascii/chimera: your words or phrase to encode
    encoders: null,     // ascii: list of encoder ids, or use encoderGroup
    encoderGroup: '',   // bits | signal | numeric | alphabets
    layout: 'chips',    // ascii: chips | stream
    reveal: 0.5,        // ascii: chance a chip shows its plain word after ⋯
    families: [],       // candy: Vibe Candy family filter
    flavor: '',         // candy: flavor name filter
    vocables: 0.08,     // candy: chance of an [ooh]-type vocable between chips
    bracket: 0.6,       // pasta: share of story beats told inside [brackets] (not sung)
    smear: 0.12,        // pasta: echolect smear on sung words
    zform: 'ghost',     // zalgo: ghost | tagged | csv | carrier | mixed
    zfamilies: [],      // zalgo: lexicon families or descriptors to draw from
    srefTemperament: 'mixed', // above | below | through | mixed (procedural sref)
    srefMood: ''        // or a zalgo-lexicon family/descriptor for the sref (e.g. 'ethereal', 'resonant')
  };
  const INTERNALS = { Budget, tailFill, cutTo, linePack, wrapUnits, zalgoLine, measure, makeRng, hash128, SONG_PLAN, VOCABLES, ZW, ZW_ALL, MARKS };
  function generate(opts) {
    const o = Object.assign({}, DEFAULTS, opts || {});
    if (typeof o.encoders === 'string') o.encoders = o.encoders.split(/[\s,]+/).filter(Boolean);
    if (typeof o.families === 'string') o.families = o.families.split(/[\s,]+/).filter(Boolean);
    if (typeof o.zfamilies === 'string') o.zfamilies = o.zfamilies.split(/[\s,]+/).filter(Boolean);
    if (!STREAMS.includes(o.stream)) throw new Error('stream must be one of ' + STREAMS.join(', '));
    const warnings = Object.keys(opts || {}).filter(k => !(k in DEFAULTS) && !EXTRA_KEYS.includes(k)).map(k => 'unknown option: ' + k);
    if (o.stream === 'zws' && (!opts || opts.tags === undefined)) o.tags = false; // "pure" by default
    if (!o.seed) o.seed = Math.random().toString(36).slice(2, 10);
    o.length = Math.max(1, Math.floor(o.length));
    // every setting feeds the seed, so two different bursts can never share an ID
    const key = JSON.stringify([VERSION].concat(Object.keys(o).filter(k => !EXTRA_KEYS.includes(k)).sort().map(k => [k, o[k]])));
    const r = makeRng(key);
    const b = new Budget(o.length, o.unit);
    if (BUILDERS[o.stream]) BUILDERS[o.stream](r, o, b, INTERNALS);
    else if (o.stream === 'zws') buildZws(r, o, b);
    else if (o.stream === 'ascii') buildAscii(r, o, b);
    else if (o.stream === 'candy') buildCandy(r, o, b);
    else if (o.stream === 'zalgo') buildZalgo(r, o, b);
    else if (o.stream === 'sigil') buildSigil(r, o, b);
    else buildPasta(r, o, b, o.stream === 'chimera');
    let text = b.text();
    if (measure(text, o.unit) > o.length) text = cutTo(text, o.length, o.unit); // belt and braces
    const id = 'GB-' + o.stream.toUpperCase() + '-' + hex6(key);
    return { id, stream: o.stream, seed: o.seed, text, styles: moodSref(key, o), stats: scan(text), options: o, warnings };
  }
  function batch(opts, count) {
    const out = []; const base = (opts && opts.seed) || Math.random().toString(36).slice(2, 8);
    for (let i = 0; i < count; i++) out.push(generate(Object.assign({}, opts, { seed: base + '-' + String(i + 1).padStart(3, '0') })));
    return out;
  }

  return { VERSION, STREAMS, DEFAULTS, registerStream, INTERNALS, ENCODERS, ENCODER_IDS, ENCODER_GROUPS, ZW, ZW_PALETTES, MARKS, LEX, SIGILS, VOCABLES,
    candy: () => CANDY, candyFamilies: () => (CANDY ? CANDY.families.slice() : []),
    zalgoLexicon: () => (ZALGO || []).slice(), zalgoFamilies: () => Array.from(new Set((ZALGO || []).map(x => x[0]))), sigilWord: seed => sigilWord(makeRng(seed)), neologism: seed => neologism(makeRng(seed)),
    generate, batch, encode, sref, scan, reveal, strip, measure, makeRng };
});
