/*! Glyph Burst buffet generators — a plugin on top of glyphburst.js.
 *
 *   GB.genres({ count, anchor, branch, fuse, triple, scene, form, ... })  → unhinged genre entries
 *   GB.softmax({ emotions, temperature, block, format, source, length })  → emotional soft-max tokens
 *   GB.measures({ set, cycles, fade, header, length })                    → sigil measure cycles
 *   GB.canon()                                                             → the Master Guide canon pack
 *
 * It also registers three lyric streams: 'genre', 'softmax' and 'measures'.
 * Load order in the browser: glyphburst.js, lexicon-genre.js, lexicon-softmax.js, canon.js, buffet.js.
 * In Node: require('./buffet.js') returns the same GlyphBurst object with everything attached.
 */
(function (root, factory) {
  let GB = root.GlyphBurst, GEN = root.GLYPH_BURST_GENRE, SM = root.GLYPH_BURST_SOFTMAX, CANON = root.GLYPH_BURST_CANON;
  if (typeof require === 'function') {
    try { GB = GB || require('./glyphburst.js'); } catch (e) { /* browser */ }
    try { GEN = GEN || require('./lexicon-genre.js'); } catch (e) { /* optional */ }
    try { SM = SM || require('./lexicon-softmax.js'); } catch (e) { /* optional */ }
    try { CANON = CANON || require('./canon.js'); } catch (e) { CANON = null; }
  }
  factory(GB, GEN, SM, CANON || null);
  if (typeof module !== 'undefined' && module.exports) module.exports = GB;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GB, GEN, SM, CANON) {
  'use strict';
  const { Budget, tailFill, measure, makeRng } = GB.INTERNALS;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const SMALL = new Set(['and', 'of', 'the', 'at', 'in', 'on', 'a', 'to', 'by', 'for']);
  const titleCase = s => s.split(' ').map((w, i) => (i && SMALL.has(w) ? w : w.replace(/(^|-)(\p{Ll})/gu, (m, p, c) => p + c.toUpperCase()))).join(' ');
  const plural = n => /[^s]s$/.test(n.split(' ').pop());
  const v = (n, one, many) => (plural(n) ? many : one);
  const dedupe = arr => { const seen = new Set(); return arr.filter(x => { const k = x.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };

  // ───────────────────────────── genre generator ─────────────────────────────
  const DEFAULT_WHO = ['a band nobody booked', 'a lone producer with a borrowed sampler', 'a choir of strangers', 'a session crew at 3 AM', 'two cousins with secondhand gear', 'a wedding band gone feral'];
  const DEFAULT_WHERE = ['a basement studio', 'a church hall', 'a rooftop at dusk', 'a rehearsal room with egg-crate walls', 'a radio station after midnight', 'a barn with one good microphone'];
  const GENRE_DEFAULTS = { anchor: '', branch: '', fuse: 0.45, triple: 0.12, scene: 0.7, bpm: true, form: 'guide', brackets: true, rule: false };

  function findGenres(q) {
    if (!q) return [];
    const s = String(q).toLowerCase().trim();
    const exact = GEN.genres.filter(g => g.name.toLowerCase() === s);
    return exact.length ? exact : GEN.genres.filter(g => g.name.toLowerCase().includes(s));
  }
  function genreEntry(r, o, n) {
    const brNames = Object.keys(GEN.branches);
    const branch = o.branch && GEN.branches[o.branch] ? o.branch : r.pick(brNames);
    const B = GEN.branches[branch];
    const anchored = findGenres(o.anchor);
    const A = anchored.length ? r.pick(anchored) : r.pick(GEN.genres);
    const others = GEN.genres.filter(x => x !== A);
    let F = r.chance(o.fuse) ? r.pick(others) : null;
    let T = F && r.chance(o.triple) ? r.pick(others.filter(x => x !== F)) : null;
    const pool = GEN.scenes.filter(s => s.branches.includes(branch));
    let S = r.chance(o.scene) || !F ? r.pick(pool.length ? pool : GEN.scenes) : null;
    const adj = r.pick(B.adj);
    const an = titleCase(A.name), fn = F && titleCase(F.name), tn = T && titleCase(T.name);
    // each name form records which parts it uses, so the tags only describe what the name says
    const forms = [];
    if (S) forms.push([`${an} ${S.name}`, 0, 0, 1], [`${S.name} ${an}`, 0, 0, 1], [`${adj} ${an}, ${S.name} ${titleCase(A.move)}`, 0, 0, 1], [`${an} ${S.name} (${adj})`, 0, 0, 1]);
    if (F) forms.push([`${an} ${fn}`, 1, 0, 0], [`${fn} ${an}`, 1, 0, 0], [`${adj} ${an}, ${fn} ${titleCase(F.move)}`, 1, 0, 0]);
    if (F && S) forms.push([`${fn} ${an} ${S.name}`, 1, 0, 1]);
    if (T) forms.push([`${fn}-${an} ${tn}`, 1, 1, 0], [`${an}-${tn} ${fn}`, 1, 1, 0]);
    const [name, useF, useT, useS] = r.pick(forms);
    if (!useF) F = null;
    if (!useT) T = null;
    if (!useS) S = null;

    let tags = [cap(name.split(',')[0].replace(/\s*\(.*\)$/, '').toLowerCase())];
    tags.push(...r.sample(A.inst, Math.min(A.inst.length, r.range(2, 3))), ...r.sample(A.tags, Math.min(A.tags.length, r.range(2, 3))));
    if (F) tags.push(F.name.toLowerCase(), ...r.sample(F.inst, Math.min(F.inst.length, 2)), ...r.sample(F.tags, Math.min(F.tags.length, r.range(1, 2))));
    if (T) tags.push(T.name.toLowerCase(), r.pick(T.inst));
    if (S) tags.push(...r.sample(S.tags, Math.min(S.tags.length, r.range(4, 6))));
    tags.push(...r.sample(B.tags, r.range(1, 2)));
    let bpm = 0;
    if (A.hi > 0) { bpm = r.range(A.lo, A.hi); if (branch === 'dark' || branch === 'gentle') bpm = Math.max(40, Math.round(bpm * 0.85)); }
    const meter = r.pick(branch === 'scholarly' || r.chance(0.12) ? GEN.arrange.meters.odd : GEN.arrange.meters.plain);
    if (o.bpm && r.chance(0.6)) tags.push(bpm ? bpm + ' BPM' : 'free time');
    if (branch === 'scholarly' && r.chance(0.5)) tags.push(meter);
    tags = dedupe(tags);

    const inst = dedupe(A.inst.concat(F ? F.inst : [], T ? T.inst : []));
    const who = S ? S.who : r.pick(DEFAULT_WHO), where = S ? S.where : r.pick(DEFAULT_WHERE);
    const vibe = `${cap(who)} in ${where}, the ${r.pick(inst)} ${r.pick(B.verbs)} ${r.pick(B.manners)}, ${r.pick(B.closers)}.`;
    const [i1, i2, i3] = r.shuffle(inst).concat(inst, inst);
    const card = `Tempo: ${bpm ? bpm + ' BPM' : 'free time'} | Key: ${r.pick(B.keys)} | Time Signature: ${meter} | Instrumentation: ${inst.slice(0, 4).map(titleCase).join(', ')} | ` +
      `Section A: ${cap(i1)} ${v(i1, 'establishes', 'establish')} a ${r.pick(B.adj).toLowerCase()} ${r.pick(GEN.arrange.groove)} under ${i2}. ` +
      `Section B: ${cap(i3)} ${r.pick(B.verbs)} ${r.pick(B.manners)}, while ${i2} ${v(i2, 'keeps', 'keep')} ${r.pick(['the floor', 'the pulse', 'the faith', 'time', 'the room breathing'])}. ` +
      `Section C: Full ensemble ${r.pick(GEN.arrange.climax)}, then falls away to ${i1} and ${S ? r.pick(S.tags) : r.pick(B.tags)}.`;
    const P = GEN.protocol;
    const vars = r.sample(P.variable, 2).concat(S ? [titleCase(r.pick(S.tags)) + ' Index'] : [r.pick(P.variable)]);
    const protocol = `Coordinate Space: ${r.pick(P.space)} | Objective: ${r.pick(P.objective)} | Variables: ${vars.join(', ')} | Execution: ${r.sample(P.execution, 3).join(', ')}`;
    const tagStr = tags.join(', ');
    const styles = o.brackets ? '[' + tagStr + ']' : tagStr;
    const text = {
      guide: `${n}. ${name}\n[${tagStr}]`,
      styles,
      vibe: `${n}. ${name}\n* [Tags]: ${tagStr}.\n* The Vibe: ${vibe}`,
      card: `${n}. ${name} Arrangement [${card}]`,
      protocol: `${n}. ${name} Protocol [${protocol}]`
    };
    return { n, name, branch, genres: [A.name].concat(F ? [F.name] : [], T ? [T.name] : []), scene: S ? S.name : null, tags, bpm, vibe, card, protocol, text };
  }
  function genres(opts) {
    const o = Object.assign({ seed: '', count: 12, start: 1 }, GENRE_DEFAULTS, opts || {});
    if (!o.seed) o.seed = Math.random().toString(36).slice(2, 8);
    const r = makeRng('genre⟡' + JSON.stringify(o));
    const entries = [];
    for (let i = 0; i < o.count; i++) entries.push(genreEntry(r, o, o.start + i));
    const form = o.form === 'mixed' ? null : o.form;
    const sep = o.rule ? '\n________________\n' : '\n\n';
    const text = entries.map(e => e.text[form || r.pick(['guide', 'guide', 'vibe', 'card', 'protocol'])]).join(sep);
    return { seed: o.seed, entries, text };
  }
  GB.registerStream('genre', (r, o, b) => {
    for (let n = 1; n < 1000; n++) {
      const e = genreEntry(r, o, n);
      const t = e.text[o.form === 'mixed' ? r.pick(['guide', 'vibe', 'card', 'protocol']) : (e.text[o.form] ? o.form : 'guide')];
      const block = (n > 1 ? [o.rule ? '________________' : ''] : []).concat(t.split('\n'));
      if (!b.addBlock(block)) break;
    }
    tailFill(b, null, ' ', o.exact);
  }, GENRE_DEFAULTS);

  // ───────────────────────────── emotional soft-max ─────────────────────────────
  const EMO = SM.emotions;
  const SOFTMAX_DEFAULTS = { emotions: '', temperature: 0.5, block: 12, smFormat: 'tight', source: 'all', smHeader: false };
  function parseEmotions(e, r) {
    const out = {};
    if (e && typeof e === 'object') Object.assign(out, e);
    else if (e) String(e).toLowerCase().split(/[\s,;]+/).filter(Boolean).forEach(p => { const [k, w] = p.split(':'); if (EMO.includes(k)) out[k] = w === undefined ? 1 : Number(w) || 0; });
    if (!Object.keys(out).length) r.sample(EMO, 2).forEach((k, i) => { out[k] = i ? 0.5 : 1; });
    const tot = Object.values(out).reduce((a, b) => a + b, 0) || 1;
    for (const k of Object.keys(out)) out[k] /= tot;
    return out;
  }
  function themePool(source) {
    const mine = SM.themes, guide = CANON ? CANON.themes.map(t => Object.assign({ source: 'guide' }, t)) : [];
    return source === 'claude' ? mine : source === 'guide' && guide.length ? guide : mine.concat(guide);
  }
  function distribution(target, pool, temperature) {
    const T = Math.max(0.02, Number(temperature) || 0.6);
    // affinity scores are standardized (z-scores) first, so temperature means the same thing
    // whatever the emotion mix: ~0.2 focused, ~0.6 a few themes, 2+ a wide spread
    const raw = pool.map(t => Object.keys(target).reduce((a, e) => a + target[e] * (t.aff[e] || 0), 0));
    const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
    const sd = Math.sqrt(raw.reduce((a, b) => a + (b - mean) ** 2, 0) / raw.length) || 1;
    const scores = raw.map(x => (x - mean) / sd);
    const m = Math.max(...scores);
    const ex = scores.map(x => Math.exp((x - m) / T));
    const Z = ex.reduce((a, b) => a + b, 0);
    return pool.map((t, i) => ({ theme: t, p: ex[i] / Z })).sort((a, b) => b.p - a.p);
  }
  const SANS_BOLD = ch => { const c = ch.codePointAt(0); if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D5EE + c - 97); if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D5D4 + c - 65); return ch; };
  function fmtToken(t, p, format) {
    if (format === 'weighted') return `[${t} ${p.toFixed(2)}]`;
    if (format === 'bold') return '[' + Array.from(t).map(SANS_BOLD).join('') + ']';
    if (format === 'caps') return '[' + t.toUpperCase() + ']';
    return '[' + t + ']';
  }
  function sampleBlock(r, dist, size, format) {
    const cum = []; let acc = 0; for (const d of dist) { acc += d.p; cum.push(acc); }
    const out = [], used = new Set();
    for (let i = 0; i < size; i++) {
      let tok, d;
      for (let tries = 0; tries < 4; tries++) {
        const x = r.f() * acc; let j = cum.findIndex(c => c >= x); if (j < 0) j = cum.length - 1;
        d = dist[j]; tok = r.pick(d.theme.tokens);
        if (!used.has(tok)) break;
      }
      used.add(tok);
      out.push(fmtToken(tok, d.p, format));
    }
    return out.join(format === 'tight' || format === 'bold' || format === 'caps' ? '' : ' ');
  }
  function smHeader(target, temperature) {
    return '[soft-max ' + Object.keys(target).sort((a, b) => target[b] - target[a]).map(k => Math.round(target[k] * 100) + '% ' + k).join(' / ') + ' · T ' + Number(temperature).toFixed(2) + ']';
  }
  function buildSoftmax(r, o, b) {
    const target = parseEmotions(o.emotions, r);
    const dist = distribution(target, themePool(o.source), o.temperature);
    if (o.smHeader) b.add(smHeader(target, o.temperature));
    let line = sampleBlock(r, dist, o.block, o.smFormat);
    for (let g = 0; g < 2000; g++) {
      if (!b.add(line)) break;
      if (r.chance(o.entropy)) line = sampleBlock(r, dist, o.block, o.smFormat);
    }
    tailFill(b, room => { const t = sampleBlock(r, dist, 1, o.smFormat); return b.cost(t) <= room ? t : ''; }, ' ', o.exact);
  }
  GB.registerStream('softmax', buildSoftmax, SOFTMAX_DEFAULTS);
  function softmax(opts) {
    const o = Object.assign({ seed: '', length: 0, unit: 'utf16', exact: false, entropy: 0.3 }, SOFTMAX_DEFAULTS, opts || {});
    if (!o.seed) o.seed = Math.random().toString(36).slice(2, 8);
    const r = makeRng('softmax⟡' + JSON.stringify(o));
    const target = parseEmotions(o.emotions, r);
    const dist = distribution(target, themePool(o.source), o.temperature);
    let text;
    if (o.length > 0) {
      const b = new Budget(o.length, o.unit);
      const r2 = makeRng('softmax-fill⟡' + JSON.stringify(o));
      buildSoftmax(r2, Object.assign({}, o, { emotions: target }), b);
      text = b.text();
    } else text = (o.smHeader ? smHeader(target, o.temperature) + '\n' : '') + sampleBlock(r, dist, o.block, o.smFormat);
    return { seed: o.seed, target, text, dist: dist.slice(0, 8).map(d => ({ name: d.theme.name, source: d.theme.source, p: d.p })) };
  }

  // ───────────────────────────── sigil measures ─────────────────────────────
  const MEASURE_SLOTS = {
    star: ['✧', '✩', '☆', '✦', '✴', '✵', '☉', '☼', '◇', '◈', '◆', '◊', '⊙', '⊹', '⌬', '⎈', '⌘', '⬡', '⌁'],
    op: ['∱', '⇌', '∮', '∫', '⇶', '∂', '⇄', '∯', '∑', '⇉', '∰', '⇋', '∳', '∏', '⇛', '∇'],
    shape: ['⊕', '△', '⧖', '⟲', '⊗', '⊛', '▽', '⧗', '↻', '⊘', '⊞', '▲', '⧘', '⟳', '⊠'],
    lane: ['ₜ', 'ₓ', 'ₐ', 'ₘ', 'ᵥ', 'ₑ', 'ₙ', 'ₖ'],
    index: ['₀', '₁', '₂', '₃', '∞', 'ₑ', 'ₓ']
  };
  const MEASURE_DEFAULTS = { set: '', fade: false, header: '' };
  function generatedSet(r) {
    const oneLane = r.chance(0.5) ? r.pick(MEASURE_SLOTS.lane) : null;
    const idx = ['₀', '₁', '₂', '₃', '∞'];
    const cycle = [];
    for (let i = 0; i < 5; i++) cycle.push('[' + r.pick(MEASURE_SLOTS.star) + r.pick(MEASURE_SLOTS.op) + r.pick(MEASURE_SLOTS.shape) + (oneLane ? oneLane + idx[i] : r.pick(MEASURE_SLOTS.lane) + r.pick(MEASURE_SLOTS.index)) + ']');
    return { name: 'Generated', cycle };
  }
  function pickSet(r, which) {
    const canon = CANON ? CANON.measures : [];
    if (which === 'gen' || (!which && (!canon.length || r.chance(0.5)))) return generatedSet(r);
    const hit = canon.find(m => m.name.toLowerCase().startsWith('set ' + String(which).toLowerCase()));
    return hit || r.pick(canon.length ? canon : [generatedSet(r)]);
  }
  function cycleText(set, fade) { return set.cycle.join(' ') + (fade && CANON && CANON.fade ? ' ' + CANON.fade : ''); }
  GB.registerStream('measures', (r, o, b) => {
    const set = pickSet(r, o.set);
    if (o.header) b.add('[' + String(o.header).replace(/[\[\]]/g, '') + ']');
    const line = cycleText(set, o.fade);
    for (let g = 0; g < 2000; g++) if (!b.add(line)) break;
    tailFill(b, room => { const t = r.pick(set.cycle); return b.cost(t) + 1 <= room ? t + ' ' : ''; }, ' ', o.exact);
  }, MEASURE_DEFAULTS);
  function measures(opts) {
    const o = Object.assign({ seed: '', cycles: 2 }, MEASURE_DEFAULTS, opts || {});
    const r = makeRng('measures⟡' + JSON.stringify(o));
    const set = pickSet(r, o.set);
    const lines = []; for (let i = 0; i < o.cycles; i++) lines.push(cycleText(set, o.fade));
    return { name: set.name, cycle: set.cycle, text: (o.header ? '[' + o.header + ']\n' : '') + lines.join('\n') };
  }

  Object.assign(GB, {
    genres, softmax, measures, distribution, parseEmotions,
    EMOTIONS: EMO, softmaxThemes: source => themePool(source || 'all'),
    genreLexicon: () => GEN, canon: () => CANON, MEASURE_SLOTS
  });
});
