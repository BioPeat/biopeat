# MAPA DEL CÓDIGO · BioPeat v88 (revisión de datos 27)

Generado con `python tools/mapa.py`. No lo edites a mano. Las líneas son orientativas: busca siempre por nombre.

Arquitectura modular: `index.html` (65 KB), `assets/styles.css`, `assets/data.js`, `assets/app.js` (516 KB) y `assets/i18n-en.js`.

## Secciones de la página (id)

- `#view-today` — Resumen del día
- `#day-coach`
- `#balance-card`
- `#view-add` — Añadir comidas
- `#view-log` — Registro de comidas
- `#view-micros` — Micronutrientes
- `#view-supplements` — Suplementos y medicación
- `#weekly`
- `#exercise`
- `#view-settings` — Ajustes y copias

## JavaScript: bloques y funciones (en orden)

- L77 constante `REF_MAP` — Valores de referencia USDA FoodData Central por 100 g (aprox.). Revisa tu etiqueta si difiere.
- L78 constante `REF_CACHE`
- L80 `ensureRefIndex()`
- L87 `refNutrients(id)`
- L95 constante `STRIP_PREP_RE`
- L96 `findRef(text,strict=false)`
- L119 `refCatalogCompact()`
- L120 `fromRef(id,amount,meal,note='',srcText='')`
- L125 `optInfo(k,goal)`
- L132 `optState(k,v,goal)` — Estado de un valor frente a su zona: 'none' | 'low' | 'ok' | 'high' | 'ref'
- L140 `optLine(k,goal,unit)`
- L147 `optRefHTML(k,goal,unit)`
- L148 constante `FAF`
- L150 constante `LOC`
- L154 `number(v,min=0,max=1e6)`
- L160 `decimalInputs(root=document)`
- L161 `localDate(d=new Date()`
- L162 `validDate(s)`
- L167 `shift(s,n)`
- L175 `stripProto(o)`
- L182 `cleanBio(b)`
- L191 constante `CONTEXT` — Contexto libre de cada perfil (lo escribe el usuario en sus notas). Vacío por defecto.
- L193 constante `GOAL_TYPES` — Ajustes de perfil por defecto (se usan ya en defaults(), por eso van aquí arriba). Detalle en «Perfiles: sexo, objetivo…».
- L199 constante `DAY_TYPES`
- L200 constante `NEW_V54`
- L204 `defaults()` — Usuario nuevo: sin pauta, sin desayuno ni batido fijos y sin alimentos de marca; el asistente lo configura.
- L207 `bmr(w=state.profile.weight)` — Mifflin-St Jeor: +5 en hombre, -161 en mujer.
- L213 `targetFor(d)` — Prioridad: 1) ajuste manual de ese día (state.days[d].macroGoals) 2) metas globales (targetMode all/split) 3) plan por defecto.
- L238 `cleanNutrients(o,required=false)`
- L257 `cleanEntry(e)`
- L262 `cleanPlan(p)`
- L266 `planEntry(p)`
- L275 `seedPlan(d,whichDate)`
- L279 `ensureDay(d=date)`
- L286 `effectiveEntries(d=day()`
- L287 constante `SALTED_IDS`
- L288 constante `SWEET_RE`
- L289 `inferFatShares(e,txt=normalize((e?.name||'')`
- L307 `inferredNutrients(e)`
- L349 `totals(entries)`
- L361 `change(fn,message='Guardado')`
- L367 `afterPaint(fn)`
- L368 `queueSave(idle=false)`
- L375 `flushQueuedSave(hard=false)`
- L380 `undo()`
- L388 `toast(text,canUndo=false)`
- L396 constante `CLICK_HANDLERS` — Un solo listener de clic para toda la página; cada sección registra su manejador con onClick().
- L397 `onClick(fn)`
- L399 `attempt(fn)`
- L403 `modal(title,body)`
- L412 `modalRestore()`
- L422 `afterModal(fn)` — Cierra la ventana y espera a que el historial se asiente antes de desplazar la página.
- L423 `modalBack()`
- L424 `goDate(d)`
- L431 `renderHeader()`
- L444 `renderRows(entries)`
- L448 `entryValues(e)`
- L449 `renderLog()`
- L456 `fromFood(id,amount,meal)`
- L462 `pantryId(name)`
- L464 `rememberFood(e)` — Guarda en Mi despensa (por 100 g) un plato analizado por la IA, para reconocerlo después sin IA.
- L483 `addEntries(entries,message='Añadido',d=date,opts={})`
- L492 `recipe(kind)`
- L499 `summary(entries)`
- L503 `renderPresetInfo()`
- L516 `stripCode(raw)`
- L522 `sanitizeNutrients(o,grams=100,fallbackRefId='')`
- L555 `parseBIO(raw,meal=$('meal-select')`
- L567 `parseSmart(raw)`
- L571 constante `COUNT`
- L572 constante `UNIT_RE`
- L636 `offToNutrients(nut={},fallbackName='')` — Open Food Facts (gratis, sin clave, CORS nativo): consulta por código de barras o texto.
- L657 `lookupOFFBarcode(code,signal,ms=3200)`
- L673 `searchOFF(query,signal,ms=4500)`
- L692 `openProductSearch()`
- L731 `nutrientFields(n,prefix='n_')`
- L732 `readNutrients(form,prefix='n_')`
- L737 `editEntry(id)`
- L746 `editFood(id,pending=null)`
- L751 `usageStats(days=90)`
- L759 `renderFoods(forceList=false)`
- L771 `nutrientSources(key)`
- L778 constante `SUPP_SLOTS` — Tu pauta de hoy: checklist por momento del día. Marcar = toma confirmada; desmarcar = vuelve a prevista.
- L779 `suppSlot(meal)`
- L780 `renderSupps()`
- L795 `editPlan(id)`
- L802 `renderSettings()`

