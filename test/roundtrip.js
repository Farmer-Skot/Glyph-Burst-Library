// Decode every reversible encoder and compare with the input.
const GB = require('../index.js');
const E = GB.ENCODERS;
const R = { pick: a => a[0], chance: () => false, range: a => a, int: () => 0, f: () => 0 };
const AZ = 'abcdefghijklmnopqrstuvwxyz';
const enc = s => Array.from(Buffer.from(s, 'utf8'));
const dec = bytes => Buffer.from(bytes).toString('utf8');
const chunk = (s, n) => { const a = Array.from(s), o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n).join('')); return o; };
const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' };
const RM = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const BR = '⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵';
const FIBS = [1, 2, 3, 5, 8, 13, 21];
const romanVal = s => { const v = { I: 1, V: 5, X: 10 }; let n = 0; for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; n += a < b ? -a : a; } return n; };
const D = {
  binary: s => dec(chunk(s, 8).map(b => parseInt(b.replace(/\./g, 0).replace(/:/g, 1), 2))),
  mirror: s => { const a = Array.from(s); const mid = (a.length - 1) / 2; const L = a.slice(0, mid).join(''); if (a.slice(mid + 1).reverse().join('') !== L) return 'NOT-PALINDROME'; return D.binary(L); },
  truchet: s => dec(chunk(s, 7).map(b => parseInt(b.replace(/╱/g, 0).replace(/╲/g, 1), 2))),
  hex: s => dec(s.split(' ').map(h => parseInt(h, 16))),
  octal: s => dec(s.split(' ').map(h => parseInt(h, 8))),
  base64: s => Buffer.from(s, 'base64').toString('utf8'),
  morse: s => s.split(' / ').map(w => w.split(' ').map(c => RM[c.replace(/·/g, '.').replace(/−/g, '-')]).join('')).join(' '),
  ditdah: s => { const a = Array.from(s); const mid = (a.length - 1) / 2; return a.slice(0, mid).join('').split('~').map(w => w.split("'").map(c => RM[c]).join('')).join(' '); },
  braille: s => Array.from(s).map(c => c === '\u2800' ? ' ' : AZ[BR.indexOf(c)]).join(''),
  bacon: s => s.split(' ').map(b => AZ[parseInt(b.replace(/a/g, 0).replace(/b/g, 1), 2)]).join(''),
  gray: s => chunk(s, 5).map(b => { let g = parseInt(b.replace(/\./g, 0).replace(/'/g, 1), 2), n = g; for (let m = g >> 1; m; m >>= 1) n ^= m; return AZ[n - 1]; }).join(''),
  zeck: s => { const b = s.replace(/○/g, 0).replace(/●/g, 1); const out = []; let cur = ''; for (const ch of b) { cur += ch; if (cur.endsWith('11')) { const bits = cur.slice(0, -1); let n = 0; for (let i = 0; i < bits.length; i++) if (bits[i] === '1') n += FIBS[i]; out.push(n === 27 ? ' ' : AZ[n - 1]); cur = ''; } } return out.join(''); },
  roman: s => s.split(' / ').map(w => w.split('.').map(t => AZ[romanVal(t.replace(/\|/g, 'I').replace(/\^/g, 'V').replace(/\+/g, 'X')) - 1]).join('')).join(' '),
  a1z26: s => s.split(' / ').map(w => w.split('-').map(n => AZ[n - 1]).join('')).join(' '),
  ternary: s => s.split('/').map(w => chunk(w, 3).map(t => { const v = Array.from(t).reduce((a, c) => a * 3 + ({ '-': -1, '_': 0, '^': 1 })[c], 0); return AZ[v + 13]; }).join('')).join(' '),
  helix: s => { const q = s.split(' ').map(x => x[0]).join(''); return dec(chunk(q, 4).map(b => Array.from(b).reduce((a, c) => a * 4 + 'ACGT'.indexOf(c), 0))); },
  tap: s => { const P = 'abcdefghijlmnopqrstuvwxyz'; return s.split(' ⁄ ').map(w => w.split('  ').map(l => { const [r, c] = l.split(' '); return P[(r.length - 1) * 5 + c.length - 1]; }).join('')).join(' '); },
  rot13: s => Array.from(s).map(c => c === ' ' ? ' ' : AZ[(AZ.indexOf(c) + 13) % 26]).join('')
};
const tests = ['soil', 'carry the furrow home', 'zephyr quiz', 'abcdefghijklmnopqrstuvwxyz', 'wata grit smear lite forge salt signal'];
let fails = 0, n = 0;
for (const [id, fn] of Object.entries(D)) for (const t of tests) {
  const letterOnly = ['bacon', 'gray'].includes(id) ? t.replace(/ /g, '') : t;
  const expect = (id === 'tap' ? t.replace(/k/g, 'c') : letterOnly);
  const got = fn(E[id].fn(t, R)); n++;
  if (got !== expect) { fails++; console.log('FAIL', id, JSON.stringify(t), '→', JSON.stringify(E[id].fn(t, R)), '→', JSON.stringify(got)); }
}
// alphabet fonts: every letter should land on its own distinct code point
for (const id of ['fraktur', 'script', 'doublestruck', 'fullwidth', 'circled', 'smallcaps']) { const s = Array.from(E[id].fn(AZ, R)); n++; if (new Set(s).size !== 26) { fails++; console.log('FAIL', id, s.join('')); } }
console.log(`${n - fails}/${n} round-trips ok`);
console.log('samples for "soil":'); for (const id of GB.ENCODER_IDS) console.log(' ', id.padEnd(13), E[id].fn('soil', GB.makeRng(id)));
