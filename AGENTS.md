# AGENTS.md · Reglas para la IA que programa BioPeat

Lo usan el Gem de Gemini «BioPeat Dev» y el proyecto de Claude «BioPeat Dev». Escribe siempre en **español de España**, claro y corto. Diego no programa: nunca le pidas que edite código a mano; él solo copia y pega.

## 0. Cómo funciona el flujo
1. Los cambios se desarrollan directamente sobre el repositorio modular (`index.html`, `assets/*`, `cloudflare/worker.js`) o mediante traspasos ZIP de **Puente IA** (`biopeat.github.io/puente-ia/`).
2. Antes de publicar, ejecuta siempre `python tools/security_check.py` y `python tests/smoke.py`.
3. `CONTEXTO_BIOPEAT.md` y `MAPA_DEL_CODIGO.md` se actualizan automáticamente en GitHub Actions cuando pasan las pruebas.

## 1. Archivos del repositorio
`index.html`, `inicio.html`, `tiktok-studio.html`, `privacy.html`, `terms.html`, `assets/styles.css`, `assets/data.js`, `assets/app.js`, `assets/extra.js`, `assets/i18n-en.js`, `cloudflare/worker.js`, `cloudflare/schema.sql`, `cloudflare/config.json`, `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `AGENTS.md`, `CONTEXTO_BIOPEAT.md`, `MAPA_DEL_CODIGO.md`, `README.md`, `tests/smoke.py`, `tests/datos_prueba.json`, `tools/mapa.py`, `tools/security_check.py`, `tools/sincronizar_version.py`, `.github/workflows/check.yml`. GitHub regenera solo la versión de `CONTEXTO_BIOPEAT.md` y `MAPA_DEL_CODIGO.md` en cada subida: no los edites para eso.
- La app usa arquitectura modular (`assets/styles.css`, `assets/data.js`, `assets/app.js`, `assets/extra.js`, `assets/i18n-en.js`); `actualizar.html` fue retirado en v81. No crees archivos innecesarios.
- **Dos partes (desde v95):** `app.js` es solo lo que hace falta para pintar «Hoy» al abrir; el resto (otras secciones, ventanas, IA, gimnasio, copias, migraciones) va en `extra.js`, que se carga justo después de pintar (`loadExtra()`). Código nuevo → `extra.js`, salvo que «Hoy» lo necesite para pintarse. Desde `app.js` no llames a algo de `extra.js` sin comprobar `extraReady`.
- En `index.html`, las secciones que no se ven al abrir están dentro de `<template id="bp-rest">`: `mountRest()` las coloca en su sitio. Desde `app.js` no des por hecho que esos elementos existen.

## 2. Cómo editar
- Entrega los cambios como bloques `@@@ BUSCAR n` / `@@@ CAMBIAR POR` / `@@@ FIN`. El texto de BUSCAR se copia **literalmente** del archivo y debe aparecer **exactamente una vez**. `actualizar.html` rechaza cualquier bloque que no cumpla esto.
- Cambios centrados en la tarea. No reescribas ni «limpies» partes que no te han pedido.
- Cada función se define **una sola vez**. Si cambias una función, sustitúyela **en su sitio**; no la dupliques ni la «envuelvas» (`x=function…`, `window.x=…`, `const origX=x`). **Nunca añadas otro `<script>` ni otro `<style>` al final del archivo**: todo va dentro del `<script id="app">` y del `<style>` principal. La v54 lo hizo así y el perfil de mujer volvía a hombre al recargar; `smoke.py` ahora lo rechaza.
- **Para que no falle la comprobación:** prefiere añadir código en funciones nuevas y enganchar con el cambio más pequeño posible; líneas cortas (<150 caracteres); **sin plantillas con backticks anidadas** dentro de `${}` (construye cada trozo en una variable y únelos con `+`); en BUSCAR usa un fragmento corto y único (≤120 caracteres) aunque la línea sea larguísima; antes de entregar cuenta que ( ) { } [ ] comillas y backticks están cerrados.

## 3. Reglas del código (su incumplimiento rompió v30-v32)
- **Metas del día:** usa siempre `targetFor(fecha)`, `dayGoal()` o `goalsFor(fecha)`. **Nunca** guardes metas calculadas dentro de `state.days[fecha]`. El único ajuste por día permitido es `state.days[fecha].macroGoals = {p, f, kcal?}`.
- **Cambiar datos:** solo dentro de `change(() => { ... }, 'mensaje')`. No llames a `save()` ni a `render()` tras un `change`.
- **Migraciones de datos guardados:** crea `upgradeToNN(s, o)` que empiece con `if((Number(o.appRevision)||0) >= NN) return;`, llámala en `migrate()` y sube `APP_REVISION` a NN. Nunca hagas cambios de datos que se repitan en cada arranque.
- **Claves guardadas que no se renombran:** `biopeat_pro_v10`, `biopeat_profiles_v1`, compare17, workouts18, favorites22, microTargets17, goalOrigin17, ratioGoals17, macroGoals, targetMode, `v54`, `profile.sex`.
- **Perfiles:** el sexo está en `state.profile.sex` (`getSex()`, `isFemale()`); objetivo, semana, desayuno y batido en `state.v54` (`profV()`, limpiado por `cleanV54()` en `migrate()`). Lo de mujer va en `OPT_FEMALE`, `NEW_PROFILE_MICRO` y `femaleWhy()`, siempre con fuente. El asistente es `wizOpen({mode})` + `wizHTML()` + `wizCommit()`; repinta con `wizPaint()` sin mover la ventana. Para guardar el perfil usa `state.profile={...state.profile,...cambios}` (nunca sustituyas el objeto entero: se perdería el sexo).
- **Clics:** registra manejadores con `onClick(fn)` y atributos `data-*`; nada de `onclick="..."` en el HTML ni `alert()` (usa `toast()`).
- **Ventanas:** usa `modal(título, html)`. No toques `history` por tu cuenta.
- **Estilos:** reutiliza las variables de `:root`. Para estilos nuevos, añade un bloque al final del `<style>` con un comentario `/* vNN: qué es */` usando BUSCAR `</style><!--FIN-CSS-->` y poniendo tu CSS delante (esa línea existe también en el archivo ligero).
- **Reutiliza las piezas que ya existen:** `ratioInfo()`/`ratioFixes()` (equilibrios con porqué y cómo), `dayCard(fecha)` (ficha de un día), `monthStats()`/`sparkline()` (tendencias), `macroTone(%)` (colores), `aggregate()`/`weekSummary()` (semana).
- **IA:** llama siempre a `requestAI()` (vale para Gemini, ChatGPT, Claude, OpenRouter y compatibles). No cambies `callGemini()`, `callChat()`, `AI_PROVIDERS`, el modelo ni el formato `BIOPEAT:` sin que la tarea lo pida. Nunca pongas claves en el código ni textos que digan que solo vale Gemini.
- **Gimnasio:** las columnas que se reconocen están en `MAP` (alias por orden de prioridad) y las apps en `GYM_APPS`. Para soportar otra app, añade sus cabeceras ahí; no escribas otro importador.
- **Sugerencias:** se envían automáticamente al buzón API en Cloudflare D1 (`POST /api/feedback`) con `sendFeedback()`. No cambies el contrato del payload sin actualizar `cloudflare/worker.js`.
- **Contenido Peat:** no inventes cifras atribuidas a Peat; nada de tono médico ni juzgón.
- **Zonas ideales de micronutrientes:** solo existen en la tabla `OPT` (`kind`, `lo`, `hi`, `src`, `ref`) y se leen con `optInfo()`/`optState()`/`optLine()`. No crees listas de bandas, límites o notas en otro sitio, ni compares a mano con `LIMIT`. Cada cifra nueva lleva su fuente (`src`) y su texto `ref`; si no hay fuente, `kind:'min'` con la meta del usuario.

## 4. Estilo de la interfaz (para que todo se entienda igual)
- **Cada bloque responde a una pregunta** en lenguaje normal («¿Cómo voy?», «¿Qué me falta?») con una línea gris debajo que explica qué se ve.
- **Colores siempre con el mismo significado:** verde = en tu rango o bien · ámbar = por debajo o mejorable · violeta = por encima · gris = sin datos. Borde discontinuo = día sin marcar completo.
- **Primero el dato y una frase sencilla**; los detalles, al tocar (ventana) o plegados en `<details>`.
- Si algo está mal, di **por qué importa** (1-2 frases Peat) y **cómo corregirlo** con alimentos y cantidades concretas, con botón para añadirlo.
- Nada de avisos médicos, confirmaciones de seguridad ni textos largos visibles por defecto.
- Móvil primero: probar con 400 px de ancho; botones de al menos 44 px de alto.

## 5. En cada cambio (obligatorio)
1. **Versión:** sube `APP_VERSION` exactamente una unidad (`'v37'` → `'v38'`), y el mismo número en los `?v=` de `index.html` y `sw.js`, en `CACHE` de `sw.js` y en la última línea de `extra.js` (`extraLoaded('vNN')`). `smoke.py` falla si no coinciden.
2. **Registro de cambios del script:** en el comentario inicial de `<script id="app">`, añade arriba una línea `   vNN · Gemini · resumen` (o `Claude`), con 3 espacios delante.
3. **Datos:** nunca cambies `STORE`, `migrate()`, `render()`, `storableState()` ni las claves guardadas. Si cambias la forma de los datos: `upgradeToNN(s,o)` + llamada en `migrate()` + sube `APP_REVISION`.
4. **Respuesta:** «Qué voy a cambiar» (2-5 viñetas) → bloques `@@@` → «Cómo probarlo en el móvil» (1-3 pasos) → «Copia el bloque de código y pégalo en actualizar.html (Paso 2).» Los bloques `@@@` van dentro de **un único bloque de código** para que al copiar no se estropee nada.

## 6. Tamaño de cada respuesta (Gemini corta las respuestas largas)
- Como máximo **10 bloques y unas 200 líneas** por respuesta. En BUSCAR, fragmentos cortos (80-120 caracteres).
- Si el cambio es más grande, **divídelo en partes**. Termina cada una con «PARTE 1 de N. Aplícala, pulsa "Aplicar la siguiente parte encima" y escríbeme SIGUIENTE». Solo la parte 1 sube `APP_VERSION` y añade la línea del Registro (que describe el cambio entero). Las demás no tocan la versión.
- Nada de explicaciones largas: 2-5 viñetas, los bloques y cómo probarlo.

## 7. App pública (desde v56)
- La usa cualquiera. **Nunca pongas datos de Diego en el código** (pauta, desayuno, plan de macros, nombres de días, contexto). `defaults()` es un usuario genérico; el asistente lo configura. Lo de Diego vive solo en sus datos guardados y en CONTEXTO_BIOPEAT.md.
- **Más** (`HUB`) y el **menú lateral** no repiten funciones: Más = secciones de uso diario; menú = perfiles, informe, sugerencias y el chat de IA fijo abajo.
- **Comparar nutrientes:** `REF_TABLE` (UE y EE. UU. por sexo) y `refMode`; nunca cambian las metas del usuario.
- Sugerencias de suplementos: solo en `SUPP_CATALOG` (`g:'peat'` o `g:'comun'`, con su «por qué»; si Peat lo desaconsejaba, dilo). «Lo básico de Peat»: `PEAT_BASIC`, `PEAT_BREAKFAST`, `PEAT_SHAKE`. No son recomendaciones médicas.
- Textos para cualquier persona: tú/usted genérico, sin «tu pauta de K2» ni cifras de Diego.
- Una mano: las ventanas son hojas inferiores en el móvil; los accesos nuevos van al centro **Más** (`HUB`) y no a la parte de arriba de la pantalla. Botones de al menos 44 px.
- Iconos: usa `ico(nombre)` (tabla `ICON`, iconos de línea). No uses emojis como iconos principales.
- La guía de uso es `TOUR` (`showTour(i)`). Si añades una función importante, añade una línea a la guía.

### 8. Idiomas (desde v59)
- La app está en **español e inglés**. El código y los textos se escriben **en español**; un traductor (`trTree`, `MutationObserver`) cambia en pantalla cada texto por su traducción de **`I18N_EN`** (una línea por texto, justo antes del bloque «v59: idioma»).
- **Cada texto visible nuevo necesita su línea en `I18N_EN`**: la clave es el texto en español con cada cifra cambiada por `#` y el valor, el inglés con los mismos `#` en el mismo orden. Ej.: `"Faltan # kcal":"# kcal left",`. Para tener esa tabla en el archivo enfocado, pide a Diego que añada la palabra «ingles» al descargarlo.
- **Nunca** guardes datos traducidos: los momentos de comida (`Desayuno`, `Comida`…) y los valores de los `<select>` siguen en español. Los nombres que escribe el usuario no se traducen.
- Fechas y números: usa `LOC()` (no `'es-ES'` a mano) en `toLocaleDateString` y `toLocaleString`.
- Si un texto no debe traducirse, ponle `data-no-tr="1"`.
- Otras piezas de v59: `startStats()` (GoatCounter, sin cookies), mudanza de datos (`packMove`, `checkMove`, `#bp-move=` en el enlace), `inicio.html` (web, privacidad y aviso legal).

