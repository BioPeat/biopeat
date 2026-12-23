# AGENTS.md · Reglas para la IA que programa BioPeat

Lo usan todas las IA que programan BioPeat. Escribe siempre en **español de España**, claro y corto. Diego no programa: edita tú los archivos, nunca le pidas que edite, copie o pegue código.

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
- Cambios centrados en la tarea. No reescribas ni «limpies» partes que no te han pedido.
- Cada función se define **una sola vez**. Si cambias una función, sustitúyela **en su sitio**; no la dupliques ni la «envuelvas» (`x=function…`, `window.x=…`, `const origX=x`). **Nunca añadas otro `<script>` ni otro `<style>` al final del archivo**: el código va en `assets/app.js` o `assets/extra.js` y los estilos en `assets/styles.css`. La v54 lo hizo así y el perfil de mujer volvía a hombre al recargar; `smoke.py` ahora lo rechaza.
- Prefiere añadir código en funciones nuevas y enganchar con el cambio más pequeño posible; líneas cortas (<150 caracteres); **sin plantillas con backticks anidadas** dentro de `${}` (construye cada trozo en una variable y únelos con `+`).

## 3. Reglas del código (su incumplimiento rompió v30-v32)
- **Metas del día:** usa siempre `targetFor(fecha)`, `dayGoal()` o `goalsFor(fecha)`. **Nunca** guardes metas calculadas dentro de `state.days[fecha]`. El único ajuste por día permitido es `state.days[fecha].macroGoals = {p, f, kcal?}`.
- **Cambiar datos:** solo dentro de `change(() => { ... }, 'mensaje')`. No llames a `save()` ni a `render()` tras un `change`.
- **Migraciones de datos guardados:** crea `upgradeToNN(s, o)` que empiece con `if((Number(o.appRevision)||0) >= NN) return;`, llámala en `migrate()` y sube `APP_REVISION` a NN. Nunca hagas cambios de datos que se repitan en cada arranque.
- **Claves guardadas que no se renombran:** `biopeat_pro_v10`, `biopeat_profiles_v1`, compare17, workouts18, favorites22, microTargets17, goalOrigin17, ratioGoals17, macroGoals, targetMode, `v54`, `profile.sex`.
- **Perfiles:** el sexo está en `state.profile.sex` (`getSex()`, `isFemale()`); objetivo, semana, desayuno y batido en `state.v54` (`profV()`, limpiado por `cleanV54()` en `migrate()`). Lo de mujer va en `OPT_FEMALE`, `NEW_PROFILE_MICRO` y `femaleWhy()`, siempre con fuente. El asistente es `wizOpen({mode})` + `wizHTML()` + `wizCommit()`; repinta con `wizPaint()` sin mover la ventana. Para guardar el perfil usa `state.profile={...state.profile,...cambios}` (nunca sustituyas el objeto entero: se perdería el sexo).
- **Clics:** registra manejadores con `onClick(fn)` y atributos `data-*`; nada de `onclick="..."` en el HTML ni `alert()` (usa `toast()`).
- **Ventanas:** usa `modal(título, html)`. No toques `history` por tu cuenta.
- **Estilos:** reutiliza las variables de `:root` y edita `assets/styles.css` siguiendo el apartado de rendimiento (sustituir la regla, no apilar otra encima).
- **Reutiliza las piezas que ya existen:** `ratioInfo()`/`ratioFixes()` (equilibrios con porqué y cómo), `dayCard(fecha)` (ficha de un día), `monthStats()`/`sparkline()` (tendencias), `macroTone(%)` (colores), `aggregate()`/`weekSummary()` (semana).
- **IA:** llama siempre a `requestAI()` (vale para Gemini, ChatGPT, Claude, OpenRouter y compatibles). No cambies `callGemini()`, `callChat()`, `AI_PROVIDERS`, el modelo ni el formato `BIOPEAT:` sin que la tarea lo pida. Nunca pongas claves en el código ni textos que digan que solo vale Gemini.
- **Gimnasio:** las columnas que se reconocen están en `MAP` (alias por orden de prioridad) y las apps en `GYM_APPS`. Para soportar otra app, añade sus cabeceras ahí; no escribas otro importador.
- **Sugerencias:** se envían automáticamente al buzón API en Cloudflare D1 (`POST /api/feedback`) con `sendFeedback()`. No cambies el contrato del payload sin actualizar `cloudflare/worker.js`.
- **Contenido Peat:** no inventes cifras atribuidas a Peat; nada de tono médico ni juzgón.
- **Zonas ideales de micronutrientes:** solo existen en la tabla `OPT` (`kind`, `lo`, `hi`, `src`, `ref`) y se leen con `optInfo()`/`optState()`/`optLine()`. No crees listas de bandas, límites o notas en otro sitio, ni compares a mano con `LIMIT`. Cada cifra nueva lleva su fuente (`src`) y su texto `ref`; si no hay fuente, `kind:'min'` con la meta del usuario.

