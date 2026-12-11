#!/usr/bin/env node
/* Glyph Burst CLI
 *
 *   node cli.js --stream pasta --seed barnlight --count 12 --out ./bursts
 *   node cli.js --stream zws --palette binary                 (one burst to stdout)
 *   node cli.js --stream ascii --words "carry the furrow home" --encoderGroup signal
 *   node cli.js --stream candy --families hermetic-sacred,esoteric-sigils --count 5 --out ./candy
 *   node cli.js --recipes ./library                            (roll the whole recipe book)
 *   node cli.js --encode morse "solve et coagula"
 *   node cli.js --reveal ./bursts/GB-ZWS-1A2B3C.txt            (make invisible characters visible)
 *   node cli.js --genres 100 --anchor reggae --branch dark      (unhinged genre list, guide format)
 *   node cli.js --genres 20 --form vibe | card | protocol | styles | mixed
 *   node cli.js --softmax --emotions "longing:1 nostalgia:.6" --temperature 0.4 --block 12
 *   node cli.js --stream softmax --emotions grief,tenderness    (a 5000-char soft-max burst)
 *   node cli.js --measures --set A --fade                       (sigil measure cycles)
 *   node cli.js --list encoders | families | zalgo | emotions | genres | scenes | recipes
 *
 * Any option from GlyphBurst.DEFAULTS works as --name value (numbers and true/false are parsed).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const GB = require('./index.js');
const RECIPES = require('./recipes.js');

function parse(argv) {
  const o = {}, rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { rest.push(a); continue; }
    const k = a.slice(2); const v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) { o[k] = true; continue; }
    i++;
    o[k] = v === 'true' ? true : v === 'false' ? false : (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v);
  }
  return { o, rest };
}

function writeBursts(list, dir, label) {
  fs.mkdirSync(dir, { recursive: true });
  const manifest = [];
  for (const g of list) {
    const file = (label ? label + '__' : '') + g.id + '.txt';
    fs.writeFileSync(path.join(dir, file), g.text, 'utf8');
    const { anchorSet, ...opts } = g.options;
    const sha256 = crypto.createHash('sha256').update(g.text, 'utf8').digest('hex');
    manifest.push({ file, id: g.id, stream: g.stream, seed: g.seed, recipe: label || null, sha256, styles_sref: g.styles, stats: g.stats, options: opts });
  }
  return manifest;
}

function main() {
  const { o, rest } = parse(process.argv.slice(2));

  if (o.list) {
    if (o.list === 'encoders') for (const id of GB.ENCODER_IDS) console.log(id.padEnd(14), GB.ENCODERS[id].name.padEnd(18), GB.ENCODERS[id].kin || '', '  e.g.', GB.ENCODERS[id].fn('soil', GB.makeRng(id)));
    else if (o.list === 'families') console.log(GB.candyFamilies().join('\n'));
    else if (o.list === 'zalgo') for (const [f, d, p] of GB.zalgoLexicon()) console.log(f.padEnd(12), d.padEnd(18), p);
    else if (o.list === 'emotions') console.log(GB.EMOTIONS.join('\n'));
    else if (o.list === 'genres') console.log(GB.genreLexicon().genres.map(g => g.name).join('\n'));
    else if (o.list === 'scenes') for (const sc of GB.genreLexicon().scenes) console.log(sc.name.padEnd(30), sc.branches.join(' '));
    else if (o.list === 'recipes') for (const r of RECIPES) console.log(r.name.padEnd(24), r.note);
    return;
  }
  if (o.genres) {
    const g = GB.genres(Object.assign({}, o, { count: o.genres === true ? 12 : o.genres }));
    console.log(g.text); return;
  }
  if (o.softmax) {
    const s = GB.softmax(Object.assign({}, o));
    console.log(s.text);
    console.error('\n' + s.dist.map(d => `${(d.p * 100).toFixed(1).padStart(5)}%  ${d.name} (${d.source})`).join('\n'));
    return;
  }
  if (o.measures) { console.log(GB.measures(Object.assign({}, o, { cycles: o.cycles || 4 })).text); return; }
  if (o.encode) { console.log(GB.encode(o.encode, rest.join(' ') || 'soil', o.seed)); return; }
  if (o.reveal) { const s = fs.readFileSync(o.reveal, 'utf8'); console.log(GB.reveal(s)); console.error(JSON.stringify(GB.scan(s))); return; }
  if (o.strip) { process.stdout.write(GB.strip(fs.readFileSync(o.strip, 'utf8'))); return; }

  if (o.recipes) {
    const dir = typeof o.recipes === 'string' ? o.recipes : './library';
    const per = o.count || 6; const all = [];
    for (const rec of RECIPES) {
      const list = GB.batch(Object.assign({}, rec.options, { seed: rec.name }), per);
      all.push(...writeBursts(list, path.join(dir, rec.stream), rec.name));
    }
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ version: GB.VERSION, generated: new Date().toISOString(), bursts: all }, null, 1), 'utf8');
    console.error(`rolled ${all.length} bursts from ${RECIPES.length} recipes into ${dir}`);
    return;
  }

  const opts = Object.assign({}, o); delete opts.count; delete opts.out;
  const count = o.count || 1;
  const list = count > 1 ? GB.batch(opts, count) : [GB.generate(opts)];
  if (o.out) {
    const m = writeBursts(list, o.out, '');
    fs.writeFileSync(path.join(o.out, 'manifest.json'), JSON.stringify({ version: GB.VERSION, bursts: m }, null, 1), 'utf8');
    console.error(`wrote ${list.length} burst(s) to ${o.out}`);
  } else {
    for (const g of list) { for (const w of g.warnings || []) console.error('warning: ' + w); process.stdout.write(g.text + '\n'); console.error(`\n${g.id}  ${JSON.stringify(g.stats)}\nSTYLES sref:\n${g.styles}\n`); }
  }
}
main();
