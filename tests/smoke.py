#!/usr/bin/env python3
"""Prueba completa de BioPeat en un navegador real (Chromium sin ventana).

Uso (desde la raíz del repositorio):
    pip install playwright && python -m playwright install --with-deps chromium
    python tests/smoke.py                 (todo, en bloques paralelos)
    python tests/smoke.py --parte base    (un solo bloque)

Termina con «TODO OK» (código 0) o con la lista de fallos (código 1).
No necesita internet: la IA se simula. Usa tests/datos_prueba.json (datos inventados, formato antiguo v29).
"""
import asyncio, functools, http.server, json, os, re, sys, threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIXTURE = ROOT / 'tests' / 'datos_prueba.json'
DAY = '2026-10-14'          # miércoles con comidas en los datos de prueba
NOW = '2026-10-14T13:00:00'
FAILS = []

def fail(msg):
    FAILS.append(msg)
    print('  ✗', msg)

def ok(msg):
    print('  ✓', msg)

# ---------- 1. Comprobaciones estáticas (sin navegador) ----------
ALLOWED = {'index.html', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
           'AGENTS.md', 'CLAUDE.md', 'CONTEXTO_BIOPEAT.md', 'MAPA_DEL_CODIGO.md', 'README.md', 'tools/sincronizar_version.py',
           'tools/security_check.py', 'tests/smoke.py', 'tests/datos_prueba.json', 'tools/mapa.py',
           '.github/workflows/check.yml', '.github/dependabot.yml', '.gitignore',
           '.agents/skills/revisar-sugerencias/SKILL.md',
           'cloudflare/schema.sql', 'cloudflare/config.json', 'cloudflare/worker.js',
           'inicio.html', 'privacy.html', 'terms.html', 'tiktok-studio.html',
           'tiktokyW0KYnBXq0JNMcgjYiC3ABTl98vuT74G.txt',
           'assets/styles.css', 'assets/data.js', 'assets/app.js', 'assets/extra.js', 'assets/gluco.js', 'assets/i18n-en.js',
           'assets/web/RedHatDisplay.woff2', 'assets/web/RedHatText.woff2',
           'assets/web/ray-peat.js', 'assets/web/demo-es.mp4', 'assets/web/demo-en.mp4', 'assets/web/demo-es.webp', 'assets/web/demo-en.webp', 'assets/web/mini.mp4', 'assets/web/mini.webp',
           'assets/pluma/biopeat-pluma.apk'}