## 4. Estilo de la interfaz (para que todo se entienda igual)
- **Cada bloque lleva un título corto** y, si hace falta, una sola línea gris (`.sub`) que dice qué se ve o qué se puede tocar. Nada más de texto a la vista: lo demás, al tocar.
- **Colores siempre con el mismo significado:** verde = en tu rango o bien · naranja = falta · rosa = de más · gris = sin datos.
- **Primero el dato y una frase sencilla**; los detalles, al tocar (ventana) o plegados en `<details>`.
- Si algo está mal, di **por qué importa** (1-2 frases Peat) y **cómo corregirlo** con alimentos y cantidades concretas, con botón para añadirlo.
- Nada de avisos médicos, confirmaciones de seguridad ni textos largos visibles por defecto.
- Móvil primero: probar con 400 px de ancho; botones de al menos 44 px de alto.

## 5. En cada cambio (obligatorio)
1. **Versión:** sube `APP_VERSION` exactamente una unidad (`'v37'` → `'v38'`), y el mismo número en los `?v=` de `index.html` y `sw.js`, en `CACHE` de `sw.js` y en la última línea de `extra.js` (`extraLoaded('vNN')`). `smoke.py` falla si no coinciden.
2. **Registro de cambios del script:** en el comentario inicial de `assets/app.js`, añade arriba una línea `vNN · <tu nombre> · resumen` con la misma sangría que las demás.
3. **Datos:** nunca cambies `STORE`, `migrate()`, `render()`, `storableState()` ni las claves guardadas. Si cambias la forma de los datos: `upgradeToNN(s,o)` + llamada en `migrate()` + sube `APP_REVISION`.
4. **Respuesta:** qué ha cambiado (2-5 viñetas) y cómo probarlo en el móvil (1-3 pasos).