### IA y fotos: prompt BIOPEAT (ración completa; lo desconocido queda null, nunca 0)

- L823 `makePrompt(meal='Comida',note='')`
- L828 `pantryHint()` — Prompt específico de FOTO: un objeto por ingrediente, con tamaño estimado por referencias y tu despensa como base.
- L832 `pantryCompact()`
- L836 constante `MEAL_AI_SCHEMA`
- L877 `mealSystemPrompt(usePhoto)`
- L893 `hydrateAIItems(rawItems,fallback,usePhoto,aiModel,signal)`
- L942 `photoPrompt(meal,note)`
- L945 `resetPhoto()`
- L956 `openPhoto()`
- L962 `shrinkPhoto(file)`
- L965 `selectPhoto(file)`

### Datos: validación, migración de copias antiguas, almacenamiento y copias

- L991 `cleanDayGoals(g)` — Valida un ajuste manual de macros de un día: {p,f} y opcionalmente kcal.
- L998 `cleanFood(id,f)`
- L1005 `migrateBase(o)`
- L1025 `download(name,text,type)`
- L1034 `portable()`
- L1088 `syncAppIcons()`
- L1096 `downloadAppIcons()`
- L1133 constante `PROFILES_KEY`
- L1135 `ensureProfilesStore()`
- L1155 `resetProfileSessionUI()`
- L1162 `saveProfilesStore(st)`
- L1171 `syncCurrentProfileToStore(snapObj=null,immediate=true)`
- L1182 `activeProfileName()`
- L1186 `renderProfilesList()`
- L1228 `switchProfile(id)`
- L1250 `deleteProfileById(id)`
- L1275 `refreshDrawerSummary()`
- L1292 `toggleLeftDrawer(force)`
- L1307 `buildAIExportText(rangeOverride)`
- L1562 `copyAIExport()`
- L1576 `downloadAIExport()`
- L1585 `renderDrawerChat()`
- L1604 `buildDrawerChatContext()`
- L1643 `buildDrawerChatPrompt(question)`
- L1655 `askDrawerAI(rawQuestion)`
- L1744 constante `CLOUD_OFF_KEY`
- L1755 `bytesToB64(u8)`
- L1756 `b64ToBytes(s)`
- L1757 `bytesToB64Url(u8)`
- L1758 `sha256Hex(str)`
- L1759 `sha256Bytes(str)`
- L1760 `generateSyncKey()`
- L1761 `ensureSyncKey()`
- L1762 `mirrorSyncKey(k)`
- L1763 `deriveSyncCreds(keyStr)`
- L1769 `hasMeaningfulData()`
- L1776 `buildCloudBundle()`
- L1783 `encryptVaultPayload(obj,keyStr)`
- L1791 `readDecompressedText(bytes,maxBytes=10*1024*1024)`
- L1807 `decryptVaultPayload(resp,keyStr)`
- L1819 `bundleHash(bundle)`
- L1823 `applyCloudBundle(o,rev=1)`
- L1833 `cloudPull(keyStr,opts={})`
- L1853 `mergeCloudBundles(localB,remoteB)`
- L1877 `cloudPush(opts={})`
- L1939 `scheduleCloudPush()`
- L1945 `scheduleAutoCloudPull(delayMs=120)`
- L1961 `saveSyncToPassMgr()`
- L1968 `trySilentPassMgrRecovery()`
- L1978 `extractSyncKeyInput(val)`
- L1984 `applySyncKey(rawKey,opts={})`
- L2005 `takeSyncCode()`
- L2016 `renderCloudStatus()`
- L2039 `buildMagicSyncUrl()`
- L2046 `openMagicSyncModal()`
- L2055 `shareMagicSyncLink()`
- L2062 `copyMagicSyncLink()`
- L2067 `openCloudLinkModal()`
- L2070 `deleteCloudBackup(confirmed=false)`
- L2107 `mirrorToIDB(raw,profRaw)`
- L2110 `storageStatus()`
- L2117 `idbReadWrite(mode,value,key='current')`
- L2118 `openDB()`
- L2120 `flushDeferredSave()`
- L2130 `save(skipCloud=false)`

