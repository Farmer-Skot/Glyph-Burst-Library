/* The recipe book: named settings the library pack is rolled from. Add your own. */
module.exports = [
  // ── steg-zws: pure noise ──
  { name: 'zws-ghost-pure', stream: 'zws', note: 'all zero-width, no anchors, no tags: the lyric box looks empty', options: { stream: 'zws', palette: 'ghost', anchors: 0, tags: false, entropy: 0.3 } },
  { name: 'zws-binary-noise', stream: 'zws', note: 'random bytes as ZWSP/ZWNJ bits: looks like steg, carries nothing', options: { stream: 'zws', palette: 'binary', anchors: 0, tags: false, entropy: 0.8 } },
  { name: 'zws-hollow-grid', stream: 'zws', note: 'wide blanks on a Euclidean grid under a visible song skeleton', options: { stream: 'zws', palette: 'hollow', anchors: 0, tags: true, density: 0.4, entropy: 0.25 } },
  { name: 'zws-mixed-anchored', stream: 'zws', note: 'zero-width + blanks with faint visible anchors on the hits', options: { stream: 'zws', palette: 'mixed', anchors: 0.3, tags: true, density: 0.55, entropy: 0.4 } },
  // ── encoded ASCII ──
  { name: 'ascii-signal-chips', stream: 'ascii', note: 'morse, ditdah, tap code, braille, Ogham chips', options: { stream: 'ascii', encoderGroup: 'signal', entropy: 0.35 } },
  { name: 'ascii-bits-chips', stream: 'ascii', note: 'binary, mirror bytes, Truchet, Gray, Zeckendorf, Bacon, helix', options: { stream: 'ascii', encoderGroup: 'bits', entropy: 0.35 } },
  { name: 'ascii-alphabets-chips', stream: 'ascii', note: 'futhark, fraktur, script, fullwidth, upside-down, zalgo wafers', options: { stream: 'ascii', encoderGroup: 'alphabets', entropy: 0.45 } },
  { name: 'ascii-phrase-stream', stream: 'ascii', note: 'one phrase, encoded as unbracketed running streams', options: { stream: 'ascii', layout: 'stream', words: 'solve et coagula', entropy: 0.5 } },
  // ── bracketed emotive story pasta ──
  { name: 'pasta-bracket-flood', stream: 'pasta', note: '90% of the story in brackets: Suno has to invent what gets sung', options: { stream: 'pasta', bracket: 0.9, smear: 0.05 } },
  { name: 'pasta-balanced', stream: 'pasta', note: 'story split between brackets and sung lines', options: { stream: 'pasta', bracket: 0.6, smear: 0.12 } },
  { name: 'pasta-sung-smear', stream: 'pasta', note: 'mostly sung, echolect smears on the words', options: { stream: 'pasta', bracket: 0.25, smear: 0.3, entropy: 0.5 } },
  // ── Vibe Candy avalanche ──
  { name: 'candy-steg-families', stream: 'candy', note: 'only the ascii-steganography flavors', options: { stream: 'candy', families: ['ascii-steganography'], entropy: 0.4 } },
  { name: 'candy-hermetic', stream: 'candy', note: 'hermetic-sacred + esoteric-sigils + runes', options: { stream: 'candy', families: ['hermetic-sacred', 'esoteric-sigils', 'runes'], entropy: 0.4 } },
  { name: 'candy-earth-emoji', stream: 'candy', note: 'emoji-environments + mantra-pictograms', options: { stream: 'candy', families: ['emoji-environments', 'mantra-pictograms'], entropy: 0.35 } },
  { name: 'candy-full-spill', stream: 'candy', note: 'all 202 flavors, high entropy', options: { stream: 'candy', entropy: 0.7, vocables: 0.12 } },
  // ── zalgo: ghost diacritics ──
  { name: 'zalgo-ghost', stream: 'zalgo', note: 'base-less mark clusters from the lexicon, family per section', options: { stream: 'zalgo', zform: 'ghost', entropy: 0.3 } },
  { name: 'zalgo-ethereal-sparse', stream: 'zalgo', note: 'ethereal, minimal, meditative and liminal families only', options: { stream: 'zalgo', zform: 'ghost', zfamilies: ['ethereal', 'minimal', 'meditative', 'liminal'], entropy: 0.25, srefMood: 'ethereal' } },
  { name: 'zalgo-carrier-words', stream: 'zalgo', note: 'each descriptor word wearing its own marks', options: { stream: 'zalgo', zform: 'carrier', entropy: 0.4 } },
  { name: 'zalgo-lexicon-mixed', stream: 'zalgo', note: 'ghost, [tagged], csv and carrier forms shuffled', options: { stream: 'zalgo', zform: 'mixed', entropy: 0.5 } },
  // ── sigil: polyglot glyph-words + neologisms ──
  { name: 'sigil-phrasebook', stream: 'sigil', note: 'root-operator-root glyph-words, formulas and neologisms with glosses', options: { stream: 'sigil', reveal: 0.5, entropy: 0.35 } },
  { name: 'sigil-bare', stream: 'sigil', note: 'the same with no glosses, a few vocables', options: { stream: 'sigil', reveal: 0, vocables: 0.1, entropy: 0.5 } },
  // ── genre lists (paste-ready style libraries) ──
  { name: 'genre-reggae-anchor', stream: 'genre', note: 'a style list where every entry is some kind of reggae', options: { stream: 'genre', anchor: 'reggae', form: 'guide' } },
  { name: 'genre-dark-branch', stream: 'genre', note: 'dark-branch genre collisions with vibes', options: { stream: 'genre', branch: 'dark', form: 'vibe' } },
  { name: 'genre-mixed-forms', stream: 'genre', note: 'guide, vibe, arrangement-card and protocol forms shuffled', options: { stream: 'genre', form: 'mixed', fuse: 0.6, triple: 0.25 } },
  // ── emotional soft-max ──
  { name: 'softmax-longing-focused', stream: 'softmax', note: 'longing + nostalgia at low temperature: two or three themes', options: { stream: 'softmax', emotions: 'longing:1 nostalgia:.6', temperature: 0.2 } },
  { name: 'softmax-awe-wide', stream: 'softmax', note: 'awe at high temperature: a wide shimmer', options: { stream: 'softmax', emotions: 'awe', temperature: 1.5, entropy: 0.6 } },
  { name: 'softmax-tender-lullaby', stream: 'softmax', note: 'tenderness + calm, spaced tokens, header bracket', options: { stream: 'softmax', emotions: 'tenderness calm', temperature: 0.4, smFormat: 'spaced', smHeader: true } },
  // ── sigil measures ──
  { name: 'measures-canon', stream: 'measures', note: "the Master Guide's sets A to F when canon.js is built, otherwise generated sets, with the M6 fade", options: { stream: 'measures', fade: true } },
  { name: 'measures-generated', stream: 'measures', note: 'freshly built five-bracket cycles', options: { stream: 'measures', set: 'gen' } },
  // ── chimera ──
  { name: 'chimera-woven', stream: 'chimera', note: 'story skeleton + encoded hooks + candy seals + invisible rests', options: { stream: 'chimera' } },
  { name: 'chimera-zalgo', stream: 'chimera', note: 'the same, with zalgo on the sung lines', options: { stream: 'chimera', zalgo: 0.25, bracket: 0.5 } }
];
