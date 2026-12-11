"""Replace literal invisible characters in source files with \\uXXXX escapes (same runtime strings)."""
import re, sys
BAD = re.compile('[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u3164\u2800\uFFA0\u115F\u1160]')
for p in sys.argv[1:]:
    t = open(p, encoding='utf-8').read()
    n = len(BAD.findall(t))
    if n:
        open(p, 'w', encoding='utf-8').write(BAD.sub(lambda m: '\\u%04X' % ord(m.group()), t))
    print(f'{p}: {n} escaped')