### Eventos generales: añadir con un toque, editar, eliminar

- L2159 `setQuantity(id,value,msg='Cantidad actualizada')`
- L2163 `niceStep(v)`
- L2164 `stepQuantity(id,dir)`
- L2218 `renderAppInfo(force=false)`
- L2250 `init()`
- L2286 `upgradeTo11(s,o)` — Revisión 11 (antigua): solo marca la revisión. La corrección de la pauta de entonces ya está en los datos.

### Navegación: una sola página; la barra inferior solo desplaza

- L2288 `setNav(v)`
- L2293 `go(v,focus)`
- L2304 constante `THEME_KEY`
- L2305 constante `SUN_SVG`
- L2306 constante `MOON_SVG`
- L2308 `syncThemeUI()`
- L2322 `toggleTheme()`
- L2332 `syncLogoTheme()`
- L2341 `applyMenuBtnState()`
- L2365 `syncDatePill()`
- L2377 `clampBtnPos(el,x,y)`
- L2387 `bindDraggableBtn(el,storeKey)`
- L2448 `bindDrawerGestures()`
- L2486 `animateValue(el,to,suffix='%',digits=0)`
- L2495 `tick(now)`
- L2498 `macroCard(key,name,color)`
- L2499 `renderToday()`
- L2523 `renderBio()`
- L2548 `kindTag(k)`

### Recomendación del día: ideas sencillas con lo que hay en casa y lo que sueles comer; IA opcional

- L2550 constante `HOME`
- L2552 `coachCandidates()`
- L2558 `coachIdeas(t,g,ref,meal)`
- L2577 `coachQuickAdd(key)`
- L2585 `renderCoach()`
- L2607 `coachPrompt()`
- L2616 `nutrientDetailStandard(key)`
- L2631 `updateMacroPreview()`

### Hoy: anillos de macros, ratios, micros (B1 = benfotiamina aparte)

- L2637 `upgradeTo12(s,o)`
- L2642 `benfotiamineTotals(entries=effectiveEntries()`
- L2651 `dayActive(d)` — Un día cuenta si tiene comidas o alguna toma real (manual o confirmada). Los días sin registro restan: el depósito se vacía.
- L2653 `rollingMicro(key,dt=date,source='all')` — Depósito de 7 días que termina en dt: suma de lo ingerido / (7 × meta). Cada día nuevo entra y el más antiguo sale.
- L2665 `microStat(m,t=totals()`
- L2670 `metric(m,t=totals()`

### Equilibrio del día: 5 ratios explicados en lenguaje sencillo, con el porqué y cómo llegar