## 6. App pública (desde v56)
- La usa cualquiera. **Nunca pongas datos de Diego en el código** (pauta, desayuno, plan de macros, nombres de días, contexto). `defaults()` es un usuario genérico; el asistente lo configura. Lo de Diego vive solo en sus datos guardados y en CONTEXTO_BIOPEAT.md.
- **Un solo menú**: el lateral. Se abre con «Más» (último hueco de la barra), con el logo o deslizando desde Hoy. Arriba lleva la rejilla `#bp-hub` (tabla `HUB`: Despensa, Guía, Copia y Ajustes; aquí solo van herramientas, no secciones) y debajo perfiles, informe, copia, sugerencias y el chat de IA. No crees otra bandeja.
- **Pantallas (v102):** cada sección es una pantalla. `SCREENS` las define (`day`: lleva fecha en el título; `strip`: además, la tira de días), `go(vista)` las abre, `SWIPE` es su orden al deslizar y `reveal(el)` abre la pantalla de un elemento. Las pestañas internas usan `data-tab="grupo:nombre"` y `data-panel` (`setTab`). Barra de cinco: Hoy · Gimnasio · + · Progreso · Más, con el + en el centro exacto. **Lo del día va en pestañas dentro de Hoy** (`.day-tabs`: Resumen, Comidas, Micros, Suplementos; son pantallas normales con `data-view`). La fecha del título abre el calendario. Nada flota sobre el contenido. `NAV_SLOT` dice qué hueco es cada pantalla y `lensAt(i)` mueve la lente (nunca con una variable CSS en la barra: recalculaba todo). Al deslizar, la pantalla vecina y el menú lateral van pegados al dedo (`bindDrawerGestures`): el cambio de datos se hace al terminar.
- **Comparar nutrientes:** `REF_TABLE` (UE y EE. UU. por sexo) y `refMode`; nunca cambian las metas del usuario.
- Sugerencias de suplementos: solo en `SUPP_CATALOG` (`g:'peat'` o `g:'comun'`, con su «por qué»; si Peat lo desaconsejaba, dilo). «Lo básico de Peat»: `PEAT_BASIC`, `PEAT_BREAKFAST`, `PEAT_SHAKE`. No son recomendaciones médicas.
- Textos para cualquier persona: tú/usted genérico, sin «tu pauta de K2» ni cifras de Diego.
- Una mano: las ventanas son hojas inferiores en el móvil; los accesos nuevos van al centro **Más** (`HUB`) y no a la parte de arriba de la pantalla. Botones de al menos 44 px.
- Iconos: usa `ico(nombre)` (tabla `ICON`, iconos de línea). No uses emojis como iconos principales.
- La guía de uso es `TOUR` (`showTour(i)`): una ventana de seis láminas con dibujos propios (`TOUR_ART`), que no depende de lo que haya detrás. Si añades una función importante, añade una línea a la guía.

### 7. Idiomas (desde v59)
- La app está en **español e inglés**. El código y los textos se escriben **en español**; un traductor (`trTree`, `MutationObserver`) cambia en pantalla cada texto por su traducción de **`I18N_EN`** (una línea por texto, justo antes del bloque «v59: idioma»).
- **Cada texto visible nuevo necesita su línea en `I18N_EN`**: la clave es el texto en español con cada cifra cambiada por `#` y el valor, el inglés con los mismos `#` en el mismo orden. Ej.: `"Faltan # kcal":"# kcal left",`.
- **Nunca** guardes datos traducidos: los momentos de comida (`Desayuno`, `Comida`…) y los valores de los `<select>` siguen en español. Los nombres que escribe el usuario no se traducen.
- Fechas y números: usa `LOC()` (no `'es-ES'` a mano) en `toLocaleDateString` y `toLocaleString`.
- Si un texto no debe traducirse, ponle `data-no-tr="1"`.
- Otras piezas de v59: `startStats()` (GoatCounter, sin cookies), mudanza de datos (`packMove`, `checkMove`, `#bp-move=` en el enlace), `inicio.html` (web, privacidad y aviso legal).

