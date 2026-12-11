// Every burst in library/manifest.json must regenerate to the same ID and the same SHA-256.
// Nothing invisible is committed: the manifest is the library, and `npm run library` writes the files.
const GB = require('../index.js'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const m = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'library', 'manifest.json'), 'utf8'));
let bad = 0;
for (const b of m.bursts) {
  const g = GB.generate(Object.assign({}, b.options));
  const h = crypto.createHash('sha256').update(g.text, 'utf8').digest('hex');
  if (g.id !== b.id || h !== b.sha256) { bad++; console.log('mismatch', b.file); }
}
console.log(`library: ${m.bursts.length - bad}/${m.bursts.length} regenerate exactly`);
process.exitCode = bad ? 1 : 0;