- L2677 constante `RATIO_NAMES` — solver: {num,den,target} → busca cuánto de un alimento hace que num/den alcance target (mantener ≥ target).
- L2678 `ratioInfo(key,t=totals()`
- L2717 `ratioFixes(info,t=totals()` — Alimentos de tu despensa que llevan el ratio a la meta, con la cantidad exacta (ración razonable).
- L2734 constante `RATIO_ENDS`
- L2736 `ratioZones(i)` — v68: cada equilibrio tiene una zona «aceptable» (ni verde ni mala) y su meta visible en la tarjeta.
- L2744 `ratioTone(i)`
- L2749 constante `NEAR_HEAD`
- L2750 `ratioBar(i,big=false)`
- L2759 `ratioNeedBase(i,t=totals()` — v44: qué te falta (o te sobra) en cada equilibrio, con la cantidad que cambia el resultado.
- L2777 `needHTML(i,t)`
- L2778 `ratioNeed(i,t=totals()`
- L2782 `adBalance(t=totals()`
- L2809 `zncuSuppKey()`
- L2810 `zncuSuppCfg()`
- L2832 `zncuDoseLabel(zn,cu)`
- L2835 `hasZncuSupp(d=day()`
- L2840 `toggleZncuSupp()`
- L2860 `openZncuConfig()`
- L2866 `renderRatios()`
- L2877 `ratioDetail(key)`
- L2894 `microCardHTML(m,x,personal)` — Tarjeta de un nutriente: cifra, barra con tu zona ideal en verde y una línea con la zona y de dónde sale.
- L2911 `renderMicrosForDay()` — Tus nutrientes en 3 bloques: Escudo Peat (límites), Diarios y Tanques (depósito 7 días). Respeta el filtro elegido.
- L2926 `renderMicroMap(t=totals()`
- L2939 `nutrientDetailForDay(key)`
- L2944 `editTargetsForm()`
- L2954 `mealData()`
- L2959 `renderMealSegments()`
- L2967 `mealDetail(index)`

### Registro: origen de la energía, tipos de grasa y «probar una ración»

- L3002 constante `FAT_KEYS`
- L3004 `fatData(entries=effectiveEntries()`
- L3010 `energyData(entries=effectiveEntries()`
- L3014 `segmentedBar(items,total,attr)`
- L3018 `renderMealChart()`
- L3023 `renderFat()`
- L3031 `fatDetail(key)`
- L3036 `energyDetail(key)`
- L3043 `portionCandidates(q='')`
- L3048 `openPortion()`
- L3061 `previewPortion()`

### Añadir: suplementos extra y batido con previsión de proteína

- L3076 `templates()`
- L3080 `renderExtra()`
- L3091 `updateExtra(reset=true)`
- L3103 `addExtra(id,amount)`
- L3119 `shakePreview()`
- L3120 `renderPresets()`

### Contexto Peat al tocar un gráfico (educativo, no clínico)

- L3135 constante `LENS`
- L3141 `lensKey(key)`
- L3142 `lensHTML(key)`
- L3146 `appendLens(key)`
- L3155 `weekDates()`

### IA en la página: conexión directa o por servidor

- L3165 constante `MEAL_WORD`
- L3166 `mealOfWord(w)`
- L3167 `mealFromText(raw,fallback)`
- L3171 `canonMeal(v,fallback)`
- L3179 `localMeal(raw,meal)`
- L3185 constante `AI_FALLBACK`
- L3186 constante `GEMINI_DEFAULTS`
- L3187 constante `GROQ_DEFAULTS`
- L3188 `aiTaskProfile(task,hasImg=false)`
- L3196 `geminiThinkLevel(model,want)`
- L3202 `supportsGeminiTemp(model)`
- L3203 `readSSE(res,onEvent)`
- L3222 `applyAIConfig(raw)`
- L3248 `aiError(msg,extra={})` — Si el modelo elegido tarda o falla (tiempo, 429, 5xx, 404), se reintenta solo con AI_FALLBACK.
- L3249 `callGemini(model,key,prompt,img,signal,opts={})`
- L3295 constante `AI_PROVIDERS` — Proveedores de IA: Gemini (gratis), Groq (gratis), ChatGPT, Claude, OpenRouter, cualquier API compatible con OpenAI, o servidor propio.
- L3303 `aiProv(m=$('ai-mode')`
- L3304 `aiBase(mode)`
- L3313 `chatHeaders(mode,key)`
- L3320 `callChat(mode,model,key,prompt,img,signal,opts={})` — ChatGPT, Claude, Groq, OpenRouter y APIs compatibles. Mismo contrato que callGemini: devuelve texto o lanza aiError (retry si merece reintento).
- L3374 `listModels(mode,key)` — Lista de modelos de la cuenta (para elegir uno sin saber su nombre exacto).
- L3389 constante `OLD_GEMINI_RE`
- L3390 constante `MODEL_PREF`
- L3391 `pickModel(ids,mode=$('ai-mode')`
- L3405 `ensureModel(st)`
- L3421 `syncProvider()`
- L3440 `requestAI(prompt,img,signal,modelOverride='',onStep=null,opts={})`
- L3477 constante `AI_PREF`
- L3478 `aiConnected()`
- L3479 `syncAI()`
- L3481 `saveAIPrefs()`
- L3482 `loadAIPrefs()`
- L3483 `openAISetup()`
- L3490 `upgradeTo16(s,o)`

