/* The zalgo lexicon: descriptor → diacritic patterns from the Zalgo-on-Suno sessions
 * (Jan 2026), 162 patterns grouped into 20 families. Base-less marks: they ride whatever comes before them.
 * Format per line: descriptor,pattern  — families are marked with "# family".
 */
(function (g) {
  const RAW = `# ethereal
ethereal,͇͈͉͊  ̗̘̙͌  ͍͎̏͐  ̱̲̳͑
floating,͇̏͘  ̙̜͐  ͍̎̚  ̱͑͝
whisper,͉͊̕  ̘͌͠  ͎̏̚  ̲͑͘
drift,͈͉͋  ̘̙͌  ͎̏͑  ̲̳͐
shimmer,͇̏̐  ̗͌͘  ͍̎͝  ̱͑̕
mist,͇͊  ̗͌  ͍̏  ̱͑
gossamer,͉̊͐  ̙͌͘  ͎̏̕  ̳͑͝
veil,͇̏  ̘͌  ͍̎  ̲͑
wisp,͈͊  ̗͌  ͎̏  ̱͐
breath,͇͉̊  ̗̘͌  ͍͎̏  ̱̲͑
# sharp
sharp,̀́̂  ̧̨̩  ̣̤̥́  ̊̋ͅ
percussive,́̂̃  ̨̩̪  ̤̥̦́  ̊̋̌
strike,̂̃̄  ̩̪̫  ̧̥̦́  ̋̌̍
crack,̀́ͅ  ̨̧̩  ̣̤́̂  ̊̋̌
snap,́̂̊  ̧̩̪  ̤̥́̃  ̋̌ͅ
spike,̂̃̋  ̨̪̫  ̥̦́̄  ̌̍̊
puncture,̀̂̌  ̧̩̫  ̣̥́̃  ̊̍ͅ
shard,́̃̍  ̨̪̩  ̤̦́̄  ̋̊̌
blade,̂̄̊  ̩̪̫  ̧̥̦́  ̌̍̋
staccato,̀̂̋  ̨̩̪  ̣̤̥́  ̊̌̍
# dense
dense,̮̯̰̱̲̳  ̧̨̢̖̗̘  ̻̼͇͈͉  ̣̤̥̦̩
heavy,̯̰̱̲̳̹  ̨̢̖̗̘̙  ̼͇͈͉͍  ̤̥̦̩̪
thick,̰̱̲̳̹̺  ̢̖̗̘̙̜  ͇͈͉͍͎  ̥̦̩̪̫
massive,̱̲̳̹̺̻  ̖̗̘̙̜̝  ͈͉͍͎̏  ̦̩̪̫̬
weighty,̲̳̹̺̻̼  ̗̘̙̜̝̞  ͉͍͎̏͐  ̩̪̫̬̭
crushing,̳̹̺̻̼͇  ̘̙̜̝̞̟  ͍͎̏͐͑  ̪̫̬̭̮
oppressive,̹̺̻̼͇͈  ̙̜̝̞̟̠  ͎̏͐͑͒  ̫̬̭̮̯
saturated,̺̻̼͇͈͉  ̜̝̞̟̠̣  ͓̏͐͑͒  ̬̭̮̯̰
compressed,̻̼͇͈͉͍  ̝̞̟̠̣̤  ͓͔͐͑͒  ̭̮̯̰̱
gravitational,̼͇͈͉͍͎  ̞̟̠̣̤̥  ͓͔͕͑͒  ̮̯̰̱̲
# minimal
minimal,͇  ̗  ͍  ̱
sparse,̏  ̌  ̎  ͑
void,͊  ͌  ̚  ͘
empty,͐  ͝  ̕  ͠
silence,͇̏  ̗̌  ͍̎  ̱͑
space,̏͐  ̌͘  ̎̚  ͑͝
gap,͊͌  ͐͘  ̚͝  ͑̕
pause,͇͊  ̗͌  ͍̏  ̱͐
rest,̏̚  ̌͝  ̎͘  ͑̕
breath-gap,͊̏  ͌̎  ͑̚  ͐͘
# rhythmic
rhythmic,̀̀́̀  ̂̂̃̂  ̄̄̅̄  ̆̆̇̆
pulsing,͇͇͈͇  ̗̗̘̗  ͍͍͎͍  ̱̱̲̱
beating,̀́̀́  ̂̃̂̃  ̄̅̄̅  ̆̇̆̇
cycling,͇͈͇͈  ̗̘̗̘  ͍͎͍͎  ̱̲̱̲
oscillating,̀̂̀̂  ̃̄̃̄  ̅̆̅̆  ̇̈̇̈
syncopated,̀́̂̀  ̃̄̅̃  ̆̇̈̆  ̉̊̋̉
metronome,͇͈͉͇  ̗̘̙̗  ͍͎͍̏  ̱̲̳̱
drumming,̀́̂̃  ̄̅̆̇  ̈̉̊̋  ̌̍̎̏
heartbeat,͇͈͇͈  ̗̘̗̘  ͍͎͍͎  ̱̲̱̲
ticking,̀́̀́  ̂̃̂̃  ̄̅̄̅  ̆̇̆̇
# cascading
cascading,͇ ̗ ͍ ̱
falling,͇̏ ̗̌ ͍̎ ̱͑
flowing,͈͊ ̘͌ ͎̏ ̲͐
pouring,͉̊ ̙͌ ̏͐ ̳͑
streaming,͇͈ ̗̘ ͍͎ ̱̲
descending,͇̏͐ ̗̌͘ ͍̎̚ ̱͑͝
dripping,͊̏ ͌̎ ͑̚ ͐͘
waterfall,͇͈͉ ̗̘̙ ͍͎̏ ̱̲̳
rainfall,͇̏͐͊ ̗̌͌͘ ͍̎̏̚ ̱͑͐͝
avalanche,͇͈͉͍ ̗̘̙̜ ͎̏͐͑ ̱̲̳̹
# glitch
glitchy,̧̨̩̀́̂  ̣̤̥̊̋ͅ  ̨̩̀́̂̃  ̣̤̊̋̌ͅ
fractured,̧̨̩̀́̂  ̣̤̥̊̋ͅ  ̨̩̪́̂̃  ̤̥̦̋̌ͅ
stuttering,̀́̀́̂̂  ̨̨̩̩̪̪  ̣̤̣̤̥̥
corrupted,̧̨̩̀́̂̃  ̣̤̥̊̋̌ͅ  ̨̩̪́̂̃̄  ̤̥̦̋̌̍ͅ
static,̧̨̩̪̀́̂̃  ̣̤̥̦̊̋̌ͅ  ̨̩̪̫́̂̃̄  ̧̤̥̦̋̌̍ͅ
distorted,̧̨̩̪̀́̂̃  ̣̤̥̦̊̋̌̍ͅ  ̧̨̩̪̫́̂̃̄  ̧̣̤̥̦̊̋̌̍ͅ
interference,̧̨̩̪̀́̂̃̄  ̣̤̥̦̊̋̌̍ͅ  ̨̩̪̫́̂̃̄̅  ̧̤̥̦̋̌̍̎ͅ
noise,̧̨̩̪̫̀́̂̃  ̧̣̤̥̦̊̋̌̍ͅ  ̨̩̪̫̬́̂̃̄  ̧̤̥̦̭̋̌̍̎ͅ
corrupting,̧̨̩̪̫̀́̂̃̄  ̧̧̣̤̥̦̊̋̌̍̎ͅ  ̨̩̪̫̬́̂̃̄̅̆  ̧̤̥̦̭̋̌̍̎̏̇ͅ
# resonant
resonant,͇̗͍̱  ͇̗͍̱  ͇̗͍̱  ͇̗͍̱
harmonic,͇͈͉  ̗̘̙  ͍͎̏  ̱̲̳
chiming,͇̗͍̱̏̌̎͑  ͇̗͍̱̏̌̎͑  ͇̗͍̱̏̌̎͑
ringing,͇̗͍̱͊͌̚͘  ͇̗͍̱͊͌̚͘  ͇̗͍̱͊͌̚͘
singing,͇͈̗̘͍͎̱̲  ͇͈̗̘͍͎̱̲  ͇͈̗̘͍͎̱̲
humming,͇̗͍̱̏͐̌̎͑͘̚͝  ͇̗͍̱̏͐̌̎͑͘̚͝
vibrating,͇͈͉̗̘̙͍͎̱̲̳̏  ͇͈͉̗̘̙͍͎̱̲̳̏
overtone,͇͈͉̗̘̙͍͎̱̲̳͊͌̏͐͑  ͇͈͉̗̘̙͍͎̱̲̳͊͌̏͐͑
# chaotic
chaotic,̧̨̩̪̫̬̭̮̯̀́̂̃̄̅̆̇̈̉  ̧̨̣̤̥̦̩̪̊̋̌̍̎̏̐̑̒
turbulent,̧̨̩̪̫̬̭̮̯̰̱̲̳̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐
frenzied,̧̨̩̪̫̬̭̮̯̰̱̲̳̹̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐
storm,̧̨̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏
maelstrom,̧̨̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏͐͑͒
tempest,̧̨̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎͓͔͕̏͐͑͒̀́̂̃̄̅̆̇̈̉̊̋̌̍̎
# stable
stable,͇̗͍̱  ͇̗͍̱  ͇̗͍̱
anchored,͇̗͍̱̏̌̎͑  ͇̗͍̱̏̌̎͑
grounded,͇͈̗̘͍͎̱̲  ͇͈̗̘͍͎̱̲
rooted,͇̗͍̱̏͐̌̎͑͘̚͝  ͇̗͍̱̏͐̌̎͑͘̚͝
steady,͇͈͉̗̘̙͍͎̱̲̳̏  ͇͈͉̗̘̙͍͎̱̲̳̏
foundation,͇͈͉̗̘̙͍͎̱̲̳͊͌̏͐͑  ͇͈͉̗̘̙͍͎̱̲̳͊͌̏͐͑
bedrock,͇͈͉̗̘̙͍͎̱̲̳͊͌͌̏͑͘̚͝  ͇͈͉̗̘̙͍͎̱̲̳͊͌͌̏͑͘̚͝
# sacred
om-seed,́̂̃ॐ॰  ̈॰̊॰̌  ॐ́̂॰
mantra-core,͇ॐ̗ॐ͍ॐ̱ॐ  ͇ॐ̗ॐ͍ॐ̱ॐ
sacred-pulse,ॐ͇͈ॐ̗̘ॐ͍͎ॐ̱̲ॐ  ॐ͇͈ॐ̗̘ॐ͍͎ॐ̱̲ॐ
divine-breath,̀́ॐ̂॰  ̧̨ॐ̩॰  ̣̤ॐ̥́॰  ̊̋ॐͅ॰
transcendent,͇॰͈॰͉॰̗॰̘॰̙॰͍॰͎॰̏॰̱॰̲॰̳॰
celestial,ॐ͇ॐ͈ॐ͉ॐ̗ॐ̘ॐ̙ॐ͍ॐ͎ॐ̏ॐ̱ॐ̲ॐ̳ॐ
awakening,́ॐ̂ॐ̃ॐ  ̨ॐ̩ॐ̪ॐ  ̤ॐ̥ॐ̦́ॐ  ̊ॐ̋ॐ̌ॐ
nirvana,͇ॐ̏ॐ͐ॐ̗ॐ̌ॐ͘ॐ͍ॐ̎ॐ̚ॐ̱ॐ͑ॐ͝ॐ
# geometric
fibonacci,͇  ̗͈  ͍̗͈͉  ͍̗͈͉̘̙  ̱͍̗͈͉̘̙͎̏
spiral,͇ ̗͈ ͍̗͈͉ ͎͍̗͈͉̏ ̱͎͍̗͈͉̏͐
pentagram,͇̗͍̱͈  ͇̗͍̱͈  ͇̗͍̱͈  ͇̗͍̱͈  ͇̗͍̱͈
hexagram,͇̗͍̱͈͉  ͇̗͍̱͈͉  ͇̗͍̱͈͉  ͇̗͍̱͈͉  ͇̗͍̱͈͉  ͇̗͍̱͈͉
vesica,͇͈͉  ̗̘̙  ͇͈͉  ̗̘̙  ͇͈͉
mandala,͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱
torus,͇͈͉͇͈͉  ̗̘̙̗̘̙  ͍͎͍͎̏̏  ̱̲̳̱̲̳
fractal,͇͈̗͈͉̘͈͉̙͍͈͉͎̘͈͉͎̙̱͈͉̲̘͈͉̲̙̳̏
# poetic
tyger-burning,͇blake̗  ̧tyger͍  ̱burning̮  ̀bright͇
fearful,̧̨blake̩̪  ̣̤symmetrý̥̂  ̊̋̌frame̍  ͇̗dare͍
rumi-silence,͇rumi̗  ͍silence̱  ̮speaks̯  ̀loudest́
beloved,̗rumi̘  ͍wound͎  ̱light̲  ͇enters͈
ocean-drop,͇rumi͈͉  ̗drop̘̙  ͍ocean͎̏  ̱one̲̳
# meditative
meditation,͇̏͐͊  ̗̌͌͘  ͍̎̏̚  ̱͑͐͝
zazen,͇  ̗  ͍  ̱
shikantaza,͇̏  ̗̌  ͍̎  ̱͑
vipassana,͇͈͉  ̗̘̙  ͍͎̏  ̱̲̳
dhyana,͇̏͐  ̗̌͘  ͍̎̚  ̱͑͝
jhana,͇͈͉͍  ̗̘̙̜  ͎̏͐͑  ̱̲̳̹
satori,͇̗͍̱  ̏̌̎͑
kensho,͇̗͍̱̏̌̎͑
# crystalline
crystalline,͇̗̱͈͉̘͍͎̲̳̏  ͇̗̱͈͉̘͍͎̲̳̏
prismatic,͇̗͍̱̏͌͑͐  ͇̗͍̱̏͌͑͐  ͇̗͍̱̏͌͑͐
refracting,͇̗͍̱͈͉̘͍͎̲̏͐  ͇̗͍̱͈͉̘͍͎̲̏͐
diamond,͇͈͉̗̘̙͍͎̱̲̳̏͑͐͊͌̚͘͝  ͇͈͉̗̘̙͍͎̱̲̳̏͑͐͊͌̚͘͝
lattice,͇̗͍̱  ͇̗͍̱  ͇̗͍̱  ͇̗͍̱
faceted,͇̗͍͇̗͍͇̗͍͇̗͍͇̗͍͇̗͍
luminous,͇͈͉̗̘̙͍͎̱̲̳͊͌͐͌̏͐͑͐͘̚͝͝  ͇͈͉̗̘̙͍͎̱̲̳͊͌͐͌̏͐͑͐͘̚͝͝
# quantum
quantum,̧̨̩͇̗͍̱̣̤͈̥͉̀́̂̊̋ͅ  ̧̨̩͇̗͍̱̣̤͈̥͉̀́̂̊̋ͅ
superposition,͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱
entangled,͇̗̱͈͉̘͍͎̲̳͇̗̱͈͉̘͍͎̲̳̏̏
collapse,͇͈͉͊͌͐  ̗̘̙͌͘͝  ͍͎̏͐̚  ̱̲̳͑͐͝
observer,͇̏͐͊͌  ̗̌͌͘͝  ͍̎̏͐̚  ̱͑͐͑͝
uncertainty,͇̗͍̱͈͉̘͍͎̲̏  ͇̗͍̱͈͉̘͍͎̲̏  ͇̗͍̱͈͉̘͍͎̲̏
planck,͇  ̗  ͍  ̱  ͇  ̗  ͍  ̱
# cosmic
cosmic,͇͈͉̗̘̙͓͍͎͔̱̲̳͔͕͊͌͐͑͒͌͒̏͐̓͑͐͘̚͝͝
nebula,͇͈͉̗̘̙͍͎̱̲̳͊͌͌̏͑͘̚͝  ͇͈͉̗̘̙͍͎̱̲̳͊͌͌̏͑͘̚͝
supernova,̧̨̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏͐
singularity,͇  ̗  ͍  ̱
event-horizon,͇͈͉͍͎̗̘̙̜̝̱̲̳̹̺̏͐͑͒  ͇͈͉͍͎̗̘̙̜̝̱̲̳̹̺̏͐͑͒
wormhole,͇͈͉̗̘̙͍͎̱̲̳͇͈͉̗̘̙͍͎̱̲̳̏̏
multiverse,͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱
# liminal
liminal,͇̗͍̱̏͐̌̎͑͘̚͝  ͇̗͍̱̏͐̌̎͑͘̚͝
threshold,͇̗͍̱  ͇̗͍̱
portal,͇̗͍̱͈͉  ͇̗͍̱͈͉  ͇̗͍̱͈͉
gateway,͇͈͉̗̘̙͍͎̱̲̳̏  ͇͈͉̗̘̙͍͎̱̲̳̏
between,͇  ̗  ͍  ̱  ͈  ̘  ͎  ̲
veil-thin,͇̏  ̗̌  ͍̎  ̱͑  ͊  ͌  ̚  ͘
crossroads,͇̗͍̱  ͈̘͎̲  ͉̙̳̏
membrane,͇͈͉̗̘̙͍͎̱̲̳͊͌͌̏͑͘̚͝
# neural
synaptic,̀́̂  ̀́̂  ̀́̂  ̀́̂  ̀́̂
neuronal,͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱͇̗͍̱
dendritic,͇͈͉͇͈͉͇͈͉͇͈͉͇͈͉
axonal,͇̗͍̱  ͇̗͍̱  ͇̗͍̱
myelin,͇̗͍̱͈͉̘͍͎̲̏  ͇̗͍̱͈͉̘͍͎̲̏
matrix,͇̗͍̱͈͉̘̙͍͎̱̲̳̏  ͇̗͍̱͈͉̘̙͍͎̱̲̳̏  ͇̗͍̱͈͉̘̙͍͎̱̲̳̏
# complexity
emergence,͇̗͍̱͈͉̘  ͇̗͍̱͈͉̘  ͇̗͍̱͈͉̘
holographic,͇̗͍̱͈͉̘̙͍͎̱̲̳͇̗͍̱͈͉̘̙͍͎̱̲̳͇̗͍̱͈͉̘̙͍͎̱̲̳̏̏̏
strange-attractor,͇̗͍̱͈͉͇̗͍̱͈͉͇̗͍̱͈͉͇̗͍̱͈͉
butterfly,͇͈͉  ̗̘̙  ͍͎̏  ̱̲̳  ͇͈͉  ̗̘̙
phase-transition,͇̗͍̱͇̗͍̱͇̗͍̱  ͇̗͍̱͇̗͍̱͇̗͍̱
bifurcation,͇̗͍̱  ͇̗͍̱  ͇̗͍̱  ͇̗͍̱
edge-chaos,̧̨̩̪̫̬͇̗͍̱̭̮̯̀́̂̃̄̅̆̇̈̉  ̧̨͇̗͍̱̣̤̥̦̩̪̊̋̌̍̎̏̐̑̒
tipping-point,͇̗͍̱  ͇̗͍̱`;
  const rows = []; let fam = '';
  for (const line of RAW.split('\n')) {
    if (line.startsWith('# ')) { fam = line.slice(2).trim(); continue; }
    const i = line.indexOf(',');
    if (i > 0) rows.push([fam, line.slice(0, i), line.slice(i + 1)]);
  }
  g.GLYPH_BURST_ZALGO = rows;
  if (typeof module !== 'undefined') module.exports = rows;
})(typeof globalThis !== 'undefined' ? globalThis : this);
