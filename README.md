# Glyph Burst Library

A buffet of generated copypasta for Suno's four boxes: title, styles, exclude styles and lyrics. Every generator is seeded, so the same seed and settings always give the same output, and every lyric burst lands exactly on its character budget.

It is built for Farmer Skot's practice and draws on the Vibe Candy Grimoire, the zalgo lexicon from the Zalgo-on-Suno sessions, the Suno Master Guide (Aug 2026), the Digital Resonance Phrasebook, Echolect, and the two-solver notes on how Suno reads its windows. These are working hypotheses, not documented Suno behavior.

```
glyph-burst/
  forge.html          the buffet: every dish and the Suno tray in one offline page
  index.js            require('./index.js') → the whole engine
  glyphburst.js       core: seeded RNG, budgets, the original seven streams, plugin API
  buffet.js           plugin: genre generator, emotional soft-max, sigil measures
  lexicon-genre.js    110 genres, 95 scenes, 9 branches (no artist names)
  lexicon-softmax.js  52 soft-max themes × 20 tokens, scored on 12 emotions
  canon.js            optional, not in the repo: your private Master Guide pack (see below)
  candy.js            the Vibe Candy encyclopedia (202 flavors, 2,933 chips)
  zalgo-lexicon.js    162 descriptor → diacritic patterns in 20 families
  cli.js, recipes.js  command line and the recipe book
  test/               budget, determinism, ID, encoder round-trip and library tests (npm test)
  tools/              the scripts that build candy.js and canon.js from their sources
  library/            manifest.json (124 bursts from 31 recipes, each with its SHA-256),
                      two 100-entry genre lists, styles-srefs.txt
```

## The buffet

Open `forge.html`. Pick a dish, serve it, and send each card to the box it belongs in. The tray on the right is shaped like Suno's form. Each box has a live counter against Suno's limits: 100 for the title, 1000 for styles, 1000 for exclude and 5000 for lyrics. A switch sets the older 80/200/3000 limits. When a card won't fit, it is trimmed at the last clean boundary (a line, a bracket or a comma) and you're told how much was left out. **Repeat lyrics to fill** repeats what's in the lyrics box up to the limit, the "repeat block to fill 5000 chars" move. **Copy as prompt sheet** copies all four boxes in the `::in_title_box:: """…"""` format. Trays can be saved in the browser.

| dish | serves | best in |
|---|---|---|
| **Genres** | unhinged genre collisions: a genre crashed into another genre or into a scene from somewhere music does not belong. Four forms: guide entry, entry with a vibe line, arrangement card, protocol | Styles (tags), Title (name), Lyrics (whole lists) |
| **Soft-max** | emotional soft-max token blocks, with the theme distribution drawn as bars | Lyrics, Styles |
| **Story pasta** | a song-shaped story told mostly in brackets | Lyrics |
| **Steg-ZWS** | invisible noise on a rhythm grid (no message, noise only) | Lyrics |
| **Encoded** | your words through 29 real encoders, plus an encoder lab | Lyrics, Styles |
| **Vibe Candy** | chips from the encyclopedia | Lyrics, Styles |
| **Ghost marks** | zalgo lexicon patterns | Styles, Lyrics |
| **Sigils** | multi-script glyph-words and made-up words | Lyrics |
| **Measures** | five-bracket sigil measures: Master Guide sets A–F or generated, with the M6 fade and a header at char 0 | Lyrics |
| **Chimera** | all of it woven | Lyrics |
| **Style refs** | tiny base-less mark clusters (a MidJourney-style `--sref` for Suno) | Styles |
| **Master Guide** | your own entries and snippets, as written, searchable by section (only when canon.js is present) | anywhere |

## The genre generator

Each entry has a genre, then either a second genre (fusion) or a scene, sometimes a third genre, and a **branch** that sets its mood: `dark`, `gentle`, `cosmic`, `earth`, `scholarly`, `sacred`, `retro`, `absurd` or `mundane`. Names come in the shapes your guide uses: `Reggae Car Wash`, `Car Wash Reggae`, `Funeral Reggae, Parking Garage Skank`, `Reggae Self-Storage Unit (Doom)`, `Space-Disco Klezmer Punk`. The tags only describe the parts the name uses. **Anchor** a genre (`--anchor reggae`) and every entry is some kind of it, like your reggae list.

```
1. Reggae Library Window Seat (Annotated)
* [Tags]: Reggae library window seat, bubble organ, round bass, one-drop drums, riddim, 1970s, dust light, cardigan, radiator, page turn, quiet, rain on glass, chalkboard, 69 BPM, 5/4.
* The Vibe: A reader lost in chapter nine in a window seat, the round bass deriving in triplicate, with a footnote longer than the song.
```

The banks describe sounds and never name real artists or bands. Suno filters artist names, and a description carries further than a name. Entries in the Master Guide canon are kept exactly as written, so some of them do name artists.