### Semana: totales, 25 micros, ratios, mapa por día

- L3497 constante `MACROS`
- L3499 `cleanGoals(o,fallback)`
- L3504 `cleanCompare(o={})`
- L3508 `snapshotDay(d,reference='saved')`
- L3513 `upgradeTo17(s,o)`
- L3518 `entriesFor(d,source=weekSource)`
- L3522 `dayRow(dt,source=weekSource)`
- L3526 `goalsFor(dt)`
- L3532 `metricValue(r,key)`
- L3538 `targetOf(dt,key)`
- L3542 `weekSummary()`
- L3546 `aggregate(key,summary=weekSummary()`
- L3550 `tone(pct,mode='macro')`
- L3557 `pctText(a)`
- L3558 `weekProgress(a,color)`
- L3559 `renderWeekMicros(s)`
- L3571 `ratioAggregate(s,num,den)`
- L3575 `renderWeekRatios(s)`
- L3581 `renderWeekTable(s)`
- L3582 `weeklyDetail(key,oneDate=null)`
- L3591 `weekRatioDetail(key)`
- L3599 `shiftMonth(n)` — Calendar: compare explicit personal goals, never classify health or infer unrecorded days.
- L3605 `openDay(dt)`
- L3643 `withDayGoals(fn)`
- L3648 `renderMicros()`
- L3649 `nutrientDetail(key)`
- L3650 `editTargets()`
- L3651 `revealSection(id)`

### Semana: resumen rápido y tendencia de ocho semanas

- L3661 `summaryFor(start)`
- L3665 `ringSVG(pct,color,marker)`
- L3667 `trendData()` — Vista rápida de la semana: 4 anillos de macros, micros y ratios, y una tira de 7 días con colores.
- L3671 `renderTrends()`

### Semana y calendario (v34): 4 preguntas claras + calendario con tendencia

- L3688 constante `MACRO4` — 1 ¿Cómo voy? (media diaria frente a tu meta) · 2 Día a día · 3 Lo que más falta · 4 Tendencia. Luego el calendario.
- L3689 `macroTone(p)`
- L3690 `dayMacroPct(dt,k)`
- L3691 `renderWeekly()`
- L3714 `weekDetail(dt,picked)`
- L3722 `dayCard(dt)` — Ficha rápida de un día: 4 barras de macros + ratios en palabras. Se usa en Semana y en Calendario.
- L3732 `monthStats(month,key)` — Estadística de un mes para una métrica: % diario frente a la meta y media.
- L3738 `sparkline(pts)`
- L3744 `renderCalendar()`
- L3761 constante `MEALS` — One message can describe multiple meals; all-or-nothing import, no forced single meal.
- L3762 `splitMeals(raw)`
- L3772 `localDay(raw,fallback)`
- L3779 `askUnitWeightAI(foodName)`
- L3789 `promptUnitWeight(foodId,count,meal)`
- L3805 `analyzeDay(usePhoto=false)`

### Gimnasio: importación del CSV de cualquier app (Hevy, Strong, Fitbod, FitNotes…), sesiones y análisis IA

- L3865 `parseCsv(text)`
- L3880 `hevyDate(value,format='auto')`
- L3897 constante `MAP` — Columnas que se reconocen solas (Hevy, Strong, Fitbod, FitNotes, Jefit y CSV genéricos en inglés o español). El orden marca la prioridad.
- L3912 constante `GYM_APPS`
- L3914 `gymSig(headers)`
- L3915 `gymApp(headers)`
- L3916 `hevyMapping()`
- L3917 `gymSaved()`
- L3918 `renderMapping(parsed)`
- L3935 `optionalNum(v,min=0,max=1e7)`
- L3940 `durSec(v)` — Segundos a partir de «45», «1:30», «01:02:03» o «1h 5m 3s».
- L3947 `buildHevy(parsed,map)`
- L3981 `cleanWorkout(s)`
- L3988 `formatGymAI(txt)`
- L3999 `analyzeGym()`