def static_checks():
    print('1. Comprobaciones del código')
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    css_p = ROOT / 'assets' / 'styles.css'
    data_p = ROOT / 'assets' / 'data.js'
    app_p = ROOT / 'assets' / 'app.js'
    i18n_p = ROOT / 'assets' / 'i18n-en.js'
    extra_p = ROOT / 'assets' / 'extra.js'
    if not (css_p.exists() and data_p.exists() and app_p.exists() and extra_p.exists() and i18n_p.exists()):
        fail('Falta alguno de los archivos modulares en assets/')
        return
    js = data_p.read_text(encoding='utf-8') + '\n' + app_p.read_text(encoding='utf-8') + '\n' + extra_p.read_text(encoding='utf-8') + '\n' + (ROOT / 'assets' / 'gluco.js').read_text(encoding='utf-8')
    page = html
    ids = set(re.findall(r'id="([^"$]+)"', page)) | set(re.findall(r'id="([^"$]+)"', js)) | set(re.findall(r"\.id\s*=\s*'([^']+)'", js))
    used = set(re.findall(r"\$\('([^']+)'\)", js))
    missing = sorted(u for u in used if u not in ids)
    fail('IDs usados en el JS que no existen en el HTML: ' + ', '.join(missing)) if missing else ok('Todos los $(id) existen')
    names = re.findall(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(', js)
    dups = sorted({n for n in names if names.count(n) > 1})
    fail('Funciones definidas dos veces: ' + ', '.join(dups)) if dups else ok('Ninguna función duplicada')
    if re.search(r'\balert\(', js): fail('Hay alert(): usa toast()')
    extra = [m for m in re.findall(r'<script([^>]*)>([\s\S]*?)</script>', html) if len(m[1]) > 800 and 'id="app"' not in m[0] and 'biopeat-seed' not in m[0]]
    fail('Hay script inline grande en index.html: muévelo a assets/') if extra else ok('Arquitectura modular limpia')
    reas = sorted({n for n in set(names) if re.search(r'(?<![\w$.])(?:window\.)?' + re.escape(n) + r'\s*=\s*(?:async\s+)?(?:function\b|\([^)]*\)\s*=>)', js)})
    fail('Funciones reasignadas (parches): ' + ', '.join(reas) + '. Cambia la función original en su sitio') if reas else ok('Ninguna función reasignada')
    if re.search(r'window\.\$\s*=', js): fail('No reasignes window.$')
    ver = re.search(r"APP_VERSION='(v\d+)'", js)
    rev = re.search(r"APP_REVISION=(\d+)", js)
    if not ver or not rev: fail('No encuentro APP_VERSION o APP_REVISION en index.html')
    else:
        ctx = (ROOT / 'CONTEXTO_BIOPEAT.md').read_text(encoding='utf-8') if (ROOT / 'CONTEXTO_BIOPEAT.md').exists() else ''
        m = re.search(r'Versión actual:\s*\*?\*?(v\d+)', ctx)
        mr = re.search(r'revisión de datos\s*(\d+)', ctx)
        if not m or m.group(1) != ver.group(1): fail(f'CONTEXTO_BIOPEAT.md dice «Versión actual: {m.group(1) if m else "?"}» pero index.html es {ver.group(1)}')
        elif not mr or mr.group(1) != rev.group(1): fail(f'CONTEXTO_BIOPEAT.md dice revisión de datos {mr.group(1) if mr else "?"} pero index.html tiene APP_REVISION={rev.group(1)}')
        else: ok(f'Versión {ver.group(1)} (revisión de datos {rev.group(1)}) coherente con CONTEXTO')
        n = ver.group(1)[1:]
        sw = (ROOT / 'sw.js').read_text(encoding='utf-8')
        viejas = sorted(set(re.findall(r'\?v=(\d+)', html + sw)) - {n})
        if viejas or f"'biopeat-v{n}'" not in sw or f"extraLoaded('v{n}')" not in js:
            fail(f'La versión no coincide en todas partes ({ver.group(1)}): revisa ?v= en index.html y sw.js, CACHE de sw.js y extraLoaded() al final de extra.js')
        else: ok('La misma versión en index.html, sw.js, app.js y extra.js')
        ups = [int(x) for x in re.findall(r'function upgradeTo(\d+)\(', js)]
        if ups and max(ups) > int(rev.group(1)): fail(f'Existe upgradeTo{max(ups)} pero APP_REVISION={rev.group(1)}: súbelo')
    for f in ['CONTEXTO_BIOPEAT.md', 'MAPA_DEL_CODIGO.md', 'AGENTS.md']:
        p = ROOT / f
        if p.exists() and p.stat().st_size > 60000: fail(f'{f} pesa {p.stat().st_size//1000} KB: resúmelo (Gemini lo necesita pequeño, < 60 KB)')
    moji_pat = re.compile(r'(\u00c3[\u0080-\u00bf]|\u00c2[\u0080-\u00bf]|\u00e2\u20ac|\u00e2\u2020|\u00e2\u0153|\u00e2\u0161|\u00f0\u0178)')
    moji_bad = []
    for rel in ['index.html', 'inicio.html', 'privacy.html', 'terms.html', 'manifest.json', 'sw.js',
                'assets/styles.css', 'assets/data.js', 'assets/app.js', 'assets/extra.js', 'assets/gluco.js', 'assets/i18n-en.js', 'cloudflare/worker.js']:
        p = ROOT / rel
        if not p.exists(): continue
        raw = p.read_bytes()
        if raw.startswith(b'\xef\xbb\xbf'):
            moji_bad.append(f'{rel} (UTF-8 BOM)')
        m = moji_pat.findall(raw.decode('utf-8-sig', errors='replace'))
        if m:
            moji_bad.append(f'{rel} ({len(m)} mojibake: {m[0]!r})')
    fail('Codificación UTF-8 corrupta (mojibake/BOM): ' + ', '.join(moji_bad)) if moji_bad else ok('UTF-8 limpio (sin mojibake ni BOM)')
    if (ROOT / '.git').exists():
        import subprocess
        tracked = subprocess.run(['git', 'ls-files'], cwd=ROOT, capture_output=True, text=True).stdout.split()
        extra = sorted(t for t in tracked if t not in ALLOWED and not t.startswith('android/pluma/'))
        print('  ⚠ Archivos que sobran en el repositorio (puedes borrarlos): ' + ', '.join(extra)) if extra else ok('Repositorio limpio')

# ---------- 2. Pruebas en navegador ----------
def serve(port):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except ConnectionError: pass
    h = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def ai_mock(route):
    body = json.loads(route.request.post_data or '{}')
    txt = body['contents'][0]['parts'][0]['text'] if 'contents' in body else body['input'][0]['text']
    if 'Responde solo con la palabra OK' in txt: out = 'OK'
    elif 'BIOPEAT_CONFIG' in txt: out = '{"profile":{"weight":78},"summary":"Peso 78"}'
    elif 'BIOPEAT:' in txt: out = 'BIOPEAT:[{"meal":"Comida","name":"Lentejas prueba","grams":300,"kcal":350,"p":20,"c":50,"f":6,"pufa":1.2}]'
    else: out = 'Un vaso de leche y un plátano.'
    await route.fulfill(status=200, content_type='application/json', body=json.dumps({'candidates': [{'content': {'parts': [{'text': out}]}}], 'outputs': [{'type': 'text', 'text': out}]}))

async def browser_checks(part):
    from playwright.async_api import async_playwright
    port = serve(0).server_address[1]
    url = f'http://127.0.0.1:{port}/index.html'
    async with async_playwright() as p:
        exe = os.environ.get('CHROMIUM_PATH')
        b = await p.chromium.launch(**({'executable_path': exe} if exe else {}))
        ctx = await b.new_context(viewport={'width': 400, 'height': 850}, reduced_motion='reduce', locale='es-ES')
        pg = await ctx.new_page()
        await pg.clock.set_fixed_time(NOW)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await pg.route('https://generativelanguage.googleapis.com/**', ai_mock)
        fb_posts = []
        vaults = {}
        async def api_mock(route):
            u = route.request.url
            m = route.request.method
            if '/api/feedback' in u and m == 'POST':
                fb_posts.append(json.loads(route.request.post_data or '{}'))
                await route.fulfill(status=201, content_type='application/json', body='{"ok":true,"id":42}')
                return
            if '/api/ping' in u:
                await route.fulfill(status=204, body='')
                return
            if '/api/vault/' in u:
                vid = u.rsplit('/', 1)[-1]
                auth = route.request.headers.get('x-biopeat-auth', '')
                if not re.match(r'^[a-f0-9]{64}$', auth):
                    await route.fulfill(status=401, content_type='application/json', body='{"error":"Unauthorized"}'); return
                row = vaults.get(vid)
                if m == 'GET':
                    if not row:
                        await route.fulfill(status=404, content_type='application/json', body='{"error":"Not found"}'); return
                    if row['auth'] != auth:
                        await route.fulfill(status=403, content_type='application/json', body='{"error":"Forbidden"}'); return
                    await route.fulfill(status=200, content_type='application/json', body=json.dumps({
                        'iv': row['iv'], 'ciphertext': row['ciphertext'], 'compressed': row['compressed'],
                        'rev': row['rev'], 'updated_at': row['updated_at']
                    })); return
                if m == 'PUT':
                    b = json.loads(route.request.post_data or '{}')
                    if row and row['auth'] != auth:
                        await route.fulfill(status=403, content_type='application/json', body='{"error":"Forbidden"}'); return
                    if row and (b.get('baseRev') is None or row['rev'] > int(b['baseRev'])):
                        await route.fulfill(status=409, content_type='application/json', body=json.dumps({
                            'conflict': True, 'rev': row['rev'], 'iv': row['iv'],
                            'ciphertext': row['ciphertext'], 'compressed': row['compressed'], 'updated_at': row['updated_at']
                        })); return
                    rev = (row['rev'] + 1) if row else 1
                    vaults[vid] = {
                        'auth': auth, 'iv': b['iv'], 'ciphertext': b['ciphertext'],
                        'compressed': bool(b.get('compressed')), 'rev': rev, 'updated_at': 1700000000000
                    }
                    await route.fulfill(status=200, content_type='application/json', body=json.dumps({'ok': True, 'rev': rev, 'updated_at': 1700000000000})); return
                if m == 'DELETE':
                    if row and row['auth'] != auth:
                        await route.fulfill(status=403, content_type='application/json', body='{"error":"Forbidden"}'); return
                    vaults.pop(vid, None)
                    await route.fulfill(status=200, content_type='application/json', body='{"ok":true}'); return
            await route.fulfill(status=404, body='{}')
        await pg.route('https://biopeat-api.dramirezcp7.workers.dev/**', api_mock)
        async def chat_mock(route):
            if route.request.method == 'GET':
                await route.fulfill(status=200, content_type='application/json', body=json.dumps({'data': [{'id': 'text-embedding-x'}, {'id': 'modelo-mini'}]})); return
            body = json.loads(route.request.post_data or '{}')
            content = body['messages'][0]['content']
            txt = content if isinstance(content, str) else ' '.join(c.get('text', '') for c in content)
            out = 'OK' if 'Responde solo con la palabra OK' in txt else 'Un vaso de leche.'
            payload = {'content': [{'type': 'text', 'text': out}]} if 'anthropic' in route.request.url else {'choices': [{'message': {'content': out}}]}
            await route.fulfill(status=200, content_type='application/json', body=json.dumps(payload))
        await pg.route('https://api.openai.com/**', chat_mock)
        await pg.route('https://api.anthropic.com/**', chat_mock)
        ev = pg.evaluate
        async def go_url():
            # Cerrar una ventana hace «Atrás» en el historial; si coincide con una recarga, se reintenta.
            await pg.wait_for_timeout(250)
            for k in range(3):
                try:
                    await pg.goto(url); return
                except Exception as ex:
                    if 'ERR_ABORTED' not in str(ex) or k == 2: raise
                    await pg.wait_for_timeout(500)
        toast = lambda: ev("document.getElementById('toast').hidden?'':document.getElementById('toast-text').textContent")

        async def clear_storage():
            await ev("""async()=>{ready=false;try{db?.close();db=null;}catch(e){}try{clearTimeout(deferredSaveTimer);deferredSaveTimer=null;}catch(e){}try{clearTimeout(cloudState?.timer);}catch(e){}localStorage.clear();sessionStorage.clear();await new Promise(r=>{try{const q=indexedDB.deleteDatabase('biopeat_v10');q.onsuccess=q.onerror=q.onblocked=r;setTimeout(r,200);}catch(e){r();}});}""")

        async def load(seed):
            await go_url()
            # sin esta espera, el arranque a medias guardaba su estado vacío encima de los datos de prueba
            await pg.wait_for_function("() => document.body.dataset.ready==='true'", timeout=10000)
            await clear_storage()
            if seed:
                await ev("r=>localStorage.setItem('biopeat_pro_v10', r)", seed)
            await pg.reload()
            try:
                await pg.wait_for_function("() => document.body.dataset.ready==='true'", timeout=10000)
            except Exception:
                raise RuntimeError('la app no termina de arrancar. Errores: ' + (' | '.join(e[:200] for e in errs[:3]) or 'ninguno visible'))
            await pg.wait_for_timeout(300)

        def check_errs(where):
            if errs:
                fail(f'Error de JavaScript en {where}: ' + ' | '.join(e[:200] for e in errs[:3]))
                errs.clear()
                return False
            return True

        if part == 'base':
            print('2. App vacía (usuario nuevo)')
            await load(None)
            if check_errs('arranque vacío'): ok('Arranca sin errores')

            print('3. Datos antiguos (v29) y lectura de macros')
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev(f"goDate('{DAY}')")
            r = await ev("({kcal:totals().all.kcal,g:dayGoal(),txt:$('energy-current').textContent,ring:$('macro-progress-grid').innerText})")
            if not r['g'] or not r['g'].get('kcal'): fail('dayGoal() no devuelve metas del día')
            elif r['kcal'] <= 0 or r['txt'] in ('', '0'): fail('Hoy no muestra las calorías del día')
            else: ok(f"Hoy lee comidas y metas: {r['txt']} kcal de {round(r['g']['kcal'])}")
            if abs(r['g']['p'] - 145) > 0.5 or abs(r['g']['f'] - 75) > 0.5: fail(f"Plan por defecto de miércoles debería ser 145P/75G y es {r['g']['p']}/{r['g']['f']}")
            else: ok('Plan por defecto correcto (miércoles 145P/75G)')
            if abs(await ev("dayGoal('2026-10-13').p") - 130) > .5: fail('Plan por defecto de martes debería ser 130 g de proteína')
            check_errs('carga de datos antiguos')

            print('4. Guardar y recargar')
            await ev("go('add')")
            await ev("document.querySelector('[data-preset=breakfast]').click()")
            n = await ev("day().entries.filter(e=>e.kind==='food').length")
            await ev("editTargets()"); await ev("$('target-mode').value='split';$('target-mode').onchange()")
            await ev("(()=>{const f=$('targets-form');f.m_w_p.value=150;f.m_w_f.value=70;f.m_r_p.value=120;f.m_r_f.value=60;f.requestSubmit();})()")
            await pg.wait_for_timeout(400)
            await pg.reload(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await ev(f"goDate('{DAY}')")
            n2 = await ev("day().entries.filter(e=>e.kind==='food').length")
            g = await ev("[state.targetMode,dayGoal().p,dayGoal('2026-10-13').p]")
            fail(f'Las comidas no se guardan al recargar ({n} → {n2})') if n2 != n else ok('Las comidas se guardan al recargar')
            fail(f'Las metas no se guardan al recargar: {g}') if g != ['split', 150, 120] else ok('Las metas se guardan al recargar')
            await ev("go('settings')")
            await ev("$('target-kcal').value=2800;$('target-p').value=140;$('target-f').value=70;$('macro-target-form').requestSubmit()")
            if await ev("dayGoal().kcal") != 2800 or await ev("dayGoal('2026-10-13').p") != 120: fail('El ajuste «solo este día» no funciona')
            else: ok('Ajuste de un solo día correcto')
            await ev("$('target-reset').click()")
            check_errs('guardar/recargar')

            print('5. Añadir comida')
            await ev("go('add')")
            await ev("$('smart-input').value='200 ml de leche y 2 platanos';$('smart-add').click()"); await pg.wait_for_timeout(300)
            s = await ev("$('meal-ai-status').textContent")
            ok('Texto sin IA reconocido') if 'sin IA' in s else fail('No reconoce «200 ml de leche y 2 platanos» sin IA: ' + s)
            await ev("""$('bp-paste').value='BIOPEAT:{"meal":"Cena","name":"Tortilla","grams":200,"kcal":300,"p":20,"c":5,"f":22,"pufa":2}';$('bp-paste-add').click()""")
            ok('Pegar respuesta de Gemini') if 'Tortilla' in await ev("$('bp-paste-msg').textContent") else fail('No añade la respuesta BIOPEAT pegada')
            await ev("$('ai-mode').value='direct';$('gemini-key').value='CLAVE_DE_PRUEBA';syncAI()")
            await ev("$('smart-input').value='un plato de lentejas';$('smart-add').click()"); await pg.wait_for_timeout(800)
            ok('Texto con IA (simulada)') if 'Guardado' in await ev("$('meal-ai-status').textContent") else fail('El análisis con IA no guarda la comida')
            await ev("go('today')")
            await ev("document.getElementById('coach-ai-btn').click()"); await pg.wait_for_timeout(600)
            ok('Sugerencia de la IA') if 'leche' in await ev("$('day-coach').innerText") else fail('«Pedir sugerencia a la IA» no muestra nada')
            check_errs('añadir comida')

            print('5a. Calorías del alcohol')
            r = await ev("""()=>{const k=(name,kcal,p,c,f,grams)=>parseBIO(JSON.stringify({name,grams,kcal,p,c,f}))[0].nutrients.kcal;
              return [k('Copa de vino tinto',125,.1,3.8,0,150),k('Gin tonic',190,0,16,0,250),k('Una caña',86,1,7,0,200),k('Pollo a la plancha',500,30,0,4,120),
                k('Cerveza sin alcohol',200,1,10,0,330),k('Ternera al vino',900,30,5,10,200),k('Clara de huevo',300,11,1,0,100)];}""")
            ok('Vino, combinados y cerveza conservan sus kcal; el resto se sigue corrigiendo') if r == [125, 190, 86, 156, 44, 230, 48] else fail(f'Calorías del alcohol: {r}')

            print('5b. Equilibrio del día')
            await ev(f"go('today');goDate('{DAY}')")
            nr = await ev("document.querySelectorAll('#ratio-summary .eq').length")
            ok('5 equilibrios en Hoy') if nr == 5 else fail(f'Equilibrio del día debería tener 5 tarjetas y tiene {nr}')
            r = await ev("(()=>{const q=s=>[...document.querySelectorAll('#ratio-summary '+s)].map(x=>x.textContent);$('ratio-count').click();const o=$('modal').open,n=document.querySelectorAll('#modal-body .rz-b b span,#modal-body .rz-l strong,#modal-body .rz-c span').length-document.querySelectorAll('#modal-body .rz-b i').length+1;$('modal').close();return [q('.eq-v'),q('.eq-g'),o,n]})()")
            ok('Equilibrio con tu número y la meta; la tarjeta entera se abre') if len(r[0]) >= 3 and len(r[1]) == 5 and all(r[1]) and r[2] and r[3] == 2 else fail('Números del equilibrio: ' + str(r))
            await ev("document.querySelector('[data-ratio-key=c]').click()")
            body = await ev("$('modal-body').innerText")
            ok('Detalle del equilibrio con porqué y cómo') if '¿Por qué importa?' in body and ('Qué comer' in body or 'Tienes suficientes' in body) else fail('El detalle del equilibrio no explica el porqué o el cómo')
            r = await ev("(()=>{const o=[],m=$('modal-body');for(const k of ['ca','pufa','ad','zncu','c']){m.querySelector('.rz-t [data-ratio-key='+k+']').click();o.push([$('modal-title').textContent,m.querySelectorAll('.rz-b .rz-n').length,$('modal-back').hidden,m.innerText.length,m.scrollWidth<=m.clientWidth+1,new Set([...m.querySelectorAll('.rz-b i')].map(x=>x.offsetTop)).size])}return o})()")
            ok('Ventana de equilibrio: cambia sin apilar, con zona aceptable y poco texto') if len({x[0] for x in r}) == 5 and all(x[1] >= 1 and x[2] and x[3] < 640 and x[4] and x[5] == 1 for x in r) else fail('Ventana de equilibrio: ' + str(r))
            fx = await ev("document.querySelectorAll('#modal-body [data-ratio-add]').length")
            if fx:
                n0 = await ev("day().entries.length"); await ev("document.querySelector('#modal-body [data-ratio-add]').click()")
                ok('Añadir la sugerencia del equilibrio') if await ev("day().entries.length") == n0 + 1 else fail('El botón de sugerencia no añade el alimento')
            await ev("$('modal').open&&$('modal').close()")
            check_errs('equilibrio del día')

            print('6. Pauta, gimnasio, semana')
            await ev("go('supplements')")
            n0 = await ev("effectiveEntries().filter(e=>e.kind!=='food').length")
            await ev("document.querySelector('[data-supp-skip]').click()")
            n1 = await ev("effectiveEntries().filter(e=>e.kind!=='food').length")
            await ev("document.querySelector('[data-supp-back]').click()")
            n2 = await ev("effectiveEntries().filter(e=>e.kind!=='food').length")
            ok('Quitar y recuperar una toma de hoy') if (n1 == n0 - 1 and n2 == n0) else fail(f'Quitar/recuperar toma no funciona ({n0} → {n1} → {n2})')
            ok('Lo que aporta la pauta') if len(await ev("$('supp-impact').innerHTML")) > 50 else fail('«Lo que te aporta tu pauta» vacío')
            grp = await ev("[...document.querySelectorAll('.supp-slot h3')].map(h=>h.textContent)")
            ok('Pauta agrupada por momentos') if 'Desayuno' in grp and 'Antes de dormir' in grp else fail(f'La pauta no se agrupa por momentos: {grp}')
            await ev("go('exercise')")
            csv = 'title,start_time,end_time,exercise_title,set_index,set_type,weight_kg,reps\n"Full body","2026-10-15 18:00:00","2026-10-15 19:00:00","Press de banca",0,normal,80,8\n'
            await pg.set_input_files('#hevy-file', files=[{'name': 'h.csv', 'mimeType': 'text/csv', 'buffer': csv.encode()}]); await pg.wait_for_timeout(300)
            await ev("$('hevy-validate').click()"); await pg.wait_for_timeout(100)
            nw = await ev("state.workouts18.length")
            await ev("$('hevy-commit').click()"); await pg.wait_for_timeout(100)
            ok('Importar CSV de HEVY') if await ev("state.workouts18.length") == nw + 1 else fail('No importa el CSV de HEVY: ' + await ev("$('hevy-status').textContent+' '+$('hevy-previewtext').textContent"))
            await ev("go('exercise')"); await pg.wait_for_timeout(300)
            ok('Gimnasio se dibuja') if len(await ev("$('gp-kpis').innerHTML")) > 50 else fail('Gimnasio vacío')
            await ev("go('week')"); await pg.wait_for_timeout(300)
            ok('Semana se dibuja') if len(await ev("$('week-rings').innerHTML")) > 50 else fail('Semana vacía')
            ok('Día a día con 7 días') if await ev("document.querySelectorAll('#week-strip [data-week-day]').length") == 7 else fail('«Día a día» no tiene 7 días')
            await ev(f"calendarMonth='{DAY[:7]}';calendarSelected='{DAY}';calendarPicked=true;renderCalendar()")
            cal = await ev("({n:document.querySelectorAll('#calendar-grid [data-calday]').length,d:$('calendar-detail').innerText,s:$('calendar-summary').innerHTML.length})")
            ok('Calendario con resumen y ficha del día') if cal['n'] >= 28 and 'Energía' in cal['d'] and cal['s'] > 100 else fail(f'Calendario incompleto: {cal}')
            await ev("document.querySelector('[data-calmetric=p]').click()")
            ok('Calendario cambia de métrica') if 'Proteína' in await ev("$('calendar-summary').innerText") else fail('El selector del calendario no cambia la métrica')
            await ev("setMetric('ca');metricSheet()")
            m = await ev("({o:$('modal').open,n:document.querySelectorAll('#modal-body [data-calmetric]').length,r:$('calendar-summary').innerText,t:$('trend-top').innerText})")
            ok('Mes y 2 meses comparten el dato elegido') if m['o'] and m['n'] > 20 and 'Calcio' in m['r'] else fail('El selector de datos de Progreso falla: ' + str(m))
            await ev("document.querySelector('#modal-body [data-calmetric=mg]').click()"); await pg.wait_for_timeout(200)
            ok('Elegir un mineral cierra la hoja') if await ev("!$('modal').open&&calendarMetric==='mg'") else fail('La hoja de datos no se cierra')
            t = await ev("""(()=>{const f=date,t=dayTrain(f),g0=JSON.stringify(state.macroGoals),m0=state.targetMode,k=()=>targetFor(f).kcal;const a=k();
              setDayType(t?'rest':'gym');const b=k(),s=state.days[f].dayType,c=migrate(JSON.parse(JSON.stringify(storableState()))).days[f].dayType,p=targetFor(f,true).kcal;
              undo();const u=dayTrain(f)===t;setDayType(t?'rest':'gym');setDayType(t?'gym':'rest');
              return {t,a,b,s,c,p,u,limpio:!state.days[f].dayType,igual:k()===a};})()""")
            ok('Entreno o descanso: cambia las calorías solo ese día, se guarda y se deshace') if t['a'] != t['b'] and (t['b'] > t['a']) == (not t['t']) and t['s'] == t['c'] and t['p'] == t['a'] and t['u'] and t['limpio'] and t['igual'] else fail('Entreno/descanso no funciona: ' + str(t))
            q = await ev("""(()=>{openLogSearch();const e=Object.values(state.days).flatMap(d=>d.entries).find(e=>e.kind==='food');$('ls-q').value=e.name.slice(0,5);drawLogSearch();
              const n=document.querySelectorAll('#ls-r [data-editday]').length;$('modal').close();return n;})()""")
            ok('Buscar en mis comidas encuentra el día') if q > 0 else fail('El buscador de comidas no encuentra nada')
            check_errs('pauta/gimnasio/semana')
            print('6b. v43: IA saturada, restaurar copia, aviso de versión')
            busy = {'n': 0}
            async def busy_mock(route):
                busy['n'] += 1
                if busy['n'] <= 2 or busy['n'] < 0: await route.fulfill(status=503, content_type='application/json', body='{"error":{"message":"The model is overloaded. Please try again later."}}')
                else: await ai_mock(route)
            await pg.unroute('https://generativelanguage.googleapis.com/**')
            await pg.route('https://generativelanguage.googleapis.com/**', busy_mock)
            r = await ev("requestAI('Responde solo con la palabra OK.').then(x=>x).catch(e=>'ERR '+e.message)")
            ok(f'Reintenta sola si Gemini está saturado ({busy["n"]} intentos)') if r == 'OK' and busy['n'] == 3 else fail(f'Reintentos con IA saturada: {r} ({busy["n"]} intentos)')
            busy['n'] = -99
            r = await ev("requestAI('Responde solo con la palabra OK.').then(x=>x).catch(e=>'ERR '+e.message)")
            ok('Mensaje claro si sigue saturada') if 'saturado' in r else fail('Mensaje final con IA saturada: ' + r[:150])
            await pg.unroute('https://generativelanguage.googleapis.com/**')
            await pg.route('https://generativelanguage.googleapis.com/**', ai_mock)
            await ev("confirmImport(migrate(JSON.parse(JSON.stringify(storableState()))),'prueba.json')")
            t = await ev("$('modal-body').innerText")
            ok('Resumen antes de restaurar') if 'Días con comidas' in t and 'Restaurar' in t else fail('No aparece el resumen de la copia')
            await ev("$('import-ok').click()"); await pg.wait_for_timeout(100)
            ok('Restaurar copia') if 'restaurada' in await toast() else fail('Restaurar copia no funciona')
            await ev("showUpdate(99)")
            ok('Aviso de versión nueva') if await ev("!!document.querySelector('.update-bar #update-now')") else fail('No aparece el aviso de versión nueva')
            bg = await ev("getComputedStyle(document.querySelector('.update-bar')).backgroundColor")
            ok('El aviso de versión nueva es opaco') if bg.startswith('rgb(') else fail('El aviso de versión nueva se transparenta: ' + bg)
            z = await ev("(()=>{const h=(zn,cu)=>zncuHelps({all:{zn,cu},known:{}},{zn:10,cu:1},null);return [h(1.2,.5),h(8,1.6),h(10,1),zncuHelps({all:{zn:4,cu:1},known:{}},{zn:10,cu:5},null)]})()")
            ok('El zinc solo se propone si falta y una toma mejora el equilibrio') if z == [True, False, False, False] else fail('Sugerencia de zinc: ' + str(z))
            z = await ev("""(()=>{const o=[],B=JSON.stringify(state.days),P=state.plan,D=date,m=$('modal-body');state.plan=[];
              const mk=(kind,name,nutrients)=>({...clone(Object.values(state.days).flatMap(d=>d.entries).find(_fe)),id:uid(),kind,name,nutrients,amount:1,basis:1,unit:'toma',auto:false});
              const put=(zn,cu)=>{for(let i=0;i<7;i++)state.days[shift(D,-i)]={...day(),entries:[mk('food','Ternera',{kcal:200,p:20,c:1,f:9,zn,cu}),mk('food','Prueba',{kcal:9,p:1,c:1,f:0,zn:.5,cu:.01})]};
                rollCache.clear();rollWinCache.clear();dayTotalsCache=null;ratioDetail('zncu');
                o.push([ratioInfo('zncu').ok,!!m.querySelector('[data-zncu-supp]'),m.innerText.includes('Lo que más aporta hoy'),(m.querySelector('.rd-src b')||{}).textContent,m.querySelector('.rd-fixes .sub').textContent]);$('modal').close();};
              put(8,1);put(30,1);state.days=JSON.parse(B);state.plan=P;rollCache.clear();rollWinCache.clear();dayTotalsCache=null;return o;})()""")
            ok('Zinc : cobre: el suplemento se puede añadir aunque esté bien, no si falta cobre, y se ve qué aporta') if z[0][:4] == [True, True, True, 'Ternera'] and '8,5 mg de zinc' in z[0][4] and z[1][:2] == [False, False] else fail('Ventana de zinc: ' + str(z))
            await ev("$('update-later').click()")
            check_errs('v43')
            print('6c. v49-v50: grasa saturada, zonas ideales, ¿Qué me falta?, depósitos')
            await ev("goDate('" + DAY + "')")
            r = await ev("(()=>{const t=totals();return {f:t.all.f,sat:t.all.satFat,fc:t.all.fc,w:SAT_W,ring:(nutrientDetailStandard('f'),$('modal-body').textContent)}})()")
            ok('La grasa saturada cuenta menos: %.1f g en total → %.1f g para la meta' % (r['f'], r['fc'])) if r['sat'] > 0 and abs(r['fc'] - (r['f'] - (1 - r['w']) * r['sat'])) < 0.01 and r['fc'] < r['f'] else fail('Grasa que cuenta incorrecta: ' + str(r))
            await ev("$('modal').close()")
            ok('El detalle de la grasa explica el total') if 'en total' in r['ring'] else fail('El detalle de la grasa no explica el total: ' + r['ring'][:120])
            z = await ev("(()=>({se:[optState('se',57,150),optState('se',150,150),optState('se',250,150)],phos:optState('phos',1500,1200),fe:[optState('fe',10,14),optState('fe',20,14)],ca:[optState('ca',1000,2000),optState('ca',2100,2000)],i:optInfo('i',150),a:optInfo('vitA',3000)}))()")
            ok('Zonas ideales: selenio, hierro, calcio y fósforo se valoran bien') if z['se'] == ['low', 'ok', 'high'] and z['phos'] == 'ref' and z['fe'] == ['ok', 'high'] and z['ca'] == ['low', 'ok'] and z['i']['lo'] == 150 and z['i']['hi'] == 500 and z['a']['hi'] == 3800 else fail('Zonas ideales incorrectas: ' + str(z))
            await ev("go('micros')")
            c = await ev("(()=>{const q=k=>document.querySelector('#micros-grid [data-micro=\"'+k+'\"]');return {se:!!q('fe')?.querySelector('.mc-zone')&&!!q('se')?.querySelector('.tk-l'),seTxt:q('se')?.getAttribute('aria-label')||'',phosCls:q('phos')?.className||'',phosTxt:q('phos')?.getAttribute('aria-label')||'',n:document.querySelectorAll('#micros-grid .mi[aria-label]').length}})()")
            ok('Cada ficha dibuja su zona ideal y la dice al lector de pantalla') if c['se'] and 'Zona 100-200' in c['seTxt'] and c['n'] > 15 else fail('Tarjetas sin zona ideal: ' + str(c))
            ok('El fósforo es solo referencia (sin verde ni rojo)') if 'ok' not in c['phosCls'].split() and 'bad' not in c['phosCls'].split() and 'referencia' in c['phosTxt'] else fail('El fósforo se valora como meta: ' + str(c))
            await ev("renderWeekly()")
            g = await ev("(()=>{const b=$('week-gaps');return {chips:b.querySelectorAll('.gap-chip').length,rows:b.querySelectorAll('.gap-card').length,phos:!!b.querySelector('[data-gap-toggle=phos]'),na:!!b.querySelector('[data-gap-toggle=na]'),open:b.querySelectorAll('.gap-body').length,cls:[...new Set([...(document.querySelector('[data-gap-tab=all]').click(),document.querySelectorAll('#week-micros .week-micro-card'))].map(x=>x.className.replace('week-micro-card','').trim()))],ratios:$('week-ratios').innerText}})()")
            ok('¿Qué me falta? se dibuja con 4 filtros y como mucho una fila abierta') if g['chips'] == 4 and g['rows'] > 0 and g['open'] <= 1 else fail('¿Qué me falta? mal dibujado: ' + str(g))
            ok('Fósforo y sodio nunca salen como «te falta»') if not g['phos'] and not g['na'] else fail('Fósforo o sodio aparecen en «te faltan»')
            ok('Las tarjetas de la semana usan colores de la zona (sin clases inventadas)') if all(c in ('met', 'below', 'above', '') for c in g['cls']) else fail('Clases raras en las tarjetas de la semana: ' + str(g['cls']))
            ok('Calcio : fósforo de la semana usa tu referencia real (no «1,10»)') if '1,10' not in g['ratios'] else fail('Sigue saliendo la referencia 1,10')
            await ev("document.querySelector('[data-gap-tab=ok]').click()")
            ok('Los filtros de ¿Qué me falta? cambian la lista') if await ev("!!$('week-gaps').querySelector('.gap-okgrid')") else fail('El filtro «en zona» no cambia la lista')
            await ev("document.querySelector('[data-gap-tab=low]').click()")
            n0 = await ev("day().entries.length")
            clicked = await ev("(()=>{for(const r of gapRows(lastGap.sum).filter(r=>r.st==='low')){gapOpen=r.m.k;renderGaps(lastGap.sum,lastGap.s);const b=document.querySelector('#week-gaps .gap-fix');if(b){b.click();return true;}}return false;})()")
            if clicked:
                await pg.wait_for_timeout(150)
                ok('Un alimento de ¿Qué me falta? se añade con un toque') if await ev("day().entries.length") == n0 + 1 else fail('El alimento sugerido no se añadió')
            else: ok('¿Qué me falta? sin sugerencias para estos datos (nada que añadir)')
            t1 = await ev("(()=>{const m=document.querySelectorAll('#week-gaps [data-gap-toggle]');if(m.length<2)return null;const k=m[1].dataset.gapToggle;m[1].click();return {k,open:!!document.querySelector('#week-gaps .gap-card.open [data-gap-toggle=\"'+k+'\"]')}})()")
            ok('Al tocar un micro se abre y se ven los alimentos') if t1 is None or t1['open'] else fail('Tocar un micro no lo abre')
            r = await ev("(()=>{const d=localDate(),a=rollingMicro('vitD',d);return {open:a.open,closed:!!state.days[d]?.complete,days:a.foodDays,unlogged:a.unlogged}})()")
            ok('Hoy sin cerrar no cuenta en el depósito de 7 días') if (r['open'] and not r['closed']) or (not r['open'] and r['closed']) else fail('Depósito de 7 días: día abierto mal detectado: ' + str(r))
            ok('Los días sin registro del depósito se cuentan aparte (no «parcial»)') if r['days'] + r['unlogged'] == 7 else fail('Depósito: días registrados + sin registro no suman 7: ' + str(r))
            check_errs('v50')

            print('6f. v57/v76: sugerencias al buzón API, IA de cualquier proveedor, gimnasio de cualquier app')
            await ev("openFeedback()")
            await ev("$('fb-title').value='Recetas';$('fb-text').value='Poder guardar recetas con varios ingredientes';$('fb-send').click()"); await pg.wait_for_timeout(500)
            ok_form = bool(fb_posts) and fb_posts[-1].get('title') == 'Recetas' and fb_posts[-1].get('category') == 'idea' and fb_posts[-1].get('app_version') == await ev("APP_VERSION")
            ok('Sugerencia enviada al buzón API (Cloudflare D1)') if ok_form and await ev("!!$('fb-again')") else fail('La sugerencia no llega a /api/feedback: ' + str(fb_posts[-1:])[:200])
            await ev("$('modal').close()")
            n0 = len(fb_posts)
            r = await ev(BUZON118); await pg.wait_for_timeout(300)
            nw = fb_posts[n0:]; tx = nw[0]['body'] if nw else ''
            ok('Buzón: lleva móvil, pantalla y fallos (sin su texto), espera sin conexión, guarda el borrador y respeta la casilla') if r == [True, 'error|Falla la foto|Toqué el botón y no pasó nada', 'Ej.: La foto no se añade', 1, True, 1, 0, True, 1, '[BioPeat] Algo falla: Otra más'] and len(nw) == 2 and nw[0]['category'] == 'error' and '\n\n---\nDatos técnicos: v' in tx and '×' in tx and 'fallos: TypeError ' in tx and 'secreto' not in tx and nw[1]['body'] == 'Esta va sin datos técnicos' and '×' in nw[0]['body'] and [nw[1][k] for k in ('device', 'view_name', 'app_version')] == ['', '', ''] else fail('Buzón de sugerencias: ' + str(r) + str(nw)[:600])
            await ev("go('add')")
            await ev("$('ai-mode').value='openai';$('ai-mode').dispatchEvent(new Event('change'));$('gemini-key').value='sk-prueba';$('gemini-model').value='';syncAI()")
            await ev("$('ai-test').click()"); await pg.wait_for_timeout(800)
            r = await ev("({m:$('gemini-model').value,st:$('ai-test-status').textContent,lab:$('ai-key-label').textContent})")
            ok('ChatGPT: elige un modelo de la cuenta y conecta') if r['m'] == 'modelo-mini' and 'correcta' in r['st'] and 'OpenAI' in r['lab'] else fail('Conexión con OpenAI: ' + str(r))
            r = await ev("requestAI('Dime algo').then(x=>x).catch(e=>'ERR '+e.message)")
            ok('ChatGPT responde a través de requestAI') if r == 'Un vaso de leche.' else fail('requestAI con OpenAI: ' + str(r))
            await ev("$('ai-mode').value='anthropic';$('ai-mode').dispatchEvent(new Event('change'));$('gemini-model').value='claude-prueba'")
            r = await ev("requestAI('Responde solo con la palabra OK.').then(x=>x).catch(e=>'ERR '+e.message)")
            ok('Claude responde a través de requestAI') if r == 'OK' else fail('requestAI con Anthropic: ' + str(r))
            await ev("$('ai-mode').value='direct';$('ai-mode').dispatchEvent(new Event('change'));$('gemini-key').value='CLAVE_DE_PRUEBA';syncAI()")
            ok('Gemini sigue siendo la opción por defecto') if await ev("$('gemini-model').value") == 'gemini-4-hydrogen' else fail('Al volver a Gemini el modelo no se restaura')
            await ev("go('exercise')")
            n0 = await ev("state.workouts18.length")
            strong = 'Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE\n2026-10-16 18:00:00,Pierna,1h 5m,Squat (Barbell),1,100,5,0,0,,,8\n2026-10-16 18:00:00,Pierna,1h 5m,Squat (Barbell),2,100,5,0,0,,,8.5\n'
            await pg.set_input_files('#hevy-file', files=[{'name': 'strong.csv', 'mimeType': 'text/csv', 'buffer': strong.encode()}]); await pg.wait_for_timeout(300)
            st = await ev("$('hevy-status').textContent")
            await ev("$('hevy-commit').click()"); await pg.wait_for_timeout(150)
            ok('CSV de Strong reconocido e importado solo') if 'Strong' in st and await ev("state.workouts18.length") == n0 + 1 else fail('Strong: ' + st + ' · ' + str(await ev("$('hevy-previewtext').textContent")))
            fitbod = 'Date,Exercise,Reps,Weight(kg),Duration(s),Distance(m),Incline,Resistance,isWarmup,Note,multiplier\n2026-10-17 10:00:00 +0000,Dumbbell Bench Press,10,30,0,0,0,0,false,,1\n2026-10-17 10:00:00 +0000,Dumbbell Bench Press,8,32.5,0,0,0,0,false,,1\n2026-10-17 10:00:00 +0000,Running,0,0,600,1500,0,0,false,,1\n'
            await pg.set_input_files('#hevy-file', files=[{'name': 'fitbod.csv', 'mimeType': 'text/csv', 'buffer': fitbod.encode()}]); await pg.wait_for_timeout(300)
            st = await ev("$('hevy-status').textContent")
            await ev("$('hevy-commit').click()"); await pg.wait_for_timeout(150)
            w = await ev("(()=>{const s=state.workouts18.find(x=>x.date==='2026-10-17');return s?{n:s.sets.length,km:s.sets.find(x=>x.exercise==='Running')?.distance}:null})()")
            ok('CSV de Fitbod reconocido (metros pasados a km)') if 'Fitbod' in st and w and w['n'] == 3 and abs(w['km'] - 1.5) < 1e-6 else fail('Fitbod: ' + st + ' · ' + str(w))
            generic = 'fecha;ejercicio;peso;repeticiones;series\n18/10/2026;Press militar;40;8;3\n'
            await pg.set_input_files('#hevy-file', files=[{'name': 'mio.csv', 'mimeType': 'text/csv', 'buffer': generic.encode()}]); await pg.wait_for_timeout(300)
            await ev("$('hevy-commit').click()"); await pg.wait_for_timeout(150)
            w = await ev("(()=>{const s=state.workouts18.find(x=>x.date==='2026-10-18');return s?s.sets.length:0})()")
            ok('CSV genérico en español (DD/MM, series) importado') if w == 3 else fail('CSV genérico: ' + str(await ev("$('hevy-status').textContent")) + ' · ' + str(w))
            check_errs('v57')
            print('6g. v58: referencias oficiales, chat del menú, catálogo de suplementos')
            await ev("go('micros')")
            await ev("$('micro-mode').value='eu';$('micro-mode').onchange()")
            r = await ev("(()=>{go('micros');const c=document.querySelector('#micros-grid [data-micro=\"vitC\"]');return {t:c?c.getAttribute('aria-label'):''}})()")
            ok('Nutrientes comparables con la referencia de la UE') if '110' in r['t'] and 'UE' in r['t'] else fail('Modo UE: ' + str(r)[:300])
            await ev("$('micro-mode').value='us';$('micro-mode').onchange()")
            r = await ev("document.querySelector('#micros-grid [data-micro=\"vitC\"]').getAttribute('aria-label')")
            ok('… y con la de EE. UU.') if 'EE. UU.' in r and '90' in r else fail('Modo EE. UU.: ' + r[:200])
            await ev("$('micro-mode').value='personal';$('micro-mode').onchange()")
            r = await ev("document.querySelector('#micros-grid [data-micro=\"k\"]').getAttribute('aria-label')")
            ok('Al volver a «mis metas» se usan tus metas') if ('Tu meta' in r or 'Oficial' in r) and 'NIH' not in r else fail('No vuelve a las metas personales: ' + r)
            await ev("toggleLeftDrawer(true)")
            r = await ev("(()=>{$('bp-drawer-chat').classList.remove('noai');const i=$('bp-chat-input'),rc=i.getBoundingClientRect();return {vis:rc.height>=40&&rc.bottom<=innerHeight+1,inAcc:!!i.closest('details'),fs:parseFloat(getComputedStyle(i).fontSize)}})()")
            ok('El chat de IA se ve nada más abrir el menú') if r['vis'] and not r['inAcc'] and r['fs'] >= 16 else fail('El chat del menú no se ve al abrirlo: ' + str(r))
            r = await ev("""(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),lg=$('bp-chat-log'),md=$('ai-mode').value,ky=$('gemini-key').value,rq=requestAI,o={};
                let fin,trozo;$('ai-mode').value='key';$('gemini-key').value='prueba';requestAI=(p,i,sg,h,n,op)=>new Promise((a,b)=>{fin=a;trozo=op.onChunk;sg.addEventListener('abort',()=>b(new DOMException('x','AbortError')))});
                const largo='Una línea de respuesta.\\n'.repeat(60);
                let p=askDrawerAI('¿Cómo voy?');await w(80);trozo(largo);const el=lg.lastElementChild,rl=()=>lg.getBoundingClientRect();
                o.inicio=el.getBoundingClientRect().top>=rl().top-1&&el.getBoundingClientRect().top<rl().top+80;
                o.alto=lg.clientHeight/innerHeight;o.campo=$('bp-chat-form').getBoundingClientRect().bottom<=innerHeight;
                lg.scrollTop=300;await w(90);trozo(largo+largo);o.quieto=Math.abs(lg.scrollTop-300)<3;fin(largo+largo);await p;o.quietoFin=Math.abs(lg.scrollTop-300)<3;
                p=askDrawerAI('Otra');await w(20);$('bp-chat-clear').click();await p;
                o.limpio=lg.hidden&&!drawerChatHistory.length&&!drawerChatCtl&&!$('bp-chat-send').hidden&&!$('bp-drawer-chat').classList.contains('talk');
                $('ai-mode').value=md;$('gemini-key').value=ky;requestAI=rq;return o})()""")
            ok('El chat deja leer: respuesta desde el principio, sin saltos y con sitio') if r['inicio'] and r['quieto'] and r['quietoFin'] and r['campo'] and r['limpio'] and r['alto'] >= .3 else fail('El chat del menú no deja leer bien: ' + str(r))
            await ev("toggleLeftDrawer(false)")
            r = await ev("({g:[...new Set(SUPP_CATALOG.map(c=>c.g))],n:SUPP_CATALOG.length})")
            ok(f"Catálogo de suplementos con Peat y habituales ({r['n']})") if r['g'] == ['peat', 'comun'] and r['n'] >= 18 else fail('Catálogo de suplementos: ' + str(r))
            check_errs('v58')
        if part == 'ingles':
            print('6h. v59: inglés, mudanza de datos')
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev("setLang('en')"); await ev(f"go('add');goDate('{DAY}')"); await pg.wait_for_timeout(200)
            r = await ev("({nav:document.querySelector('.nav-item[data-view=today]').innerText,meal:$('meal-select').value,opt:$('meal-select').selectedOptions[0].textContent,lang:document.documentElement.lang,num:fmt(1234.5,1)})")
            ok('Inglés: menú, comidas y números en inglés') if 'Today' in r['nav'] and r['meal'] in ('Comida','Desayuno','Merienda','Cena','Media mañana') and r['opt'] in ('Lunch','Breakfast','Snack','Dinner','Mid-morning') and r['lang'] == 'en' and r['num'] == '1,234.5' else fail('Inglés: ' + str(r))
            r = await ev(TEXTOS143)
            ok('Inglés: explicaciones de micros, equilibrios y suplementos, traducidas') if not r else fail('Sin traducir: ' + str(r))
            r = await ev("({eggs:parseSmart('2 eggs')[0].name,nada:(toast('Editando 2026-12-20. Los cambios se guardan en esa fecha.'),render(),0)})"); await pg.wait_for_timeout(60); aviso = await ev("$('toast-text').textContent")
            ok('Inglés: «2 eggs» son huevos y los avisos salen traducidos') if 'Huevo' in r['eggs'] and aviso.startswith('Editing 2026-12-20') else fail('Inglés, huevos o avisos: ' + str([r, aviso]))
            r = await ev('''(()=>{const n=t=>JSON.stringify(parseSmart(t).map(e=>[e.foodId||e.name,e.amount])),m=t=>JSON.stringify(inferredNutrients(parseBIO({name:t,grams:150,kcal:150,p:10,c:10,f:7})[0])),bad=[];
              for(const [a,b] of [['2 huevos','2 eggs'],['250 ml de leche','250 ml of milk'],['1 plátano','1 banana'],['150 g de ternera','150 g of beef'],['200 g de patata','200 g of potatoes'],['100 g de zanahoria','100 g of carrots'],['80 g de ensalada','80 g of salad'],['1 naranja','1 orange'],['30 g de queso','30 g of cheese']])if(n(a)!==n(b))bad.push(a+' '+n(a)+' / '+b+' '+n(b));
              for(const [a,b] of [['Ensalada con manzana','Apple salad'],['Patatas asadas','Roast potatoes'],['Sardinas en aceite de oliva','Sardines in olive oil'],['Pan con tomate','Bread with tomato'],['Pizza de queso','Cheese pizza'],['Café con leche','Latte'],['Ternera a la plancha','Grilled beef'],['Sopa de lentejas','Lentil soup'],['Pollo sin sal','Chicken without salt'],['Boniato','Sweet potato'],['Guiso de alubias','Bean stew']])if(m(a)!==m(b))bad.push(a+' / '+b);
              for(const [t,id] of [['Pan con tomate','pan_blanco'],['Sardinas en aceite de oliva','sardinas'],['Atún natural','atun_lata_agua'],['Lubina','dorada'],['Leche de cabra','leche_cabra']])if(findRef(t).id!==id)bad.push(t+' → '+findRef(t).id);
              return bad})()''')
            ok('El mismo plato da los mismos nutrientes en español y en inglés') if not r else fail('Nutrientes distintos según el idioma: ' + str(r))
            n0 = await ev("day().entries.length")
            await ev("$('smart-input').value='200 ml de leche';$('smart-add').click()"); await pg.wait_for_timeout(300)
            ok('En inglés se sigue guardando el momento en español (los datos no cambian)') if await ev("day().entries.length") == n0 + 1 and await ev("day().entries.at(-1).meal") in ('Comida','Desayuno','Merienda','Cena','Media mañana') else fail('En inglés el momento de la comida se guarda traducido')
            SP = r"""(()=>{let a=0,b=0;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('script,style,textarea,[hidden]')||!p.checkVisibility())continue;const t=n.nodeValue.trim();if(!/[a-z]{3}/i.test(t))continue;a++;if(/\b(los|las|tus|para|qué|días|semana|añadir|hoy|está|aquí)\b/i.test(t))b++;}return [a,b];})()"""
            await ev("document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=false);renderWeekly();renderGym()"); await pg.wait_for_timeout(300)
            tot = sp = 0
            for v in ['today', 'add', 'log', 'micros', 'supplements', 'week', 'exercise', 'settings']:
                await ev(f"go('{v}')"); await pg.wait_for_timeout(120)
                x, y = await ev(SP); tot += x; sp += y
            ok(f'Inglés: {round(100*(1-sp/max(1,tot)))} % de los textos visibles traducidos ({sp} quedan en español)') if sp / max(1, tot) < 0.06 else fail(f'Inglés: quedan muchos textos en español ({sp} de {tot})')
            await ev("setLang('es')"); await pg.wait_for_timeout(150)
            ok('Vuelve al español sin recargar') if 'Hoy' in await ev("document.querySelector('.nav-item[data-view=today]').innerText") and await ev("$('meal-select').selectedOptions[0].textContent") in ('Comida','Desayuno','Merienda','Cena','Media mañana') else fail('No vuelve al español')
            code = await ev("packMove()")
            await clear_storage()
            await pg.goto('about:blank'); await pg.goto(url + '#bp-move=' + code); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await pg.wait_for_timeout(700)
            if await ev("!!$('move-ok')"):
                await ev("$('move-ok').click()"); await pg.wait_for_timeout(300)
            r = await ev("({d:Object.values(state.days).filter(d=>d.entries.some(e=>e.kind==='food')).length,h:location.hash,w:state.workouts18.length})")
            ok(f"Mudanza: llegan los datos ({r['d']} días, {r['w']} entrenos)") if r['d'] >= 3 and r['w'] >= 5 and not r['h'] else fail('Mudanza de datos: ' + str(r))
            check_errs('v59')
            r = await ev("(()=>{const D=localDate(),P=shift(D,-1),m=(cap,rev)=>{const o=clone(state);o.appRevision=rev;o.profile.cap=cap;for(const d of [D,P])o.days[d]={...clone(day()),ratioGoals17:{cap,pufa:4}};const s=migrate(o);return [s.profile.cap,s.days[D].ratioGoals17.cap,s.days[P].ratioGoals17.cap]};return [m(1.2,33),m(1.5,33),m(1.2,34),defaults().profile.cap]})()")
            ok('Calcio : fósforo pasa a 1 : 1 desde hoy, una vez y sin tocar lo puesto a mano') if r == [[1, 1, 1.2], [1.5, 1.5, 1.5], [1.2, 1.2, 1.2], 1] else fail('Meta de calcio: ' + str(r))
            print('6i. v68: zona aceptable, meta visible, gimnasio por semanas y días, primera vez')
            r = await ev("(()=>{const i={key:'ca',v:1.01,ok:false,zone:[1.2,2]},j={key:'ca',v:.6,ok:false,zone:[1.2,2]},k={key:'pufa',v:4.6,ok:false,zone:[0,4]};return [ratioTone(i),ratioTone(j),ratioTone(k),ratioZones(i).goal];})()")
            ok('Calcio : fósforo 1,01 con meta 1,2 sale como «aceptable»') if r[0] == 'near' and r[1] == 'warn' and r[2] == 'near' and '1,2' in r[3] else fail('Zona aceptable: ' + str(r))
            r = await ev("(()=>{go('today');return [...document.querySelectorAll('#ratio-summary .eq .eq-z')].map(b=>b.outerHTML)})()")
            ok('Cada equilibrio dibuja su zona buena') if len(r) == 5 and all(x for x in r) else fail('Metas en las tarjetas: ' + str(r))
            r = await ev("(()=>{const o=[date,day().entries];goDate(localDate());const k=day().entries;day().entries=[fromFood('huevos',60,'Desayuno')];dayTotalsCache=null;const f=()=>{renderRatios();return [$('ratio-count').textContent,document.querySelectorAll('#ratio-summary .soon').length,document.querySelectorAll('#ratio-summary .eq.warn').length]};const a=f();day().entries=[fromFood('huevos',1500,'Desayuno')];dayTotalsCache=null;const b=f();day().entries=k;dayTotalsCache=null;goDate(o[0]);return [a,b]})()")
            ok('Con poca comida hoy, el equilibrio dice «Aún es pronto» y con el día avanzado avisa') if r[0][0] == 'Aún es pronto' and r[0][1] >= 1 and 'de 5 bien' in r[1][0] and r[1][1] == 0 and r[1][2] >= 1 else fail('Equilibrio con poca comida: ' + str(r))
            await ev("go('micros')"); await pg.wait_for_timeout(300)
            r = await ev("({c:getComputedStyle(document.querySelector('.mis-tk')).gridTemplateColumns.split(' ').length,x:[...document.querySelectorAll('#view-micros .mi')].filter(b=>b.scrollWidth>b.clientWidth+1).length})")
            ok('Micros: los depósitos van en cuatro columnas y nada se sale') if r['c'] == 4 and r['x'] == 0 else fail('Micros descolocado: ' + str(r))
            await ev("go('exercise')"); await pg.wait_for_timeout(300)
            r = await ev("({w:document.querySelectorAll('#gp-weekly .gp-vb').length,c:document.querySelectorAll('#gp-heat .gp-heat>div').length,on:document.querySelectorAll('#gp-heat .gp-heat button').length,ch:document.querySelectorAll('#gp-weekly [data-gp-wmus]').length})")
            ok(f"Gimnasio: {r['w']} semanas apiladas por músculo y mapa de {r['c']} semanas") if 8 <= r['w'] <= 12 and r['c'] in (13, 26) and r['on'] > 0 and r['ch'] > 1 else fail('Gimnasio: ' + str(r))
            await ev("[...document.querySelectorAll('#gp-weekly .gp-vb')].at(-2).click()")
            ok('Tocar una semana enseña su detalle debajo') if await ev("[...document.querySelectorAll('#gp-weekly .gp-vb')].at(-2).classList.contains('sel')&&!!document.querySelector('#gp-weekly .gp-wdet .gp-mrow')") else fail('El detalle de la semana no se abre')
            await ev("document.querySelectorAll('#gp-weekly [data-gp-wmus]')[1].click()")
            ok('Filtrar por un músculo') if await ev("document.querySelectorAll('#gp-weekly .gp-mchip.on').length===1&&!document.querySelector('#gp-weekly .gp-mchip[data-gp-wmus=\\\"\\\"].on')") else fail('El filtro por músculo no funciona')
            await ev("document.querySelector('#gp-heat .gp-heat button').click()")
            ok('Tocar un día del mapa enseña lo que entrenaste') if await ev("!!document.querySelector('#gp-heat .gp-wdet .gp-ses')") else fail('El mapa de constancia no enseña el día')
            await ev("document.querySelector('[data-gp-hr=\\\"3m\\\"]').click()")
            ok('El mapa cambia a 3 meses') if await ev("document.querySelectorAll('#gp-heat .gp-heat>div').length") == 13 else fail('El mapa no cambia a 3 meses')
            r = await ev("(()=>{const t=buildAIExportText('7');return [t.includes('MARCO DE REFERENCIA'),t.includes('Calcio : fósforo: meta'),t.includes('Vitamina D (µg)')]})()")
            ok('El informe para IA explica las metas y zonas para una IA sin contexto') if all(r) else fail('Informe para IA sin marco de referencia: ' + str(r))
            await go_url(); await clear_storage(); await ev("localStorage.setItem('biopeat_pro_v10',JSON.stringify({version:10,profile:{weight:70,height:170,age:30},days:{},plan:[],v54:{onboardingDone:true}}))")
            await pg.goto(url + '?empezar=1'); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await pg.wait_for_timeout(400)
            ok('Desde la web («Empezar») sale el asistente si no hay datos') if await ev("$('modal').open&&!!$('bp-wiz')&&!location.search") else fail('El enlace de la web no abre el asistente')
            await ev("$('modal').close()")
            check_errs('v68')
        if part == 'publica':
            print('6e. v56: app pública, guía, Más, sugerencias')
            await go_url(); await clear_storage(); await pg.reload(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await pg.wait_for_timeout(250)
            r = await ev("({plan:state.plan.length,ctx:state.context,nes:!!state.foods.nesquik,bk:profV().breakfast.enabled,welcome:!!document.querySelector('#bp-wiz .wz-hi')&&!!document.querySelector('#bp-wiz .bp-lang'),name:activeProfileName()})")
            await ev("$('modal').open&&$('modal').close()")
            ok('Usuario nuevo: «Para llegar a tus metas» no sugiere nada todavía') if await ev("$('day-coach').innerHTML.trim()===''") else fail('El usuario nuevo ve sugerencias que no ha comido: ' + (await ev("$('day-coach').innerText"))[:120])
            await ev("wizOpen({mode:'first'})")
            ok('Usuario nuevo sin datos de Diego (sin pauta, sin contexto, sin Nesquik, sin desayuno fijo)') if r['plan'] == 0 and r['ctx'] == '' and not r['nes'] and not r['bk'] and r['name'] != 'Diego' else fail('El usuario nuevo arranca con datos de Diego: ' + str(r))
            ok('El asistente da la bienvenida y deja elegir idioma') if r['welcome'] else fail('Falta la bienvenida del asistente')
            seen = await ev('''(async()=>{const o=[],m=$('modal'),q=s=>m.querySelector(s);for(let i=0;i<9;i++){const h=q('h2:not(#modal-title)')?.textContent||'',b=[...m.querySelectorAll('button')].filter(x=>x.getClientRects().length).every(x=>x.getBoundingClientRect().height>=43);o.push([h,m.scrollWidth<=m.clientWidth,b]);if(q('[data-wiz-save]'))break;q('[data-wiz-nav="1"]').click();await new Promise(r=>setTimeout(r,30));}return o})()''')
            ok(f'Bienvenida: {len(seen)} pasos sin desbordes y con botones cómodos') if len(seen) == 7 and '¿Tienes diabetes?' in [x[0] for x in seen] and all(x[1] and x[2] for x in seen) else fail('Pasos de la bienvenida: ' + str(seen))
            await ev("wizOpen({mode:'first'})"); await ev(WIZ_TO + "('[data-wiz-goto=suple]')")
            await ev("document.querySelector('[data-wiz-goto=suple]').click()")
            nc = await ev("document.querySelectorAll('#bp-wiz [data-wiz-cat]').length")
            ok(f'Sugerencias de suplementos genéricas ({nc})') if nc >= 8 else fail('Faltan sugerencias de suplementos en el asistente')
            await ev("document.querySelector('#bp-wiz [data-wiz-cat=\"s_d3\"]').click()")
            await ev("$('wiz-c-name').value='Vitamina B6';$('wiz-c-dose').value='10';$('wiz-c-key').value='b6';$('wiz-c-val').value='10';document.querySelector('[data-wiz-custom]').click()")
            await ev("(()=>{const b=[...document.querySelectorAll('#bp-wiz [data-wiz-supp]')].pop();b.click();})()")
            await ev(WIZ_TO + "('[data-wiz-save]').click()"); await pg.wait_for_timeout(600)
            r = await ev("({tour:!!$('bp-tour'),plan:state.plan.filter(p=>p.enabled).map(p=>p.name),vitD:totals().supp.vitD,custom:state.plan.some(p=>p.name==='Vitamina B6'&&p.key==='b6'&&p.value===10)})")
            ok('Al terminar el asistente sale la guía de uso') if r['tour'] else fail('No sale la guía de uso al terminar')
            ok('La sugerencia elegida se suma sola y se puede añadir uno a mano') if r['plan'] == ['Vitamina D3'] and r['vitD'] > 0 and r['custom'] else fail('La sugerencia de suplemento no se guarda: ' + str(r))
            for _ in range(8):
                await ev("(()=>{const b=document.querySelector('#bp-tour [data-tour]:last-child');if(b)b.click();})()")
            ok('La guía se recorre hasta el final y se cierra') if not await ev("$('modal').open") else fail('La guía no se cierra al terminar')
            await ev("$('nav-more').click()"); await pg.wait_for_timeout(350)
            hub = await ev("[...document.querySelectorAll('#bp-hub [data-hub]')].map(b=>b.dataset.hub)")
            hub += [n for n, i in (('@chat', 'bp-chat-off'), ('@profiles', 'bp-acc-profiles'), ('@report', 'bp-acc-export'), ('@idea', 'bp-fb-open')) if await ev("(()=>{const r=$('"+i+"').getBoundingClientRect();return r.height>40&&r.left>=0;})()")]
            reach = set(hub) | set(await ev("[...document.querySelectorAll('.bottom-nav [data-view],.day-tabs [data-view]')].map(b=>b.dataset.view)"))
            ok(f'Desde la barra de abajo se llega a todas las secciones ({len(hub)} accesos en «Más»)') if {'today', 'log', 'add', 'week', 'exercise', 'micros', 'supplements', 'settings', '@chat', '@profiles', '@report', '@backup', '@tour', '@idea', '@foods'} <= reach else fail('No se llega a todo desde la barra: ' + str(sorted(reach)))
            await ev("document.querySelector('#bp-hub [data-hub=settings]').click()"); await pg.wait_for_timeout(350)
            ok('Un acceso de «Más» abre su sección y cierra el menú') if await ev("view==='settings'&&$('bp-drawer').hidden") else fail('El menú «Más» no abre la sección o no se cierra')
            sw = "async([dx,dy])=>{const m=document.querySelector('main'),s=[...m.children].find(x=>x.offsetHeight)||m,x0=200,y0=400,t=(k,x,y)=>{const o=new Touch({identifier:1,target:s,clientX:x,clientY:y});s.dispatchEvent(new TouchEvent(k,{bubbles:true,cancelable:true,touches:k==='touchend'?[]:[o],changedTouches:[o]}));};t('touchstart',x0,y0);for(let i=1;i<=6;i++)t('touchmove',x0+dx*i/6,y0+dy*i/6);t('touchend',x0+dx,y0+dy);await new Promise(r=>setTimeout(r,300));return view;}"
            await ev("go('today')")
            r = [await pg.evaluate(sw, [-160, 5]), await pg.evaluate(sw, [160, 5]), await pg.evaluate(sw, [-30, 200])]
            order = await ev('SWIPE')
            await ev("go(SWIPE[0])"); seen = [await ev('view')]
            for _ in order[1:]: seen.append(await pg.evaluate(sw, [-160, 0]))
            ok('Deslizar a los lados cambia de sección; hacia abajo, no') if r[0] == order[1] and r[1] == 'today' and r[2] == 'today' and seen == order else fail('Deslizar entre secciones: ' + str([r, seen, order]))
            tabs = await ev("[...document.querySelectorAll('[data-tab]')].map(b=>{const [v,p]=b.dataset.tab.split(':');b.click();return b.dataset.tab+'='+[...document.querySelectorAll('[data-panel]')].filter(x=>x.dataset.panel.startsWith(v+':')&&!x.hidden).every(x=>x.dataset.panel.split(':')[1].split(' ').includes(p));})")
            gg = await ev("['Press militar','Curl femoral','Leg press','Push up','Jalón al pecho','Peso muerto rumano','Elevación de piernas colgado','Hip thrust'].map(gpGroup).join()")
            ok('Cada ejercicio va a su músculo, en español y en inglés') if gg == 'Hombro,Isquios,Cuádriceps,Pecho,Espalda,Isquios,Core,Glúteo' else fail('Músculos: ' + gg)
            ok(f'Pestañas de Semana y Gimnasio ({len(tabs)})') if len(tabs) == 6 and all(x.endswith('true') for x in tabs) else fail('Pestañas: ' + str(tabs))
            await ev("openFeedback()")
            f = await ev("(()=>{$('fb-title').value='Recetas';$('fb-text').value='Poder guardar recetas con varios ingredientes';const x=feedbackText();return x.title+'|'+x.body.slice(0,40)})()")
            ok('El formulario de sugerencias prepara el texto') if f.startswith('[BioPeat]') and 'Recetas' in f else fail('Sugerencias: ' + f)
            await ev("$('modal').close()")
            await ev("document.querySelector('#bp-acc-feedback') && 1")
            ok('Sugerencias también en el menú lateral') if await ev("!!$('bp-fb-open')") else fail('Falta «Sugerir una mejora» en el menú lateral')
            ok('B1 normal (tiamina) en usuarios sin benfotiamina') if await ev("metric(MICRO.find(m=>m.k==='b1')).name") == 'B1 · Tiamina' else fail('B1 sigue tratándose como benfotiamina')
            check_errs('v56')
        if part == 'perfiles':
            print('6d. Perfiles y asistente')
            await go_url(); await clear_storage(); await pg.reload(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await pg.wait_for_timeout(250)
            ok('Primera vez: se abre el asistente') if await ev("$('modal').open&&!!$('bp-wiz')") else fail('Al empezar de cero no sale el asistente')
            await ev(WIZ_TO + "('#wiz-name')"); await ev("$('wiz-name').value='Ana';document.querySelector('[data-wiz-sex=female]').click()")
            await ev(WIZ_TO + "('[data-wiz-save]').click()"); await pg.wait_for_timeout(200)
            await pg.reload(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await pg.wait_for_timeout(250)
            r = await ev("({n:activeProfileName(),sex:state.profile.sex,open:$('modal').open,p:dayGoal().p})")
            ok('Perfil de mujer se conserva al cerrar y abrir la app') if r['sex'] == 'female' and r['n'] == 'Ana' and not r['open'] else fail('Perfil de mujer tras recargar: ' + str(r))
            ok('Mujer: al menos 80 g de proteína') if r['p'] >= 80 else fail('Mujer con menos de 80 g de proteína: ' + str(r['p']))
            await load(FIXTURE.read_text(encoding='utf-8'))
            before = await ev("JSON.stringify([state.plan,targetFor('" + DAY + "')])")
            await ev("document.getElementById('open-wizard-settings').click()")
            await ev("document.querySelector('[data-wiz-save]').click()"); await pg.wait_for_timeout(200)
            ok('Guardar el perfil sin cambios no toca la pauta ni las metas') if before == await ev("JSON.stringify([state.plan,targetFor('" + DAY + "')])") else fail('Guardar el asistente sin cambios modifica la pauta o las metas')
            await ev("document.getElementById('open-wizard-settings').click()"); await ev("document.querySelector('[data-wiz-goto=suple]').click()")
            await ev("$('modal').scrollTop=250"); y0 = await ev("$('modal').scrollTop")
            await ev("document.querySelector('[data-wiz-supp=\"2\"]').click()")
            y1 = await ev("$('modal').scrollTop")
            ok('El asistente no vuelve arriba al tocar') if y0 > 0 and abs(y1 - y0) < 5 else fail(f'El asistente salta de {y0} a {y1}')
            await ev("$('modal-close').click()"); await pg.wait_for_timeout(120)
            await ev("(()=>{[...$('modal').querySelectorAll('button')].slice(0,6).forEach(x=>{try{x.click()}catch(e){}})})()"); await pg.wait_for_timeout(250)
            ok('Tocar el asistente ya cerrado no hace nada') if await ev("typeof $==='function'&&!$('modal').open") else fail('Tras cerrar el asistente, sus botones siguen actuando')
            r = await ev(PRESET123)
            ok('Desayuno y batido: se editan en su tarjeta, botones a todo el ancho y tipos de proteína') if r == [True, True, 'Editar desayuno', 300, True, 6, 'Recomendación Peat', 'milk_protein', 'Aislado de proteína de leche', 18, True, 25, 'milk_protein', True, False, True] else fail('Desayuno y batido: ' + str(r))
            r = await ev(ETIQUETA124)
            ok('Proteínas en polvo: etiqueta y minerales medidos, y se corrige la whey guardada solo si no se tocó') if r == [381, 90, 2053, 10, 2050, 408, 82, 390, 381, 99, 380] else fail('Etiquetas de proteínas: ' + str(r))
            r = await ev(INGRED128)
            ok('Editar desayuno y batido: ingredientes escribiendo, sin lista de la despensa, y proteína en los dos') if r == [True, 'leche_entera 200,platano 240', 'miel 20', True, 3, 'ai_yogur_de_coco 125', False, 5, 'Aislado de proteína de leche', True, 'milk_protein 20', True, True, 67, True] else fail('Editor de desayuno y batido: ' + str(r))
            r = await ev(ESTIMA129)
            ok('Proteínas en polvo: sin huecos en ningún micronutriente, y lo apuntado se pone al día salvo lo corregido') if r == ['', 36, 36, 28, 50, 95.2] else fail('Huecos de proteínas: ' + str(r))
            r = await ev(MINERALES126)
            ok('Proteínas en polvo: calcio y fósforo siempre juntos, también en lo apuntado antes, sin tocar lo corregido a mano') if r == [True, 1278, 2050, 1323, 381, 900, 1323, 2050, 1323, 450, 378, 2053, 95, True] else fail('Minerales de proteínas: ' + str(r))
            r = await ev(PEAT143)
            ok('Vitamina A sin caroteno, zinc y cobre por semana, tomas sueltas repartidas y fuentes bien puestas') if all(x is True for x in r[0]) else fail('Cuentas de la v143: ' + str(r[0]))
            ok('Leche y ostras se corrigen también en lo guardado, sin tocar lo puesto a mano') if r[1] == [.1, .1, 2, 9, 16.6, 3, .1, 1.2, .25, 5] else fail('Corrección de leche y ostras: ' + str(r[1]))
            n_foods = await ev("Object.keys(state.foods).length"); n_plan = await ev("state.plan.filter(p=>p.enabled).length")
            await ev("wizOpen({mode:'new'})"); await ev("$('wiz-name').value='Laura';document.querySelector('[data-wiz-sex=female]').click()"); await ev(WIZ_TO + "('[data-wiz-start=peat]').click()")
            await ev(WIZ_TO + "('[data-wiz-save]').click()"); await pg.wait_for_timeout(200)
            r = await ev("({n:activeProfileName(),sex:state.profile.sex,pl:state.plan.filter(p=>p.enabled).map(p=>p.name),d:Object.keys(state.days).length,bk:profV().breakfast.enabled,sh:profV().shake.items.map(i=>i.id),nes:!!state.foods.nesquik})")
            ok('Nuevo perfil con «Lo básico de Peat» (sin nada del perfil activo)') if r['n'] == 'Laura' and r['sex'] == 'female' and len(r['pl']) == 5 and r['bk'] and 'gelatina' in r['sh'] and r['d'] <= 1 and not r['nes'] else fail('Nuevo perfil «Lo básico de Peat»: ' + str(r))
            await ev("$('weight').value='61';$('profile-form').requestSubmit()"); await pg.wait_for_timeout(120)
            ok('Guardar «Mi perfil» no cambia el sexo') if await ev("state.profile.sex") == 'female' else fail('Guardar «Mi perfil» pone el perfil en hombre')
            await ev("switchProfile(ensureProfilesStore().order[0])")
            ok('Al volver al primer perfil vuelve a hombre') if await ev("state.profile.sex==='male'&&OPT.fe.src==='tuya'") else fail('El cambio de perfil no restaura las referencias de hombre')
            r = await ev("(()=>{const o=JSON.parse(JSON.stringify(storableState()));o.appRevision=24;const m=o.plan.find(p=>p.key==='mg'&&p.unit==='g');if(!m)return 'sin';m.value=2;return migrate(o).plan.find(p=>p.id===m.id).value;})()")
            ok('Repara el magnesio estropeado por v54') if r == 'sin' or r > 100 else fail('No repara el magnesio de la pauta: ' + str(r))
            r = await ev("(()=>{const o=JSON.parse(JSON.stringify(storableState()));o.appRevision=25;o.v54={...o.v54,useDiegoPlan:true,goalType:'performance'};o.targetMode='all';o.macroGoals={all:{p:null,f:null},split:{workout:{p:null,f:null},rest:{p:null,f:null}}};const s=migrate(o);return [s.targetMode,s.macroGoals.split.workout.p,s.macroGoals.split.rest.f,s.v54.goalType,'useDiegoPlan' in s.v54];})()")
            ok('El antiguo plan personal pasa a metas guardadas (una vez)') if r[0] == 'split' and r[1] > 0 and r[2] > 0 and r[3] == 'prometabolic' and not r[4] else fail('Migración del plan personal: ' + str(r))
            check_errs('perfiles')
        if part == 'nube':
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev(f"goDate('{DAY}')")
            print('6j. v76: E2EE, EN parser, recomp IMC, A:D, bio y fluidez')
            r = await ev("""async()=>{
              const parsedEn = parseSmart('200 ml whole milk and 2 bananas');
              const okEn = parsedEn.length === 2 && parsedEn[0].amount === 200 && parsedEn[0].unit === 'ml' && parsedEn[1].amount === 240 && parsedEn.every(x=>x.kind==='food' && x.nutrients?.kcal>0);
              const prevW = state.profile.weight, prevH = state.profile.height, prevG = state.v54.goalType, prevMg = state.macroGoals, prevTm = state.targetMode, prevFaf = state.v54.faf[2];
              state.profile.weight = 95; state.profile.height = 178; state.v54.goalType = 'recomp'; state.macroGoals = null; state.targetMode = null; state.v54.faf[2] = FAF[2];
              const tg = targetFor('2026-10-14');
              state.profile.weight = prevW; state.profile.height = prevH; state.v54.goalType = prevG; state.macroGoals = prevMg; state.targetMode = prevTm; state.v54.faf[2] = prevFaf;
              localStorage.setItem('biopeat_ai24', JSON.stringify({key:'SECRET_API_KEY_999'}));
              const key = ensureSyncKey();
              const b = buildCloudBundle();
              const enc = await encryptVaultPayload(b, key);
              const pushed = await cloudPush({force:true});
              const leaked = enc.ciphertext.includes('SECRET_API_KEY') || enc.ciphertext.includes('Tortilla') || JSON.stringify(b).includes('SECRET_API_KEY');
              return {okEn, recompKcal:tg.kcal, recompP:tg.p, recompF:tg.f, adRatio:(NEW_PROFILE_MICRO.male.vitA*3.33)/(NEW_PROFILE_MICRO.male.vitD*40), keyLen:key.length, pushed, leaked, key};
            }""")
            ok('Parser EN reconoce varios alimentos sin IA') if r['okEn'] else fail('parseSmart EN falló: ' + str(r))
            ok(f"Recomp 95 kg ajusta por IMC sin disparar calorías ({r['recompKcal']} kcal, P {r['recompP']}g)") if 1800 <= r['recompKcal'] <= 2850 and r['recompP'] < 180 else fail('targetFor recomp 95kg: ' + str(r))
            ok(f"Perfil nuevo arranca con A:D en zona verde ({r['adRatio']:.2f}:1)") if 2.0 <= r['adRatio'] <= 5.0 else fail('NEW_PROFILE_MICRO A:D: ' + str(r))
            ok('E2EE cifra sin filtrar comidas ni claves de IA y sube a bóveda') if r['pushed'] and not r['leaked'] and r['keyLen'] >= 40 else fail('E2EE push/aislamiento: ' + str(r))
            sync_key = r['key']
            await clear_storage()
            restored = await ev("async(k)=>{const res=await cloudPull(k,{apply:true,forceApply:true});return {found:res.found,applied:res.applied,kcal:totals().all.kcal,days:Object.keys(state.days).length};}", sync_key)
            ok('Recuperación desde nube E2EE tras borrado completo') if restored['found'] and restored['applied'] and restored['days'] >= 3 else fail('E2EE pull falló: ' + str(restored))
            c409 = await ev("""async(k)=>{
              ready = true;
              syncSet(SYNC_KEY_STORE, k);
              const {vaultId,authToken}=await deriveSyncCreds(k);
              const remoteBundle=buildCloudBundle();
              remoteBundle.updated=Date.now()+60000;
              remoteBundle.main.context='REMOTE_409_WIN';
              const enc=await encryptVaultPayload(remoteBundle,k);
              const curRev=getSyncRev();
              await fetch(CLOUD_API+'/api/vault/'+vaultId,{method:'PUT',headers:{'Content-Type':'application/json','X-BioPeat-Auth':authToken},body:JSON.stringify({iv:enc.iv,ciphertext:enc.ciphertext,compressed:enc.compressed,baseRev:curRev,appVersion:APP_VERSION}),credentials:'omit',mode:'cors'});
              state.context='LOCAL_STALE'; state.updated=Date.now()-5000;
              const ps=ensureProfilesStore(); for(const it of Object.values(ps.items||{}))if(it)it.updated=Date.now()-5000; saveProfilesStore(ps);
              const okPush=await cloudPush({force:true});
              return {okPush, ctx:state.context, rev:getSyncRev(), err:cloudState.err};
            }""", sync_key)
            ok('E2EE resuelve conflicto 409 aplicando copia remota más reciente') if c409['okPush'] and c409['ctx'] == 'REMOTE_409_WIN' and c409['rev'] >= 2 else fail('E2EE 409 conflicto falló: ' + str(c409))
            await clear_storage()
            await pg.goto('about:blank')
            await pg.goto(f'{url}#bp-sync={sync_key}')
            await pg.wait_for_selector("body[data-ready='true']")
            for _ in range(40):
                if await ev("Object.keys(state.days).some(d=>(state.days[d].entries||[]).some(e=>e.kind==='food'))"): break
                await pg.wait_for_timeout(150)
            magic = await ev("({hash:location.hash, days:Object.keys(state.days).length, key:getSyncKey()})")
            ok('Enlace mágico #bp-sync= recupera datos y limpia el hash') if magic['hash'] == '' and magic['days'] >= 3 and magic['key'] == sync_key else fail('Enlace mágico #bp-sync= falló: ' + str(magic))
            await ev("""async()=>{flushDeferredSave();const r=localStorage.getItem(STORE),p=localStorage.getItem(PROFILES_KEY)||'';const d=await openDB();db=d;await idbReadWrite('readwrite',r,'current');if(p)await idbReadWrite('readwrite',p,'profiles');}""")
            await ev("localStorage.removeItem(STORE);localStorage.removeItem(PROFILES_KEY);")
            await pg.reload()
            await pg.wait_for_selector("body[data-ready='true']")
            idb_rec = await ev("({days:Object.keys(state.days).length, lsRestored:!!localStorage.getItem(STORE)})")
            ok('Recuperación desde espejo IndexedDB si localStorage se borra') if idb_rec['days'] >= 3 and idb_rec['lsRestored'] else fail('IDB recovery falló: ' + str(idb_rec))
            # v136: arranque con el dibujo guardado, textos compuestos iguales a los normales y nada que descifrar si no hay novedades
            r = await ev("""async(k)=>{
              const w=ms=>new Promise(r=>setTimeout(r,ms)),a=[];prefs.set(CLOUD_OFF_KEY,'0');syncSet(SYNC_KEY_STORE,k);
              const b=buildCloudBundle(),x=bundleTexts(b);a.push(x.full===JSON.stringify(b),await sha256Hex(x.hash)===await bundleHash(b));
              save();const st=ensureProfilesStore();a.push(st.items[st.activeId].data===lastSaved?.o&&profilesText(st)===JSON.stringify(st));
              flushDeferredSave();const pj=()=>JSON.parse(localStorage.getItem(PROFILES_KEY));a.push(!pj().items[st.activeId].data);
              const s=localStorage.getItem(STORE);localStorage.removeItem(STORE);save(true);a.push(localStorage.getItem(STORE)===s);
              localStorage.setItem(STORE,'{}');dispatchEvent(new StorageEvent('storage',{key:STORE}));save(true);a.push(localStorage.getItem(STORE)===s);
              a.push(await cloudPush({force:true}));const dec=decryptVaultPayload;const p=await cloudPull(k,{apply:true});a.push(p.same===true);
              syncSet(SYNC_IV_KEY,'otro');a.push((await cloudPull(k,{apply:true})).same!==true);await w(50);a.push((await cloudPull(k,{apply:true})).same===true);
              return a;}""", sync_key)
            ok('Guardado y nube: textos idénticos, sin escrituras perdidas y sin descifrar lo ya visto') if all(r) else fail('Guardado y nube v136: ' + str(r))
            await ev("async()=>{go('today');goDate(localDate());addEntries([fromFood('huevos',110,'Desayuno')],'x');await new Promise(r=>setTimeout(r,900));flushQueuedSave(true);saveSnap();}")
            await pg.add_init_script("window.__usado=0;document.addEventListener('DOMContentLoaded',()=>{window.__usado=+!!document.querySelector('#energy-card')&&+(window.__snap===null)});")
            await pg.reload(); await pg.wait_for_selector("body[data-ready='true']"); await pg.wait_for_timeout(400)
            # v137: con un solo perfil no hay copia doble; al crear, cambiar y borrar perfiles no se pierde ni se mezcla nada
            PJ = "const pj=()=>JSON.parse(localStorage.getItem(PROFILES_KEY)),n=s=>Object.values(s?.days||{}).flatMap(d=>d.entries).filter(e=>e.kind==='food').length,fl=()=>{flushQueuedSave(true);flushDeferredSave();};"
            antes = await ev("(()=>{" + PJ + "save();fl();return [n(state),!pj().items[pj().activeId].data,n(ensureProfilesStore().items[ensureProfilesStore().activeId].data),n(buildCloudBundle().store.items[ensureProfilesStore().activeId].data)]})()")
            await pg.reload(); await pg.wait_for_selector("body[data-ready='true']")
            r = await ev("(()=>{" + PJ + "const a=[n(state)],st=ensureProfilesStore(),p=st.activeId;a.push(n(st.items[p].data));st.items.b2={id:'b2',name:'B',updated:1,data:defaults()};st.order.push('b2');saveProfilesStore(st);a.push(n(pj().items[p].data));switchProfile('b2');a.push(n(pj().items[p].data),n(state));fl();a.push(n(pj().items[p].data),!!pj().items.b2.data);window.__p0=p;return a})()")
            await pg.reload(); await pg.wait_for_selector("body[data-ready='true']")
            r2 = await ev("(()=>{" + PJ + "const st=ensureProfilesStore(),p=st.order.find(x=>x!=='b2'),a=[st.activeId,n(state)];switchProfile(p);fl();a.push(n(state));deleteProfileById('b2');save();fl();a.push(!pj().items[p].data,Object.keys(pj().items).length);return a})()")
            await pg.reload(); await pg.wait_for_selector("body[data-ready='true']")
            N = antes[0]; r3 = await ev("(()=>{" + PJ + "return n(state)})()")
            ok('Un solo perfil sin copia doble, y varios perfiles sin perder ni mezclar datos') if N > 3 and antes == [N, True, N, N] and r == [N, N, N, N, 0, N, True] and r2 == ['b2', 0, N, True, 1] and r3 == N else fail(f'Copia única: {antes} {r} {r2} {r3}')
            HOY = "$('view-today').innerText+$('week-days').innerText+$('screen-title').innerText+$('screen-sub').innerText"
            r = await ev("(()=>{const f=()=>" + HOY + ",a=f(),v=window.__usado;resetRenderSigs();render();const b=f();document.querySelector('[data-meal-card=Desayuno]').click();return [v,a===b,a.length>200,view];})()")
            ok('Al abrir sale «Hoy» ya dibujado, igual que recién calculado y con sus botones') if r[1] and r[2] and r[3] == 'log' else fail('Dibujo guardado: ' + str(r))
            r = await ev("async()=>{go('today');const g=()=>localStorage.getItem('bp_snap');await new Promise(r=>setTimeout(r,500));saveSnap();const a=!!g();goDate(shift(localDate(),-1));await new Promise(r=>setTimeout(r,500));saveSnap();const b=!g();goDate(localDate());return [a,b]}")
            ok('El dibujo guardado solo vale para hoy') if r == [True, True] else fail('Dibujo de otro día: ' + str(r))
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev(f"goDate('{DAY}')")
            await ev("$('bio-temp').value='98.6';$('bio-temp').dispatchEvent(new Event('change'));$('bio-temp').value='36.8';$('bio-temp').dispatchEvent(new Event('change'));$('bio-pulse').value='78';$('bio-pulse').dispatchEvent(new Event('change'));$('bio-energy').value='4';$('bio-energy').dispatchEvent(new Event('change'));flushDeferredSave()")
            await pg.wait_for_timeout(150)
            await pg.reload(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await ev(f"goDate('{DAY}')")
            bio_f = await ev("(()=>{ $('bio-temp').value='98.6'; $('bio-temp').dispatchEvent(new Event('change')); return day().bio?.temp; })()")
            await ev("$('bio-temp').value='36.8';$('bio-temp').dispatchEvent(new Event('change'));flushDeferredSave()")
            bio_r = await ev("({b:day().bio,exp:buildAIExportText('7'),fConv:arguments[0]})") if False else await ev("(f=>({b:day().bio,exp:buildAIExportText('7'),fConv:f}))", bio_f)
            ok('Bio (temp/°F->°C/pulso/energía) persiste y entra en el informe IA') if bio_r['b'] and abs(bio_r['b']['temp'] - 36.8) < 0.01 and abs((bio_r['fConv'] or 0) - 37.0) < 0.15 and bio_r['b']['pulse'] == 78 and '36,8' in bio_r['exp'] else fail('Bio persistencia/export: ' + str(bio_r)[:200])
            ms_per_tap = await ev("""()=>{const id=day().entries.find(e=>e.kind==='food')?.id;if(!id)return -1;const t0=performance.now();for(let i=0;i<5;i++)stepQuantity(id,i%2?1:-1);return (performance.now()-t0)/5;}""")
            ok(f'Fluidez de respuesta al pulsar ({ms_per_tap:.1f} ms/toque)') if 0 <= ms_per_tap < 80 else fail(f'Latencia excesiva en toques: {ms_per_tap:.1f} ms')
            # Dos pestañas, marcas de borrado (comidas/entrenos/perfiles), perfiles dañados y recuperación nube
            pg2 = await ctx.new_page()
            await pg2.goto(url); await pg2.wait_for_selector("body[data-ready='true']")
            id_a = await ev("()=>{goDate(localDate());addEntries([fromFood('huevos',100,'Desayuno')],'a');flushQueuedSave(true);return day().entries.at(-1).id;}")
            id_b = await pg2.evaluate("()=>{goDate(localDate());addEntries([fromFood('platano',120,'Comida')],'b');flushQueuedSave(true);return day().entries.at(-1).id;}")
            tabs_both = await ev("JSON.parse(localStorage.getItem(STORE)).days[localDate()].entries.map(e=>e.id)")
            await pg2.evaluate("()=>{undo();flushQueuedSave(true);}")
            tabs_undo = await pg2.evaluate("JSON.parse(localStorage.getItem(STORE)).days[localDate()].entries.map(e=>e.id)")
            await pg2.evaluate("id=>{setQuantity(id,250);state.profile.weight=71;queueSave();flushQueuedSave(true);}", id_a)
            await pg.wait_for_timeout(350)
            idle = await ev("id=>{const q=day().entries.find(e=>e.id===id)?.amount,w=state.profile.weight;undo();addEntries([fromFood('huevos',60,'Cena')],'c');flushQueuedSave(true);undo();flushQueuedSave(true);const s=JSON.parse(localStorage.getItem(STORE));return [q,w,s.days[localDate()].entries.find(e=>e.id===id)?.amount,s.profile.weight];}", id_a)
            ok('La pestaña en reposo toma lo editado en la otra, y guardar o deshacer no lo pisa') if idle == [250, 71, 250, 71] else fail('Pestaña en reposo: ' + str(idle))
            await pg2.close()
            c2 = await ctx.browser.new_context(); t1 = await c2.new_page(); t2 = await c2.new_page()
            for t in (t1, t2): await t.goto(url); await t.wait_for_selector("body[data-ready='true']")
            await t1.evaluate("()=>{change(()=>{state.profile.weight=81;});flushQueuedSave(true);const st=ensureProfilesStore();st.items.p_b={id:'p_b',name:'Berta',updated:Date.now(),data:defaults()};st.order.push('p_b');saveProfilesStore(st);flushDeferredSave();}")
            await t1.wait_for_timeout(400)
            await t1.evaluate("()=>{const st=ensureProfilesStore();_loadProfState(st,'p_b');change(()=>{state.profile.weight=52;});flushQueuedSave(true);}")
            await t2.wait_for_timeout(900); await t2.wait_for_selector("body[data-ready='true']")
            other = await t2.evaluate("()=>{const a=[activeProfileId(),state.profile.weight];addEntries([fromFood('huevos',60,'Cena')],'x');flushQueuedSave(true);const s=ensureProfilesStore();return [...a,Object.entries(s.items).filter(([k])=>k!=='p_b').map(([,v])=>v.data?.profile?.weight)];}")
            ok('Cambiar de perfil en una pestaña no mezcla personas en la otra') if other == ['p_b', 52, [81]] else fail('Perfil entre pestañas: ' + str(other))
            await c2.close()
            ok('Dos pestañas unen cambios al guardar y Deshacer sigue funcionando') if id_a in tabs_both and id_b in tabs_both and id_a in tabs_undo and id_b not in tabs_undo else fail(f'Dos pestañas: {id_a}/{id_b} in {tabs_both[-3:]} / undo: {tabs_undo[-3:]}')
            tomb = await ev("""()=>{
              const d=date,now=Date.now(),old=now-200*864e5;
              const e1=cleanEntry({...fromFood('huevos',100,'Desayuno'),id:'e_del'});
              const e2=cleanEntry({...fromFood('platano',120,'Comida'),id:'e_keep'});
              const e3=cleanEntry({...fromFood('huevos',200,'Cena'),id:'e_edit',updated:now+5000});
              const base={...clone(storableState()),updated:now-1000,days:{[d]:{entries:[e1,e3]}},workouts18:[{id:'w_del',title:'W',date:d,sets:[]}]};
              const a={...clone(base),updated:now,days:{[d]:{entries:[]}},workouts18:[],deleted:{e:{e_del:now,e_edit:now,e_old:old},w:{w_del:now}}};
              const b={...clone(base),updated:now-500,days:{[d]:{entries:[e1,e2,e3]}},workouts18:[{id:'w_del',title:'W',date:d,sets:[]}]};
              const m=mergeStateData(a,b);
              change(()=>{day().entries.push(cleanEntry({...fromFood('huevos',90,'Desayuno'),id:'e_u1'}));},'add');
              change(()=>{day().entries=day().entries.filter(x=>x.id!=='e_u1');markDeleted('e','e_u1');},'del');
              const m1=!!state.deleted?.e?.e_u1; undo(); const m2=!!state.deleted?.e?.e_u1;
              const st1={activeId:'p1',order:['p1'],items:{p1:{id:'p1',name:'A',updated:now,data:defaults()}},deleted:{p2:now}};
              const st2={activeId:'p1',order:['p1','p2'],items:{p1:{id:'p1',name:'A',updated:now-500,data:defaults()},p2:{id:'p2',name:'B',updated:now-1000,data:defaults()}}};
              const mp=mergeCloudBundles({v:1,updated:now,store:st1,main:st1.items.p1.data},{v:1,updated:now-500,store:st2,main:st2.items.p1.data});
              const st3={activeId:'p1',order:['p1'],items:{p1:{id:'p1',name:'A',updated:now-1000,data:defaults()}},deleted:{p1:now}};
              const mp2=mergeCloudBundles({v:1,updated:now,store:st3,main:st3.items.p1.data},{v:1,updated:now-500,store:st3,main:st3.items.p1.data});
              const ue=day().entries.find(x=>x.id==='e_u1'),uv=mergeStateData({...clone(storableState())},{...clone(base),days:{},deleted:{e:{e_u1:now}}});
              ue.updated||fail_undo();function fail_undo(){throw Error('deshacer no renueva la fecha')}
              if(!uv.days[d].entries.some(x=>x.id==='e_u1'))throw Error('la marca de la nube gana a lo recuperado');
              return {es:m.days[d].entries.map(x=>x.id).sort(),ws:m.workouts18.map(x=>x.id),oldPruned:!m.deleted?.e?.e_old,m1,m2,pi:Object.keys(mp.store.items),piSafe:Object.keys(mp2.store.items)};
            }""")
            ok('Marcas de borrado: comidas, entrenos, perfiles, edición posterior y Deshacer') if tomb['es'] == ['e_edit', 'e_keep'] and tomb['ws'] == [] and tomb['oldPruned'] and tomb['m1'] and not tomb['m2'] and tomb['pi'] == ['p1'] and tomb['piSafe'] == ['p1'] else fail('Marcas de borrado: ' + str(tomb))
            await ev("""async()=>{const st=ensureProfilesStore();st.items.p_extra={id:'p_extra',name:'Extra',updated:Date.now(),data:defaults()};if(!st.order.includes('p_extra'))st.order.push('p_extra');saveProfilesStore(st);flushDeferredSave();if(!db)db=await openDB();await idbReadWrite('readwrite',localStorage.getItem(PROFILES_KEY),'profiles');localStorage.setItem(PROFILES_KEY,'{CORRUPT_PROF');}""")
            await pg.reload(); await pg.wait_for_selector("body[data-ready='true']")
            prof_rec = await ev("({hasExtra:!!ensureProfilesStore().items.p_extra,corrupt:localStorage.getItem('bp_profiles_corrupt')})")
            ok('Lista de perfiles ilegible guarda el texto dañado y recupera de IndexedDB') if prof_rec['hasExtra'] and prof_rec['corrupt'] == '{CORRUPT_PROF' else fail('Perfiles corruptos: ' + str(prof_rec))
            await ev("async()=>{syncSet(SYNC_KEY_STORE,arguments[0]);prefs.set(CLOUD_OFF_KEY,'0');await cloudPush({force:true});localStorage.setItem(STORE,'{BAD');localStorage.setItem(PROFILES_KEY,'{BAD');prefs.set('bp_sync_dirty','1');if(!db)db=await openDB();await idbReadWrite('readwrite','{BAD','current');await idbReadWrite('readwrite','{BAD','profiles');}" if False else "(async k=>{syncSet(SYNC_KEY_STORE,k);prefs.set(CLOUD_OFF_KEY,'0');await cloudPush({force:true});localStorage.setItem(STORE,'{BAD');localStorage.setItem(PROFILES_KEY,'{BAD');prefs.set('bp_sync_dirty','1');if(!db)db=await openDB();await idbReadWrite('readwrite','{BAD','current');await idbReadWrite('readwrite','{BAD','profiles');})", sync_key)
            await pg.reload(); await pg.wait_for_selector("body[data-ready='true']")
            for _ in range(30):
                if await ev("getSyncRev()>0 && Object.keys(state.days).some(d=>(state.days[d].entries||[]).some(e=>e.kind==='food'))"): break
                await pg.wait_for_timeout(150)
            cloud_rec = await ev("({days:Object.keys(state.days).length,rev:getSyncRev()})")
            ok('Recuperación automática desde la nube cuando fallan todas las copias locales') if cloud_rec['days'] >= 3 and cloud_rec['rev'] >= 1 else fail('Recuperación nube tras fallo total: ' + str(cloud_rec))
            check_errs('v76')

        if part.startswith('7-'):
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev(f"goDate('{DAY}')"); await ev("renderWeekly();renderGym();go('micros')"); await pg.wait_for_timeout(200)
            print('7. Pulsar todos los botones')
            n = 0
            skip = re.compile(r'export|backup|forget|import|clear-foods|bp-clip|menu-backup|fb-send|fb-share|cloud-delete|cloud-passmgr|cloud-magic|cloud-link')
            bad = 0
            for vname in part.split('-')[1].split('+'):
                await ev(f"go('{vname}')"); await pg.wait_for_timeout(120)
                await ev("document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=false)")
                vn = await ev("""()=>{let i=0;document.querySelectorAll('button').forEach(b=>{if(b.closest('dialog')||!b.checkVisibility())return;b.dataset.t=i++;});return i;}""")
                for i in range(vn):
                    info = await ev(f"(()=>{{const b=document.querySelector('[data-t=\"{i}\"]');return b?(b.id||'')+' '+b.textContent.trim().slice(0,30):null}})()")
                    if not info or skip.search(info): continue
                    try:
                        await ev(f"document.querySelector('[data-t=\"{i}\"]').click()")
                        await pg.wait_for_timeout(45)
                        if await ev("$('modal').open"):
                            await ev("(()=>{const m=$('modal');const bs=[...m.querySelectorAll('button')].filter(x=>!/eliminar|delete|borrar/i.test(x.textContent+(x.dataset.deleteworkout||'')+(x.dataset.deletePlan||'')+(x.dataset.deleteFood||'')));for(const x of bs.slice(0,4)){try{x.click()}catch(e){}}})()")
                            await pg.wait_for_timeout(45)
                            await ev("$('modal').open&&$('modal').close()")
                    except Exception as ex:
                        bad += 1; fail(f'Botón «{info}»: {str(ex)[:120]}')
                    if not await ev("typeof $==='function'"):
                        bad += 1; fail(f'Botón «{info}» saca de la app (historial): {pg.url}'); await go_url(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await ev(f"go('{vname}')"); await ev("document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=false)"); await ev("""()=>{let i=0;document.querySelectorAll('button').forEach(b=>{if(b.closest('dialog')||!b.checkVisibility())return;b.dataset.t=i++;});return i;}""")
                    if errs:
                        bad += 1; fail(f'Botón «{info}» provoca error: {errs[0][:200]}'); errs.clear()
                n += vn
            ok(f'{n} botones pulsados sin errores ({part[2:]})') if not bad else None

        if part == 'lleno':
            print('6k. v100: espacio del navegador lleno')
            await load(FIXTURE.read_text(encoding='utf-8'))
            async def recargar():
                await pg.reload(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await pg.wait_for_timeout(500)
            plato = "const e=n=>cleanEntry({kind:'food',name:n,meal:'Cena',amount:200,basis:200,unit:'g',nutrients:{kcal:300,p:20,c:30,f:10}});const fin=async()=>{flushQueuedSave(true);await writeQueue;await writeQueue;};"
            ver = "({m:storageMode,big:[...bigParts].sort().join(),p:activeProfileName(),n:day().entries.filter(e=>/^Lleno/.test(e.name)).length,otros:Object.values(ensureProfilesStore().items).map(i=>i.name+':'+Object.values(i.data.days).flatMap(d=>d.entries).filter(e=>/^Lleno/.test(e.name)).length).sort().join()})"
            await ev("async()=>{" + plato + """
              const st=ensureProfilesStore();st.items.otro={id:'otro',name:'Otro',updated:1,data:defaults()};st.order.push('otro');saveProfilesStore(st);await fin();
              let s='x'.repeat(1e6),i=0;while(s.length>20){try{localStorage.setItem('junk'+i++,s);}catch(x){s=s.slice(0,s.length/2);}}
              for(let k=0;k<9;k++)addEntries([e('Lleno '+k)]);await fin();}""")
            m0 = await ev("storageMode"); await recargar(); r1 = await ev(ver)
            good = m0 == 'idb' and r1['n'] == 9 and r1['otros'] == 'Mi perfil:9,Otro:0' and r1['p'] == 'Mi perfil'
            ok('Con el espacio lleno no se pierde lo último al recargar') if good else fail(f'Espacio lleno: {m0} {r1}')
            await ev("async()=>{" + plato + "switchProfile('otro');addEntries([e('Lleno del otro')]);await fin();}")
            await recargar(); r2 = await ev(ver)
            ok('… ni se mezclan los perfiles') if r2['p'] == 'Otro' and r2['n'] == 1 and r2['otros'] == 'Mi perfil:9,Otro:1' else fail(f'Perfiles con espacio lleno: {r2}')
            # Si IndexedDB no responde: avisa, no sobrescribe y no sube nada a la nube
            await ev("async()=>{for(const k of Object.keys(localStorage))if(k.startsWith('junk'))localStorage.removeItem(k);const r=JSON.stringify(storableState());keepBig('current',STORE,r,()=>{});keepBig('profiles',PROFILES_KEY,JSON.stringify(ensureProfilesStore()),()=>{});await writeQueue;ready=false;}")
            await pg.add_init_script("if(sessionStorage.getItem('sin_idb')){IDBFactory.prototype.open=()=>{throw Error('bloqueado');};}")
            antes = json.dumps(vaults, sort_keys=True)
            await ev("sessionStorage.setItem('sin_idb','1')"); await recargar()
            r3 = await ev("async()=>{" + plato + "const t=$('toast-text').textContent,w=$('modal').open;addEntries([e('Lleno falso')]);await fin();const c=await cloudPush({force:true});return {t,w,c,ls:!!localStorage.getItem(STORE)||!!localStorage.getItem(PROFILES_KEY),big:localStorage.getItem(BIG_KEY)};}")
            good = 'No se han podido leer' in r3['t'] and not r3['w'] and r3['c'] is False and not r3['ls'] and 'current' in (r3['big'] or '') and json.dumps(vaults, sort_keys=True) == antes
            ok('Si no se pueden leer los datos avisa y no sobrescribe nada') if good else fail(f'Lectura fallida: {r3}')
            await ev("sessionStorage.clear()"); await recargar(); r4 = await ev(ver)
            ok('Al volver a abrir recupera todo') if r4['n'] == 1 and r4['otros'] == 'Mi perfil:9,Otro:1' else fail(f'Tras el fallo: {r4}')
            await ev("async()=>{" + plato + "addEntries([e('Lleno libre')]);await fin();}")
            await recargar(); r5 = await ev(ver)
            ok('Con espacio libre vuelve al guardado normal') if r5['m'] == 'local' and r5['big'] == '' and r5['n'] == 2 else fail(f'Vuelta a lo normal: {r5}')
            check_errs('espacio lleno')

        if part == 'v81':
            print('8. Comprobaciones v81 (despensa por unidades, topbar, inicio.html, inglés automático)')
            # 8a. Despensa por unidades: «una galleta príncipe» NO debe guardar 1 g
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev("go('add')")
            await ev("""(()=>{state.foods['ai_galleta_principe']=cleanFood('ai_galleta_principe',{name:'Galleta Príncipe (una unidad)',unit:'g',basis:100,source:'IA',keywords:['galleta principe'],nutrients:{kcal:480,p:6,c:68,f:20}});$('smart-input').value='una galleta principe';})()""")
            await ev("$('smart-add').click()")
            await pg.wait_for_timeout(150)
            unit_modal = await ev("$('modal').open && !!$('unit-w-val')")
            if unit_modal:
                await ev("$('unit-w-val').value='20'; $('unit-w-form').requestSubmit()")
                await pg.wait_for_timeout(150)
                added_g = await ev("day().entries.filter(e=>e.foodId==='ai_galleta_principe').at(-1)?.amount")
                ok('Despensa por unidades pide peso (20 g) y no guarda 1 g') if added_g == 20 else fail(f'Despensa por unidades guardó {added_g} g')
            else:
                fail('No abrió el modal de peso por unidad para «una galleta principe»')

            # 8a2. La despensa recuerda lo comido: sin IA, del historial, por perfil y tras recargar
            r = await ev("""(async()=>{
              const out={},q=t=>{foodsQuery=t;renderFoods(true);return $('foods-list').innerText;};
              $('foods-card').open=true;
              $('smart-input').value='200 g salmon';await analyzeDay();
              out.local=/salm/i.test(q('salmon'))&&!!state.foods[day().entries.at(-1).foodId];
              $('smart-input').value='1 cucharada de miel; 100 g salmon';await analyzeDay();
              out.otra=day().entries.filter(e=>/salm/i.test(e.name)).length===2;
              const e=n=>cleanEntry({kind:'food',name:n,meal:'Cena',amount:200,basis:200,unit:'g',nutrients:{kcal:300,p:20,c:30,f:10}});
              change(()=>{ensureDay('2026-02-03').entries.push(e('Arroz con pollo al curry'),{...e('Ficha borrada'),foodId:'custom_x'});});
              out.viejo=/Arroz con pollo/.test(q('pollo arroz'))&&/Arroz con pollo/.test(q('pollos'));
              out.borrada=!/Ficha borrada/.test(q('ficha borrada'));
              q('curry');document.querySelector('#foods-list [data-pantry-add]').click();
              const a=day().entries.at(-1);out.anadir=a.amount===100&&Math.round(entryValues(a).kcal)===150&&!!state.foods[a.foodId];
              editFood(a.foodId);$('food-name').value='Arroz renombrado';$('food-form').requestSubmit();
              out.editar=/Arroz renombrado/.test($('foods-list').innerText);
              const st=ensureProfilesStore();st.items.otro={id:'otro',name:'Otro',updated:1,data:defaults()};st.order.push('otro');
              const mio=st.activeId;switchProfile('otro');out.ajeno=!/Arroz|Salm/.test(q('renombrado')+q('salmon'));
              switchProfile(mio);out.propio=/Arroz renombrado/.test(q('curry')+q('renombrado'));
              q('');save();flushDeferredSave();return out;})()""")
            await pg.reload(); await pg.wait_for_function("() => document.body.dataset.ready==='true'"); await pg.wait_for_timeout(300)
            r['recarga'] = await ev("Object.values(state.foods).some(f=>f.name==='Arroz renombrado')&&Object.values(state.foods).some(f=>/salm/i.test(f.name))")
            mal = [k for k, v in r.items() if not v]
            ok('La despensa recuerda todo lo comido y cada perfil ve lo suyo') if not mal else fail('La despensa olvida cosas: ' + ', '.join(mal))
            await ev("go('add')")

            # 8a3. Favoritos: la estrella se ve sin desplegar nada y marca y desmarca, también en la despensa
            r = await ev("""(async()=>{
              const out={},n=()=>state.favorites22.length,w=()=>new Promise(f=>setTimeout(f,80));
              go('add');setTab('add:habitual');state.favorites22=[];drawQuickFoods();await w();
              const st=()=>document.querySelector('#bp-chips .star');
              out.visible=$('bp-chips').classList.contains('compact-chips')&&st().getBoundingClientRect().width>=44;
              st().click();await w();out.marca=n()===1&&!!document.querySelector('#bp-chips .fav');
              st().click();await w();out.desmarca=n()===0;
              setTab('add:despensa');$('foods-card').open=true;foodsQuery='';renderFoods(true);await w();
              const id=document.querySelector('[data-pantry-fav]').dataset.pantryFav;
              const p=()=>document.querySelector('[data-pantry-fav="'+CSS.escape(id)+'"]');
              out.despensaVisible=p().getBoundingClientRect().width>=44;
              p().click();await w();out.despensaMarca=n()===1&&p().textContent==='★';
              p().click();await w();out.despensaDesmarca=n()===0&&p().textContent==='☆';
              setTab('add:habitual');return out;})()""")
            mal = [k for k, v in r.items() if not v]
            ok('Los favoritos se marcan y desmarcan en lo habitual y en la despensa') if not mal else fail('Favoritos: ' + ', '.join(mal))

            # 8b. Controles flotantes al hacer scroll (logo y tema arriba)
            await ev("window.scrollTo(0, 700)")
            await pg.wait_for_timeout(150)
            await pg.mouse.move(30, 30); await pg.mouse.down(); await pg.mouse.move(200, 300, steps=5); await pg.mouse.up(); await pg.wait_for_timeout(100)
            mv = await ev("(()=>{const r=$('bp-menu-btn').getBoundingClientRect();return r.left<30&&r.top<30})()"); ok('El logo no se mueve de su sitio') if mv else fail('El logo se ha movido al arrastrarlo')
            top_ok = await ev("(()=>{syncDatePill();return $('bp-menu-btn').classList.contains('scrolled') && !$('bp-top-theme').hidden && $('bp-top-theme').getBoundingClientRect().right>320;})()")
            ok('Controles flotantes visibles al hacer scroll') if top_ok else fail('Controles flotantes no aparecen al hacer scroll')

            # 8b2. Cada sección es una pantalla: solo se ve una, recuerda la altura y la barra se puede deslizar
            r = await ev("""(async()=>{
              const w=ms=>new Promise(r=>setTimeout(r,ms)),out={},vis=()=>[...document.querySelectorAll('main>section')].filter(s=>s.offsetHeight).map(s=>s.id).join();
              const ids={today:'view-today',add:'view-add',log:'view-log',micros:'view-micros',supplements:'view-supplements',week:'weekly',exercise:'exercise',settings:'view-settings'};
              for(const v in ids){go(v);if(vis()!==ids[v])out[v]=vis();}
              const tap=v=>document.querySelector('.bottom-nav [data-view='+v+']').click();
              tap('today');await w(60);window.scrollTo({top:600,behavior:'instant'});await w(60);const y=scrollY;tap('week');await w(60);
              if(scrollY>5)out.arriba=scrollY;tap('today');await w(60);if(Math.abs(scrollY-y)>5)out.recuerda=[y,scrollY];
              openAISetup();await w(60);if(vis()!=='view-settings')out.reveal=vis();
              const g=document.querySelector('.nav-glass'),b=g.getBoundingClientRect(),t=x=>new Touch({identifier:1,target:g,clientX:x,clientY:b.top+20});
              const f=(n,x)=>g.dispatchEvent(new TouchEvent(n,{bubbles:true,cancelable:true,touches:n==='touchend'?[]:[t(x)],changedTouches:[t(x)]}));
              f('touchstart',b.left+20);f('touchmove',b.left+b.width*.45);f('touchmove',b.left+b.width*.7);f('touchend',b.left+b.width*.7);await w(60);
              if(vis()!=='weekly')out.deslizar=vis();if(!$('bp-drawer').hidden)out.menu=1;
              const d=date;go('log');$('prev-date').click();if(date!==shift(d,-7)||$('go-today').hidden)out.semana=date;
              for(const v of ['log','today'])for(let i=1;i<8;i++){go(v);goDate(shift(d,-i));const h=$('screen-title');if(h.scrollWidth>h.clientWidth)out.titulo=h.textContent;}goDate(d);go('log');
              if(document.querySelectorAll('#week-days .ds-day').length!==7)out.dias=1;
              go('add');return out;})()""")
            ok('Pantallas: una cada vez, recuerdan la altura y la barra se desliza') if not r else fail(f'Pantallas: {r}')

            # 8c. inicio.html en navegador normal + simulador + Instagram UA
            inicio_url = f'http://127.0.0.1:{port}/inicio.html'
            ig_ctx = await b.new_context(viewport={'width': 400, 'height': 850}, user_agent='Mozilla/5.0 (Linux; Android 14) Instagram 310.0.0.0')
            ig_pg = await ig_ctx.new_page()
            ig_errs = []
            ig_pg.on('pageerror', lambda e: ig_errs.append(str(e)))
            await ig_pg.goto(inicio_url, wait_until='load')
            ig_info = await ig_pg.evaluate("""(()=>{
                const ib=document.getElementById('install'), bar=document.getElementById('inapp-bar');
                const k0=document.getElementById('sim-kcal')?.textContent;
                document.getElementById('sim-quick-add')?.click();
                const k1=document.getElementById('sim-kcal')?.textContent;
                return {instVisible: !ib.hidden, inappVisible: !bar.hidden, k0, k1};
            })()""")
            ok('inicio.html: instalar visible, aviso Instagram y simulador vivo') if ig_info['instVisible'] and ig_info['inappVisible'] and ig_info['k0'] != ig_info['k1'] and not ig_errs else fail(f'inicio.html fallo: {ig_info} {ig_errs}')
            await ig_ctx.close()

            # 8d. Idioma automático en inglés para países no hispanohablantes
            en_ctx = await b.new_context(viewport={'width': 400, 'height': 850}, locale='en-US', bypass_csp=True)
            en_pg = await en_ctx.new_page()
            await en_pg.goto(url, wait_until='load')
            await en_pg.wait_for_function("() => document.body.dataset.ready==='true'")
            en_lang = await en_pg.evaluate("({lang:document.documentElement.lang, dict:Object.keys(window.I18N_EN||{}).length})")
            ok('Idioma automático en inglés fuera de países hispanohablantes') if en_lang['lang'] == 'en' and en_lang['dict'] > 100 else fail(f'Auto-inglés falló: {en_lang}')
            await en_ctx.close()

            # 8e. Normalización de grasas (v88): yogur desnatado 125g f=0.4 y casos límite
            await ev("go('add')")
            fat_res = await ev("""(()=>{
                const yogur = 'BIOPEAT: ' + JSON.stringify({meal:'Cena',name:'Yogur desnatado sin lactosa',grams:125,kcal:63,p:6.7,c:8.2,f:0.4,satFat:0.25,monoFat:null,pufa:null});
                const [e1] = parseBIO(yogur, 'Cena');
                const n1 = e1.nutrients;
                const s1 = (n1.satFat||0) + (n1.monoFat||0) + (n1.pufa||0);
                const [e0] = parseBIO({meal:'Cena',name:'Gelatina 0%',grams:100,kcal:10,p:2,c:0,f:0,satFat:0.2,monoFat:0.5,pufa:null}, 'Cena');
                const n0 = e0.nutrients;
                const [er] = parseBIO({meal:'Cena',name:'Queso fresco 0%',grams:100,kcal:50,p:8,c:3,f:0.4,satFat:0.2,monoFat:0.2,pufa:0.2}, 'Cena');
                const nr = er.nutrients;
                const sr = (nr.satFat||0) + (nr.monoFat||0) + (nr.pufa||0);
                const [eh] = parseBIO({meal:'Cena',name:'Yogur desnatado',grams:125,kcal:63,p:6.7,c:8.2,f:0.4,satFat:0.2,monoFat:2.0,pufa:null}, 'Cena');
                const nh = eh.nutrients;
                const sh = (nh.satFat||0) + (nh.monoFat||0) + (nh.pufa||0);
                $('bp-paste').value = yogur;
                $('bp-paste-meal').value = 'Cena';
                $('bp-paste-add').click();
                const added = day().entries.some(e=>e.name==='Yogur desnatado sin lactosa' && e.meal==='Cena' && e.amount===125);
                return {
                    yOk: n1.f===0.4 && (n1.satFat||0)<=0.4 && (n1.monoFat||0)<=0.4 && (n1.pufa||0)<=0.4 && s1<=0.402,
                    zOk: n0.f===0 && (n0.satFat||0)===0 && (n0.monoFat||0)===0 && (n0.pufa||0)===0,
                    rOk: nr.f===0.4 && sr<=0.402 && sr>=0.39,
                    hOk: nh.f===0.4 && (nh.monoFat||0)<=0.4 && sh<=0.402,
                    added,
                    n1, n0, nr, nh
                };
            })()""")
            ok('Normalización de grasas: yogur desnatado 125g (f=0.4) y casos límite sin bloqueos') if fat_res['yOk'] and fat_res['zOk'] and fat_res['rOk'] and fat_res['hOk'] and fat_res['added'] else fail(f'Normalización de grasas falló: {fat_res}')

            # 8g. Registro: se ve que cada alimento se puede tocar, y se cambia, edita y elimina
            r = await ev("""(async()=>{
              const w=ms=>new Promise(r=>setTimeout(r,ms)),out=[],q=s=>document.querySelector('#full-log '+s);
              addEntries([cleanEntry({kind:'food',name:'Zzregistro',meal:'Otro',amount:100,basis:100,unit:'g',nutrients:{kcal:100,p:5,c:10,f:4}})]);
              const id=day().entries.at(-1).id,x=()=>day().entries.find(e=>e.id===id);go('log');await w(80);
              const row=q('[data-log-open="'+id+'"]');if(!row.querySelector('svg')?.getBoundingClientRect().width)out.push('sin lápiz');
              row.click();if(!q('[data-remove="'+id+'"]').offsetHeight)out.push('no se abre');
              q('[data-step="+"][data-step-id="'+id+'"]').click();if(x().amount<=100)out.push('cantidad');
              q('[data-edit-entry="'+id+'"]').click();$('entry-amount').value='50';$('entry-form').requestSubmit();await w(80);if(x().amount!==50)out.push('editar');
              q('[data-remove="'+id+'"]').click();if(x())out.push('eliminar');go('add');return out;})()""")
            ok('Registro: lápiz a la vista, y cambiar cantidad, editar y eliminar funcionan') if not r else fail('Registro de comidas: ' + ', '.join(r))

            # 8f. Un plato sin macros y desconocido no bloquea la foto, y repetir vuelve a preguntar
            pide = {'n': 0, 'mal': True}
            async def crema_mock(route):
                gen = json.loads(route.request.post_data or '{}').get('generationConfig', {})
                props = gen.get('responseJsonSchema', {}).get('properties', {}).get('items', {}).get('items', {}).get('properties', {})
                pide['n'] += 1
                if 'grams' in props: its = [{'meal': 'Comida', 'name': 'Zzcremita misteriosa', 'grams': 300, 'src': 'ref', 'ref': 'zz_inventado', 'assumptions': ''},
                                            {'meal': 'Comida', 'name': 'Zumo de naranja', 'grams': 250, 'src': 'ref', 'ref': 'zumo_naranja', 'assumptions': ''}]
                else: its = [{'i': 0}] if pide['mal'] else [{'i': 0, 'kcal': 178, 'p': 5, 'c': 20, 'f': 8.7}]
                await route.fulfill(status=200, content_type='application/json', body=json.dumps({'candidates': [{'content': {'parts': [{'text': json.dumps({'items': its})}]}}]}))
            await pg.unroute('https://generativelanguage.googleapis.com/**')
            await pg.route('https://generativelanguage.googleapis.com/**', crema_mock)
            foto = "(async()=>{$('ai-mode').value='direct';$('gemini-key').value='x';photo={mimeType:'image/jpeg',data:'AAAA'};const n=day().entries.length;let e='';try{await analyzeDay(true);}catch(x){e=x.message;}return{e,add:day().entries.slice(n).map(x=>[x.name,Math.round(entryValues(x).kcal)])};})()"
            r1 = await ev(foto); n1 = pide['n']; pide['mal'] = False; r2 = await ev(foto)
            ok('Foto con un plato sin macros: se calculan aparte y repetir vuelve a preguntar') if 'Zzcremita' in r1['e'] and not r1['add'] and n1 == 2 and pide['n'] == 4 and not r2['e'] and len(r2['add']) == 2 and r2['add'][0][1] == 178 and r2['add'][1][1] > 50 else fail(f'Foto sin macros: {r1} {r2} {pide}')

        if part == 'arranque':
            print('9. Arranque en dos fases (app.js pinta «Hoy» y extra.js llega después)')
            old = FIXTURE.read_text(encoding='utf-8')
            await load(old)
            await pg.wait_for_timeout(900)
            now = await ev('JSON.stringify({...storableState(),updated:Date.now()})')
            async def boot(data, prefs, mode):
                c2 = await b.new_context(viewport={'width': 400, 'height': 850}, locale='es-ES', reduced_motion='reduce', service_workers='block')
                p2 = await c2.new_page(); e2 = []
                p2.on('pageerror', lambda e: e2.append(str(e)[:160]))
                await p2.clock.set_fixed_time(NOW)
                await p2.route('https://**', lambda r: r.fulfill(status=204, body=''))
                gate = asyncio.Event()
                async def extra(r):
                    if mode == 'nunca': await r.abort(); return
                    await gate.wait(); await r.continue_()
                await p2.goto(url.replace('index.html', 'manifest.json'))
                await p2.evaluate("([d,p])=>{if(d)localStorage.setItem('biopeat_pro_v10',d);for(const k in p)localStorage.setItem(k,p[k])}", [data, prefs])
                await p2.route('**/assets/extra.js*', extra)
                await p2.goto(url, wait_until='commit')
                return c2, p2, e2, gate
            for nm, pf in [('oscuro', {}), ('claro y resumen antiguo', {'bp_theme': 'light', 'biopeat_density19': 'compact'}), ('inglés', {'bp_lang': 'en'})]:
                c2, p2, e2, gate = await boot(now, pf, 'lento')
                await p2.wait_for_function("()=>document.body?.dataset.painted==='true'", timeout=8000)
                r = await p2.evaluate("({kcal:document.getElementById('energy-current').textContent,rat:document.querySelectorAll('#ratio-summary .eq').length,comidas:document.querySelectorAll('#bp-meals [data-meal-card]').length,listo:document.body.dataset.ready||''})")
                await p2.evaluate("document.querySelector('.day-tabs [data-view=log]').click()")
                gate.set()
                await p2.wait_for_function("()=>document.body.dataset.ready==='true'&&view==='log'", timeout=8000)
                good = r['rat'] == 5 and r['comidas'] >= 3 and int(re.sub(r'\D', '', r['kcal']) or 0) > 500 and not r['listo'] and not e2
                ok(f'Pinta «Hoy» sin esperar al resto y no pierde un toque adelantado ({nm})') if good else fail(f'Arranque partido ({nm}): {r} {e2}')
                await c2.close()
            c2, p2, e2, gate = await boot(old, {}, 'lento'); gate.set()
            await p2.wait_for_function("()=>document.body?.dataset.ready==='true'", timeout=8000)
            n = await p2.evaluate("Object.values(state.days).reduce((a,d)=>a+d.entries.filter(e=>e.kind==='food').length,0)")
            ok('Los datos de versiones antiguas se convierten antes de pintar') if n >= 5 and not e2 else fail(f'Datos antiguos en el arranque: {n} {e2}')
            await c2.close()
            for nm, data in [('actuales', now), ('antiguos', old)]:
                c2, p2, e2, gate = await boot(data, {}, 'nunca')
                await p2.wait_for_function("()=>/No se ha podido cargar|No se pudo recuperar/.test(document.getElementById('toast-text')?.textContent||'')", timeout=9000)
                await p2.goto(url.replace('index.html', 'manifest.json'))
                same = await p2.evaluate("d=>localStorage.getItem('biopeat_pro_v10')===d", data)
                ok(f'Si falta un archivo avisa y no toca los datos guardados ({nm})') if same else fail(f'Sin extra.js se han modificado los datos ({nm})')
                await c2.close()

        if part == 'deshacer':
            print('11. Deshacer: cada tipo de cambio vuelve al estado exacto de antes')
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev("state.gluco={...cleanGluco(state.gluco),on:true};render();loadGluco()")
            await pg.wait_for_function("()=>!!window.guRender")
            r = await ev(DESHACER)
            bad = [x for x in r['uno'] if x[1] != 'ok']
            ok(f"Deshacer {len(r['uno'])} tipos de cambio, uno a uno") if len(r['uno']) >= 45 and not bad else fail(f"Deshacer uno a uno ({len(r['uno'])}): {bad}")
            ok(f"Deshacer cambios encadenados en días distintos ({r['pila'][0]})") if r['pila'][0] >= 45 and not r['pila'][1] else fail(f"Deshacer encadenado: {r['pila']}")
            ok('Un cambio que falla a medias no deja rastro') if r['fallo'] == [True, True] else fail(f"Cambio fallido: {r['fallo']}")
            ok('Las copias de Deshacer no comparten nada con los datos vivos') if not r['alias'] else fail(f"Comparten datos: {r['alias'][:5]}")
            check_errs('deshacer')
            r = await ev(CACHES)
            ok('Fechas y nutrientes recordados: siguen a la edición, la despensa, el idioma y la medianoche') if r == [True] * len(r) else fail(f'Datos recordados sin actualizar: {r}')
            await ev("goDate(localDate());go('today')"); await pg.wait_for_timeout(300)
            r = await ev(PANTALLAS)
            ok('Cada pantalla abre arriba y «Hoy» recuerda dónde estaba') if r == [] else fail(f'Desplazamiento al cambiar de pantalla: {r}')
            check_errs('recordados y pantallas')

        if part == 'gluco':
            print('10. Glucosa e insulina')
            await load(FIXTURE.read_text(encoding='utf-8')); await ev(f"goDate('{DAY}')")
            r = await ev("(()=>{go('log');const h=[...document.querySelectorAll('[data-meal-time]')],n=h.length,v=h.filter(b=>b.getClientRects().length).length,e=day().entries.find(x=>x.kind==='food');editEntry(e.id);const f=$('entry-time').getClientRects().length;$('modal').close();go('today');return [n>0,v,f,/glucosa|diabetes/i.test(JSON.stringify(tourList()))]})()")
            ok('Sin activar no salen horas ni se menciona en la guía') if r == [True, 0, 0, False] else fail('Restos de glucosa sin activar: ' + str(r))
            r = await ev("[!!window.guRender,getComputedStyle(document.querySelector('.only-gluco')).display,$('gluco-today').hidden||getComputedStyle($('gluco-today')).display==='none',SWIPE.includes('gluco')]")
            ok('Sin activar no se descarga ni se ve') if r == [False, 'none', True, False] else fail('Glucosa visible sin activar: ' + str(r))
            r = await ev("(()=>{const D='" + DAY + "',f=(m,h,d)=>stampTime(m,d||D,new Date(D+'T'+h));return [f('Comida','13:20'),f('Comida','22:00'),f('Cena','23:10'),f('Otro','04:00'),f('Comida','13:20','2026-10-13')]})()")
            ok('Hora automática: ahora si toca, vacía si apuntas tarde') if r == ['13:20', '', '23:10', '04:00', ''] else fail('Hora automática: ' + str(r))
            await ev("change(()=>{day().entries=day().entries.filter(e=>e.kind!=='food')});addEntries([fromRef('leche_entera',300,'Comida')])")
            r = [await ev("day().entries.at(-1).time"), await ev("cleanEntry({...day().entries.at(-1),time:'99:99'}).time||''")]
            await ev("go('log');document.querySelector('[data-meal-time=Comida]').click();$('meal-time').value='12:00';$('meal-time-form').requestSubmit()"); await pg.wait_for_timeout(200)
            r.append(await ev("day().entries.at(-1).time"))
            ok('Cada comida guarda su hora y se puede cambiar') if re.match(r'\d\d:\d\d$', r[0] or '') and r[1:] == ['', '12:00'] else fail('Hora de la comida: ' + str(r))
            calls = []; mode = {'err': ''}
            async def libre_mock(route):
                body = json.loads(route.request.post_data or '{}'); calls.append(body)
                if mode['err']: return await route.fulfill(status=401, content_type='application/json', body=json.dumps({'error': mode['err']}))
                if 'login' not in route.request.url and 'data' not in route.request.url:
                    o = {'ok': True} if 'pull' not in route.request.url else {'err': '', 'batches': mode.get('batches', [])}
                    return await route.fulfill(status=200, content_type='application/json', body=json.dumps(o))
                if 'login' in route.request.url:
                    o = {'token': 'tok.1', 'account': 'a' * 64, 'region': 'eu', 'people': [{'id': '9dfd0d64-4863-4775-9438-712fa68787df', 'name': 'Prueba'}]}
                else:
                    rd = [[f'{DAY}T11:55', 100]] + [[f'{DAY}T12:{m:02d}', 100 + m] for m in range(0, 60, 5)] + [['mal', 5], [f'{DAY}T12:57', 9000]]
                    o = {'readings': rd, 'now': {'at': f'{DAY}T12:56', 'v': 158, 'trend': 4}, 'token': 'tok.2'}
                await route.fulfill(status=200, content_type='application/json', body=json.dumps(o))
            await pg.route('**/api/libre/**', libre_mock)
            await ev("go('settings');$('gluco-toggle').click()"); await pg.wait_for_function("()=>typeof guRender==='function'"); await pg.wait_for_timeout(200)
            await ev("go('today');toggleLeftDrawer(true)"); await pg.wait_for_timeout(300); await ev("$('gluco-menu').click()"); await pg.wait_for_timeout(300)
            r = await ev("[view,$('screen-title').textContent,$('bp-drawer').hidden||!$('bp-drawer').classList.contains('open'),!!document.querySelector('.day-tabs [data-view=gluco]'),!!document.querySelector('#view-gluco .day-tabs'),document.querySelector('.nav-item[aria-current]')?.innerText.trim(),SWIPE.slice(-3).join()]")
            ok('Zona propia en el menú «Más», fuera de las pestañas de Hoy') if r == ['gluco', 'Glucosa', True, False, False, 'Más', 'week,gluco,settings'] else fail('Zona de glucosa: ' + str(r))
            await ev("document.querySelector('[data-gu=connect]').click();$('gu-mail').value='a@b.es';$('gu-pass').value='secreta';$('gu-login').requestSubmit()"); await pg.wait_for_timeout(500)
            r = await ev(f"({{v:view,m:$('modal').open,d:guDay('{DAY}').slice(47,52),now:document.querySelector('#gu-root .gu-num strong')?.innerText||'',l:guLink()?.token,s:JSON.stringify([storableState(),buildCloudBundle()]),ls:JSON.stringify({{...localStorage}})}})")
            ok('Conecta, trae lecturas y descarta las imposibles') if r['v'] == 'gluco' and not r['m'] and r['d'] == [100, 110, 125, 140, 155] and '158' in r['now'] and r['l'] == 'tok.2' else fail('Conexión con Libre: ' + str({**r, 's': '', 'ls': ''}))
            ok('La contraseña no se guarda y el permiso no entra en copias') if 'secreta' not in r['s'] + r['ls'] and 'tok.' not in r['s'] else fail('Datos de acceso guardados donde no deben')
            mode['err'] = 'auth'; await ev('guSync(true)'); await pg.wait_for_timeout(200); mode['err'] = ''; n = len(calls); await ev('guSync()'); await pg.wait_for_timeout(100)
            ok('Sesión caducada: avisa y deja de insistir') if await ev("!!document.querySelector('.gu-warn')") and len(calls) == n and await ev(f"guDay('{DAY}')[48]") == 110 else fail('Sesión caducada mal tratada')
            await ev("document.querySelector('[data-gu=dose]').click();$('gu-u').value='4.5';$('gu-t').value='11:50';$('gu-dose').requestSubmit()"); await pg.wait_for_timeout(250)
            r = await ev(f"(()=>{{const e=guMeals('{DAY}')[0];return [e.u,e.lead,guClock(e.t),e.est]}})()")
            ok('Insulina a mano, unida a su comida') if r == [4.5, 10, '12:00', False] else fail('Insulina: ' + str(r))
            csv = '\n'.join(['Datos de glucosa,Generado el,14-10-2026 10:00 UTC,Generado por,Nombre',
                'Dispositivo,Número de serie,Sello de tiempo del dispositivo,Tipo de registro,Historial de glucosa mg/dL,Escaneo de glucosa mg/dL,Insulina de acción rápida no numérica,Insulina de acción rápida (unidades),Alimento no numérico,Insulina de acción lenta (unidades)',
                'L,1,13-10-2026 08:00,0,120,,,,,', 'L,1,13-10-2026 08:15,0,65,,,,,', 'L,1,13-10-2026 08:16,1,,90,,,,', 'L,1,13-10-2026 09:01,1,,99,,,,',
                'L,1,13-10-2026 08:05,4,,,,"3,5",,', 'L,1,13-10-2026 23:00,4,,,,,,16', 'L,1,14-10-2026 11:52,4,,,,"4,5",,', ''])
            r = await pg.evaluate("async t=>{const f=()=>new File([t],'x.csv');await guImport(f());const a=state.gluco.ins.length;await guImport(f());return [guDay('2026-10-13').slice(32,37),state.gluco.ins.map(x=>x.k+x.u).sort(),a===state.gluco.ins.length]}", csv)
            ok('Archivo de LibreView: glucosa e insulina, sin duplicar') if r == [[120, 65, None, None, 99], ['l16', 'r3.5', 'r4.5'], True] else fail('Archivo de LibreView: ' + str(r))
            csv = '\n'.join(['Glucose Data,x', 'Device,Serial Number,Device Timestamp,Record Type,Historic Glucose mmol/L,Scan Glucose mmol/L,Non-numeric Rapid-Acting Insulin,Rapid-Acting Insulin (units)',
                'L,1,10-13-2026 01:05 PM,0,5.5,,,', 'L,1,10-13-2026 12:10 AM,0,10,,,'])
            r = await pg.evaluate("t=>guParseFile(t).his.map(x=>[x[0],Math.round(x[1])])", csv)
            ok('Archivo en inglés, mmol/L y mes primero') if r == [['2026-10-13T13:05', 99], ['2026-10-13T00:10', 180]] else fail('Archivo en inglés: ' + str(r))
            r = await ev('''(async()=>{const k=clone(state.gluco),p=n=>String(n).padStart(2,'0'),y=new Date(Date.now()-864e5),dm=t=>p(t.getDate())+'-'+p(t.getMonth()+1)+'-'+t.getFullYear();
const L=['Datos de glucosa,x','Dispositivo,Sello de tiempo del dispositivo,Tipo de registro,Historial de glucosa mg/dL,Escaneo de glucosa mg/dL,Insulina de acción rápida (unidades),Cetonas mmol/L'];
for(let i=0;i<60000;i++)L.push('Libre,30-07-2022 10:00,0,'+(90+i%50)+',,,');L.push('Libre,'+dm(y)+' 12:07,0,123,,,','Libre,'+dm(y)+' 13:00,4,,,6,');
state.gluco={...k,d:{},ins:[],unit:undefined};guHistSheet();const f=()=>new File([L.join('\\n')],'x.csv');await guImport(f());
const a=[Object.keys(state.gluco.d).length,guDay(localDate(y))[48],state.gluco.ins.length,state.gluco.unit!=='mmol'];await guImport(f());a.push(/ya estaba/.test($('toast-text').textContent));
guHistSheet();await guImport(new File(['hola,que'],'x.csv'));a.push($('modal').open,$('gu-hist-msg').textContent.length>10);
toast('Encima');const b=$('toast').getBoundingClientRect();a.push($('toast').contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)));$('toast').hidden=true;$('modal').close();change(()=>{state.gluco=k});return a})()''')
            ok('Archivo de LibreView de varios años: entra, no se repite y avisa si está mal') if r == [1, 123, 1, True, True, True, True, True] else fail('Archivo grande de LibreView: ' + str(r))
            r = await ev('''(async()=>{await guKeepOn();const l=guLink(),pub=guU8(l.keep.pub),e=await crypto.subtle.generateKey(GU_EC,true,['deriveBits']),
k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',pub,GU_EC,false,[])},e.privateKey,256)),{name:'AES-GCM'},false,['encrypt']),
iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify([['2026-10-12T04:00',61],['2026-10-13T08:00',300]])));
return {n:7,e:guB64(await crypto.subtle.exportKey('raw',e.publicKey)),iv:guB64(iv),c:guB64(c)}})()''')
            mode['batches'] = [r]
            r = await ev('''(async()=>{const k=guKey();guSetLink(k,{...guLink(),pulled:0});await guSync(true);const now=!!guLink().ack;await new Promise(r=>setTimeout(r,4300));
return [guDay('2026-10-12')[16],guDay('2026-10-13')[32],now,guLink().ack,JSON.stringify([storableState(),buildCloudBundle()]).includes(guLink().keep.s)]})()''')
            ok('Con la app cerrada: descifra, rellena huecos y confirma solo tras guardar') if r == [61, 120, False, 7, False] else fail('Recogida cerrada: ' + str(r))
            r = await ev("(async()=>{const s=guLink().keep.s;stopLibreKeep(activeProfileId());await new Promise(r=>setTimeout(r,200));return [!!guLink().keep,!!guLink().token,prefs.get('bp_forget_libre'),s]})()")
            ok('Al apagarlo se pide borrar lo del servidor') if r[:3] == [False, True, None] and calls[-1] == {'secret': r[3]} else fail('Olvidar en el servidor: ' + str(r[:3]))
            pen = '''(async()=>{const enc=(b,l)=>{const u=new Uint8Array(l.length*6),v=new DataView(u.buffer);l.forEach(([s,x],i)=>{v.setUint32(i*6,s);v.setUint16(i*6+4,x)});return '1.0a1b2c3d.'+b+'.'+btoa(String.fromCharCode(...u)).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=/g,'')};
const T=t=>Math.round(new Date(t).getTime()/1000),b=T('2026-10-01T00:00'),D=[['2026-10-12T09:00:00',20],['2026-10-12T09:00:40',60],['2026-10-12T14:00:00',50],['2026-10-12T14:00:00',30],['2026-10-14T11:52:00',45],['2030-01-01T00:00:00',40]].map(([t,u])=>[T(t)-b,u]);
const wait=()=>new Promise(r=>setTimeout(r,350)),n0=state.gluco.ins.length,wipe=state.gluco;location.hash='bp-pen='+enc(b,D);await wait();const ask=!!document.querySelector('[data-gu-pen=r]'),h=location.hash;document.querySelector('[data-gu-pen=r]').click();await wait();
const p=state.gluco.ins.filter(x=>x.src==='Pluma'),a=[ask,h,p.map(x=>x.u+(x.p?'p':'')).join(),guDoses('2026-10-12','r').length,guPenAge()];
location.hash='bp-pen='+enc(b+2,D);await wait();a.push(state.gluco.ins.length-n0,$('modal').open);
const m=mergeGluco(state.gluco,cleanGluco({...wipe}));a.push(m.ins.filter(x=>x.src==='Pluma').length,Object.keys(m.pens||{}).length);
guPenKind('0a1b2c3d','l');a.push(guDoses('2026-10-12','l').length);location.hash='bp-pen=1.zz.1.abc';await wait();a.push(/entendido/.test($('toast-text').textContent));
change(()=>{state.gluco={...state.gluco,ins:[],pens:{'0a1b2c3d':{k:'r',at:Date.now()-6*864e5,m:9}}}});a.push(document.querySelectorAll('#gluco-today .gu-old,.gu-penb .gu-old').length);
change(()=>{state.gluco=wipe});return a})()'''
            r = await ev(pen)
            ok('Pluma: pregunta una vez, aparta purgas, no duplica y recuerda si hace mucho') if r == [True, '', '2p,6,5,3', 3, 0, 4, False, 4, 1, 3, True, 2] else fail('Pluma: ' + str(r))
            r = await ev('''(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),keep=state.gluco,mk=(o)=>({id:'q',at:'2026-10-12T14:00',u:8,k:'r',...o}),x={id:'np0a1b2c3d1-28',at:'2026-10-12T14:03',u:8,k:'r',src:'Pluma'},x2={...x,id:'np0a1b2c3d2-28',at:'2026-10-12T14:06'},a=[];
state.gluco={...keep,ins:[mk({})]};let q=guNewDoses([x]);a.push(q.add.length,q.hit);state.gluco=cleanGluco({...state.gluco,ins:q.ins.map(y=>({...y,u:9,m:5}))});a.push(guNewDoses([x]).add.length,guNewDoses([x,x2]).add.length);
state.gluco={...state.gluco,ins:state.gluco.ins.map(y=>({...y,off:true}))};a.push(guNewDoses([x]).add.length);
a.push(mergeGluco({d:{},ins:[mk({u:9,m:5,alt:[x.id]})]},{d:{},ins:[mk({}),x]}).ins.map(y=>y.u).join());
const P=(k,m,at)=>({'0a1b2c3d':{k,m,at}}),m=mergeGluco({d:{},ins:[{...x,k:'l',m:9}],pens:P('l',9,9)},{d:{},ins:[x,x2],pens:P('r',1,99)});a.push(m.ins.map(y=>y.k).join(''),m.pens['0a1b2c3d'].k+m.pens['0a1b2c3d'].at);
state.gluco={...keep,ins:[{id:'lvp',at:'2026-10-12T14:00',u:2,k:'r',src:'LibreView',p:true}]};guDoseForm('lvp');$('gu-dose').requestSubmit();await w(50);a.push(state.gluco.ins[0].p===true);
change(()=>{state.gluco=keep;});return a})()''')
            ok('Corregir una dosis no la duplica, y el tipo de pluma no se pisa') if r == [0, 1, 0, 1, 0, '9', 'll', 'l99', True] else fail('Dosis por dos vías: ' + str(r))
            mode['batches'] = []
            r = await ev('''(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),a=[],D='2026-10-14';state.gluco={...state.gluco,d:{...state.gluco.d,[D]:GU_EMPTY}};lastStateSnap=null;change(()=>{day().water=1;});await guSync(true);undo();a.push(guDay(D)[48]);
const api=guApi;window.__f=fetch;window.fetch=async(u,o)=>{const r=await __f(u,o);if(/keep$/.test(u))throw Error('red');return r;};await guKeepOn().catch(()=>a.push('fallo'));await w(200);a.push(!!guLink().keep,prefs.get('bp_forget_libre'));
window.fetch=async(u,o)=>{if(/keep$/.test(u))await w(300);return __f(u,o)};const p=guKeepOn();await w(100);dropLibre('nada');const l=guLink();stopLibreKeep(activeProfileId());await p;await w(200);a.push(!!l.keep,!!guLink().keep);window.fetch=__f;
await guKeepOn();a.push(!!guLink().keep);change(()=>{state.gluco={...state.gluco,on:false}});await w(200);a.push(!!guLink().keep);change(()=>{state.gluco={...state.gluco,on:true}});await w(200);go('gluco');return a})()''')
            ok('Deshacer no pierde lecturas y el permiso nunca se queda en el servidor') if r == [110, 'fallo', False, None, True, False, True, False] and 'secret' in calls[-1] else fail('Deshacer o permiso: ' + str(r))
            r = await ev('''(()=>{const k=state.gluco,a=[];state.gluco={...k,unit:'mmol'};a.push(guV(100),guV(180),guV(70),guDf(-36),guDf(.2),guU(),guReport(30).join(' ').includes('mg/dL'));go('gluco');guRender();a.push($('gu-root').innerText.includes('mg/dL'));guSettings();
const i=document.querySelector('[data-gu-rng=hi]');a.push(i.value,i.checkValidity());i.value='9.0';i.dispatchEvent(new Event('change',{bubbles:true}));a.push(state.gluco.hi);document.querySelector('[data-gu-unit=mg]').click();a.push(state.gluco.unit,cleanGluco(state.gluco).unit,mergeGluco({...k,unit:'mg',m:1},{...k,unit:'mmol',m:9}).unit);
$('modal').close();const v=guDay('2026-10-14')[48];change(()=>{state.gluco=k});return [...a,v]})()''')
            ok('mmol/L: cambia lo que se ve, no lo guardado') if r == ['5,5', '10,0', '3,9', '−2,0', '0,0', 'mmol/L', False, False, '10.0', True, 162, 'mg', 'mg', 'mmol', 110] else fail('mmol/L: ' + str(r))
            await ev("goDate('" + DAY + "')"); r = await ev('''(async()=>{const w=()=>new Promise(r=>setTimeout(r,200)),q=s=>document.querySelector(s),vis=()=>getComputedStyle($('day-strip')).display!=='none';go('gluco');await w();const a=[vis()];
const p=q('#gu-root [data-gu-plot]'),b=p.getBoundingClientRect();p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:b.left+b.width*(12.3/24),clientY:b.top+30}));a.push(q('#gu-root .gu-read').textContent);
q('[data-gu-tab=trend]').click();await w();a.push(vis(),$('screen-sub').hidden,!!q('.gu-pc'));go('today');await w();a.push(vis());go('gluco');await w();q('[data-gu-tab=day]').click();await w();a.push(vis());return a})()''')
            ok('Día y Tendencias, y lectura al pasar el dedo') if r == [True, '12:15 · 125 mg/dL', False, True, True, True, True] else fail('Pestañas de glucosa: ' + str(r))
            r = await ev("(()=>{const e='..'.repeat(96),w=(i,v)=>e.slice(0,i*2)+v+e.slice(i*2+2),a={on:true,d:{'2026-10-01':w(0,'2s')},ins:[{id:'a',at:'2026-10-01T08:00',u:4,k:'r'}]},b={on:false,d:{'2026-10-01':w(1,'2t'),'2026-10-02':w(0,'2s')},ins:[{id:'z',at:'2026-10-01T08:00',u:4,k:'r'},{id:'b',at:'2026-10-02T08:00',u:5,k:'r'}]},s=storableState(),m=mergeStateData({...s,gluco:a},{...s,gluco:b}).gluco;return [m.d['2026-10-01'].slice(0,6),Object.keys(m.d).length,m.ins.map(x=>x.at+x.u)]})()")
            ok('Dos móviles: se juntan lecturas y dosis sin pisarse') if r == ['2s2t..', 2, ['2026-10-01T08:004', '2026-10-02T08:005']] else fail('Unir glucosa: ' + str(r))
            r = await ev("(()=>{const c=cleanGluco({on:true,lo:5,hi:9e9,d:{'2026-10-01':'mal','x':'..'.repeat(96)},ins:[{at:'x',u:1},{at:'2026-10-01T08:00',u:-1},{at:'2026-10-01T08:00',u:999}]});return [c.lo>=55&&c.lo<=110,c.hi>=120&&c.hi<=300,Object.keys(c.d).length,c.ins.length]})()")
            ok('Una copia dañada no mete datos imposibles') if r == [True, True, 0, 0] else fail('cleanGluco: ' + str(r))
            r = await ev('''(()=>{const w=(on,m,ins)=>({on,lo:70,hi:180,m,d:{},ins}),x=(o)=>({id:'q',at:'2026-10-01T08:00',u:5,k:'r',...o}),g=(a,b)=>mergeGluco(a,b).ins.map(y=>y.u+(y.off?'x':'')).join();
return [g(w(true,1,[x()]),w(true,1,[x({off:true,m:9})])),g(w(true,1,[x()]),w(true,1,[x({u:6,m:9})])),g(w(true,1,[x({off:true,m:9})]),w(true,1,[x({id:'n',m:12})])),mergeGluco(w(false,1,[]),w(true,9,[])).on]})()''')
            ok('Borrar, corregir o activar en un móvil vale en los dos') if r == ['5x', '6', '5x,5', True] else fail('Últimos cambios de glucosa: ' + str(r))
            r = await ev('''(()=>{const b=clone(buildCloudBundle()),id=b.store.activeId,u=state.updated,n=state.gluco.ins.length,k=Object.keys(state.gluco.d).length;
for(const o of [b.main,b.store.items[id].data]){delete o.gluco;for(const d of Object.values(o.days))for(const e of d.entries)delete e.time;}
applyCloudBundle(b,3);return [gluOn(),state.gluco.ins.length===n,Object.keys(state.gluco.d).length===k,day().entries.find(e=>e.kind==='food').time,!!guLink(),JSON.stringify(b).includes('gluco')]})()''')
            ok('Una copia de una versión antigua no borra glucosa ni horas') if r == [True, True, True, '12:00', True, False] else fail('Copia antigua: ' + str(r))
            r = await ev('''(()=>{const u=state.updated=1000;prefs.del('bp_sync_dirty');save(true);return [state.updated===u,prefs.get('bp_sync_dirty')]})()''')
            ok('Guardar lecturas no marca este móvil como el más reciente') if r == [True, None] and 'queueSave' not in (ROOT / 'assets/gluco.js').read_text(encoding='utf-8') else fail('Guardado de lecturas: ' + str(r))
            r = await ev('''(()=>{const td=date,ev=(d,m,t)=>{ensureDay(d);state.days[d].entries.push(cleanEntry({...fromRef('leche_entera',100,m),id:uid(),time:t}));},keep=state;state=clone(state);
state.gluco={...state.gluco,ins:[{id:'1',at:'2026-10-10T13:40',u:5,k:'r'},{id:'2',at:'2026-10-12T00:05',u:3,k:'r'}]};for(const d of ['2026-10-10','2026-10-11','2026-10-12'])state.days[d]={entries:[]};
ev('2026-10-10','Comida','13:00');ev('2026-10-10','Merienda','14:20');ev('2026-10-11','Cena','23:50');GU.ev.clear();GU.ml.clear();
const r=[guMeals('2026-10-10').map(x=>x.u||0),guMeals('2026-10-11').map(x=>[x.u,x.lead])];state=keep;GU.ev.clear();GU.ml.clear();return r})()''')
            ok('Cada dosis cuenta una vez, también pasada la medianoche') if r == [[0, 5], [[3, -15]]] else fail('Reparto de insulina: ' + str(r))
            r = await ev('''(()=>{const f=(a)=>guParseFile(['Glucosa,x','Dispositivo,Número de serie,Sello de tiempo del dispositivo,Tipo,Historial de glucosa mg/dL,Escaneo de glucosa mg/dL,Insulina de acción rápida (sin valor numérico),Insulina de acción rápida (unidades),Insulina de acción larga (unidades)',...a.map(d=>'L,1,'+d+' 08:00,0,110,,,2,9')].join('\\n'));
const g=f(['10-01-2026','10-02-2026','10-03-2026']);return [g.his.map(x=>x[0].slice(0,10)),g.ins.slice(0,2).map(x=>x.k+x.u),f(['10-12-2026','10-13-2026']).his.length,f(['01-10-2026','02-10-2026']).his[1][0].slice(0,10)]})()''')
            ok('Archivo con fechas dudosas: elige el orden que cuadra') if r == [['2026-10-01', '2026-10-02', '2026-10-03'], ['r2', 'l9'], 2, '2026-10-02'] else fail('Fechas dudosas: ' + str(r))
            r = await ev('''(()=>{const k='bp_libre_'+activeProfileId(),t=prefs.get(k),n=storableState();pruneLibre({[activeProfileId()]:state},{[activeProfileId()]:clone(n)});const a=!!prefs.get(k);
pruneLibre({[activeProfileId()]:state},{[activeProfileId()]:defaults()});const b=!!prefs.get(k);prefs.set(k,t);GU.rep={x:'privado'};GU.q='x';resetProfileSessionUI();return [a,b,Object.keys(GU.rep).length+GU.q]})()''')
            ok('El permiso y el informe no pasan a otra persona') if r == [True, False, '0'] else fail('Permiso entre personas: ' + str(r))
            pide = []
            async def rep_mock(route): pide.append(route.request.post_data or ''); await ai_mock(route)
            await pg.unroute('https://generativelanguage.googleapis.com/**'); await pg.route('https://generativelanguage.googleapis.com/**', rep_mock)
            await ev("$('ai-mode').value='direct';$('gemini-key').value='CLAVE_DE_PRUEBA';syncAI();go('gluco');guReportSheet()"); await pg.wait_for_timeout(700)
            r = await ev("(()=>{const t=$('gu-ai').innerText;$('modal').close();return t})()"); cu = json.dumps(json.loads(pide[-1]), ensure_ascii=False) if pide else ''
            ok('Informe con IA: lleva los datos y prohíbe dosis') if 'NUNCA propongas dosis' in cu and '4,5, s/a' in cu and len(r) > 20 else fail(f'Informe de glucosa: {cu[-500:]} {r[:200]}')
            await ev("go('gluco');guSetTab('trend');guAskSheet();$('gu-q').value='¿Por qué <b>subo</b>?';$('gu-qf').requestSubmit()"); await pg.wait_for_timeout(700)
            r = await ev("(()=>{const t=[$('gu-ai').innerText.length>20,$('modal').querySelector('#modal-title').textContent,Object.keys(GU.rep).length];$('modal').close();return t})()"); cu = json.dumps(json.loads(pide[-1]), ensure_ascii=False)
            ok('Preguntar a la IA: responde aparte del informe y sigue sin dar dosis') if r == [True, '¿Por qué <b>subo</b>?', 2] and 'PREGUNTA: ¿Por qué' in cu and 'NUNCA propongas dosis' in cu else fail('Pregunta a la IA: ' + str(r) + cu[:200])
            r = await ev(EV114)
            ok('Ejercicio y notas: se apuntan, se corrigen, se borran y se unen entre móviles') if r == [2, 'Andar', 45, True, 1, 'x', 1, 0] else fail('Ejercicio y notas: ' + str(r))
            r = await ev(CRUCE114)
            ok('Bajadas, subidas largas y comparaciones cuentan lo que deben') if r == [[['2026-10-10', 1410, 60, 50]], [['2026-10-11', 600, 135, 200]], 4, 90, True, [40, 80, 6, 6], None, 2, [1, 0], None, [20, 14, 5], ['b', 'a', 1], [36, 14]] else fail('Cruces de glucosa: ' + str(r))
            r = await ev(VISTAS114)
            ok('Comidas, Tendencias e informe para el médico se pintan sin huecos raros') if r == [True] * 9 + [None, False] else fail('Vistas de glucosa: ' + str(r))
            r = await ev(CRUCE115)
            ok('Comidas sin hora: van con su dosis, una por comida, y se ven aunque no haya glucosa') if r == [[['Desayuno', 560, True, 5, None], ['Comida', 870, None, 0, None], ['Cena', 1240, True, 6, None]], True, False, 'Comida870,Merienda900', '980,true,false,', '60,80'] else fail('Comidas y pluma: ' + str(r))
            r = await ev(RECENA118)
            ok('Recena: en Hoy, los menús, el texto, la IA, la hora automática, editar y Glucosa') if r == [True, True, 'Cena', 'Recena', 'Recena', 'Cena', 'Recena,Recena,Recena,Recena,Cena,Merienda', 'Cena+Recena', 'pan', True, 'Recena|', 'Cena 22:30 5U,Recena 00:40 2U', 'Recena 00:50 pen', 'Media mañana 10:40 pen'] else fail('Recena: ' + str(r))
            r = await ev(RECENA119)
            ok('Cenas de noche a Recena: solo las que tocan, con lista, a medias, deshacer y «No»') if r == ['03 1470 1,02 1470 1,01 1470 1', True, 3, 'Cena', 'CCR-,CCR-,CCR-,CCC,CCC', False, 'CCC,CCC,CCC,CCC,CCC', True, 'CCR-,CCR-,CCC,CCC,CCC', False, False, 'CCC,CCC,CCC,CCC,CCC'] else fail('Cenas de noche a Recena: ' + str(r))
            r = await ev(BOLUS120)
            ok('Estimar la dosis: solo con las pautas, resta lo que queda, no calcula estando bajo') if r == ['100,67,16,0,0,100', True, '8.5,8,7.5,10,0,0,6', '0000', '{"r":10,"s":40,"t":110,"rm":{"Cena":8},"m":5}', 12, 10, True, True, '10|40', True, '7 U', 'Estás bajo', '', True, True, '6', '2.2|6.1'] else fail('Estimar la dosis: ' + str(r))
            # Dosis con datos dudosos: en su propia ventana, con la hora de Madrid, para probar el cambio de hora.
            c3 = await b.new_context(viewport={'width': 400, 'height': 850}, locale='es-ES', timezone_id='Europe/Madrid', service_workers='block')
            p3 = await c3.new_page(); await p3.route('https://**', lambda r: r.fulfill(status=204, body=''))
            async def duda(now, js):
                await p3.clock.set_fixed_time(now); await p3.goto(url)
                await p3.wait_for_function("()=>document.body.dataset.ready==='true'"); await p3.wait_for_timeout(300)
                return await p3.evaluate('async()=>{' + DUDAS_PRE + js + '}')
            r = await duda('2026-10-14T21:30:00+02:00', DUDA_COMIDA)
            ok('Dosis: la pauta es la de la comida de ahora, no la del día que se mira') if r == ['12 U', '12 U', True] else fail('Dosis según el día mirado: ' + str(r))
            r = await duda('2026-10-14T13:00:00+02:00', DUDA_DIA)
            ok('Dosis calculada mirando otro día: se apunta hoy y cuenta como activa') if r == ['13:00', '2026-10-14T13:00', 6] else fail('Dosis apuntada en otro día: ' + str(r))
            r = [await duda('2026-10-25T01:45:00Z', DUDA_HORA), await duda('2026-10-14T08:00:00+02:00', DUDA_VIAJE)]
            ok('Insulina activa: no se da por gastada en el cambio de hora ni al viajar al oeste') if r == [[15, 120, 300], [10, 0, 10, 0]] else fail('Insulina activa con horas dudosas: ' + str(r))
            r = await duda('2026-10-14T13:00:00+02:00', DUDA_VIEJA); await p3.clock.set_fixed_time('2026-10-14T13:14:00+02:00'); r += await p3.evaluate(DUDA_VIEJA2)
            await p3.clock.set_fixed_time('2026-10-14T15:30:00+02:00'); r += await p3.evaluate(DUDA_VIEJA2)
            ok('Dosis: una lectura que ha caducado con la ventana abierta no da cifra') if r == ['250', True, '', False, 'Introduce una cantidad válida.'] else fail('Lectura caducada: ' + str(r))
            r = await duda('2026-10-14T13:00:00+02:00', DUDA_PURGA)
            ok('Pluma leída entre la purga y la dosis: la purga se aparta, salvo que se haya tocado') if r == ['2', '2p,6', '2,6', 6] else fail('Purga leída a medias: ' + str(r))
            await c3.close()
            r = await ev(CACHE120)
            ok('Nada calculado se queda viejo: ni un alimento recién cambiado ni Glucosa al pasar la medianoche') if r == [777, True] else fail('Cálculos viejos: ' + str(r))
            r = await ev(HORA118)
            ok('La hora de cada comida sale de cuándo se apuntó y de su dosis; la puesta a mano manda') if r == ['Desayuno 08:12 si,Media mañana 11:19 no,Comida 14:28 si,Merienda 19:00 si,Cena 23:05 si', 'Desayuno 08:12 ,Comida 14:28 ', 'Desayuno 11:20 -', '14:33 si', 'C13:50 dz pen 5U | M16:25 dz pen 5U,M19:15 dz pen 5U | C00:20+ dz pen 6U | C00:30+ own 6U L10 | C00:20 dz pen 5U | C00:20 dz pen 5U,C21:25 dz pen 5U | C00:30,C21:30', 'D12:00 dz 5U ?,C14:30 ? | C13:45 dz 5U ? | D11:30 ?,M11:31 ? | D08:30 dz pen 5U,C14:30 dz pen 5U'] else fail('Hora de las comidas: ' + str(r))
            r = await ev(LENTA117)
            ok('Pauta de lenta: cuenta los días que toca, respeta la real, los cambios y otros móviles') if r == [['22:00|18|a', '22:00|18|a'], '22:40|20|', 0, '2026-10-05:14,2026-10-12:18', 1, 2, True, True, 'Lantus', [1, 0], [5, 20], True, True, False] else fail('Pauta de lenta: ' + str(r))
            r = await ev(LENTA117B)
            ok('Lenta: sin dobles ni inventadas al cambiar, corregir o llegar tarde la pluma') if r == [['22:25|18'], ['23:00|20'], [0, 1], ['08:00|10', '22:00|25'], '2026-10-14', ['08:00|20'], ['08:00|20'], 1, 0, [30, 0, 29], [4, 20, 3, 13], [0, 210], False] else fail('Casos raros de lenta: ' + str(r))
            r = await ev(VISTAS115)
            ok('Mejores días, un día encima del típico, aviso de días sin lecturas y efecto en Hoy') if r == ['c', '100,50', 2, 'c', '50,100,7,6', 4, True, True, '022', True, True, True, False] else fail('Vistas nuevas de glucosa: ' + str(r))
            await ev("queueSave()"); await pg.wait_for_timeout(500); await pg.reload(); await pg.wait_for_function("()=>document.body.dataset.ready==='true'&&typeof guRender==='function'")
            r = await ev(f"[guDay('{DAY}')[48],state.gluco.ins.length,migrate(clone(storableState())).gluco.ins.length,foodEntries('{DAY}')[0].time]")
            ok('Todo sigue tras cerrar y abrir') if r == [110, 3, 3, '12:00'] else fail('Glucosa tras recargar: ' + str(r))
            await ev("setLang('en');go('gluco')"); await pg.wait_for_timeout(400); tx = await ev("$('view-gluco').innerText")
            ok('Glucosa en inglés') if 'in range' in tx.lower() and not any(x in tx for x in ('en rango', 'Tras cada', 'Bajada', 'Rápida', 'Leer', 'hace ')) else fail('Glucosa sin traducir: ' + tx[:300])
            await ev("go('settings');$('gluco-toggle').click()"); await pg.wait_for_timeout(200)
            ok('Al desactivar se oculta y conserva los datos') if await ev("!SWIPE.includes('gluco')&&state.gluco.ins.length===3&&getComputedStyle(document.querySelector('.only-gluco')).display==='none'") else fail('Desactivar glucosa')
            await load(FIXTURE.read_text(encoding='utf-8')); await ev("go('today')")
            r = await ev("(()=>{const a=!!$('gu-ask');$('gu-ask')?.querySelector('[data-gu-ask=\"0\"]').click();render();return [a,!!$('gu-ask'),gluOn()]})()")
            await pg.reload(); await pg.wait_for_function("()=>document.body.dataset.ready==='true'"); await pg.wait_for_timeout(300); r.append(await ev("!!$('gu-ask')"))
            ok('A quien ya usa la app se le pregunta una sola vez') if r == [True, False, False, False] else fail('Pregunta de diabetes en Hoy: ' + str(r))
            await go_url(); await clear_storage(); await pg.reload(); await pg.wait_for_function("()=>document.body.dataset.ready==='true'"); await pg.wait_for_timeout(300)
            await ev(WIZ_TO + "('[data-wiz-diab=\"1\"]').click()"); await ev(WIZ_TO + "('[data-wiz-save]').click()"); await pg.wait_for_function("()=>typeof guRender==='function'"); await pg.wait_for_timeout(400)
            r = await ev("[gluOn(),/glucosa/i.test(JSON.stringify(tourList())),!!$('gu-ask')]")
            ok('Decir que sí en la bienvenida activa la glucosa') if r == [True, True, False] else fail('Diabetes en la bienvenida: ' + str(r))
            check_errs('glucosa')
        if part == 'nucleo':
            print('Núcleo: sincronizar, perfiles, edad, copia ilegible, IA y añadir')
            await load(FIXTURE.read_text(encoding='utf-8')); await ev(f"goDate('{DAY}')")
            r = await ev(NUCLEO_DOSIS)
            ok('Sincronizar: la misma dosis a mano y de la pluma es una; las distintas siguen y las borradas no vuelven') if r == NUCLEO_DOSIS_OK else fail('Dosis al sincronizar: ' + str(r))
            r = await ev(NUCLEO_PERFILES)
            ok('Sincronizar con otro perfil abierto en cada móvil no mezcla personas') if r == [['b1', 'a1', 'b1'], ['a1', 'a1', 'b1'], ['a1+a2', 'a1+a2', 'b1']] else fail('Perfiles mezclados: ' + str(r))
            r = await ev(NUCLEO_ANADIR)
            ok('Añadir: «1.500 g», el peso de 1 unidad y varias comidas con una duda') if r == [1500, 1500, 1500, 1.5, 12, 24, ['Plátano maduro (g)|100', 'Galleta Zeta|40'], ['Plátano maduro (g)|100', 'Bizcocho Zeta|50'], True] else fail('Añadir: ' + str(r))
            r = await ev(NUCLEO_IA)
            ok('IA: cada texto tiene su respuesta, y la que llega tarde no cambia de día ni de perfil') if r == [200, 300, '2026-10-14', False, '', '', 70, 1, 0] else fail('Respuestas de la IA: ' + str(r))
            await load(FIXTURE.read_text(encoding='utf-8'))
            await ev("wizOpen({mode:'edit',step:'tu'});$('wiz-age').value='16';document.querySelector('[data-wiz-save]').click()"); await pg.wait_for_timeout(800)
            n = await ev("Object.keys(state.days).length"); await pg.reload(); await pg.wait_for_function("()=>document.body.dataset.ready==='true'")
            r = await ev("[Object.keys(state.days).length,state.profile.age]")
            ok('Con 16 años, al reabrir siguen todos los datos') if r == [n, 16] and n > 1 else fail(f'Edad de 16 años: {r} de {n} días')
            await ev("change(()=>{state.aiNotes='copia';})"); await pg.wait_for_timeout(3000)
            await ev("(()=>{ready=false;const r=localStorage.getItem(STORE);localStorage.setItem(STORE,r.slice(0,-50));})()")
            await pg.reload(); await pg.wait_for_function("()=>document.body.dataset.ready==='true'")
            r = await ev("Object.keys(state.days).length")
            ok('Si la copia principal no se puede leer, se recupera la otra') if r == n else fail(f'Copia ilegible: {r} de {n} días')
            check_errs('núcleo')
        await b.close()

# Bloques independientes: cada uno carga sus propios datos en su propio navegador.
PARTS = ['base', 'gluco', 'deshacer', 'ingles', 'publica', 'perfiles', 'nube', 'lleno', 'v81', 'arranque', 'nucleo',
         '7-today+add', '7-log+settings', '7-micros', '7-supplements+week', '7-exercise']

# Cada cambio de la app, por su botón o su función real. b(datos): pulsa un botón con esos data-*.
DESHACER = """(async()=>{const q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t)),D=['2026-10-12','2026-10-13','2026-10-14','2026-10-09'],Y=D[2];
const b=(d,id)=>{const x=document.createElement('button');const o=id&&document.getElementById(id);Object.assign(x.dataset,d);if(id){o?.removeAttribute('id');x.id=id;}document.body.append(x);x.click();x.remove();if(o)o.id=id;};
const J=()=>JSON.stringify(Object.fromEntries(Object.entries({...state,updated:0}).sort((a,b)=>a[0]<b[0]?-1:1)),(k,v)=>k==='updated'?undefined:v),sub=f=>$(f).requestSubmit(),fd=()=>day().entries.find(e=>e.kind==='food'),sp=()=>day().entries.find(e=>e.kind!=='food'&&e.dose);
const add=(d,n)=>{lastAddTime=0;addEntries([cleanEntry({id:uid(),kind:'food',name:n,amount:100,basis:100,unit:'g',nutrients:{kcal:100,p:5,c:10,f:4},meal:'Cena'})],'x',d);};
const gl=()=>state.gluco,G=[],plan=()=>cleanPlan({id:'pz',name:'Zinc',dose:10,unit:'mg',slot:'Comida',key:'zn',value:10,days:[0,1,2,3,4,5,6],kind:'supp'});
state.favorites22=[];state.legacy={viejo:[clone(fd()||state.days['2026-10-14'].entries.find(e=>e.kind==='food'))]};
for(const k of ['2026-10-20','2026-10-21','2026-11-02'])state.days[k]={entries:[],autoEnabled:true,complete:false,macroGoals:{p:100,f:50}};
for(const k of ['2026-10-12','2026-10-13','2026-10-09']){const x=ensureDay(k);if(!x.entries.some(e=>e.kind==='food'))x.entries.push({...fromRef('platano',100,'Comida')});}
for(const k in state.days)if(!state.days[k].entries.some(e=>e.kind!=='food'&&e.dose))state.days[k].entries.push(planEntry(plan()));
// Tres noches con algo apuntado mucho después de la cena.
const at=(d,h,m,n)=>({...fromRef('platano',50,'Cena'),name:n,id:new Date(d+'T'+h+':00').getTime().toString(36)+'abc'+n,time:h});
for(const d of ['2026-10-05','2026-10-06','2026-10-07'])state.days[d]={entries:[at(d,'20:30',0,'uno'),at(d,'23:40',0,'dos')],autoEnabled:true,complete:true};
render();
const ops=[
['añadir hoy',()=>add(date,'Uno '+date)],['añadir en otro día',()=>add('2026-10-10','Dos')],['añadir en un día futuro',()=>add('2026-10-21','Tres')],['añadir dos días seguidos',()=>{add('2026-10-20','A');add('2026-10-21','B');}],
['ayer completo solo',()=>{state.days[shift(date,1)]=snapshotDay({entries:[],autoEnabled:true,complete:false});state.days[date].complete=false;render();const p=J();add(shift(date,1),'Cierra');return p;}],
['desayuno',()=>{state.v54.breakfast.enabled=true;render();const p=J();lastAddTime=0;b({preset:'breakfast'});return p;}],
['cantidad comida',()=>b({step:'+',stepId:fd().id})],['cantidad suplemento',()=>b({step:'+',stepId:sp().id})],['quitar',()=>b({remove:fd().id})],
['confirmar toma',()=>{sp().confirmed=false;render();const p=J();b({confirm:sp().id});return p;}],['no cuenta hoy',()=>b({suppSkip:sp().id})],['vuelve a contar',()=>{state.plan.push(plan());render();const p=J();b({suppBack:'pz'});return p;}],
['hora de la comida',()=>{openMealTime(fd().meal,[fd().id]);$('meal-time').value='11:11';sub('meal-time-form');}],
['editar registro',()=>{b({editEntry:fd().id});const f=$('modal-body').querySelector('form');f.querySelector('input[type=number]').value=77;f.requestSubmit();}],
['vaciar comidas',()=>b({},'clear-foods-confirm')],['asignar antiguos',()=>b({legacy:'viejo'})],['día completo',()=>$('day-complete').click()],
['entreno o descanso',()=>setDayType(dayTrain(date)?'rest':'gym')],['marcadores',()=>{$('bio-temp').value='36.'+(3+D.indexOf(date));$('bio-temp').dispatchEvent(new Event('change'));}],
['metas del día',()=>{$('target-kcal').value=2222;$('target-p').value=111;$('target-f').value=66;sub('macro-target-form');}],
['quitar metas',()=>{day().macroGoals={p:99,f:55};render();const p=J();$('target-reset').click();return p;}],
['metas generales',()=>{editTargets();$('target-mode').value='all';$('target-mode').onchange();const f=$('targets-form');f.m_all_p.value=133;f.m_all_f.value=71;sub('targets-form');}],
['plan Peat',()=>{for(const k of ['2026-10-20','2026-11-02'])state.days[k].macroGoals={p:100,f:50};render();const p=J();$('btn-prometabolic').click();return p;}],
['perfil',()=>{go('settings');$('weight').value=81;sub('profile-form');}],['notas',()=>{$('ai-notes').value='nota '+date;sub('ai-notes-form');}],
['rango',()=>{$('compare-low').value=81;$('compare-high').value=119;sub('compare-form');}],['sexo',()=>b({setSex:getSex()==='female'?'male':'female'})],
['ajustes de la IA',()=>applyAIConfig(JSON.stringify({profile:{weight:66},microTargets:{zn:21},plan:[plan()],ratioGoals:{cp:2},macroGoals:{all:{p:101,f:61}},context:'x'}))],
['pauta nueva',()=>{change(()=>{state.plan.push(plan());});}],['quitar de la pauta',()=>{state.plan.push(plan());render();const p=J();b({deletePlan:'pz'});return p;}],
['borrar ficha',()=>b({deleteFood:'platano'})],['peso por unidad',()=>{promptUnitWeight('leche_entera',2,'Comida');lastAddTime=0;$('unit-w-val').value=33;sub('unit-w-form');return 2;}],
['proteína',()=>setProt(profV().shake.prot==='casein'?'whey_isolate':'casein')],['receta',()=>{const c=clone(profV().shake);editPreset('shake');wiz.shake=c;q('#modal').querySelectorAll('input[type=number]').forEach(i=>i.value=Number(i.value)+7);wiz.shake.enabled=!c.enabled;savePreset();}],
['favorito',()=>{go('add');quickChip(fd(),false).querySelector('.star').click();}],['quitar favorito',()=>{const t=quickTemplate(fd());state.favorites22=[t];render();const p=J();quickChip(t,true).querySelector('.star').click();return p;}],
['entreno a mano',()=>{openGymLog();GL.title='Prueba';GL.date='2026-10-13';GL.ex=[{n:'Press',time:false,sets:[{w:'50',r:'8',s:''}]}];glSave();}],
['editar entreno',()=>change(()=>{state.workouts18[0].sets[0].reps=99;})],['borrar entreno',()=>b({deleteworkout:state.workouts18[0].id})],['importar entrenos',()=>change(()=>{state.workouts18.push({...clone(state.workouts18[0]),id:'imp'+uid()});})],
['recena',()=>{recenaSheet();moveRecena();}],['asistente',()=>{wizOpen({mode:'edit'});wiz.weight=91;wiz.plan=[plan()];wizCommit();}],
['dosis',()=>{guDoseForm();$('gu-u').value=4;$('gu-t').value='08:05';sub('gu-dose');}],['borrar dosis',()=>{state.gluco={...gl(),ins:[{id:'d1',at:date+'T09:00',u:5,k:'r',m:1}]};render();const p=J();b({guDel:'d1'});return p;}],
['nota de glucosa',()=>{guEvForm();$('gu-et').value='Andar';$('gu-eh').value='07:00';sub('gu-evf');}],['lenta',()=>guBasalPut({from:'2026-10-01',t:'otra',s:[['08:00',20+D.indexOf(date)]]},'x')],
['pluma',()=>{state.gluco={...gl(),pens:{ab:{k:'r',at:1,m:1}},ins:[{id:'npab1',at:date+'T09:00',u:5,k:'r',m:1}]};render();const p=J();guPenKind('ab','l');return p;}],
['unidad',()=>b({guUnit:gl().unit==='mmol'?'mg':'mmol'})],['lecturas en su sitio',()=>change(()=>{state.gluco.d[date]='2s'.repeat(96);state.gluco.ins.push({id:uid(),at:date+'T10:00',u:1,k:'r',m:1});})],
['activar glucosa',()=>b({},'gluco-toggle')],['restaurar copia',()=>{const n=clone(state);n.profile.weight=55;n.days={'2026-10-01':{entries:[],autoEnabled:true,complete:true}};pendingImport=n;b({},'import-ok');}],
['todos los días a la vez',()=>change(()=>{for(const d of Object.values(state.days)){d.complete=!d.complete;for(const e of d.entries){e.meal='Cena';e.nutrients.kcal=1;}}})],
['copiar entre días',()=>change(()=>{state.days['2026-10-11']=state.days[date];state.days['2026-10-11'].entries.push(...state.days[date].entries.map(e=>({...e,id:uid()})));})],
];
const objs=(x,s=new Set())=>{if(x&&typeof x==='object'&&!s.has(x)){s.add(x);for(const k in x)objs(x[k],s);}return s;};
const live=()=>{const o=objs(state);return undoStack.some(u=>[...objs(u)].some(x=>o.has(x)));};
const start=JSON.stringify(state),reset=async()=>{undoStack=[];state=JSON.parse(start);date=Y;render();await w(5);},out={uno:[],pila:[0,[]],alias:[],fallo:[]};
// Uno a uno: cada cambio, en un día distinto, y Deshacer tantas veces como cambios haya hecho.
for(let i=0;i<ops.length;i++){const[n,f]=ops[i];await reset();if($('modal').open)$('modal').close();goDate(D[i%4]);if(i%2)await w(60);
let p=J();try{const r=await f();if(typeof r==='string')p=r;}catch(e){out.uno.push([n,'error: '+e.message]);continue;}
if(!undoStack.length||J()===p){out.uno.push([n,'no cambia nada']);continue;}
if(live())out.alias.push(n);const k=undoStack.length;for(let j=0;j<k;j++)undo();out.uno.push([n,J()===p?'ok':'distinto']);if($('modal').open)$('modal').close();}
// Encadenados: varios seguidos, cada uno en un día, y se deshacen uno a uno.
for(let i=0;i<ops.length;i+=6){await reset();const st=[];
for(let j=i;j<Math.min(i+6,ops.length);j++){if($('modal').open)$('modal').close();date=D[j%4];ensureDay();render();if(!day().entries.some(e=>e.kind==='food')||!sp())day().entries.push(fromRef('platano',90,'Comida'),planEntry(plan()));
render();if(j%2)await w(40);let p=J(),k=undoStack.length;try{const r=await ops[j][1]();if(typeof r==='string')p=r;}catch(e){}if(undoStack.length>k){st.push([ops[j][0],p,k]);out.pila[0]++;}}
if(live())out.alias.push('pila '+i);
while(st.length){const[n,p,k]=st.pop();while(undoStack.length>k)undo();const dt=JSON.parse(p),nw=JSON.parse(J());for(const d in nw.days)if(!dt.days[d]&&!nw.days[d].entries.some(e=>!e.auto))delete nw.days[d];
for(const d in dt.days)if(!nw.days[d]&&!dt.days[d].entries.some(e=>!e.auto))delete dt.days[d];const so=x=>JSON.stringify(Object.entries(x.days).sort())+JSON.stringify({...x,days:0});if(so(dt)!==so(nw))out.pila[1].push(n);}}
await reset();await w(60);{const p=J();change(()=>{state.days['2026-10-20'].complete=true;day().entries.length=0;state.profile.weight=1;throw Error('a propósito');});out.fallo=[J()===p,!undoStack.length];}
await reset();if($('modal').open)$('modal').close();await w(100);return out})()"""
CACHES = """(()=>{const a=[],e=cleanEntry({...fromRef('leche_entera',200,'Comida'),id:uid()}),k=()=>JSON.stringify(entryValues(e)),fresh=()=>JSON.stringify(entryValues(clone(e)));
for(const f of [()=>{e.amount=333;},()=>{e.nutrients.kcal=77;},()=>{e.nutrients.ca=999;},()=>{e.nutrients={...e.nutrients,mg:55};},()=>{e.name='Ternera guisada';},()=>{delete e.nutrients.ca;},()=>{e.foodId='platano';},()=>{e.basis=50;},()=>{e.kind='supp';}]){k();f();invalidateCalcCaches();a.push(k()===fresh());}
// La ficha editada en la despensa no cambia lo ya apuntado, y lo editado a mano se ve al momento.
goDate('2026-10-14');const x=day().entries.find(y=>y.kind==='food'),v=()=>totals().all.ca;v();change(()=>{x.nutrients.ca=5000;});a.push(Math.abs(v()-totals(clone(effectiveEntries())).all.ca)<1e-9&&v()>5000*x.amount/x.basis-1);undo();a.push(v()<5000*x.amount/x.basis);
const at=new Date('2026-10-14T12:00:00'),o={weekday:'long',day:'numeric',month:'short'},L=LANG,es=dfmt(at,o);LANG='en';const en=dfmt(at,o);LANG=L;a.push(es===new Intl.DateTimeFormat('es-ES',o).format(at),en===new Intl.DateTimeFormat('en-GB',o).format(at),dfmt(at,o)===es);
a.push(dfmt(at,{weekday:'narrow'})!==dfmt(at,{weekday:'long'}),dfmt(at,{month:'short',year:undefined})===new Intl.DateTimeFormat('es-ES',{month:'short'}).format(at));
// Medianoche: el mismo día pasa de «Hoy» a «Ayer».
go('today');goDate(localDate());const t=$('screen-title').textContent,R=Date;const N=R.now()+864e5;Date=class extends R{constructor(...z){z.length?super(...z):super(N);}static now(){return N;}};render();const t2=$('screen-title').textContent;Date=R;render();a.push(t==='Hoy',t2==='Ayer',$('screen-title').textContent==='Hoy');return a})()"""
PANTALLAS = """(async()=>{const bad=[],f=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,30)))),y=()=>Math.round(scrollY);
for(const v of ['log','micros','supplements','exercise','add','week','settings','today']){go(v);await f();if(y())bad.push(v+' no abre arriba');scrollTo(0,300);await f();const s=y();if(s>90&&$('bp-top-theme').hidden)bad.push(v+': cabecera');go(v);await f();if(y())bad.push(v+' al repetir no sube');scrollTo(0,250);await f();}
go('today');await f();scrollTo(0,240);await f();const m=y();go('log');await f();if(y())bad.push('log tras bajar');if(document.body.classList.contains('bp-scrolled')||!$('date-pill').hidden)bad.push('cabecera flotante arriba');
go('today','keep');await f();if(y()!==m)bad.push('no recuerda '+m+' '+y());go('week');await f();go('today');await f();if(y())bad.push('volver sin recordar');return bad})()"""
EV114 = """(async()=>{const w=()=>new Promise(r=>setTimeout(r,60)),k=state.gluco,a=[],add=(kind,t,h,m)=>{guEvForm();document.querySelector('[name=gu-ek][value='+kind+']').checked=true;$('gu-et').value=t;$('gu-eh').value=h;$('gu-em').value=m;$('gu-evf').requestSubmit();};
state.gluco={...k,ev:[]};goDate('2026-10-13');add('e','Andar','10:00',45);await w();add('n','Dormi mal <img src=x>','07:30',0);await w();a.push(state.gluco.ev.length);const e=guMoves('2026-10-13').find(x=>x.n==='Andar');a.push(e?.n,e?.min);guSetTab('day');a.push(!$('gu-root').querySelector('img')&&$('gu-root').innerText.includes('<img'));
const id=state.gluco.ev.find(x=>x.k==='n').id,old=clone(state.gluco);old.ev.forEach(x=>x.m=1);document.querySelector('[data-gu-ev="'+id+'"]').click();await w();document.querySelector('[data-gu-evdel]').click();await w();a.push(state.gluco.ev.filter(x=>!x.off).length);
const m=mergeGluco(old,state.gluco).ev.find(x=>x.id===id);a.push(m.off?'x':'');a.push(cleanGluco({ev:[{at:'mal',k:'e'},{at:'2026-10-13T10:00',k:'zz',min:9e9,t:'a'.repeat(999)}]}).ev.filter(x=>x.k==='n'&&!x.min&&x.t.length===80).length,(cleanGluco({}).ev||[]).length);
state.gluco=k;render();return a})()"""
CRUCE114 = """(()=>{const keep=state,D=['2026-10-10','2026-10-11'],fill=(v)=>Array(96).fill(v),enc=a=>a.map(v=>v==null?'..':v.toString(36).padStart(2,'0')).join('');state=clone(state);state.workouts18=[];
const a=fill(110),b=fill(110);a[94]=60;a[95]=55;b[0]=50;b[1]=65;for(let i=40;i<49;i++)b[i]=200;b[60]=190;const rs=GU.cache;GU.cache=new Map();
state.gluco={on:true,lo:70,hi:180,d:{[D[0]]:enc(a),[D[1]]:enc(b)},ins:[{id:'1',at:D[0]+'T22:00',u:4,k:'r'},{id:'2',at:D[0]+'T23:00',u:9,k:'r',p:true}],ev:[{id:'e',at:D[0]+'T18:00',k:'e',t:'',min:30}]};GU.ev.clear();GU.ml.clear();
const L=guEpis(D),H=guEpis(D,true),f=e=>[e.d,e.m,e.dur,e.x],x=guBefore(L[0]),e=(meal,p,up)=>({meal,p,r:{up}}),by=guByMeal([...Array(3).fill(e('A',30,20)),...Array(3).fill(e('A',5,60)),...Array(3).fill(e('B',30,60)),...Array(3).fill(e('B',5,100))]);
const out=[L.map(f),H.map(f),x.u,x.ua,x.tr,Object.values(guFactor(by,q=>q.p>=25)||{}),guFactor(guByMeal([e('A',30,20),e('A',5,60),e('A',5,60),e('A',5,60),e('A',5,60)]),q=>q.p>=25),guInsulin(7)===null?2:0];
out.push([guEpis([D[0]]).length,guEpis([D[1]]).length]);
state.workouts18=[{date:D[1],start:D[1],durationMinutes:60,title:'x'}];state.gluco.ev=[];GU.wk=null;out.push(guTrained(D[1],120));
const td=localDate();state.gluco.ins=[1,2,3,4,5].flatMap(i=>[{id:'r'+i,at:shift(td,-i)+'T09:00',u:6,k:'r'},{id:'l'+i,at:shift(td,-i)+'T23:00',u:14,k:'l'}]).concat({id:'h',at:td+'T00:00',u:4,k:'r'});const iu=guInsulin(7);out.push([iu.r+iu.l,iu.l,iu.n]);
const mk=(n,up,min)=>({d:D[0],t:600,names:['x'],n,c:9,p:1,f:1,fb:0,es:[],r:{up,min,before:120,peak:120+up,at:60,end:100,endAt:180}}),fs=guFoods([mk('a',-12,48),mk('b',40,95),mk('c',60,90)])[0],s=fs.l.slice().sort((p,q)=>p.r.up-q.r.up);out.push([s.find(q=>!guLow(q)).n,s[0].n,fs.lw]);
const dl=guDelta({now:{at:'2026-10-14T13:16',v:158},hist:[['2026-10-14T12:50',100],['2026-10-14T13:02',122],['2026-10-14T13:14',150]]});out.push([dl.v,dl.m]);GU.wk=null;
state=keep;GU.cache=rs;GU.ev.clear();GU.ml.clear();return out})()"""
CRUCE115 = """(()=>{const keep=state,D='2026-10-11',q=s=>document.querySelector(s);state=clone(state);for(const d in state.days)for(const e of state.days[d].entries)delete e.time;
state.days[D]={entries:['Desayuno','Comida','Cena'].map(m=>cleanEntry({...fromRef('platano',200,m),id:uid()}))};
state.gluco={on:true,lo:70,hi:180,d:{},ins:[['09:20',5],['20:40',6],['03:00',2]].map(([t,u],i)=>({id:'q'+i,at:D+'T'+t,u,k:'r'}))};guFresh();
const out=[guMeals(D).map(x=>[x.meal,x.t,x.pen,x.u||0,x.lead??null])];go('gluco');guSetTab('meal');const t=$('gu-root').innerText;out.push(!!q('#gu-root .gu-big')&&!q('.gu-mi'),/undefined|NaN|null/.test(t));
state.days[D].entries=['Comida','Merienda'].map((m,i)=>cleanEntry({...fromRef('platano',200,m),id:uid(),...(i?{time:'15:00'}:{})}));state.gluco.ins=[{id:'z',at:D+'T16:20',u:3,k:'r'}];guFresh();out.push(guMeals(D).map(x=>x.meal+x.t).join());
state.days[D].entries.pop();guFresh();out.push(guMeals(D).map(x=>[x.t,x.dz,x.pen,x.lead??null]).join());
const sv=GU.dv;GU.dv=new Map(Array.from({length:14},(_,i)=>[['ok'+i,i<8?80:60],['lows'+i,i<8?0:1]]).flat());const sp=guSplit('ok','lows',Array.from({length:14},(_,i)=>i));out.push([sp?.hi,sp?.lo].join());GU.dv=sv;
state=keep;guFresh();guSetTab('day');render();return out})()"""
BUZON118 = """(async()=>{const a=[],w=t=>new Promise(r=>setTimeout(r,t)),f=window.fetch,put=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}));};
prefs.del('bp_fb_last');FB_ERR.length=0;try{null.secreto;}catch(e){e.message='secreto';noteErr({name:e.name,message:e.message,stack:'TypeError: secreto\\n at x (https://a/assets/extra.js?v=1:12:34)'});}
openFeedback();a.push(!$('fb-title').value);document.querySelector('[data-fb-cat=error]').click();put('fb-title','Falla la foto');put('fb-text','Toqué el botón y no pasó nada');$('modal').close();await w(150);
fbCat='idea';openFeedback();a.push([fbCat,$('fb-title').value,$('fb-text').value].join('|'),$('fb-title').placeholder);
window.fetch=(u,o)=>String(u).includes('/api/feedback')?Promise.reject(Error('red')):f(u,o);$('fb-send').click();await w(200);a.push(fbQueue().length,$('bp-fb').innerText.includes('se enviará sola')&&!prefs.get('bp_fb_draft'));
let go1;window.fetch=(u,o)=>String(u).includes('/api/feedback')?new Promise(r=>go1=()=>r(f(u,o))):f(u,o);window.dispatchEvent(new Event('online'));flushFeedback();await w(80);a.push(fbQueue().length);go1();await w(300);window.fetch=f;a.push(fbQueue().length);$('modal').close();await w(150);
prefs.del('bp_fb_last');openFeedback();a.push(!$('fb-title').value);$('fb-send').click();await w(30);a.push(FB_ERR.length);put('fb-title','Otra más');put('fb-text','Esta va sin datos técnicos');$('fb-tech').checked=false;a.push(feedbackText().title);$('fb-send').click();await w(200);$('modal').close();FB_ERR.length=0;fbCat='idea';return a})()"""
RECENA118 = """(()=>{const keep=state,kd=date,a=[],D='2026-10-11';state=clone(state);let n=0;const id=ms=>ms.toString(36)+'prueba'+(n++),F=(d,meal,ms,g=300,o={})=>({...cleanEntry({...fromRef('platano',g,meal),id:'x'}),id:id(ms),...o});
go('today');a.push(!!document.querySelector('#bp-meals [data-meal-add=Recena] .mm path'),['meal-select','bp-paste-meal'].every(i=>[...$(i).options].some(o=>o.value==='Recena')));
date=localDate();const put=(d,...e)=>{state.days[d]={entries:e};},now=Date.now(),y=shift(date,-1);
put(date,F(date,'Cena',now-6e5));a.push(mealByHour(23));put(date,F(date,'Cena',now-72e5));a.push(mealByHour(23));put(date);put(y,F(y,'Cena',now-72e5));a.push(mealByHour(1));put(y);a.push(mealByHour(1));
a.push([canonMeal('recena'),canonMeal('Bedtime snack'),mealFromText('antes de dormir leche',''),mealFromText('he recenado yogur',''),mealFromText('he cenado pizza',''),canonMeal('snack')].join());
const sp=splitMeals('cena: 100 g de arroz. recena: 200 ml de leche');a.push(Array.isArray(sp)?sp.map(x=>x.meal||x[0]).join('+'):String(sp));a.push(localMeal('100 g de pan antes de dormir','Recena').map(e=>normalize(e.name).split(' ')[0]).join());a.push(mealSystemPrompt(false).includes('"Recena"')&&mealSystemPrompt(true).includes('Recena'));
date=D;put(D,F(D,'Cena',0),F(D,'Cena',0));state.days[D].entries.forEach((e,i)=>{e.time='22:30';e.id=id(new Date(i?'2026-10-12T00:45':D+'T22:32').getTime());});const e2=state.days[D].entries[1];editEntry(e2.id);$('entry-meal').value='Recena';$('entry-form').requestSubmit();const x2=state.days[D].entries[1];a.push(x2.meal+'|'+(x2.time||''));$('modal').close();
const S=(...ds)=>{state.gluco={on:true,lo:70,hi:180,d:{},ins:ds.map(([at,u],i)=>({id:'r'+i,at,u,k:'r'}))};guFresh();},V=p=>guMeals(D).map(x=>x.meal+' '+guClock(x.t)+(p?(x.pen?' pen':''):' '+x.u+'U')).join();S([D+'T22:30',5],['2026-10-12T00:40',2]);a.push(V());
put(D,F(D,'Recena',new Date('2026-10-12T00:50').getTime()));S([D+'T22:30',5]);state.days[D].entries.unshift(F(D,'Cena',new Date(D+'T22:31').getTime()));guFresh();a.push(V(1).split(',')[1]);
put(D,F(D,'Media mañana',new Date(D+'T10:40').getTime()),F(D,'Desayuno',new Date(D+'T08:05').getTime()));S([D+'T08:00',5]);a.push(V(1).split(',')[1]);
state=keep;date=kd;guFresh();render();return a})()"""
RECENA119 = """(()=>{const keep=state,D=['2026-10-01','2026-10-02','2026-10-03','2026-10-04','2026-10-05'],a=[],q=s=>document.querySelector(s);let n=0;prefs.del('bp_ask_recena');
const F=(at,g,o={})=>({...cleanEntry({...fromRef('platano',g,'Cena'),id:'x'}),id:new Date(at).getTime().toString(36)+'prueba'+(n++),...o}),nx=d=>shift(d,1);
state={...clone(state),days:{}};D.forEach((d,i)=>{state.days[d]={entries:[F(d+'T22:00',400,{time:'22:00'}),F(d+'T22:40',50,{time:'22:00'}),F(nx(d)+'T00:30',i===3?900:80,{time:'22:00'})]};});state.days[D[4]].entries[2]=F(D[4]+'T23:30',80,{time:'22:10'});
go('today');render();a.push(lateNights().map(x=>x.d.slice(8)+' '+x.m+' '+x.es.length).join());a.push(q('#rc-ask').innerText.includes('3 noches'));
q('[data-rc=ver]').click();a.push(document.querySelectorAll('.rc-l input').length,state.days[D[0]].entries[2].meal);q('[data-rc=ok]').click();
const v=()=>D.map(d=>state.days[d].entries.map(e=>e.meal[0]+(e.time?'':'-')).join('')).join();a.push(v(),!!$('rc-ask'));undo();a.push(v(),!!$('rc-ask'));
q('[data-rc=ver]').click();q('.rc-l input').click();q('[data-rc=ok]').click();a.push(v());undo();a.push(!!$('rc-ask'));
prefs.del('bp_ask_recena');rcSeen=null;askRecena();q('[data-rc=no]').click();rcSeen=null;askRecena();a.push(!!$('rc-ask'),v());
prefs.del('bp_ask_recena');state=keep;undoStack=[];render();return a})()"""
ETIQUETA124 = """(()=>{const v=(id)=>entryValues(fromFood(id,100,'Merienda')),m=v('milk_protein'),o=clone(state),old={kcal:380,p:80,c:6,f:4,ca:450};o.appRevision=28;
o.foods.whey={...FOODS.whey,nutrients:old};o.foods.milk_protein={...PROT_FOOD.milk_protein,source:'Media aproximada de fichas',nutrients:{kcal:380,p:90,c:1.5,f:1.5}};const s=migrate(clone(o));
const t=clone(o);t.foods.whey.nutrients={...old,kcal:390};t.foods.milk_protein={...o.foods.milk_protein,source:'Mi etiqueta',nutrients:{kcal:99,p:9,c:1,f:1}};const u=migrate(t);const x=clone(o);x.appRevision=29;
return [m.kcal,m.p,m.ca,m.vitA,v('casein').ca,s.foods.whey.nutrients.kcal,s.foods.whey.nutrients.p,u.foods.whey.nutrients.kcal,s.foods.milk_protein.nutrients.kcal,u.foods.milk_protein.nutrients.kcal,migrate(x).foods.whey.nutrients.kcal]})()"""
ESTIMA129 = """(()=>{const o=clone(state),D='2026-12-20',m={kcal:381,p:90,c:1.5,f:1.5,satFat:1,sugars:1.5,na:56,ca:2053,phos:1278,mg:97.8,k:272,fe:1,zn:10.7,se:95.2,b12:9.57,vitA:12};o.appRevision=30;
const E=(foodId,nutrients)=>({...cleanEntry({...fromFood('whey',100,'Merienda'),nutrients}),foodId});
o.foods.milk_protein={...PROT_FOOD.milk_protein,nutrients:m};o.days[D]={entries:[E('milk_protein',m),E('casein',{kcal:381,p:90,c:1.5,f:1.5}),E('casein',{kcal:381,p:90,c:1.5,f:1.5,se:50}),E('milk_protein',{...m,zn:3})]};
const s=migrate(o),v=s.days[D].entries.map(entryValues),gap=Object.entries(LABEL_N).flatMap(([id,n])=>[...MICRO.map(x=>x.k),'pufa','monoFat'].filter(k=>!(n[k]>=0)).map(k=>id+'.'+k));
return [gap.join(),s.foods.milk_protein.nutrients.se,v[0].se,v[1].se,v[2].se,v[3].se]})()"""
INGRED128 = """(async()=>{const keep=state,a=[],q=s=>document.querySelector(s),w=(t=150)=>new Promise(r=>setTimeout(r,t)),key=$('gemini-key').value,md=$('ai-mode').value,ask=requestAI;state=clone(state);
state.v54={...profV(),breakfast:{...profV().breakfast,enabled:true,useWhey:true,defaultWhey:0,items:[]},shake:{...profV().shake,enabled:true}};const it=()=>wiz.breakfast.items.map(i=>i.id+' '+i.amount);
const add=async t=>{$('wiz-add-breakfast').value=t;q('[data-wiz-add=breakfast]').click();await w();};delete state.foods.ai_yogur_de_coco;
go('add');render();await w();editPreset('breakfast');a.push(!q('#bp-wiz .bp-ing-add select'));await add('200 ml de leche y 2 plátanos');a.push(it().join());await add('miel');a.push(it().at(-1));
$('ai-mode').value='direct';$('gemini-key').value='';await add('qwzx raro');a.push($('wiz-add-breakfast').value==='qwzx raro',it().length);
$('gemini-key').value='prueba';requestAI=async()=>_js({items:[{name:'Yogur de coco',grams:125,src:'custom',kcal:150,p:4,c:12,f:9}]});await add('125 g de yogur de coco');requestAI=ask;a.push(it().at(-1),!!state.foods.ai_yogur_de_coco);
q('[data-wiz-prot="breakfast|open"]').click();a.push(document.querySelectorAll('#bp-wiz .wz-opts button').length);q('[data-wiz-prot="breakfast|milk_protein"]').click();a.push(q('.bp-ing-p b').textContent);
const pl=_js(state.plan);q('[data-wiz-save]').click();await w();a.push(!!state.foods.ai_yogur_de_coco&&!!state.foods.milk_protein);const e=recipe('breakfast').at(-1);a.push(e.foodId+' '+e.amount,q('#breakfast-area .ps-d').textContent.includes('20 g Aislado de proteína de leche'),pl===_js(state.plan));
const o=clone(state);o.appRevision=30;o.foods.whey.nutrients={kcal:408,p:82,c:5.8,f:6.4,satFat:4.4,sugars:5.8,na:228,ca:412,phos:378,mg:73,k:485,fe:1,vitD:.2};a.push(migrate(o).foods.whey.nutrients.se,LABEL_N.casein.zn===7&&LABEL_N.casein.b12===6);
$('gemini-key').value=key;$('ai-mode').value=md;state=keep;undoStack=[];render();return a})()"""
MINERALES126 = """(()=>{const o=clone(state),D='2026-12-20',cas={kcal:394,p:93,c:1.2,f:2.1,satFat:1.3,sugars:1.2,na:80,ca:2550},mil={kcal:381,p:90,c:1.5,f:1.5,satFat:1,sugars:1.5,na:56};o.appRevision=29;
const E=(foodId,nutrients)=>({...cleanEntry({...fromFood('whey',100,'Merienda'),nutrients}),foodId});
o.foods.milk_protein={...PROT_FOOD.milk_protein,nutrients:mil};o.foods.casein={...PROT_FOOD.casein,nutrients:cas};
o.days[D]={entries:[E('milk_protein',mil),E('casein',cas),E('casein',{...cas,p:80,ca:900}),E('whey',{kcal:380,p:80,c:6,f:4,ca:450})]};
const s=migrate(clone(o)),v=s.days[D].entries.map(entryValues),t=clone(o);t.foods.milk_protein.nutrients={...mil,p:95};const u=migrate(t);
return [Object.values(LABEL_N).every(n=>n.ca>0&&n.phos>0),v[0].phos,v[1].ca,v[1].phos,v[1].kcal,v[2].ca,v[2].phos,s.foods.casein.nutrients.ca,s.foods.casein.nutrients.phos,v[3].ca,v[3].phos,s.foods.milk_protein.nutrients.ca,u.foods.milk_protein.nutrients.p,!('ca' in u.foods.milk_protein.nutrients)]})()"""
TEXTOS143 = """(()=>{const k=s=>s.trim().replace(/\\d+(?:[.,]\\d+)*/g,'#'),T=Object.values(OPT_BASE||OPT).concat(Object.values(OPT_FEMALE)).map(o=>o.ref).filter(Boolean),t=totals();
for(const x of ['ca','pufa','c','ad','zncu'])T.push(ratioInfo(x,t).why);T.push(...SUPP_CATALOG.map(s=>s.why));const V=new Set(Object.values(I18N_EN));
const Q=r=>[...r.querySelectorAll('.peat26 p,.peat26 b,.peat26 a')].concat(...[...r.querySelectorAll('template')].map(x=>Q(x.content))),F=Q(document).map(x=>x.textContent);
if(F.length<20)return['No encuentro las fuentes'];T.push(...F);return T.filter(s=>!I18N_EN[k(s)]&&!V.has(k(s))).map(s=>s.slice(0,60))})()"""
# v143. Todo sobre una copia de los datos: cada cuenta esperada está hecha a mano.
PEAT143 = """(()=>{const keep=state,a=[],near=(x,y)=>Math.abs(x-y)<1e-6,D='2026-12-20',N=(id,n)=>cleanEntry({...fromRef(id,100,'Comida'),id:uid(),...(n?{nutrients:{...refNutrients(id),...n}}:{})});state=clone(state);
// v144: la zona A:D deja dentro lo de Dinkov (3 a 5) y las cantidades oficiales de cada sexo.
const oad=Object.values(REF_TABLE).flatMap(r=>[r.male,r.female]).map(r=>r.vitA*3.33/(r.vitD*40));a.push(oad.length===4&&oad.every(x=>x>=AD_Z[0]&&x<=AD_Z[1]),AD_Z[0]<=3&&AD_Z[1]>=5);
const run=()=>{invalidateCalcCaches();rollCache.clear();},ia=(name,vitA)=>entryValues(cleanEntry({id:uid(),kind:'food',name,meal:'Cena',amount:100,basis:100,unit:'g',nutrients:{kcal:50,p:1,c:9,f:1,vitA}}));
const z=N('zanahoria'),v=entryValues(z);a.push(v.vitA===0&&v.carot===835,z.nutrients.vitA===835&&editValues(z).vitA===835,ia('Crema de calabaza',300).vitA===0,ia('Cosa rara',300).vitA===300,ia('Filete de hígado',300).vitA>290);
// Platos mezclados: con huevo o leche cuenta entero; carne con verdura, solo lo de la carne; un retinol 0 heredado del pan no vale.
a.push(ia('Tortilla de espinacas',300).vitA===300,ia('Ensalada con huevo',200).vitA===200,ia('Batido de mango',40).vitA===40,ia('Ternera con zanahoria',600).vitA<50,ia('Perejil',421).vitA===0);
const tm=parseBIO({name:'Tostada con mantequilla',grams:100,kcal:350,p:7,c:45,f:15,vitA:100})[0];a.push(!own(tm.nutrients,'retinol'),entryValues(tm).vitA===100);
tm.nutrients.retinol=0;a.push(entryValues(tm).vitA===100);
const fm=document.createElement('form');fm.id='food-form';fm.innerHTML=nutrientFields({vitA:46,retinol:45});a.push(readNutrients(fm).retinol===45);
fm.querySelector('[name=n_vitA]').value=300;a.push(readNutrients(fm).vitA===300,!own(readNutrients(fm),'retinol'));
a.push(entryValues(fromFood('leche_entera',100,'Cena')).vitA===46,entryValues(fromFood('zumo_naranja',100,'Cena')).vitA===0,!gapFoods('vitA',500,{days:1,avgBy:{}}).some(x=>/zanahoria|naranja/i.test(x.f.name)));
// Seis días de zinc 10 y cobre 1, y hoy hígado (zinc 5, cobre 10): la semana es 65/16.
const day1=(zn,cu)=>({entries:[cleanEntry({id:uid(),kind:'food',name:'Plato',meal:'Cena',amount:100,basis:100,unit:'g',nutrients:{kcal:500,p:20,c:60,f:9,zn,cu,vitA:900,vitD:5}})],autoEnabled:true});
state.plan=[];for(let i=1;i<7;i++)state.days[shift(D,-i)]=day1(10,1);state.days[D]=day1(5,10);
const inf=k=>{run();return ratioInfo(k,totals(effectiveEntries(state.days[D])),D);};a.push(near(inf('zncu').v,65/16),near(ratioInfo('zncu',totals(state.days[D].entries),null).v,.5),near(inf('ad').v,900*3.33/200));
const pill=()=>cleanEntry({id:uid(),kind:'supp',name:'Zinc',meal:'Cena',amount:1,basis:1,unit:'toma',nutrients:{zn:14},confirmed:true});state.days[D].entries.push(pill());a.push(near(weekMean(['zn'],totals(state.days[D].entries),D).zn,(65+14)/7));
state.days[shift(D,-1)].entries.push(pill());a.push(near(inf('zncu').wk.zn,(65+28)/7));
state.plan=[cleanPlan({id:'pz',name:'Zinc',dose:10,unit:'mg',slot:'Comida',key:'zn',value:10,days:[0,1,2,3,4,5,6].filter(d=>d!==weekday(D)),kind:'supp'})];a.push(near(inf('zncu').wk.zn,(65+28+60)/7));state.plan=[];
// Siete días con solo una cápsula suelta de 14 mg son 14 al día, no 98.
for(let i=0;i<7;i++)state.days[shift(D,-i)]={entries:[pill()],autoEnabled:true};run();a.push(near(weekMean(['zn'],totals(state.days[D].entries),D).zn,14));
// Lo que se propone comer hoy lleva la media de la semana a la zona buena.
for(let i=0;i<7;i++)state.days[shift(D,-i)]=day1(4,1);run();const tt=totals(state.days[D].entries),f=ratioInfo('zncu',tt,D),x=ratioFixes(f,tt).find(q=>!q.partial);a.push(!!x&&near((28+x.f.nutrients.zn*x.x/x.f.basis)/(7+x.f.nutrients.cu*x.x/x.f.basis),x.after)&&x.after>=5);
a.push(optInfo('vitC',90).src==='of',optInfo('vitC',200).src==='tuya',optInfo('se',150).src==='app',optInfo('vitA',3000).src==='peat',optInfo('b5',5).src==='of');
prefs.set('bp_micro_mode','eu');$('micro-mode').value='eu';syncMicroMode();state.days[D]={entries:[N('zanahoria')]};run();const eu=rollingMicro('vitA',D).days.at(-1).value;$('micro-mode').value='personal';syncMicroMode();run();a.push(eu===835,rollingMicro('vitA',D).days.at(-1).value===0);
// Migración: ficha y registro de la app, sí; vitamina D escrita a mano, no; con la revisión ya hecha, nada.
const o=clone(keep),old={...FOODS.leche_entera.nutrients,vitD:1.2},M=n=>cleanEntry({...fromFood('leche_entera',100,'Cena'),id:uid(),nutrients:n}),ost={satFat:.65,monoFat:.3,vitA:50,retinol:50,vitD:8,vitC:4,b1:.1,b2:.17,b6:.06,ca:59,na:211,zn:39.3,mn:.37};
const big=d=>({...M(Object.fromEntries(Object.entries({...old,vitD:d}).map(([k,v])=>[k,v*2.5]))),amount:250,basis:250});
o.appRevision=32;o.foods.leche_entera={...FOODS.leche_entera,nutrients:old};o.favorites22=[M(old)];o.days[D]={entries:[M(old),M({...old,vitD:2}),M({...old,kcal:70,vitD:9}),N('ostras',ost),N('ostras',{...ost,zn:3}),big(1.2),big(2)]};
const s=migrate(clone(o)),e=s.days[D].entries.map(q=>q.nutrients),w=clone(o);w.appRevision=33;const b=[s.foods.leche_entera.nutrients.vitD,e[0].vitD,e[1].vitD,e[2].vitD,e[3].zn,e[4].zn,s.favorites22[0].nutrients.vitD,migrate(w).foods.leche_entera.nutrients.vitD,e[5].vitD,e[6].vitD];
state=keep;run();render();return [a,b]})()"""
PRESET123 = """(async()=>{const keep=state,a=[],q=s=>document.querySelector(s),w=()=>new Promise(r=>setTimeout(r,180)),W0=$('whey').value;state=clone(state);
state.v54={...profV(),breakfast:{...profV().breakfast,enabled:true},shake:{...profV().shake,enabled:true,useWhey:true,items:[{id:'leche_entera',amount:200}]}};go('add');render();await w();
for(const k of ['breakfast','shake']){const b=q('[data-preset='+k+']'),c=b.closest('.card'),s=getComputedStyle(c);a.push(Math.abs(b.offsetWidth-(c.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)))<2);}
const pl=_js([state.plan,state.profile]);q('[data-preset-edit=breakfast]').click();a.push($('modal-title').textContent);const i=q('[data-wiz-amt="breakfast|0"]');i.value=300;q('[data-wiz-save]').click();await w();
a.push(profV().breakfast.items[0].amount,_js([state.plan,state.profile])===pl);
$('whey').value=20;q('[data-prot-open]').click();a.push(document.querySelectorAll('[data-prot]').length,q('[data-prot=milk_protein] .pill').textContent);q('[data-prot=milk_protein]').click();await w();
const e=recipe('shake').at(-1);a.push(e.foodId,$('prot-name').textContent,Math.round(entryValues(e).p),!!state.foods.milk_protein);
q('[data-preset-edit=shake]').click();$('wiz-prot-shake').value=25;q('[data-wiz-save]').click();await w();a.push(Number($('whey').value),migrate(clone(state)).v54.shake.prot);
q('[data-prot-open]').click();q('[data-prot=no]').click();await w();a.push(recipe('shake').length===1,profV().shake.useWhey,$('whey').hidden);
state=keep;undoStack=[];$('whey').value=W0;go('today');render();return a})()"""
BOLUS120 = """(async()=>{const keep=state,kn=guLink,a=[],w=t=>new Promise(r=>setTimeout(r,t)),td=localDate(),B={r:10,s:40,t:110,rm:{Cena:8}};state=clone(state);
const pc=[0,75,180,299,300,-9].map(m=>Math.round(guIobPc(m)*100));let down=true;for(let m=1;m<=300;m++)if(guIobPc(m)>guIobPc(m-1)+1e-9)down=false;a.push(pc.join(),down);
const c=(...x)=>guDoseCalc(...x,B).u;a.push([c(80,186,'Comida',1),c(80,186,'Comida',9),c(80,100,'Comida',5),c(80,110,'Cena',0),c(0,71,'Comida',0),c(4.9,110,'Comida',0),c(60,110,'Comida',0)].join());
a.push([{r:0,s:40,t:110},{r:10,s:40},{r:10,s:40,t:20},'x'].map(b=>cleanGluco({bolus:b}).bolus?1:0).join(''),_js(cleanGluco({bolus:{...B,rm:{Cena:8,Comida:999,Otra:5},z:1,m:5}}).bolus));
const G=m=>({on:true,lo:70,hi:180,d:{},ins:[],bolus:{...B,m}});a.push(mergeGluco({...G(1)},{...G(2),bolus:{...B,r:12,m:2}}).bolus.r,mergeGluco(G(3),{on:true,d:{},ins:[]}).bolus.r);
const at=min=>{const x=new Date(Date.now()-min*6e4);return localDate(x)+'T'+hhmm(x);};state.gluco=cleanGluco({on:true,ins:[{id:'1',at:at(120),u:4,k:'r'},{id:'2',at:at(60),u:9,k:'l'},{id:'3',at:at(60),u:2,k:'r',p:true},{id:'4',at:at(400),u:9,k:'r'}]});guFresh();const i=guIob();a.push(Math.abs(i.u-4*guIobPc(120))<.05&&i.last.u===4);
state.gluco={...state.gluco,ins:[]};guFresh();guBolusSheet();a.push(!!$('gu-bf1')&&!$('gu-bq'));$('gu-br').value='10';$('gu-bs').value='40';$('gu-bg').value='110';$('gu-bf1').requestSubmit();await w(400);a.push(state.gluco.bolus.r+'|'+state.gluco.bolus.s,!!$('gu-bq'));
const go=async(x,v)=>{$('gu-bx').value=x;$('gu-bv').value=v;$('gu-bq').requestSubmit();await w(80);return $('gu-bo').querySelector('.gu-bn')?.innerText.split(String.fromCharCode(10))[0]||'';};a.push(await go('60','150'),await go('60 g de hidratos','60'),await go('xyzzy raro','150'));a.push(await go('200 g de platano','110')===fmt(Math.floor(fastMacros([fromRef('platano',200,'Comida')]).c/10*2)/2,1)+' U');
state.gluco={...state.gluco,ins:[{id:'z',at:at(30),u:6,k:'r'}]};guFresh();await go('60','150');a.push($('gu-bo').innerText.includes('no la repitas'));$('modal').querySelector('[data-gu-bput]').click();await w(400);a.push($('gu-u').value);$('modal').close();await w(60);state.gluco={...state.gluco,unit:'mmol'};guBolusForm();a.push($('gu-bs').value+'|'+$('gu-bg').value);$('modal').close();
state=keep;guFresh();guRender();return a})()"""
DUDAS_PRE = """const w=t=>new Promise(r=>setTimeout(r,t)),B={r:10,s:40,t:110,m:1},G=o=>({on:true,lo:70,hi:180,d:{},ins:[],bolus:B,...o});
if($('modal').open)$('modal').close();change(()=>{state.gluco=cleanGluco({on:true,m:1})});await loadGluco();await w(100);"""
DUDA_COMIDA = """const y=shift(localDate(),-1),e=cleanEntry({...fromRef('platano',100,'Cena'),id:uid()});e.id=(Date.now()-864e5).toString(36)+'aaa';
state.days[y]={entries:[e]};state.days[localDate()]={entries:[]};state.gluco=G({bolus:{...B,rm:{Cena:5,Recena:20}}});guFresh();
const f=()=>{const x=document.createElement('div');x.innerHTML=guBolusOut(60,110);return x.querySelector('strong').innerText};date=localDate();const a=f();date=y;return [a,f(),date===y]"""
DUDA_DIA = """state.gluco=G();goDate(shift(localDate(),-1));go('gluco');guSetTab('meal');guBolusSheet();$('gu-bx').value='60';$('gu-bv').value='110';$('gu-bq').requestSubmit();await w(150);
document.querySelector('[data-gu-bput]').click();await w(400);const h=$('gu-t').value;$('gu-t').value='13:00';$('gu-dose').requestSubmit();await w(150);return [h,state.gluco.ins.map(x=>x.at).join(),guIob().u]"""
DUDA_HORA = """const f=at=>{state.gluco=G({ins:[{id:'a',at,u:10,k:'r'}]});guFresh();return guIob().last?.m??300};return [f('2026-10-25T02:30'),f('2026-10-25T01:45'),f('2026-10-24T22:00')]"""
DUDA_VIAJE = """const f=at=>{state.gluco=G({ins:[{id:'a',at,u:10,k:'r'}]});guFresh();return guIob().u};const r=[f('2026-10-14T13:00'),f('2026-10-14T21:00')],n=new Date('2026-10-14T21:00').getTime();
const g=at=>{state.gluco=G({ins:[{id:'a',at,u:10,k:'r'}]});guFresh();return guIob(n).u};return [...r,g('2026-10-15T00:30'),g('2026-10-14T15:00')]"""
DUDA_VIEJA = """state.gluco=G();guSetLink(guKey(),{token:'x',person:'p',now:{at:'2026-10-14T12:55',v:250,trend:3},tried:Date.now()});guBolusSheet();$('gu-bx').value='60';return [$('gu-bv').value]"""
DUDA_VIEJA2 = """async()=>{let e='';try{await guBolusGo()}catch(x){e=x.message}return [!!$('gu-bo').querySelector('.gu-bn'),e]}"""
DUDA_PURGA = r"""const b=Math.round(new Date('2026-10-14T12:00').getTime()/1000),enc=l=>{const u=new Uint8Array(l.length*6),v=new DataView(u.buffer);l.forEach(([s,x],i)=>{v.setUint32(i*6,s);v.setUint16(i*6+4,x)});
return '1.0a1b2c3d.'+b+'.'+btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')},s=()=>state.gluco.ins.map(x=>x.u+(x.p?'p':'')).join(),a=[],g=()=>G({pens:{'0a1b2c3d':{k:'r',at:1,m:1}}});
state.gluco=g();guPenIn(enc([[0,20]]));a.push(s());const one=state.gluco;guPenIn(enc([[0,20],[40,60]]));a.push(s());const u=guDoses('2026-10-14','r').reduce((t,x)=>t+x.u,0);
state.gluco={...one,ins:one.ins.map(x=>({...x,m:5}))};guPenIn(enc([[0,20],[40,60]]));a.push(s());return [...a,u]"""
CACHE120 = """(()=>{const keep=state,kd=date,D=Date,td=localDate(),a=[];state=clone(state);const e=cleanEntry({...fromRef('platano',100,'Comida'),id:uid()});state.days[td]={entries:[e]};
change(()=>{entryValues(e);e.nutrients.kcal=777;a.push(entryValues(e).kcal);});go('gluco');guSetTab('trend');guSetTab('day');
window.Date=class extends D{constructor(...x){x.length?super(...x):super(D.now()+864e5);}static now(){return D.now()+864e5;}};
try{guSetTab('trend');a.push(guTrendData().span.at(-1)===shift(td,1));}finally{window.Date=D;}
undoStack.pop();state=keep;date=kd;guSetTab('day');render();return a})()"""
HORA118 = """(()=>{const keep=state,D='2026-10-11',a=[];state=clone(state);let n=0;
const E=(meal,h,g,o={},f='platano')=>{const e=cleanEntry({...fromRef(f,g,meal),id:uid(),...o});e.id=new Date(D+'T'+h).getTime().toString(36)+'prueba'+(n++);return e;},S=(es,ds)=>{state.days[D]={entries:es};state.gluco={on:true,lo:70,hi:180,d:{},ins:ds.map((t,i)=>({id:'q'+i,at:D+'T'+t,u:5,k:'r'}))};guFresh();return guMeals(D);},H=['08:12','14:28','19:00','23:05'];
for(const d in state.days)for(const e of state.days[d].entries)delete e.time;
a.push(S([E('Desayuno','11:19',300),E('Media mañana','11:19',60),E('Comida','14:33',500),E('Merienda','22:11',300),E('Cena','23:08',300)],H).map(x=>x.meal+' '+guClock(x.t)+(x.pen?' si':' no')).join());
a.push(S([E('Desayuno','11:19',300,{time:'11:19'}),E('Comida','14:33',500,{time:'14:33'})],H).map(x=>x.meal+' '+guClock(x.t)+' '+(x.lead??'')).join());
a.push(S([E('Desayuno','12:40',300,{time:'11:20'})],H).map(x=>x.meal+' '+guClock(x.t)+' '+(x.dz?'dz':'-')).join());
a.push(S([E('Comida','14:33',300)],[]).map(x=>guClock(x.t)+(x.pen?' si':' no')).join());
const V=(es,ds,nt=[])=>{S(es,ds);const N=shift(D,1);state.gluco.ins=[...state.gluco.ins,...nt.map((t,i)=>({id:'n'+i,at:N+'T'+t,u:6,k:'r'}))];guFresh();return guMeals(D).map(x=>x.meal[0]+guClock(x.t)+(x.t>=1440?'+':'')+(x.own?' own':'')+(x.dz?' dz':'')+(x.pen?' pen':'')+(x.u?' '+x.u+'U':'')+(x.lead!=null?' L'+x.lead:'')+(guSure({...x,r:1})?'':' ?')).join();},M=(h,x)=>{const e=E('Cena','12:00',300,x);e.id=new Date(shift(D,1)+'T'+h).getTime().toString(36)+'prueba'+(n++);return e;};
a.push([V([E('Comida','14:20',200,{time:'14:20'}),E('Comida','14:22',100,{time:'14:20'})],['13:50']),V([E('Merienda','16:30',200),E('Merienda','19:20',200,{time:'19:20'})],['16:25','19:15']),V([M('00:30')],[],['00:20']),V([M('00:30',{time:'00:30'})],[],['00:20']),V([E('Cena','00:30',300,{time:'00:30'})],['00:20']),V([E('Cena','00:30',300,{time:'00:30'}),E('Cena','21:30',300,{time:'00:30'})],['00:20','21:25']),V([E('Cena','00:30',300,{time:'00:30'}),E('Cena','21:30',300,{time:'00:30'})],[])].join(' | '));
a.push([V([E('Desayuno','14:30',250),E('Comida','14:30',250)],['12:00']),V([{...E('Comida','14:00',300),id:'viejo'}],['13:45','15:15']),V([E('Desayuno','11:30',250,{time:'11:30'}),E('Media mañana','11:31',250,{time:'11:31'})],[]),V([E('Desayuno','22:00',250),E('Comida','22:00',250)],['08:30','14:30'])].join(' | '));
state=keep;guFresh();return a})()"""
LENTA117 = """(async()=>{const keep=state,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t)),a=[],f=d=>guDoses(d,'l').map(x=>x.at.slice(11)+'|'+x.u+'|'+(x.a?'a':''));state=clone(state);
state.gluco={on:true,lo:70,hi:180,d:{},ins:[]};guFresh();guBasalForm();$('gu-bt').value='tresiba';$('gu-bh1').value='22:00';$('gu-bu1').value='18';$('gu-bf').value='2026-10-12';$('gu-basal').requestSubmit();await w(60);
a.push([...f('2026-10-11'),...f('2026-10-12'),...f('2026-10-13'),...f('2026-10-14')]);
state.gluco={...state.gluco,ins:[{id:'p',at:'2026-10-12T22:40',u:20,k:'l',src:'Pluma'}]};a.push(f('2026-10-12').join());
date='2026-10-13';guDoseList();q('#modal [data-gu-dose^=lp]').click();await w(250);q('#modal [data-gu-del]').click();await w(60);a.push(f('2026-10-13').length);
const g=state.gluco;state.gluco=cleanGluco({...g,ins:[],basal:[{id:'o',from:'2026-10-05',t:'lantus',s:[['22:00',14]]},...g.basal]});guFresh();a.push(['2026-10-05','2026-10-12'].map(d=>d+':'+guDoses(d,'l')[0].u).join());
const old=clone(state.gluco);delete old.basal;const m=mergeGluco(old,state.gluco);a.push(cleanGluco({basal:[{from:'mal',s:[]},{from:'2026-10-01',t:'nph',w:[9,1,1],s:[['25:00',3],['08:00',9e9],['09:00',7]]}]}).basal.length,m.basal.length);
guSetTab('trend');const t=$('gu-root').innerText;guInsSheet();a.push($('modal').innerText.includes('Tresiba'),guReport(14).join(' ').includes('desde 2026-10-12 Tresiba'),guPlanName(guPlan('2026-10-06')).split(' ')[0]);
state.gluco=cleanGluco({basal:[{id:'s',from:'2026-10-01',t:'awiqli',w:[0],s:[['09:00',70]]}],on:true});guFresh();a.push(['2026-10-12','2026-10-13'].map(d=>guDoses(d,'l').length));
const d={},e=v=>v.toString(36).padStart(2,'0');for(let i=0;i<7;i++){const k=shift(localDate(),-i);d[k]=Array.from({length:96},(_,s)=>e(i===1&&s===8?60:s<20?100:120)).join('');state.days[k]={entries:[]};}state.gluco={on:true,lo:70,hi:180,ins:[{id:'z',at:localDate()+'T01:00',u:2,k:'r'}],d};GU.cache.clear();guFresh();const nt=guNights(guSpan(7));a.push([nt?.n,nt?.v]);
state.gluco={...g,basal:g.basal};guFresh();guBasalForm();q('#modal [data-gu=nobasal]').click();await w(60);a.push(!guPlan().s.length,/undefined|NaN/.test(t)===false);guBasalForm();a.push(!!q('#modal [data-gu=nobasal]'));$('modal').close();
state=keep;GU.cache.clear();date=localDate();guFresh();guSetTab('day');render();return a})()"""
LENTA117B = """(()=>{const keep=state,a=[],D='2026-10-12',td=localDate(),f=d=>guDoses(d,'l').map(x=>x.at.slice(11)+'|'+x.u),B=(from,s,o={})=>({id:from+(o.t||''),from,t:'lantus',s,...o}),S=(ins,basal)=>{state.gluco=cleanGluco({on:true,ins,basal});guFresh();},L=(id,at,u)=>({id,at,u,k:'l'});state=clone(state);
S([L('lp'+D+'-2200',D+'T22:00',18),L('np1',D+'T22:25',18)],[B(D,[['22:00',16]])]);a.push(f(D));
S([L('x',D+'T23:00',20)],[B(D,[['12:00',20]])]);a.push(f(D));
S([L('x','2026-10-06T10:00',70)],[B('2026-10-01',[['09:00',70]],{w:[0]})]);a.push([f('2026-10-05').length,f(D).length]);
S([L('lp'+D+'-2200',D+'T22:00',25)],[B(D,[['08:00',10],['22:00',12]])]);a.push(f(D));
S([],[B('2026-10-01',[['22:00',14]]),B('2026-10-05',[])]);guBasalForm();a.push($('gu-bf').value);$('modal').close();
S([],[B('2026-10-01',[['08:00',20]])]);guBasalPut({from:td,t:'otra',s:[]},'x');a.push(f(td));
S([],[B('2026-10-01',[['08:00',20]])]);guBasalPut({from:td,t:'lantus',s:[['08:00',24]]},'x');a.push(f(td));
S([],[B('2026-10-01',[['08:00',20]])]);guBasalPut({from:td,t:'lantus',s:[['08:00',20]]},'x');a.push(state.gluco.basal.length);
a.push((cleanGluco({basal:[{from:D,s:[['25:00',9]]},{from:D,w:[9],s:[['09:00',9]]}]}).basal||[]).length);
S([],[B(shift(td,-60),[['09:00',210]],{w:[0]})]);let g=guInsulin(29);a.push([Math.round(g.l),g.r,g.nl+1]);
S([1,2,3].map(i=>({id:'r'+i,at:shift(td,-i)+'T10:00',u:4,k:'r'})),[B(shift(td,-60),[['09:00',20]])]);g=guInsulin(14);a.push([g.r,g.l,g.nr,g.nl]);
S([{...L('lp'+D+'-0900',D+'T09:00',210),off:true}],[B(D,[['09:00',210]],{w:[0]})]);const n0=f(D).length;S([L('q',D+'T09:00',210)],[]);a.push([n0,state.gluco.ins[0].u]);
a.push(guMoreCard(false).includes('Insulina'));state=keep;guFresh();render();return a})()"""
VISTAS115 = """(async()=>{const keep=state,q=s=>document.querySelector(s),a=[],w=t=>new Promise(r=>setTimeout(r,t));state=clone(state);const td=localDate(),d={},ins=[];
for(let i=0;i<14;i++){const k=shift(td,-i),v=i%2?[90,200]:[110,120];d[k]=Array.from({length:96},(_,s)=>v[s%2].toString(36).padStart(2,'0')).join('');state.days[k]={complete:true,entries:[cleanEntry({...fromRef('platano',i%2?1000:300,'Comida'),id:uid(),time:'14:00'})]};ins.push({id:'a'+i,at:k+'T13:50',u:4,k:'r'});}
state.gluco={on:true,lo:70,hi:180,d,ins};GU.cache.clear();GU.days=14;go('gluco');guSetTab('trend');const f=guDayDiffs(14)[0];a.push(f.k,f.a+','+f.z);
GU.days=30;guRender();q('[data-gu-x=c]').click();a.push(document.querySelectorAll('#modal .gu-ib').length,GU.xs.b);$('modal').close();GU.days=14;guRender();const s=guSplit('ok','c',GU.xs.ds);a.push([s.hi,s.lo,s.n1,s.n2].join(),guDayVal('r',td),!q('.gu-cov'));{const b=q('.gu-bars'),r=b.getBoundingClientRect(),tap=x=>b.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width*x}));tap(.99);const on=GU.td===td&&$('gu-tt').innerText.includes(fmt(guDayVal('c',td))+' g');tap(.99);a.push(on&&GU.td==='');}{a.push([{m:1380,dur:460},{m:540,dur:500},{m:700,dur:130}].map(guMain).join(''));}
state.gluco={...state.gluco,d:{[td]:d[td]}};GU.cache.clear();prefs.del('bp_gu_hist_'+activeProfileId());guRender();a.push(!!q('.gu-cov [data-gu=hist]')&&q('.gu-cov').innerText.includes('1 de 14'));q('.gu-cov [data-gu=hist]').click();await w(200);a.push(!!q('#gu-hist')&&!!q('#modal [data-gu-file]'));$('modal').close();
date=td;go('log');render();await w(100);guPaintLog();const lr=q('#full-log [data-gu-md]');a.push(!!lr&&lr.innerText.includes('4 U'));a.push(/undefined|NaN|null/.test($('gu-root').innerText+$('full-log').innerText));
state=keep;GU.cache.clear();date=td;go('gluco');guSetTab('day');render();return a})()"""
VISTAS114 = """(async()=>{const keep=state,q=s=>document.querySelector(s),a=[];state=clone(state);const td=localDate(),d={},ins=[];
for(let i=0;i<20;i++){const k=shift(td,-i),v=[];for(let s=0;s<96;s++){const m=s*15;let g=115;for(const t of [540,870,1260]){const x=m-t;if(x>0)g+=(60+i*3%40)*Math.exp(-((x-70)**2)/2500);}if(i%4===0&&m>120&&m<190)g=60;v.push(Math.round(g).toString(36).padStart(2,'0'));}
d[k]=v.join('');state.days[k]={entries:[['Desayuno','09:00','leche_entera'],['Comida','14:30',i%2?'platano':'leche_entera'],['Cena','21:00','leche_entera']].map(([m,t,f])=>cleanEntry({...fromRef(f,300,m),id:uid(),time:t}))};ins.push({id:'a'+i,at:k+'T08:50',u:4,k:'r'},{id:'b'+i,at:k+'T23:00',u:14,k:'l'});}
state.gluco={on:true,lo:70,hi:180,d,ins};GU.cache.clear();go('gluco');guSetTab('meal');const t1=$('gu-root').innerText;q('[data-gu-mm=Desayuno]').click();a.push(document.querySelectorAll('.gu-mi button').length===1&&!!q('.gu-mi [aria-pressed=true]'),guFx().length>9&&guFx().every(x=>x.e.u&&(x.k!=='l'||x.mn<70)));
guSetTab('trend');const t2=$('gu-root').innerText;a.push(GU.sg===guWorst(guTrendData().sg)&&guWorst([{ok:60},{ok:null},{ok:41},{ok:80}])===2);q('[data-gu-sg="0"]').click();a.push(GU.sg===0&&q('[data-gu-sg="0"] small').textContent.length>1&&!!q('[data-gu-eps]')&&!q('.gu-z'));q('[data-gu=figs]').click();a.push(document.querySelectorAll('.gu-z dd').length===5);q('[data-gu-eps]').click();a.push(document.querySelectorAll('#modal .gu-m').length===guTrendData().sg[0].L.length);$('modal').close();q('.gu-mo [data-gu=ins]').click();a.push(!!q('#modal .gu-ib'));$('modal').close();GU.td=shift(td,-2);guTrendPaint();q('#gu-tt [data-gu-day]').click();a.push(GU.tab==='day'&&date===shift(td,-2));
const wp=window.print;let pr='';window.print=()=>{pr=$('gu-print').innerText;};guPrint();await new Promise(r=>setTimeout(r,250));a.push(document.body.classList.contains('gu-pr')&&$('gu-print').querySelectorAll('tbody tr').length>=14);window.dispatchEvent(new Event('afterprint'));window.print=wp;a.push($('gu-print'),/undefined|NaN|null|Infinity/.test(t1+t2+pr));
state=keep;GU.cache.clear();date=td;guSetTab('day');render();return a})()"""
# L: dosis vivas. O: junta los dos móviles varias veces y en los dos órdenes; si algo cambia, salen varias respuestas.
NUCLEO_DOSIS = r"""(()=>{const M=(id,h,o)=>({id,at:'2026-10-14T'+h,u:6,k:'r',...o}),P=(id,h,o)=>M('np0a1b2c3d'+id,h,{src:'Pluma',...o}),V=(id,h,o)=>M('lv'+id,h,{src:'LibreView',...o}),
g=ins=>({on:true,lo:70,hi:180,d:{},ins}),L=m=>m.ins.filter(x=>!x.off).map(x=>x.at.slice(11)+(x.src||'M')[0]+x.k).sort().join(),c=cleanGluco,off={off:true,m:9};
const O=(x,y)=>{const s=new Set();for(const [p,q] of [[x,y],[y,x]]){let a=c(g(p)),b=c(g(q));for(let i=0;i<4;i++){a=c(mergeGluco(a,b));s.add(L(a));b=c(mergeGluco(b,a));s.add(L(b));}}return [...s].join(' / ');};
const A=g([M('a','14:05')]),B=g([P('1','14:03')]),m=c(mergeGluco(A,B)),x={...m,ins:m.ins.map(y=>({...y,...off,m:99}))};
return [O(A.ins,B.ins),O([M('a','14:05')],[M('b','14:09')]),O([M('a','14:05'),M('b','14:05')],[M('a','14:05'),M('b','14:05')]),O([P('1','14:03')],[P('2','14:05')]),O(A.ins,[P('1','14:03',{k:'l'})]),
O(A.ins,[P('1','14:03'),P('2','14:07')]),O(A.ins,[P('1','14:05'),P('2','14:05')]),O([M('a','14:14')],B.ins),O([M('a','14:05'),P('1','14:03')],A.ins),O([P('1','14:03',{alt:['lv1']})],[V('1','14:04',{alt:['np0a1b2c3d1']})]),
O([P('1','14:03',off)],B.ins),O([M('a','14:05',off)],B.ins),L(mergeGluco(x,B)),L(mergeGluco(B,x))]})()"""
NUCLEO_DOSIS_OK = ['14:05Mr', '14:05Mr,14:09Mr', '14:05Mr,14:05Mr', '14:03Pr,14:05Pr', '14:03Pl,14:05Mr', '14:05Mr,14:07Pr', '14:05Mr,14:05Pr', '14:03Pr,14:14Mr', '14:03Pr,14:05Mr', '14:03Pr', '', '14:03Pr', '', '']
NUCLEO_PERFILES = r"""(()=>{const k='2026-10-14',mk=id=>({...clone(storableState()),days:{[k]:{entries:[cleanEntry({...fromRef('platano',100,'Comida'),id})]}}}),a=mk('a1'),b=mk('b1'),n=d=>d.days[k].entries.map(e=>e.id).sort().join('+');
const B=(act,up,x,y)=>({v:1,updated:up,store:{activeId:act,order:['p1','p2'],items:{p1:{id:'p1',updated:up,data:x},p2:{id:'p2',updated:up,data:y}}},main:act==='p1'?x:y}),f=m=>[n(m.main),n(m.store.items.p1.data),n(m.store.items.p2.data)];
return [f(mergeCloudBundles(B('p1',5,a,b),B('p2',9,a,b))),f(mergeCloudBundles(B('p1',9,a,b),B('p2',5,a,b))),f(mergeCloudBundles(B('p1',9,a,b),B('p1',5,mk('a2'),b)))]})()"""
NUCLEO_ANADIR = r"""(async()=>{const a=[],w=t=>new Promise(r=>setTimeout(r,t)),q=t=>{try{return localDay(t,'Comida')[0].amount;}catch(e){return e.code;}},N={kcal:400,p:5,c:70,f:10},put=(id,name,n)=>{state.foods[id]=cleanFood(id,{name,source:'x',unit:'g',basis:100,nutrients:n,keywords:[normalize(name)]});};
a.push(q('1.500 g de patata'),q('1,500 ml de leche'),q('1.5 kg de patata'),q('1,5 g de patata'));
const g=cleanEntry({id:uid(),kind:'food',name:'Galleta Prueba',meal:'Comida',amount:100,basis:100,unit:'g',nutrients:N});g.piece=12;addEntries([g],'x');a.push(state.foods[day().entries.at(-1).foodId].piece,q('2 galleta prueba'));
change(()=>{put('ai_galleta_zeta','Galleta Zeta',N);put('ai_bizcocho_zeta','Bizcocho Zeta',{kcal:400,p:5});});
const run=async(t,fill)=>{const n=day().entries.length;$('smart-input').value=t;await analyzeDay();fill();await w(300);a.push(day().entries.slice(n).map(e=>e.name+'|'+e.amount));};
await run('100 g de plátano y 2 galleta zeta',()=>{$('unit-w-val').value='20';$('unit-w-form').requestSubmit();});
await run('100 g de plátano y 50 g de bizcocho zeta',()=>{const f=$('food-form');f.elements.n_c.value=60;f.elements.n_f.value=9;f.requestSubmit();});
const keep=state.workouts18;state.workouts18=[{id:'w1',title:'Empuje',date:'2026-10-13',start:'2026-10-13',sets:[{exercise:'Press banca',weight:80,reps:8,rpe:8}]}];a.push(buildAIExportText().includes('* Press banca: 80kg x 8 @RPE 8'));state.workouts18=keep;
return a})()"""
NUCLEO_IA = r"""(async()=>{const a=[],w=t=>new Promise(r=>setTimeout(r,t)),of=window.fetch,R=(t,ms=0)=>{window.fetch=async(u,o)=>{if(!String(u).includes('generativelanguage'))return of(u,o);if(ms)await w(ms);
const j=JSON.stringify({candidates:[{content:{parts:[{text:t(String(o.body))}]}}]}),s=String(u).includes('alt=sse');return new Response(s?'data: '+j+'\n\n':j,{status:200,headers:{'content-type':s?'text/event-stream':'application/json'}});};};
$('ai-mode').value='direct';$('ai-mode').dispatchEvent(new Event('change'));$('gemini-key').value='clave-de-prueba-123456789012345678901234';for(const e of ['input','change'])$('gemini-key').dispatchEvent(new Event(e,{bubbles:true}));
R(b=>'BIOPEAT:[{"meal":"Comida","name":"Plato","grams":'+/(\d+) g de arroz/.exec(b)[1]+',"kcal":350,"p":20,"c":50,"f":6}]');
for(const g of [200,300]){$('smart-input').value='guiso casero de los que hace mi abuela con verduras variadas del huerto, tomate natural triturado, un poco de caldo de huesos, laurel y perejil fresco, y '+g+' g de arroz raruno';await analyzeDay();a.push(day().entries.at(-1).amount);await w(950);}
const D=date,otro=()=>{const st=ensureProfilesStore();syncCurrentProfileToStore();if(!st.items.p9){st.items.p9={id:'p9',name:'Otra',updated:1,data:defaults()};st.order.push('p9');}switchProfile('p9');},yo=()=>{switchProfile(ensureProfilesStore().order[0]);goDate(D);};
go('today');R(()=>'Cena huevos',400);$('coach-ai-btn').click();await w(100);goDate('2026-10-13');await w(700);a.push(coachAI.date,!!document.querySelector('.coach-ai-out'));
goDate(D);_aiCache.clear();$('coach-ai-btn').click();await w(100);otro();await w(700);a.push(coachAI.text);yo();
openGymLog();GL.title='Mío';$('modal').close();await w(200);otro();openGymLog();a.push(GL.title);$('modal').close();await w(200);yo();
R(()=>'{"profile":{"weight":99},"summary":"x"}',300);$('ai-notes').value='ponme 99';$('btn-ai-apply').click();await w(100);otro();await w(600);a.push(state.profile.weight);yo();
const P=JSON.stringify({status:1,product:{code:'8480000123456',product_name_es:'Producto Zeta',nutriments:{'energy-kcal_100g':400,proteins_100g:5,carbohydrates_100g:70,fat_100g:10}}});let ms=[];window.fetch=async(u,o)=>{if(!String(u).includes('openfoodfacts'))return of(u,o);await w(ms.shift()||0);return new Response(P,{status:200,headers:{'content-type':'application/json'}});};
const cu=()=>day().entries.filter(e=>e.name.startsWith('Producto Zeta')).length,tap=async(c='8480000123456')=>{$('smart-input').value=c+' 50 g';$('smart-add').click();await w(100);};
ms=[1500,100];await tap();$('smart-add').click();await w(700);lastAddSignature='';await w(1300);a.push(cu());lastAddSignature='';ms=[500];await tap('8480000123457');otro();await w(900);a.push(cu());yo();window.fetch=of;return a})()"""
# Avanza por el asistente hasta que aparece lo pedido y lo devuelve.
WIZ_TO = "(s=>{const q=x=>document.querySelector('#modal '+x);for(let i=0;i<9&&!q(s);i++)(q('[data-wiz-nav=\"1\"]')||q('[data-wiz-goto=inicio]')).click();return q(s)})"

async def run_part(part):
    """Un solo bloque (python tests/smoke.py --parte base)."""
    try:
        await browser_checks(part)
    except ModuleNotFoundError:
        fail('Falta Playwright: pip install playwright && python -m playwright install --with-deps chromium')
    except Exception as ex:
        fail(f'La prueba en el navegador se detuvo ({part}): ' + str(ex).split('\n')[0][:300])
    sys.exit(1 if FAILS else 0)

async def main():
    static_checks()
    sem = asyncio.Semaphore(max(2, min(6, (os.cpu_count() or 4) // 2)))
    async def spawn(part):
        async with sem:
            env = {**os.environ, 'PYTHONIOENCODING': 'utf-8'}
            pr = await asyncio.create_subprocess_exec(sys.executable, __file__, '--parte', part, env=env,
                                                      stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT)
            out = (await pr.communicate())[0].decode('utf-8', 'replace').rstrip()
            return part, pr.returncode, out
    for part, code, out in await asyncio.gather(*map(spawn, PARTS)):
        print(out)
        bad = [l.strip()[2:] for l in out.splitlines() if l.startswith('  ✗')]
        FAILS.extend(bad)
        if code and not bad: FAILS.append(f'El bloque «{part}» terminó con código {code}')
    print()
    if FAILS:
        print(f'FALLOS ({len(FAILS)}):'); [print(' -', f) for f in FAILS]; sys.exit(1)
    print('TODO OK'); sys.exit(0)

if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
asyncio.run(run_part(sys.argv[2]) if sys.argv[1:2] == ['--parte'] else main())