## The emotional soft-max

Every theme has affinities on twelve emotions: longing, tenderness, joy, awe, calm, grief, dread, unease, defiance, nostalgia, mischief and ecstasy. Pick a blend (`longing:1 nostalgia:.6`). Each theme is scored against the blend, the scores are standardized, and a softmax with a **temperature** turns them into probabilities. Tokens are then sampled from those probabilities:

- **T ≈ 0.15:** one or two themes take over (`ATTIC HEIRLOOMS 59%, LETTERS & PAPER 27%`)
- **T ≈ 0.5:** a handful of themes share the block
- **T ≥ 2:** a wide spread across dozens of themes

The 52 themes in `lexicon-softmax.js` are new. If you build the optional canon pack, the 13 soft-max themes from the Master Guide join them, each with emotion weights I assigned, and the `source` setting picks either set or both. Formats: `[a][b][c]`, `[a] [b] [c]`, `[a 0.31]` (with probabilities), caps and bold letters. Bold letters collapse to plain letters if anything along the way applies NFKC normalization.

## The original seven streams

`zws`, `ascii`, `pasta`, `candy`, `zalgo`, `sigil` and `chimera` work as in 1.0. See `node cli.js --list recipes` and the settings table in `glyphburst.js` (`DEFAULTS`).

## Command line

```sh
node cli.js --genres 100 --anchor reggae --branch dark            # a style list in guide format
node cli.js --genres 20 --form vibe | card | protocol | styles | mixed
node cli.js --softmax --emotions "longing:1 nostalgia:.6" --temperature 0.3 --block 12
node cli.js --stream softmax --emotions grief,tenderness          # a 5000-character soft-max burst
node cli.js --measures --set A --fade
node cli.js --stream measures --header "Interstellar Reggae, Pulsar Clock Skank" --fade true
node cli.js --stream pasta --seed barnlight                         # any stream, one burst
npm run library                                                     # write every burst in the manifest to library/<stream>/
node cli.js --list encoders | families | zalgo | emotions | genres | scenes | recipes
```

Unknown settings are reported as warnings instead of being ignored silently.

## As a library, and writing your own stream

```js
const GB = require('./index.js');
GB.genres({ seed: 'night', count: 12, anchor: 'dub', branch: 'gentle', form: 'vibe' }).text;
GB.softmax({ seed: 'rain', emotions: 'awe:1 calm:.5', temperature: 0.4 }).dist;  // theme probabilities
GB.generate({ stream: 'chimera', seed: 'potato-cry' });                            // { id, text, styles, stats, warnings }

GB.registerStream('mystream', (rng, options, budget, internals) => {
  while (budget.add('[' + rng.pick(['ooh', 'aah']) + ']')) {}
  internals.tailFill(budget, null, ' ', options.exact);
}, { myOption: 1 });
```

## The Master Guide canon pack (optional, private)

The Suno Master Guide is private, so its style entries, soft-max themes and sigil sets A–F are not in this repo. To use them, put the two guide text files in `guide/` as `softmax-sigils.txt` and `reggae-styles.txt`, then run `npm run canon`. This writes `canon.js`, which git ignores. `forge.html` and the CLI pick it up automatically: the Master Guide dish appears, Measures offers sets A–F, and the soft-max can draw on the guide's themes. Zero-width tails on some guide style names decode to noise and are stripped when packing; those entries are flagged `zwTail`.

With canon.js present, bursts that draw on it (soft-max with `source: 'all'`, measures with `set: ''`) come out differently from the public manifest, so `npm test` is meant to run without it.

## Library

`library/manifest.json` records every burst as its recipe, seed, settings, ID and SHA-256. The burst files themselves are full of invisible and combining characters that make diffs unreadable, so they aren't committed. `npm run library` writes them, and `npm test` checks that every one regenerates to the same hash.

## Promises and caveats

- **Reproducible:** the ID and the random seed are built from *every* setting, so different settings can't share an ID (1.0 had this bug for two settings). Any change that alters output for the same seed bumps the version, and 1.1 outputs differ from 1.0 outputs for that reason.
- **Counting:** budgets count UTF-16 units, the safe choice. A 5000-unit burst is never more than 5000 code points.
- **Invisible characters:** the zws stream is noise. Nothing is encoded in it, and `--reveal` / `--strip` show or remove the invisible layer. No file in this repo hides invisible characters except where the README says a stream produces them.
- **Normalization:** six encoders (fraktur, script, double-struck, fullwidth, circled, zalgo wafer) and the bold soft-max format change under NFKC. Candy and sigil bursts can grow past the budget if something normalizes them first.
- **Not for content farming:** this is an instrument for experiments, not a way to mass-produce uploads.

Code and data are GPL-3.0 (see LICENSE), matching the Vibe Candy Grimoire it bundles. Vibe Candy and the zalgo lexicon © Farmer Skot.