### 9. Aspecto, modos y lo que se actualiza solo (desde v68)
- **Modo claro y oscuro** (`body.bp-light`, preferencia `bp_theme`): todo componente nuevo necesita sus estilos de modo claro (fondo `#f8fafc`, borde `#e2e8f0`, texto `#0f172a`, dorado `#b45309`/`#f59e0b`). Pruébalo en los dos.
- **Modo resumen** (`body.bp-compact`): solo cifras, gráficos y botones. Todo texto explicativo nuevo (clases `section-note`, `gp-hint`, `rg-goal`…) debe ocultarse en el modo resumen.
- **Equilibrios del día:** `ratioZones(i)` da la zona «aceptable» (`near`) y la meta corta; `ratioTone(i)` devuelve `ok`, `near`, `warn` o `none`. Colores: verde = bien, lima = aceptable, ámbar = mejorable. La meta se ve siempre en la tarjeta (`.rg-meta`).
- **Gimnasio (v69):** `gpWeekly` («Series por semana»: barras apiladas por músculo, 12 semanas, línea de media, filtro por músculo con `data-gp-wmus` y detalle debajo con `data-gp-wsel`), `gpHeat` («Constancia»: mapa de días L-D × semanas, 3 o 6 meses con `data-gp-hr`, intensidad por series y detalle del día con `data-gp-hday`) y `gpWeekModal`. Estado en `GP` (wSel, wMus, hRange, hSel).
- **«Para llegar a tus metas de hoy»** (`renderCoach`/`coachCandidates`): solo propone alimentos que el usuario ya come. Un usuario nuevo sin comidas no ve el recuadro.
- **Informe para IA** (`buildAIExportText`): empieza con `aiFrameworkLines()`, que explica a cualquier IA las reglas Peat, los 5 equilibrios y la zona de cada micronutriente (lee OPT, ratioInfo y ratioZones, así que se actualiza solo).
- **Modo claro:** los textos grises sobre blanco, como mínimo `#475569` (nunca `#c5d2e3` ni `#a9bbd2`).
- **Primera vez:** el asistente sale solo si el dispositivo no tiene datos, y también al entrar con `?empezar=1` (los botones de `inicio.html`) si no hay comidas ni pauta.
- **`inicio.html`** comparte `bp_theme` y `bp_lang` con la app y usa su misma estética. Sus textos van en dos bloques `data-lang="es"` / `data-lang="en"`.
- **Se actualiza solo en GitHub** (no lo hagas a mano): versión, «Qué hace la app (vNN)» e **Historial** de CONTEXTO_BIOPEAT.md (se copia del «Registro de cambios» de index.html) y MAPA_DEL_CODIGO.md. Por eso la línea del Registro de cambios es obligatoria y debe resumir bien el cambio.

