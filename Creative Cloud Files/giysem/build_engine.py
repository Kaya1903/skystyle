#!/usr/bin/env python3
"""Builds engine_shop.js: the outfit engine for the store widget in one small file.

The app's engine is spread over many modules and brings every app language with
it (23 files). A shop page needs none of that: this script puts the needed parts
of the modules together, leaves out what engine.js never reaches (drawings, the
wardrobe's photo code, other languages) and writes one file. The rules
themselves are copied as they are; check.html compares the two engines.

Run it after changing engine.js, outfit*.js, wardrobe.js, visuals.js or colors.js:
    python3 build_engine.py
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
# In the order they are needed. The engine only ever asks for English.
MODULES = ['colors', 'visuals', 'wardrobe', 'outfit_catalog', 'outfit_variants', 'outfit', 'engine']
STUBS = """const t = (lang, key) => key;
const tx = (lang, s) => s;
const fillTemplate = (s, ctx) => (typeof s !== 'string' ? s : s.replaceAll('{t}', ctx.feelsLike).replaceAll('{w}', ctx.wind).replaceAll('{r}', ctx.rainMax));
"""
PUBLIC = ['buildOutfits', 'stylistCandidates', 'ENGINE_VERSION']
START = re.compile(r'^(?:export\s+)?(?:async\s+)?(?:const|let|var|function|class|for|if|import)\b')
WORD = re.compile(r'[A-Za-z_$][\w$]*')


def statements(src):
    """Top-level statements (the modules keep those, and only those, at column 0)."""
    out, cur = [], []
    for line in src.split('\n'):
        if line.startswith('//'):
            continue
        if START.match(line) and cur:
            out.append('\n'.join(cur)); cur = []
        if re.match(r'^\s+//', line):
            continue
        cur.append(line)
    out.append('\n'.join(cur))
    return [s for s in (x.strip('\n') for x in out) if s.strip()]


def names(st):
    m = re.match(r'(?:export\s+)?(?:async\s+)?(?:function|class)\s+([\w$]+)', st)
    if m: return [m.group(1)]
    m = re.match(r'(?:export\s+)?(?:const|let|var)\s+([\w$]+)', st)
    if m: return [m.group(1)]
    return []


def build():
    mods, digest = {}, hashlib.sha256()
    for m in MODULES:
        src = open(os.path.join(HERE, m + '.js'), encoding='utf-8').read()
        digest.update(src.encode())
        mods[m] = [(s, names(s), set(WORD.findall(s))) for s in statements(src)]
    digest.update(STUBS.encode())
    keep, need = {m: set() for m in MODULES}, {m: set() for m in MODULES}
    need['engine'] |= set(PUBLIC)
    # From the last module back: what one keeps decides what the earlier ones must give.
    for m in reversed(MODULES):
        todo = set(need[m])
        changed = True
        while changed:
            changed = False
            for i, (s, ns, words) in enumerate(mods[m]):
                if i in keep[m] or s.startswith('import'):
                    continue
                if not ns or any(n in todo for n in ns):   # code that runs by itself always stays
                    keep[m].add(i); todo |= words; changed = True
        for s, _, _ in mods[m]:
            for given, frm in re.findall(r"import\s*\{([^}]*)\}\s*from\s*'\./(\w+)\.js'", s):
                if frm in need:
                    need[frm] |= {n.strip() for n in given.split(',')} & todo
    version = digest.hexdigest()[:10]
    out = ['// Made by build_engine.py from the engine modules. Do not edit: change those and run it again.',
           f"export const BUILD = '{version}';", STUBS.rstrip()]
    for m in MODULES:
        body = [re.sub(r'^export\s+', '', mods[m][i][0]) for i in sorted(keep[m])]
        if m == 'engine':
            out += body
        else:
            give = sorted(n for n in need[m])
            out.append('const { ' + ', '.join(give) + ' } = (() => {\n' + '\n'.join(body) + '\nreturn { ' + ', '.join(give) + ' };\n})();')
    out.append('export { ' + ', '.join(PUBLIC) + ' };')
    return version, '\n'.join(out) + '\n'


if __name__ == '__main__':
    version, text = build()
    # The widget asks for exactly this version, so browsers may keep the file for good.
    wpath = os.path.join(HERE, 'widget.js')
    widget = open(wpath, encoding='utf-8').read()
    now = re.sub(r"const ENGINE_BUILD = '[^']*';", f"const ENGINE_BUILD = '{version}';", widget)
    epath = os.path.join(HERE, 'engine_shop.js')
    old = open(epath, encoding='utf-8').read() if os.path.exists(epath) else ''
    if '--check' in sys.argv:
        ok = old == text and now == widget
        print('engine_shop.js is up to date' if ok else 'engine_shop.js is OLD: run python3 build_engine.py'); sys.exit(0 if ok else 1)
    open(epath, 'w', encoding='utf-8').write(text)
    if now != widget: open(wpath, 'w', encoding='utf-8').write(now)
    print(f'engine_shop.js {version}: {len(text.encode()) // 1024} KB')