### Gimnasio: progresión por peso y repeticiones, buscador y gráficos interactivos

- L4024 constante `GP` — Lee state.workouts18 (formato existente). No modifica los entrenamientos salvo «Eliminar sesión».
- L4025 constante `GP_ALIAS`
- L4035 `gpNorm(s)`
- L4036 `gpKey(name)`
- L4040 `gpF(n,d=0)`
- L4041 `gpDate(d,opt)`
- L4042 `gpMonday(d)`
- L4043 constante `GP_GROUPS`
- L4058 constante `GP_COLORS`
- L4059 `gpGroup(name)`
- L4060 `gpWorkSets(s)`
- L4062 `gpModel()`
- L4090 `gpSessionMetrics(e,sets)`
- L4105 constante `GP_METRICS`
- L4110 `gpMetricsFor(e)`
- L4111 `gpRangeHist(e)`
- L4112 `gpPRs(model)`
- L4135 `gpStatus(e)`
- L4153 `gpNext(e)`
- L4161 `gpChart(e)`
- L4189 `gpPointDetail(e)`
- L4195 `gpRepTable(e)`
- L4202 `gpKpis(model)`
- L4211 `gpWeekData(model,w)` — Datos de una semana de gimnasio (series por músculo y sesiones).
- L4216 `gpWeekLabel(w,short)`
- L4217 `gpWeekly(model)`
- L4236 `gpMuscles(model)`
- L4244 `gpHeat(model)` — v69: «Constancia» — mapa de días entrenados (como antes), con días de la semana, meses, intensidad y detalle al tocar.
- L4264 `gpExList(model)`
- L4271 `gpExDetail(model)`
- L4284 `gpDayFood(dt)`
- L4285 `gpNutrition(model)`
- L4292 `gpRecentPRs(model)`
- L4296 `gpSessions(model)`
- L4302 `gpSessionModal(id)`
- L4313 `gpWeekModal(w)`
- L4320 `gpSelect(key)`
- L4321 `gpClick(e)`
- L4338 `renderGym()`
- L4362 `upgradeTo19(s,o)` — v26: calcio 1.500 → 2.000 mg (Peat/Dinkov) solo donde seguía el valor antiguo por defecto; el pasado no se toca.
- L4371 `upgradeTo20(s,o)` — v27: azúcar con micros a 0, fichas USDA para las vacías, sin campos de día que no se usan.
- L4377 `upgradeTo18(s,o)`

### Herramientas de uso diario: menú Más, comidas de un vistazo, buscador, repetir comida, rápidos, copias

- L4402 `openMoreMenu()` — Menú «Más»: todo lo que no está en la barra, en botones grandes al alcance del pulgar.
- L4406 `showHelp()`
- L4410 constante `BACKUP_KEY` — Copias JSON: una sola función para todos los botones.
- L4412 `markBackup()`
- L4416 `exportJSON()`
- L4421 `drawBackupReminder()`
- L4433 `applyDensity()`
- L4445 `syncDayComplete()`
- L4448 `drawMeals()` — Comidas del día de un vistazo.
- L4456 `filterLog()` — Buscador de Registro.
- L4469 `clampNotes()` — Textos largos: dos líneas y «ver más».
- L4475 `recentFoods()`
- L4480 `quickChip(e,fav)`
- L4498 `drawQuickFoods()`
- L4527 `syncAddTools()` — Botones de «¿Qué has comido?»: un panel abierto cada vez.
- L4531 `toggleAddPanel(id)`
- L4544 `extractBiopeat(raw)` — Pegar la respuesta de Gemini: localiza el bloque BIOPEAT o el JSON dentro del texto.
- L4555 `pasteMessage(text,ok)`
- L4563 `copyGoals(s,o)` — Copia las metas globales guardadas (antes de v33 se perdían al recargar).
- L4574 `upgradeTo23(s,o)` — Ahora: vuelve al plan por defecto (145P/75G entreno, 130P/65G descanso), Ca:P 1,20, PUFA 4 g, C:P 3, y referencias de ratio en cada día.
- L4585 `upgradeTo25(s,o)` — Se repara con la ficha HSN (1,5 g de polvo = 165 mg de magnesio, es decir 110 mg por gramo), en la pauta y en los días guardados.
- L4591 `upgradeTo27(s,o)`
- L4608 `migrate(o)`

