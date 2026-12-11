const GB = require('../index.js');
let bad = 0;
for (const stream of GB.STREAMS) for (const unit of ['utf16', 'codepoints', 'bytes']) for (let i = 0; i < 20; i++) {
  const o = { stream, seed: 's' + i, unit, entropy: (i % 5) / 4, zalgo: i % 3 ? 0 : 0.3, palette: ['ghost', 'joiner', 'hollow', 'mixed', 'binary'][i % 5], tags: i % 2 === 0,
    layout: i % 2 ? 'stream' : 'chips', words: i % 4 ? '' : 'carry the furrow home', form: ['guide', 'vibe', 'card', 'protocol', 'mixed'][i % 5], temperature: [0.1, 0.5, 2][i % 3], set: ['', 'A', 'gen'][i % 3] };
  const g = GB.generate(o);
  const m = GB.measure(g.text, unit);
  const lone = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(g.text);
  if (m !== 5000 || lone || (unit === 'utf16' && g.text.length > 5000) || g.stats.codepoints > 5000 || g.warnings.length) { bad++; console.log('BAD', stream, unit, i, m, g.text.length, lone, g.warnings); }
}
const a = GB.generate({ stream: 'pasta', seed: 'x' }), b = GB.generate({ stream: 'pasta', seed: 'x' });
console.log('deterministic', a.text === b.text && a.id === b.id);
// different settings must never share an ID (this used to fail for anchorSet and exact)
const pairs = [[{ stream: 'zws', seed: 'q', anchors: 0.5 }, { stream: 'zws', seed: 'q', anchors: 0.5, anchorSet: ['X'] }], [{ stream: 'pasta', seed: 'q' }, { stream: 'pasta', seed: 'q', exact: false }]];
for (const [p, q] of pairs) { const x = GB.generate(p), y = GB.generate(q); if (x.id === y.id && x.text !== y.text) { bad++; console.log('ID collision', JSON.stringify(q)); } }
const w = GB.generate({ stream: 'pasta', seed: 'q', braket: 0.9 });
if (!w.warnings.length) { bad++; console.log('typo not reported'); }
console.log('bad', bad);
process.exitCode = bad ? 1 : 0;
