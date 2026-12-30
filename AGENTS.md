# AGENTS.md · Reglas para la IA que programa BioPeat

Lo usan todas las IA que programan BioPeat. Escribe siempre en **español de España**, claro y corto. Diego no programa: edita tú los archivos, nunca le pidas que edite, copie o pegue código.

> Para el catálogo detallado de pantallas, módulos, glucosa, `inicio.html`, estilos, idiomas y rendimiento, consulta **[`docs/arquitectura.md`](docs/arquitectura.md)** solo cuando toques esa área.

## 0. Flujo de trabajo y publicación
1. Los cambios se desarrollan directamente sobre el repositorio modular (`index.html`, `assets/*`, `cloudflare/worker.js`).
2. **Nada llega a la gente hasta que Diego lanza una versión** (1.0, 1.1, 1.2…). Manda sobre cualquier regla general de «publica sin preguntar»:
   - Todo cambio se guarda y sube a la rama `rediseno` (`git push origin rediseno`). `main` es lo que ve todo el mundo: **no se sube a `main`** ni se fusiona nada en ella.
   - Con las pruebas pasadas (`python tools/security_check.py` y `python tests/smoke.py`), pon el cambio en la **versión de prueba** de Diego (`C:\Users\drami\biopeat-prueba\subir.ps1`; su dirección es secreta: no la escribas en el repositorio). Al contestar, dile que está en la de prueba, no publicado.
   - `python tools/lanzar.py` enseña qué hay pendiente. **Solo cuando Diego diga que se lance**, `python tools/lanzar.py 1.1` prueba todo y lo publica junto. Después, comprueba la app oficial.
   - El Worker y la base de datos de verdad los usan todos: mientras tanto, sus cambios van solo a la de prueba. Al lanzar se despliegan primero y deben seguir valiendo para versiones anteriores.
   - Si algo publicado falla de verdad, propón un arreglo suelto (`1.0.1`) desde `main`, sin arrastrar lo que está a medias.
3. `CONTEXTO_BIOPEAT.md` y `MAPA_DEL_CODIGO.md` se actualizan solos en GitHub Actions cuando pasan las pruebas: no los edites para eso.

## 1. Arquitectura esencial
- **Modular en `assets/`:** `styles.css`, `data.js`, `app.js`, `extra.js`, `gluco.js`, `i18n-en.js`. No crees archivos innecesarios.
- **Dos partes:** `app.js` contiene solo lo necesario para pintar «Hoy» al abrir; el resto va en `extra.js` (`loadExtra()`). Código nuevo → `extra.js`, salvo que «Hoy» lo necesite al pintar. Desde `app.js` comprueba `extraReady` antes de llamar a `extra.js`.
- En `index.html`, las secciones fuera de «Hoy» van en `<template id="bp-rest">` (`mountRest()`): no asumas desde `app.js` que existen.

## 2. Cómo editar
- Cambios centrados en la tarea. No reescribas ni «limpies» partes que no te han pedido.
- Cada función se define **una sola vez**: sustitúyela en su sitio, sin duplicarla ni envolverla (`x=function…`, `window.x=…`). **Nunca** añadas `<script>` ni `<style>` extra al final de `index.html` (`smoke.py` lo rechaza).
- Líneas cortas (<150 caracteres) y **sin plantillas con backticks anidadas** dentro de `${}` (construye trozos en variables y únelos con `+`).

## 3. Reglas del código (obligatorias)
- **App pública:** nunca pongas datos de Diego en el código (`defaults()` es genérico). Textos para cualquier persona, sin tono médico ni cifras inventadas atribuidas a Peat.
- **Metas del día:** usa siempre `targetFor(fecha)`, `dayGoal()` o `goalsFor(fecha)`. Nunca guardes metas calculadas dentro de `state.days[fecha]` (solo se permite `macroGoals = {p, f, kcal?}`).
- **Cambiar datos:** solo dentro de `change(() => { ... }, 'mensaje')`. No llames a `save()` ni `render()` tras `change`.
- **Migraciones:** crea `upgradeToNN(s, o)` que empiece con `if((Number(o.appRevision)||0) >= NN) return;`, llámala en `migrate()` y sube `APP_REVISION`. Nunca hagas cambios que se repitan en cada arranque.
- **Claves guardadas intocables:** `biopeat_pro_v10`, `biopeat_profiles_v1`, `compare17`, `workouts18`, `favorites22`, `microTargets17`, `goalOrigin17`, `ratioGoals17`, `macroGoals`, `targetMode`, `v54`, `profile.sex`. Lee perfiles siempre con `ensureProfilesStore()`.
- **Perfiles:** para guardar usa `state.profile={...state.profile,...cambios}` (nunca sustituyas el objeto entero o se pierde el sexo).
- **Clics y ventanas:** usa `onClick(fn)` + `data-*` (nada de `onclick="..."` ni `alert()`, usa `toast()`) y `modal(título, html)` (no toques `history`).
- **IA, Micros, Glucosa:** llama siempre a `requestAI()` (nunca claves en código). Las zonas de micros solo existen en `OPT` (`optInfo()`/`optState()`/`optLine()`). En glucosa, los informes y la IA **nunca** proponen dosis (ver `docs/arquitectura.md`).
- **Idiomas (ES/EN):** el código se escribe en español; **cada texto visible nuevo lleva su entrada en `I18N_EN`** (`assets/i18n-en.js`, cifras sustituidas por `#`). Nunca guardes datos traducidos; usa `LOC()` para fechas/números y `data-no-tr="1"` si no debe traducirse.

## 4. Estilo, interfaz y rendimiento
- **Interfaz sobria y móvil primero (400 px, botones ≥ 44 px):** título corto + una línea gris (`.sub`) opcional; detalles al tocar o en `<details>`. Un solo menú lateral (`#bp-hub`).
- **Colores y modos:** usa siempre variables de `:root` (modo oscuro y `body.bp-light`; grises sobre blanco ≥ `#475569`). Verde = bien · naranja = falta · rosa = de más · gris = sin datos · dorado = solo lo tocable.
- **Rendimiento estricto:** sustituye reglas en `assets/styles.css` (sin capas ni `!important`), cero lecturas de layout en scroll, `change()` < 10 ms, usa `fmt()`/`dfmt()`, `takeSnap()` para «Deshacer» y `contain: layout style` en tarjetas (nunca en `.header-bar`). Detalles en `docs/arquitectura.md`.

## 5. En cada cambio de código (obligatorio)
1. **Versión interna:** `APP_PUBLIC` (1.0, 1.1…) solo lo cambia `tools/lanzar.py`. En cada cambio de la app sube `APP_VERSION` exactamente una unidad (`'v37'` → `'v38'`) y el mismo número en `?v=` de `index.html` y `sw.js`, en `CACHE` de `sw.js` y en `extraLoaded('vNN')` al final de `extra.js`. `smoke.py` falla si no coinciden.
2. **Registro de cambios:** en el comentario inicial de `assets/app.js`, añade arriba `vNN · <tu nombre> · resumen`.
3. **Datos:** nunca cambies `STORE`, `migrate()`, `render()`, `storableState()` ni las claves guardadas.
4. **Verificación y respuesta:** pasa `python tools/security_check.py` y `python tests/smoke.py`; responde con qué ha cambiado (2-5 viñetas) y cómo probarlo en el móvil (1-3 pasos).