### Guardado: no se almacenan días que solo contienen la pauta automática sin cambios

- L4630 `storableState()`

### Render único: actualiza toda la página

- L4639 `nearView(el)`
- L4641 `flushLazy(force='')` — Semana y Gimnasio son las partes más pesadas: se repintan cuando están cerca de la pantalla o al ir a ellas.
- L4646 `scheduleLazyRender()`
- L4650 `render()`

### v58: referencias oficiales para comparar (adultos 19-50 años)

- L4687 constante `REF_NAMES` — Solo sirven para comparar: no cambian tus metas. B1 y B3 de la EFSA van por energía; aquí se usan para unas 2.400 kcal (hombre) y 2.000 kcal (mujer).
- L4688 constante `REF_TABLE`
- L4695 `refTargets(mode)`
- L4696 `syncMicroMode()`
- L4709 `mealByHour(h=new Date()`
- L4716 `syncMealByHour()`

### v43: restaurar copia con resumen, compartir copia, aviso de versión nueva y sin conexión

- L4727 `dataSummary(s)`
- L4731 `confirmImport(next,name)`
- L4738 `shareOrDownload(name,text,type)` — En el móvil abre «Compartir» (WhatsApp, Drive, correo…); en el ordenador descarga el archivo.
- L4744 `checkUpdate()`
- L4749 `showUpdate(v)`

### v50: «¿Qué me falta?» de Semana

- L4765 constante `GAP_PREFER`
- L4766 constante `GAP_SKIP`
- L4767 constante `GAP_UNIT`
- L4768 `gapQty(f,x)`
- L4769 `gapFoods(key,gap,ctx)`
- L4788 `weekSources(key,sum)`
- L4794 `gapRows(sum)` — Estado de cada micro esta semana: media diaria frente a su zona (con un 10 % de margen en lo que falta).
- L4807 `gapRow(x,open,meal,sum,ctx)`
- L4823 `renderGaps(sum,s)`

### Perfiles: sexo, objetivo, semana, comidas habituales y asistente

- L4848 `getSex(s=state)` — «v54» es solo el nombre histórico de la clave guardada: no se renombra.
- L4849 `isFemale(s=state)`
- L4850 `sexLabel(s=state)`
- L4851 `sexBadge(sex)`
- L4853 constante `OPT_BASE` — Cambios por sexo sobre la tabla OPT (mismo formato). Solo se cambia lo que tiene fuente; el resto es igual para los dos.
- L4854 constante `OPT_FEMALE`
- L4865 constante `NEW_PROFILE_MICRO` — Metas de partida de un perfil nuevo. Mujer: hierro, zinc y magnesio de las fuentes de arriba; A (1.500 µg = 5.000 UI) y D (50 µg = 2.000 UI) mantienen A:D en zona verde (2,5:1).
- L4866 `applySexOpt(sex)`
- L4868 `femaleWhy(key)` — Equilibrios del día: frase extra para mujer, con su fuente.
- L4873 `cleanPreset(p,fb)`
- L4877 `dayNamesFor(types)`
- L4879 `cleanV54(v,sex)` — Limpia los ajustes del perfil guardados. Sin datos (copias antiguas) se usan los de un perfil nuevo.
- L4889 `upgradeTo26(s,o)` — Si el perfil lo usaba, sus cifras pasan a sus metas guardadas (entreno/descanso) y la energía se calcula igual que antes.
- L4897 `profV()`
- L4898 `isTrainDay(i)`
- L4899 `activityName(i)`
- L4900 `dayFaf(i)`
- L4901 `presetDesc(cfg,shake)`
- L4905 `profileDescription()`
- L4913 constante `WIZ_STEPS` — Un único borrador «wiz». Se pinta dentro de la ventana normal (modal) y se repinta sin perder la posición.
- L4915 `wizCatalog()`
- L4916 `wizOpen(opts={})`
- L4932 `wizTitle()`
- L4933 `wizPaint(sameStep=true)`
- L4942 `wizSync()`
- L4961 `wizFoodOptions()`
- L4964 `wizPresetSummary(cfg,whey)`
- L4969 `wizPresetHTML(kind)`
- L4977 `wizPreview()`
- L4988 `wizLiveHTML()`
- L4992 `wizHTML()`
- L5039 `isStandalonePWA()`
- L5040 `isInAppWebview()`
- L5041 `isBraveBrowser()`
- L5042 `syncInstallButtons()`
- L5048 `buildTransferUrl()`
- L5063 `triggerPWAInstall()`
- L5098 `wizCommit()`
- L5149 `showPostWizInstallBanner(name)`

