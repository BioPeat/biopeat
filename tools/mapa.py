#!/usr/bin/env python3
"""Regenera MAPA_DEL_CODIGO.md a partir de index.html (no editar el mapa a mano).
Uso: python tools/mapa.py
"""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / 'index.html').read_text(encoding='utf-8')
app_p = ROOT / 'assets' / 'app.js'
js_src = app_p.read_text(encoding='utf-8')
extra_src = (ROOT / 'assets' / 'extra.js').read_text(encoding='utf-8')
lines = js_src.split('\n')
ver = re.search(r"APP_VERSION='(v\d+)'", js_src).group(1)
rev = re.search(r"APP_REVISION=(\d+)", js_src).group(1)
out = [f'# MAPA DEL CÓDIGO · BioPeat {ver} (revisión de datos {rev})', '',
       'Generado con `python tools/mapa.py`. No lo edites a mano. Las líneas son orientativas: busca siempre por nombre.', '',
       f'Arquitectura modular: `index.html` ({len(html)//1024} KB), `assets/styles.css`, `assets/data.js`, `assets/app.js` ({len(js_src)//1024} KB, lo justo para pintar «Hoy»), `assets/extra.js` ({len(extra_src)//1024} KB, el resto; se carga justo después) y `assets/i18n-en.js`.', '',
       '## Secciones de la página (id)', '']
for m in re.finditer(r'<section([^>]*)>', html):
    a = m.group(1)
    sid = re.search(r'id="([^"]+)"', a); lab = re.search(r'aria-label="([^"]+)"', a)
    if sid: out.append(f'- `#{sid.group(1)}`' + (f' — {lab.group(1)}' if lab else ''))
out += ['', '## assets/app.js: funciones (en orden)', '']
pending = ''
lines = [(i, l) for i, l in enumerate(lines)] + [(-1, '')] + list(enumerate(extra_src.split('\n')))
for i, l in lines:
    if i < 0:
        out += ['', '## assets/extra.js: funciones (en orden)', '']; continue
    l = l.strip()
    if l.startswith('// ====='):
        out += ['', '### ' + l.strip('/ =').strip(), '']; pending = ''; continue
    if l.startswith('//'):
        pending = l[2:].strip(); continue
    m = re.match(r'(?:async\s+)?function\s+([\w$]+)\s*\(([^)]*)\)', l) or re.match(r'const\s+([A-Z][A-Z0-9_]+)\s*=', l)
    if m:
        name = m.group(1); args = m.group(2) if m.lastindex and m.lastindex >= 2 else None
        sig = f'`{name}({args})`' if args is not None else f'constante `{name}`'
        out.append(f'- L{i+1} {sig}' + (f' — {pending}' if pending else ''))
    pending = ''
(ROOT / 'MAPA_DEL_CODIGO.md').write_text('\n'.join(out) + '\n', encoding='utf-8')
print('MAPA_DEL_CODIGO.md actualizado:', len(out), 'líneas')