### 8. Aspecto, modos y lo que se actualiza solo (desde v68)
- **Modo claro y oscuro** (`body.bp-light`, preferencia `bp_theme`): usa siempre las variables de color, que ya cambian con el modo: `--gold`, `--ok`/`--lo`/`--hi`/`--bad` (estados), `--m-c`/`--m-p`/`--m-f` (macros), `--card`, `--surf`, `--line`, `--sel` (elegido) y `--trk` (fondo de barra). No escribas colores sueltos. Pruébalo en los dos.
- **Letra (v103):** solo los tamaños `--f1`…`--f6` y los pesos 500 y 700. **Colores (v104):** todo sobre superficies lisas, sin degradados ni tintes (`--card`, `--surf`; nada de `opacity` o mezclas de naranja sobre azul noche: salen marrones). Los datos van en fríos vecinos: hidratos azul, proteína violeta y grasa turquesa (`--m-*`); la energía es neutra (`--m-kcal`) o su barra se compone de los tres macros. El estado va en verde, naranja y rosa (`--ok`/`--lo`/`--hi`, o `--st`/`--sb` con las clases `ok`/`low`/`high`). El dorado es **solo para lo que se toca** (botón principal, enlaces, fecha elegida); lo seleccionado va en gris (`--sel`). Un color no se usa para otra cosa.
- **Micros (v103):** tres grupos (`MICRO_G`): diarios (barra), depósitos (frasco con el nivel de 7 días, `DEPOSIT`) y con tope. **Progreso (v104):** Semana, Mes y 2 meses. Mes y 2 meses comparten el dato elegido (`calendarMetric`, `setMetric(k)`, `metricBars()` y la hoja `metricSheet()` con todos los micros) y el resumen `metricTop()`. `metricZone(k,max)` es la zona buena en % y `renderMoves()` separa lo que «va mejor» y lo que «va peor» según se acerque a ella. Sin tablas ni opciones escondidas: cómo se cuenta (`#week-source`, `#week-scope`, `#compare-form`) está en Ajustes.
- **Entreno o descanso (v104):** el botón está en la tarjeta de Energía de Hoy (`setDayType`). Se guarda en `state.days[fecha].dayType` (`'gym'` o `'rest'`) solo si ese día se sale del plan semanal. Pregunta siempre con `dayTrain(fecha)`, `dayFafOn(fecha)` y `dayActivity(fecha)`, nunca con el día de la semana; `targetFor(fecha,true)` da la meta del plan sin ese cambio.
- **«Casi» (v103):** a menos de un 15 % de la meta (`nearly()`) un micro va en verde, no en naranja; `--nr` (lima) es solo para los equilibrios. Las barras de estado usan `--sb` y los textos `--st`. Los frascos usan todos la misma escala (la raya es el 100 % y el borde, el 125 %: por encima, «Lleno») y sus zonas exactas se ven al tocar.
- **Añadir (v103):** arriba siempre escribir; debajo, dos pestañas (`add:habitual` y `add:despensa`). Conectar la IA está en Ajustes, dentro de «Idioma e IA»; sin IA, «Foto» abre una hoja que lo explica (`photoNeedsAI`). En Comidas, «Buscar» (`openLogSearch`) mira en todos los días.
- **Aportes de un nutriente:** `sourceRows(k)` + `sourceBars(rows,unidad)`: cada alimento una vez y sin filas a cero.
- **Aspecto sobrio (v102):** esquinas de 14 px o menos, barras de 5 px y anillos finos. El color solo donde lleve la atención, sin bloques de color grandes. El modo resumen se retiró en v102: la app entera ya va con el texto justo.
- **Equilibrios del día:** `ratioZones(i)` da la zona «aceptable» (`near`) y la meta corta; `ratioTone(i)` devuelve `ok`, `near`, `warn` o `none`. Colores: verde = bien, lima = aceptable, ámbar = mejorable. La meta se ve siempre en la tarjeta (`.rg-meta`).
- **Gimnasio (v69, un solo color desde v104):** todo va en `--gy`; no hay un color por músculo: el músculo elegido se pinta sobre el total (`.rest`). Los tipos de grasa van en tonos de la grasa y la PUFA en neutro. `gpWeekly` («Series por semana»: barras por semana, 12 semanas, línea de media, filtro por músculo con `data-gp-wmus` y detalle debajo con `data-gp-wsel`), `gpHeat` («Constancia»: mapa de días L-D × semanas, 3 o 6 meses con `data-gp-hr`, intensidad por series y detalle del día con `data-gp-hday`) y `gpWeekModal`. Estado en `GP` (wSel, wMus, hRange, hSel).
- **«Para llegar a tus metas de hoy»** (`renderCoach`/`coachCandidates`): solo propone alimentos que el usuario ya come. Un usuario nuevo sin comidas no ve el recuadro.
- **Informe para IA** (`buildAIExportText`): empieza con `aiFrameworkLines()`, que explica a cualquier IA las reglas Peat, los 5 equilibrios y la zona de cada micronutriente (lee OPT, ratioInfo y ratioZones, así que se actualiza solo).
- **Modo claro:** los textos grises sobre blanco, como mínimo `#475569` (nunca `#c5d2e3` ni `#a9bbd2`).
- **Primera vez:** el asistente sale solo si el dispositivo no tiene datos, y también al entrar con `?empezar=1` (los botones de `inicio.html`) si no hay comidas ni pauta.
- **`inicio.html`** comparte `bp_lang` con la app y cuenta un día entero al bajar: el cielo cambia, el sol recorre las horas y un móvil suma comidas (escenas en `enter(i)`, movimiento en `move()`, que solo lee `pageYOffset`). Azul noche y dorado de la app. Sus letras y su vídeo (`demo-es.mp4` y `demo-en.mp4`, sin sonido, grabados con la app real; los segundos de cada capítulo van en `data-t`; `mini.mp4` es la miniatura de la portada y de la barra fija, y `data-video` abre el vídeo a pantalla completa) están en `assets/web/` y los valores de los alimentos salen de `assets/data.js`. Sus textos van en dos bloques `data-lang="es"` / `data-lang="en"`.
- **Se actualiza solo en GitHub** (no lo hagas a mano): versión, «Qué hace la app (vNN)» e **Historial** de CONTEXTO_BIOPEAT.md (se copia del «Registro de cambios» de index.html) y MAPA_DEL_CODIGO.md. Por eso la línea del Registro de cambios es obligatoria y debe resumir bien el cambio.

