"""Pack the Suno Master Guide (Aug 2026) text files into canon.js for the buffet.

Usage: python3 -I tools/pack_guide.py <softmax-sigils.txt> <reggae-styles.txt> <out.js>

- Soft-max themes ("# --- NAME ---" + one line of [token] brackets), the spectrum line,
  the bold "Colors++" and "Archangels Hymnfire" lines (kept as snippets).
- Sigil measure sets ("# --- SET X ---" + one line of 5 brackets) and the M6 fade.
- Style entries in all three layouts the guide uses: "N. Name" + "[tags]" on the next line,
  "N. Name [tags]" on one line, and "N. Name" + "* [Tags]: ..." + "* The Vibe: ...".
Zero-width tails on style names are stripped (they decode to noise); the entry records that
the original had one, so nothing invisible ships in the repo.
"""
import json, re, sys

ZW = re.compile('[\u200B\u200C\u200D\u2060\uFEFF]')
AFF = {  # emotion affinities I assigned to the guide's own soft-max themes
    'SPECTRUM': {'joy': .5, 'awe': .4},
    'PATINA & METAL': {'nostalgia': .5, 'grief': .3, 'awe': .3},
    'RAIN & SKIN': {'tenderness': .6, 'longing': .5, 'calm': .4},
    'LIGHT THROUGH MATTER': {'awe': .7, 'calm': .5},
    'BOTANICAL DECAY': {'grief': .5, 'nostalgia': .4, 'calm': .3},
    'WATER STATES': {'calm': .6, 'awe': .4},
    'FABRIC & TOUCH': {'tenderness': .7, 'calm': .4},
    'URBAN NIGHT': {'longing': .6, 'unease': .4, 'defiance': .3},
    'SYNESTHESIA CORE': {'awe': .4, 'mischief': .4, 'ecstasy': .4},
    'TIME OF DAY': {'longing': .5, 'calm': .5, 'nostalgia': .4},
    'VOID & NEGATIVE SPACE': {'calm': .5, 'grief': .4, 'dread': .3, 'awe': .3},
    'FIRE & ASH': {'grief': .4, 'ecstasy': .4, 'defiance': .4, 'awe': .3},
    'DEEP OCEAN': {'awe': .7, 'dread': .4, 'calm': .3},
}
SECTIONS = [('Soft-Max Reggae Styles', 'Soft-Max Reggae Styles'), ('Dark Reggae Branch', 'Dark Reggae Branch'),
            ('Novel Syncretic Styles', 'Art Direction'), ('Soft-Max Genre Blueprint', 'Genre Blueprint')]


def brackets(line):
    return [t.strip() for t in re.findall(r'\[([^\]]+)\]', line) if t.strip()]


def pack_softmax(text):
    themes, snippets, measures, fade = [], [], [], None
    lines = text.splitlines()
    mode, pending = 'softmax', None
    for i, raw in enumerate(lines):
        line = raw.strip()
        if not line:
            continue
        if line.startswith('# SIGIL MEASURES'):
            mode = 'sigil'
            continue
        if line.startswith('#'):
            m = re.match(r'#\s*---\s*(.+?)\s*---', line)
            if m:
                pending = m.group(1)
            elif 'Colors++' in line:
                pending = 'COLORS++ (bold)'
            elif 'Archangels Hymnfire' in line:
                pending = 'ARCHANGELS HYMNFIRE'
            else:
                pending = None
            continue
        toks = brackets(line)
        if not toks:
            continue
        if pending is None and toks[0] == 'red':
            themes.append({'name': 'SPECTRUM', 'tokens': toks, 'aff': AFF['SPECTRUM'], 'source': 'guide'})
        elif pending in ('COLORS++ (bold)', 'ARCHANGELS HYMNFIRE'):
            snippets.append({'name': pending.title(), 'text': line})
        elif mode == 'sigil' and pending:
            if 'LOOP UNIT' in pending:
                pass
            elif 'FADE' in pending:
                fade = '[' + toks[0] + ']'
            else:
                measures.append({'name': pending.title(), 'cycle': ['[' + t + ']' for t in toks]})
        elif pending:
            themes.append({'name': pending, 'tokens': toks, 'aff': AFF.get(pending, {'calm': .3}), 'source': 'guide'})
        pending = None
    return themes, snippets, measures, fade


def pack_styles(text):
    styles, seen, section = [], set(), 'Soft-Max Reggae Styles'
    lines = text.splitlines()

    def add(num, name, tags, vibe=None):
        tail = bool(ZW.search(name))
        name = ZW.split(name)[0].strip().rstrip('*').strip()
        tags = ZW.sub('', tags).strip().rstrip('}').strip()
        key = name.lower()
        if not name or not tags or key in seen:
            return
        seen.add(key)
        styles.append({'n': int(num), 'name': name, 'tags': tags, 'vibe': vibe, 'section': section, 'zwTail': tail})

    i = 0
    while i < len(lines):
        line = lines[i].strip()
        for needle, label in SECTIONS:
            if needle in line and not re.match(r'^\*?\s*\d+\.', line):
                section = label
        # run-on paste of several entries on one line
        runon = re.findall(r'(\d+)\.\s+([^\[\]\d][^\[\]]*?)\s*\[([^\]]+)\]', line)
        if len(runon) > 1:
            for num, name, tags in runon:
                add(num, name, tags)
            i += 1
            continue
        m = re.match(r'^\*?\s*(\d+)\.\s+(.+)$', line)
        if m:
            num, rest = m.group(1), m.group(2)
            inline = re.match(r'^(.*?)\s*\[(.+)\]\s*$', rest)
            if inline:
                add(num, inline.group(1), inline.group(2))
            else:
                j = i + 1
                while j < len(lines) and not lines[j].strip():
                    j += 1
                nxt = lines[j].strip() if j < len(lines) else ''
                if nxt.startswith('['):
                    add(num, rest, nxt.strip('[]'))
                    i = j
                elif nxt.startswith('* [Tags]:'):
                    tags = nxt.split(':', 1)[1].strip().rstrip('.')
                    vibe = None
                    if j + 1 < len(lines) and lines[j + 1].strip().startswith('* The Vibe:'):
                        vibe = lines[j + 1].strip().split(':', 1)[1].strip()
                        j += 1
                    add(num, rest, tags, vibe)
                    i = j
        i += 1
    return styles


def main(a, b, out):
    themes, snippets, measures, fade = pack_softmax(open(a, encoding='utf-8').read())
    styles = pack_styles(open(b, encoding='utf-8').read())
    data = {'source': 'Suno Master Guide, Aug 2026 (Farmer Skot)', 'themes': themes, 'snippets': snippets,
            'measures': measures, 'fade': fade, 'styles': styles}
    js = ('/* generated by tools/pack_guide.py from the Suno Master Guide — do not edit */\n'
          '(function(g){g.GLYPH_BURST_CANON=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) +
          ';if(typeof module!=="undefined")module.exports=g.GLYPH_BURST_CANON;})(typeof globalThis!=="undefined"?globalThis:this);\n')
    assert not ZW.search(js.replace('\\u200b', '')), 'zero-width character left in canon'
    open(out, 'w', encoding='utf-8').write(js)
    print(f'{len(themes)} themes, {len(snippets)} snippets, {len(measures)} measure sets, fade={fade}, '
          f'{len(styles)} styles ({sum(s["zwTail"] for s in styles)} had zero-width tails), {len(js.encode())} bytes')
    from collections import Counter
    print(Counter(s['section'] for s in styles))


if __name__ == '__main__':
    main(*sys.argv[1:4])
