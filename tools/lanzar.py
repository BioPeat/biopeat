"""Lanza BioPeat para todo el mundo. Hasta que se ejecuta, los cambios viven en la rama «rediseno» y nadie los ve.
  python tools/lanzar.py          enseña qué hay pendiente de lanzar (no toca nada)
  python tools/lanzar.py --cierre  pone el candado que impide subir a main por descuido
  python tools/lanzar.py 1.1      prueba todo y lo publica como BioPeat 1.1. SOLO cuando Diego lo pida.
  Si el Worker ha cambiado, se despliega antes y se añade --worker-listo."""
import os, re, subprocess, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
R = Path(__file__).resolve().parent.parent
RAMA = 'rediseno'
CANDADO = '''#!/bin/sh
# BioPeat: main es lo que ve todo el mundo. Solo se sube con tools/lanzar.py, cuando Diego lo pide.
while read local lsha remoto rsha; do
  if [ "$remoto" = "refs/heads/main" ] && [ "$BIOPEAT_LANZAR" != "1" ]; then
    echo "Parado: esto publicaria la app para todo el mundo. Usa python tools/lanzar.py <version> cuando Diego lo pida." >&2
    exit 1
  fi
done
exit 0
'''


def git(*a, ok=True, env=None):
    r = subprocess.run(['git', *a], cwd=R, capture_output=True, text=True, encoding='utf-8', env=env)
    if ok and r.returncode:
        sys.exit('Git ha fallado (' + ' '.join(a) + '):\n' + r.stderr.strip())
    return r.stdout.strip()


def datos(js):
    pub = re.search(r"APP_PUBLIC='([\d.]+)'", js)
    return int(re.search(r"APP_VERSION='v(\d+)'", js)[1]), pub[1] if pub else ''


def cierre():
    f = Path(git('rev-parse', '--path-format=absolute', '--git-common-dir')) / 'hooks' / 'pre-push'
    if f.exists() and 'BIOPEAT_LANZAR' not in f.read_text(encoding='utf-8'):
        sys.exit(f'Ya hay otro candado en {f}: no lo toco.')
    f.parent.mkdir(exist_ok=True)
    f.write_text(CANDADO, encoding='utf-8', newline='\n')


def cambia(f, pares):
    t = (R / f).read_bytes().decode('utf-8')
    for a, b in pares:
        if a not in t:
            sys.exit(f'No encuentro en {f}: {a}')
        t = t.replace(a, b)
    (R / f).write_bytes(t.encode('utf-8'))


def corre(*a):
    print('·', ' '.join(a), flush=True)
    if subprocess.run([sys.executable, *a], cwd=R, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'}).returncode:
        sys.exit('No se ha lanzado nada: falla ' + a[0])


def main():
    args = sys.argv[1:]
    cierre()
    if '--cierre' in args:
        print('Candado puesto: main solo se sube con tools/lanzar.py')
        return
    git('fetch', '-q', 'origin')
    js = (R / 'assets/app.js').read_text(encoding='utf-8')
    n, pub = datos(js)
    fuera, pub_fuera = datos(git('show', 'origin/main:assets/app.js'))
    log = [m for m in re.findall(r'^\s*v(\d+) · [^·]+ · (.+)$', js, re.M) if int(m[0]) > fuera]
    print(f'Publicado: BioPeat {pub_fuera or "(sin número)"} (v{fuera}) · En preparación: v{n}')
    for v, t in log:
        print(f'  - v{v}: {t}')
    web = git('diff', '--stat', 'origin/main', '--', 'inicio.html', 'assets/web')
    if web:
        print('  - Web de inicio y vídeo:\n   ', web.replace('\n', '\n    '))
    nueva = next((a for a in args if re.fullmatch(r'\d+\.\d+(\.\d+)?', a)), None)
    if not nueva:
        return
    if git('branch', '--show-current') != RAMA:
        sys.exit(f'Se lanza desde la rama {RAMA}.')
    if git('status', '--porcelain', '--untracked-files=no'):
        sys.exit('Hay cambios sin guardar en Git.')
    if git('merge-base', 'HEAD', 'origin/main') != git('rev-parse', 'origin/main'):
        sys.exit('main tiene cambios que aquí faltan: tráelos antes con git merge origin/main.')
    num = lambda s: [int(x) for x in s.split('.')]
    if pub_fuera and num(nueva) <= num(pub_fuera):
        sys.exit(f'Ya está publicada la {pub_fuera}: la nueva tiene que ser mayor.')
    if git('diff', '--name-only', 'origin/main', '--', 'cloudflare') and '--worker-listo' not in args:
        sys.exit('El Worker o la base de datos han cambiado: despliégalos antes y repite con --worker-listo.')
    v, w = str(n), str(n + 1)
    if pub != nueva or n == fuera:
        cambia('assets/app.js', [(f"APP_VERSION='v{v}'", f"APP_VERSION='v{w}'"), (f"APP_PUBLIC='{pub}'", f"APP_PUBLIC='{nueva}'"),
                                 (f'\n   v{v} · ', f'\n   v{w} · Lanzamiento · Sale BioPeat {nueva} para todo el mundo.\n   v{v} · ')])
        cambia('assets/extra.js', [(f"extraLoaded('v{v}')", f"extraLoaded('v{w}')")])
        cambia('index.html', [(f'?v={v}', f'?v={w}')])
        cambia('sw.js', [(f'?v={v}', f'?v={w}'), (f'biopeat-v{v}', f'biopeat-v{w}')])
    if pub != nueva:
        cambia('inicio.html', [(f'data-ver="1">{pub}<', f'data-ver="1">{nueva}<')])
        w = (R / 'inicio.html').read_bytes().decode('utf-8')
        w = w.replace('>Primera versión oficial<', '>Versión nueva<').replace('>First official release<', '>New version<')
        (R / 'inicio.html').write_bytes(w.encode('utf-8'))
    for a in (['tools/sincronizar_version.py'], ['tools/mapa.py'], ['tools/security_check.py'], ['tests/smoke.py']):
        corre(*a)
    if git('status', '--porcelain', '--untracked-files=no'):
        git('commit', '-qam', f'BioPeat {nueva}')
    git('tag', '-f', f'v{nueva}')
    env = {**os.environ, 'BIOPEAT_LANZAR': '1'}
    git('push', '-q', 'origin', RAMA, env=env)
    git('push', '-q', 'origin', f'{RAMA}:main', env=env)
    git('push', '-q', 'origin', f'v{nueva}', env=env)
    print(f'BioPeat {nueva} publicada. Tarda 1-2 minutos en llegar: comprueba la app oficial.')


if __name__ == '__main__':
    main()