### 9. Rendimiento, ligereza y presupuesto de código (obligatorio desde v93)
- **Presupuesto estricto en cada cambio futuro (diseño o funciones):**
  - **Sin capas CSS apiladas**: al rediseñar un componente, **sustituye** su regla en `assets/styles.css`; nunca apiles otro bloque con `!important` encima. Mantén `styles.css` sin selectores muertos ni propiedades sobreescritas.
  - **Cero lecturas de layout en scroll**: `onScrollFrame()` y `syncDatePill()` solo leen `window.scrollY` contra la caché geométrica `_scGeo` (invalidada en `render()`/`resize`). Nunca llames a `getBoundingClientRect()`, `scrollHeight`, `renderWeekly()` ni `Intl.DateTimeFormat` dentro del manejador de scroll.
  - **Renderizado incremental y lazy por viewport**: `render()` solo repinta secciones cuya firma de datos cambió (`_rSig`), difiere vistas fuera de pantalla a `lazyDirty` + `flushLazy()` en reposo/navegación, y en inglés `trTree()` solo recorre los contenedores modificados (nunca `document.body` entero en cada toque).
  - **Números y fechas**: siempre con `fmt()` y `dfmt()`; `toLocaleString` es lo que más frenaba cada toque.
  - **Toques instantáneos**: cualquier `change()` debe responder en **< 10 ms** en móvil (4× CPU). Nunca hagas `structuredClone(state)` síncrono antes de pintar ni `blur(>10px)` en barras fijas.
  - **GPU ligera y sin jank**: `contain: layout style` en tarjetas (nunca en `.header-bar` por el botón `fixed`), `content-visibility: hidden` en las pantallas ocultas, que siguen calculadas (no las pases a `display:none`: cambiar de sección tardaría casi el doble; `warmView()` las prepara en ratos libres), transiciones explícitas (`transform`/`opacity`, nunca `transition: all`).
  - **IA rápida y completa**: fotos reducidas a ≤ 768 px (calidad 0,72) en equilibrado/rápido, prompt compacto (< 3.000 caracteres), caché local en memoria y 25 micronutrientes en las unidades exactas de `MICRO` (`µg RAE` en Vit A, `µg` en D/K/B7/B9/B12/Se/I, `mg` en el resto).
  - **Verificación antes de publicar**: `python tools/security_check.py` + `python tests/smoke.py` + medir rendimiento objetivo si se toca render, scroll, CSS o arranque.