### v56: app pública — sugerencias de suplementos, guía de uso, centro «Más», buzón de sugerencias y gestos de una mano

- L5211 constante `ALL_DAYS` — No son recomendaciones médicas: el usuario elige y ajusta la dosis a su etiqueta. También puede añadir cualquier otro a mano.
- L5212 constante `SUPP_CATALOG`
- L5237 constante `PEAT_BASIC` — «Lo básico de Peat» al crear un perfil: comidas habituales y suplementos que suele recomendar su entorno (se pueden quitar en el paso 4).
- L5238 constante `PEAT_BREAKFAST`
- L5239 constante `PEAT_SHAKE`
- L5241 constante `WIZ_HELP` — Ayuda corta que sale arriba de cada paso del asistente.
- L5248 `benfoUser()`
- L5250 constante `ICON` — Iconos de línea propios (se ven igual en todos los móviles, a diferencia de los emojis).
- L5266 `ico(n)`
- L5268 constante `TOUR` — ----- Guía de uso (sale al terminar el asistente y siempre en Más → Guía de uso) -----
- L5277 `showTour(i=0)`
- L5289 constante `HUB` — ----- Centro «Más»: todo a un toque del pulgar -----
- L5290 `hubAction(v)`
- L5298 constante `FB_CATS` — Envíos anónimos directos al buzón de BioPeat (sin cuentas ni datos personales).
- L5300 `openFeedback()`
- L5304 `feedbackData()`
- L5311 `feedbackText()`
- L5312 `sendFeedback()`
- L5332 `shareFeedback()`
- L5349 `bindSheetSwipe()` — Deslizar la ventana hacia abajo desde su cabecera la cierra.
- L5356 `bindDateSwipe()` — Deslizar el recuadro de la fecha a izquierda o derecha cambia de día.

### v59: traducciones al inglés (una por línea; el texto en español con # en lugar de las cifras)

- L5364 constante `I18N_EN`

### v59: idioma (español / inglés)

- L5369 constante `NUM_RE` — Para un texto nuevo: añade su línea a I18N_EN (está justo encima). Lo que no esté en la tabla se queda en español.
- L5370 constante `WD_EN`
- L5371 `trOne(s)`
- L5379 constante `TR_VERB` — Plantillas para etiquetas con un nombre dentro («Editar Leche entera»). Solo se usan si el nombre se traduce o en atributos (aria-label…).
- L5380 constante `ES_FOOD_GYM`
- L5417 `trFood(s)`
- L5429 constante `TR_TPL`
- L5470 `trLower(s)`
- L5471 `trTpl(s,attr)`
- L5472 constante `FOOD_SEL`
- L5473 `trText(s,attr=false)`
- L5483 `trNode(n)`
- L5502 `trEl(el)`
- L5515 `trTree(root)`
- L5524 `untrTree(root)` — Vuelve al español sin recargar: restaura los textos originales guardados.
- L5538 `flushTr()`
- L5539 `syncTrObserver()`
- L5544 `loadEnDict()`
- L5556 `setLang(l,quiet)`
- L5571 `langPickerHTML()`

### v59: estadísticas sin cookies (GoatCounter + Worker agregados), solo en la web publicada

- L5580 constante `GC_CODE`
- L5581 `pingAnalytics(extra={})`
- L5597 `startStats()`

### v59: mudanza de datos a otra dirección web (por ejemplo, un dominio propio)

- L5609 constante `MOVE_TAG` — Los datos viven en el navegador y van ligados a la dirección. Esto los empaqueta, comprimidos, en el enlace de la nueva dirección.
- L5610 `packMove()`
- L5618 `unpackMove(code)`
- L5629 `moveData()`
- L5639 `takeMoveCode()` — Se lee y se quita del enlace al arrancar (antes de abrir ninguna ventana, para que «Atrás» no lo devuelva).
- L5645 `checkMove(code)`
- L5664 `aiFrameworkLines()` — v69: marco de referencia del informe para IA. Así cualquier IA, aunque no conozca la app ni al usuario, sabe con qué comparar.

### Arranque