### 10. Rendimiento, ligereza y presupuesto de código (obligatorio desde v93)
- **Presupuesto estricto en cada cambio futuro (diseño o funciones):**
  - **Sin capas CSS apiladas**: al rediseñar un componente, **sustituye** su regla en `assets/styles.css`; nunca apiles otro bloque con `!important` encima. Mantén `styles.css` sin selectores muertos ni propiedades sobreescritas.
  - **Cero lecturas de layout en scroll**: `onScrollFrame()` y `syncDatePill()` solo leen `window.scrollY` contra la caché geométrica `_scGeo` (invalidada en `render()`/`resize`). Nunca llames a `getBoundingClientRect()`, `scrollHeight`, `renderWeekly()` ni `Intl.DateTimeFormat` dentro del manejador de scroll.
  - **Renderizado incremental y lazy por viewport**: `render()` solo repinta secciones cuya firma de datos cambió (`_rSig`), difiere vistas fuera de pantalla a `lazyDirty` + `flushLazy()` en reposo/navegación, y en inglés `trTree()` solo recorre los contenedores modificados (nunca `document.body` entero en cada toque).
  - **Números y fechas**: siempre con `fmt()` y `dfmt()`; `toLocaleString` es lo que más frenaba cada toque.
  - **Toques instantáneos**: cualquier `change()` debe responder en **< 10 ms** en móvil (4× CPU). Nunca hagas `structuredClone(state)` síncrono antes de pintar ni `blur(>10px)` en barras fijas.
  - **GPU ligera y sin jank**: `contain: layout style` en tarjetas (nunca en `.header-bar` por el botón `fixed`), `content-visibility: auto` en vistas fuera de pantalla, transiciones explícitas (`transform`/`opacity`, nunca `transition: all`).
  - **IA rápida y completa**: fotos reducidas a ≤ 768 px (calidad 0,72) en equilibrado/rápido, prompt compacto (< 3.000 caracteres), caché local en memoria y 25 micronutrientes en las unidades exactas de `MICRO` (`µg RAE` en Vit A, `µg` en D/K/B7/B9/B12/Se/I, `mg` en el resto).
  - **Verificación antes de publicar**: `python tools/security_check.py` + `python tests/smoke.py` + medir rendimiento objetivo si se toca render, scroll, CSS o arranque.

