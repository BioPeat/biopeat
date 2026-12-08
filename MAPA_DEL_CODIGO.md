# MAPA DEL CÓDIGO · BioPeat v87 (revisión de datos 27)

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

- L76 constante `REF_MAP` — Valores de referencia USDA FoodData Central por 100 g (aprox.). Revisa tu etiqueta si difiere.
- L77 constante `REF_CACHE`
- L79 `ensureRefIndex()`
- L86 `refNutrients(id)`
- L94 constante `STRIP_PREP_RE`
- L95 `findRef(text,strict=false)`
- L118 `refCatalogCompact()`
- L119 `fromRef(id,amount,meal,note='',srcText='')`
- L124 `optInfo(k,goal)`
- L131 `optState(k,v,goal)` — Estado de un valor frente a su zona: 'none' | 'low' | 'ok' | 'high' | 'ref'
- L139 `optLine(k,goal,unit)`
- L146 `optRefHTML(k,goal,unit)`
- L147 constante `FAF`
- L149 constante `LOC`
- L153 `number(v,min=0,max=1e6)`
- L159 `decimalInputs(root=document)`
- L160 `localDate(d=new Date()`
- L161 `validDate(s)`
- L166 `shift(s,n)`
- L174 `stripProto(o)`
- L181 `cleanBio(b)`
- L190 constante `CONTEXT` — Contexto libre de cada perfil (lo escribe el usuario en sus notas). Vacío por defecto.
- L192 constante `GOAL_TYPES` — Ajustes de perfil por defecto (se usan ya en defaults(), por eso van aquí arriba). Detalle en «Perfiles: sexo, objetivo…».
- L198 constante `DAY_TYPES`
- L199 constante `NEW_V54`
- L203 `defaults()` — Usuario nuevo: sin pauta, sin desayuno ni batido fijos y sin alimentos de marca; el asistente lo configura.
- L206 `bmr(w=state.profile.weight)` — Mifflin-St Jeor: +5 en hombre, -161 en mujer.
- L212 `targetFor(d)` — Prioridad: 1) ajuste manual de ese día (state.days[d].macroGoals) 2) metas globales (targetMode all/split) 3) plan por defecto.
- L237 `cleanNutrients(o,required=false)`
- L249 `cleanEntry(e)`
- L254 `cleanPlan(p)`
- L258 `planEntry(p)`
- L267 `seedPlan(d,whichDate)`
- L271 `ensureDay(d=date)`
- L278 `effectiveEntries(d=day()`
- L279 constante `SALTED_IDS`
- L280 constante `SWEET_RE`
- L281 `inferFatShares(e,txt=normalize((e?.name||'')`
- L299 `inferredNutrients(e)`
- L341 `totals(entries)`
- L353 `change(fn,message='Guardado')`
- L359 `afterPaint(fn)`
- L360 `queueSave(idle=false)`
- L367 `flushQueuedSave(hard=false)`
- L372 `undo()`
- L380 `toast(text,canUndo=false)`
- L388 constante `CLICK_HANDLERS` — Un solo listener de clic para toda la página; cada sección registra su manejador con onClick().
- L389 `onClick(fn)`
- L391 `attempt(fn)`
- L395 `modal(title,body)`
- L404 `modalRestore()`
- L414 `afterModal(fn)` — Cierra la ventana y espera a que el historial se asiente antes de desplazar la página.
- L415 `modalBack()`
- L416 `goDate(d)`
- L423 `renderHeader()`
- L436 `renderRows(entries)`
- L440 `entryValues(e)`
- L441 `renderLog()`
- L448 `fromFood(id,amount,meal)`
- L454 `pantryId(name)`
- L456 `rememberFood(e)` — Guarda en Mi despensa (por 100 g) un plato analizado por la IA, para reconocerlo después sin IA.
- L475 `addEntries(entries,message='Añadido',d=date,opts={})`
- L484 `recipe(kind)`
- L491 `summary(entries)`
- L495 `renderPresetInfo()`
- L508 `stripCode(raw)`
- L514 `sanitizeNutrients(o,grams=100,fallbackRefId='')`
- L541 `parseBIO(raw,meal=$('meal-select')`
- L553 `parseSmart(raw)`
- L557 constante `COUNT`
- L558 constante `UNIT_RE`
- L622 `offToNutrients(nut={},fallbackName='')` — Open Food Facts (gratis, sin clave, CORS nativo): consulta por código de barras o texto.
- L643 `lookupOFFBarcode(code,signal,ms=3200)`
- L659 `searchOFF(query,signal,ms=4500)`
- L678 `openProductSearch()`
- L717 `nutrientFields(n,prefix='n_')`
- L718 `readNutrients(form,prefix='n_')`
- L723 `editEntry(id)`
- L732 `editFood(id,pending=null)`
- L737 `usageStats(days=90)`
- L745 `renderFoods(forceList=false)`
- L757 `nutrientSources(key)`
- L764 constante `SUPP_SLOTS` — Tu pauta de hoy: checklist por momento del día. Marcar = toma confirmada; desmarcar = vuelve a prevista.
- L765 `suppSlot(meal)`
- L766 `renderSupps()`
- L781 `editPlan(id)`
- L788 `renderSettings()`

### IA y fotos: prompt BIOPEAT (ración completa; lo desconocido queda null, nunca 0)

- L809 `makePrompt(meal='Comida',note='')`
- L814 `pantryHint()` — Prompt específico de FOTO: un objeto por ingrediente, con tamaño estimado por referencias y tu despensa como base.
- L818 `pantryCompact()`
- L822 constante `MEAL_AI_SCHEMA`
- L863 `mealSystemPrompt(usePhoto)`
- L879 `hydrateAIItems(rawItems,fallback,usePhoto,aiModel,signal)`
- L928 `photoPrompt(meal,note)`
- L931 `resetPhoto()`
- L942 `openPhoto()`
- L948 `shrinkPhoto(file)`
- L951 `selectPhoto(file)`

### Datos: validación, migración de copias antiguas, almacenamiento y copias

- L977 `cleanDayGoals(g)` — Valida un ajuste manual de macros de un día: {p,f} y opcionalmente kcal.
- L984 `cleanFood(id,f)`
- L991 `migrateBase(o)`
- L1011 `download(name,text,type)`
- L1020 `portable()`
- L1074 `syncAppIcons()`
- L1082 `downloadAppIcons()`
- L1119 constante `PROFILES_KEY`
- L1121 `ensureProfilesStore()`
- L1141 `resetProfileSessionUI()`
- L1148 `saveProfilesStore(st)`
- L1157 `syncCurrentProfileToStore(snapObj=null,immediate=true)`
- L1168 `activeProfileName()`
- L1172 `renderProfilesList()`
- L1214 `switchProfile(id)`
- L1236 `deleteProfileById(id)`
- L1261 `refreshDrawerSummary()`
- L1278 `toggleLeftDrawer(force)`
- L1293 `buildAIExportText(rangeOverride)`
- L1548 `copyAIExport()`
- L1562 `downloadAIExport()`
- L1571 `renderDrawerChat()`
- L1590 `buildDrawerChatContext()`
- L1629 `buildDrawerChatPrompt(question)`
- L1641 `askDrawerAI(rawQuestion)`
- L1730 constante `CLOUD_OFF_KEY`
- L1741 `bytesToB64(u8)`
- L1742 `b64ToBytes(s)`
- L1743 `bytesToB64Url(u8)`
- L1744 `sha256Hex(str)`
- L1745 `sha256Bytes(str)`
- L1746 `generateSyncKey()`
- L1747 `ensureSyncKey()`
- L1748 `mirrorSyncKey(k)`
- L1749 `deriveSyncCreds(keyStr)`
- L1755 `hasMeaningfulData()`
- L1762 `buildCloudBundle()`
- L1769 `encryptVaultPayload(obj,keyStr)`
- L1777 `readDecompressedText(bytes,maxBytes=10*1024*1024)`
- L1793 `decryptVaultPayload(resp,keyStr)`
- L1805 `bundleHash(bundle)`
- L1809 `applyCloudBundle(o,rev=1)`
- L1819 `cloudPull(keyStr,opts={})`
- L1839 `mergeCloudBundles(localB,remoteB)`
- L1863 `cloudPush(opts={})`
- L1925 `scheduleCloudPush()`
- L1931 `scheduleAutoCloudPull(delayMs=120)`
- L1947 `saveSyncToPassMgr()`
- L1954 `trySilentPassMgrRecovery()`
- L1964 `extractSyncKeyInput(val)`
- L1970 `applySyncKey(rawKey,opts={})`
- L1991 `takeSyncCode()`
- L2002 `renderCloudStatus()`
- L2025 `buildMagicSyncUrl()`
- L2032 `openMagicSyncModal()`
- L2041 `shareMagicSyncLink()`
- L2048 `copyMagicSyncLink()`
- L2053 `openCloudLinkModal()`
- L2056 `deleteCloudBackup(confirmed=false)`
- L2093 `mirrorToIDB(raw,profRaw)`
- L2096 `storageStatus()`
- L2103 `idbReadWrite(mode,value,key='current')`
- L2104 `openDB()`
- L2106 `flushDeferredSave()`
- L2116 `save(skipCloud=false)`

### Eventos generales: añadir con un toque, editar, eliminar

- L2145 `setQuantity(id,value,msg='Cantidad actualizada')`
- L2149 `niceStep(v)`
- L2150 `stepQuantity(id,dir)`
- L2204 `renderAppInfo(force=false)`
- L2236 `init()`
- L2272 `upgradeTo11(s,o)` — Revisión 11 (antigua): solo marca la revisión. La corrección de la pauta de entonces ya está en los datos.

### Navegación: una sola página; la barra inferior solo desplaza

- L2274 `setNav(v)`
- L2279 `go(v,focus)`
- L2290 constante `THEME_KEY`
- L2291 constante `SUN_SVG`
- L2292 constante `MOON_SVG`
- L2294 `syncThemeUI()`
- L2308 `toggleTheme()`
- L2318 `syncLogoTheme()`
- L2327 `applyMenuBtnState()`
- L2351 `syncDatePill()`
- L2363 `clampBtnPos(el,x,y)`
- L2373 `bindDraggableBtn(el,storeKey)`
- L2434 `bindDrawerGestures()`
- L2472 `animateValue(el,to,suffix='%',digits=0)`
- L2481 `tick(now)`
- L2484 `macroCard(key,name,color)`
- L2485 `renderToday()`
- L2509 `renderBio()`
- L2534 `kindTag(k)`

### Recomendación del día: ideas sencillas con lo que hay en casa y lo que sueles comer; IA opcional

- L2536 constante `HOME`
- L2538 `coachCandidates()`
- L2544 `coachIdeas(t,g,ref,meal)`
- L2563 `coachQuickAdd(key)`
- L2571 `renderCoach()`
- L2593 `coachPrompt()`
- L2602 `nutrientDetailStandard(key)`
- L2617 `updateMacroPreview()`

### Hoy: anillos de macros, ratios, micros (B1 = benfotiamina aparte)

- L2623 `upgradeTo12(s,o)`
- L2628 `benfotiamineTotals(entries=effectiveEntries()`
- L2637 `dayActive(d)` — Un día cuenta si tiene comidas o alguna toma real (manual o confirmada). Los días sin registro restan: el depósito se vacía.
- L2639 `rollingMicro(key,dt=date,source='all')` — Depósito de 7 días que termina en dt: suma de lo ingerido / (7 × meta). Cada día nuevo entra y el más antiguo sale.
- L2651 `microStat(m,t=totals()`
- L2656 `metric(m,t=totals()`

### Equilibrio del día: 5 ratios explicados en lenguaje sencillo, con el porqué y cómo llegar

- L2663 constante `RATIO_NAMES` — solver: {num,den,target} → busca cuánto de un alimento hace que num/den alcance target (mantener ≥ target).
- L2664 `ratioInfo(key,t=totals()`
- L2703 `ratioFixes(info,t=totals()` — Alimentos de tu despensa que llevan el ratio a la meta, con la cantidad exacta (ración razonable).
- L2720 constante `RATIO_ENDS`
- L2722 `ratioZones(i)` — v68: cada equilibrio tiene una zona «aceptable» (ni verde ni mala) y su meta visible en la tarjeta.
- L2730 `ratioTone(i)`
- L2735 constante `NEAR_HEAD`
- L2736 `ratioBar(i,big=false)`
- L2745 `ratioNeedBase(i,t=totals()` — v44: qué te falta (o te sobra) en cada equilibrio, con la cantidad que cambia el resultado.
- L2763 `needHTML(i,t)`
- L2764 `ratioNeed(i,t=totals()`
- L2768 `adBalance(t=totals()`
- L2795 `zncuSuppKey()`
- L2796 `zncuSuppCfg()`
- L2818 `zncuDoseLabel(zn,cu)`
- L2821 `hasZncuSupp(d=day()`
- L2826 `toggleZncuSupp()`
- L2846 `openZncuConfig()`
- L2852 `renderRatios()`
- L2863 `ratioDetail(key)`
- L2880 `microCardHTML(m,x,personal)` — Tarjeta de un nutriente: cifra, barra con tu zona ideal en verde y una línea con la zona y de dónde sale.
- L2897 `renderMicrosForDay()` — Tus nutrientes en 3 bloques: Escudo Peat (límites), Diarios y Tanques (depósito 7 días). Respeta el filtro elegido.
- L2912 `renderMicroMap(t=totals()`
- L2925 `nutrientDetailForDay(key)`
- L2930 `editTargetsForm()`
- L2940 `mealData()`
- L2945 `renderMealSegments()`
- L2953 `mealDetail(index)`

### Registro: origen de la energía, tipos de grasa y «probar una ración»

- L2988 constante `FAT_KEYS`
- L2990 `fatData(entries=effectiveEntries()`
- L2996 `energyData(entries=effectiveEntries()`
- L3000 `segmentedBar(items,total,attr)`
- L3004 `renderMealChart()`
- L3009 `renderFat()`
- L3017 `fatDetail(key)`
- L3022 `energyDetail(key)`
- L3029 `portionCandidates(q='')`
- L3034 `openPortion()`
- L3047 `previewPortion()`

### Añadir: suplementos extra y batido con previsión de proteína

- L3062 `templates()`
- L3066 `renderExtra()`
- L3077 `updateExtra(reset=true)`
- L3089 `addExtra(id,amount)`
- L3105 `shakePreview()`
- L3106 `renderPresets()`

### Contexto Peat al tocar un gráfico (educativo, no clínico)

- L3121 constante `LENS`
- L3127 `lensKey(key)`
- L3128 `lensHTML(key)`
- L3132 `appendLens(key)`
- L3141 `weekDates()`

### IA en la página: conexión directa o por servidor

- L3151 constante `MEAL_WORD`
- L3152 `mealOfWord(w)`
- L3153 `mealFromText(raw,fallback)`
- L3157 `canonMeal(v,fallback)`
- L3165 `localMeal(raw,meal)`
- L3171 constante `AI_FALLBACK`
- L3172 constante `GEMINI_DEFAULTS`
- L3173 constante `GROQ_DEFAULTS`
- L3174 `aiTaskProfile(task,hasImg=false)`
- L3182 `geminiThinkLevel(model,want)`
- L3188 `supportsGeminiTemp(model)`
- L3189 `readSSE(res,onEvent)`
- L3208 `applyAIConfig(raw)`
- L3234 `aiError(msg,extra={})` — Si el modelo elegido tarda o falla (tiempo, 429, 5xx, 404), se reintenta solo con AI_FALLBACK.
- L3235 `callGemini(model,key,prompt,img,signal,opts={})`
- L3281 constante `AI_PROVIDERS` — Proveedores de IA: Gemini (gratis), Groq (gratis), ChatGPT, Claude, OpenRouter, cualquier API compatible con OpenAI, o servidor propio.
- L3289 `aiProv(m=$('ai-mode')`
- L3290 `aiBase(mode)`
- L3299 `chatHeaders(mode,key)`
- L3306 `callChat(mode,model,key,prompt,img,signal,opts={})` — ChatGPT, Claude, Groq, OpenRouter y APIs compatibles. Mismo contrato que callGemini: devuelve texto o lanza aiError (retry si merece reintento).
- L3360 `listModels(mode,key)` — Lista de modelos de la cuenta (para elegir uno sin saber su nombre exacto).
- L3375 constante `OLD_GEMINI_RE`
- L3376 constante `MODEL_PREF`
- L3377 `pickModel(ids,mode=$('ai-mode')`
- L3391 `ensureModel(st)`
- L3407 `syncProvider()`
- L3426 `requestAI(prompt,img,signal,modelOverride='',onStep=null,opts={})`
- L3463 constante `AI_PREF`
- L3464 `aiConnected()`
- L3465 `syncAI()`
- L3467 `saveAIPrefs()`
- L3468 `loadAIPrefs()`
- L3469 `openAISetup()`
- L3476 `upgradeTo16(s,o)`

### Semana: totales, 25 micros, ratios, mapa por día

- L3483 constante `MACROS`
- L3485 `cleanGoals(o,fallback)`
- L3490 `cleanCompare(o={})`
- L3494 `snapshotDay(d,reference='saved')`
- L3499 `upgradeTo17(s,o)`
- L3504 `entriesFor(d,source=weekSource)`
- L3508 `dayRow(dt,source=weekSource)`
- L3512 `goalsFor(dt)`
- L3518 `metricValue(r,key)`
- L3524 `targetOf(dt,key)`
- L3528 `weekSummary()`
- L3532 `aggregate(key,summary=weekSummary()`
- L3536 `tone(pct,mode='macro')`
- L3543 `pctText(a)`
- L3544 `weekProgress(a,color)`
- L3545 `renderWeekMicros(s)`
- L3557 `ratioAggregate(s,num,den)`
- L3561 `renderWeekRatios(s)`
- L3567 `renderWeekTable(s)`
- L3568 `weeklyDetail(key,oneDate=null)`
- L3577 `weekRatioDetail(key)`
- L3585 `shiftMonth(n)` — Calendar: compare explicit personal goals, never classify health or infer unrecorded days.
- L3591 `openDay(dt)`
- L3629 `withDayGoals(fn)`
- L3634 `renderMicros()`
- L3635 `nutrientDetail(key)`
- L3636 `editTargets()`
- L3637 `revealSection(id)`

### Semana: resumen rápido y tendencia de ocho semanas

- L3647 `summaryFor(start)`
- L3651 `ringSVG(pct,color,marker)`
- L3653 `trendData()` — Vista rápida de la semana: 4 anillos de macros, micros y ratios, y una tira de 7 días con colores.
- L3657 `renderTrends()`

### Semana y calendario (v34): 4 preguntas claras + calendario con tendencia

- L3674 constante `MACRO4` — 1 ¿Cómo voy? (media diaria frente a tu meta) · 2 Día a día · 3 Lo que más falta · 4 Tendencia. Luego el calendario.
- L3675 `macroTone(p)`
- L3676 `dayMacroPct(dt,k)`
- L3677 `renderWeekly()`
- L3700 `weekDetail(dt,picked)`
- L3708 `dayCard(dt)` — Ficha rápida de un día: 4 barras de macros + ratios en palabras. Se usa en Semana y en Calendario.
- L3718 `monthStats(month,key)` — Estadística de un mes para una métrica: % diario frente a la meta y media.
- L3724 `sparkline(pts)`
- L3730 `renderCalendar()`
- L3747 constante `MEALS` — One message can describe multiple meals; all-or-nothing import, no forced single meal.
- L3748 `splitMeals(raw)`
- L3758 `localDay(raw,fallback)`
- L3765 `askUnitWeightAI(foodName)`
- L3775 `promptUnitWeight(foodId,count,meal)`
- L3791 `analyzeDay(usePhoto=false)`

### Gimnasio: importación del CSV de cualquier app (Hevy, Strong, Fitbod, FitNotes…), sesiones y análisis IA

- L3851 `parseCsv(text)`
- L3866 `hevyDate(value,format='auto')`
- L3883 constante `MAP` — Columnas que se reconocen solas (Hevy, Strong, Fitbod, FitNotes, Jefit y CSV genéricos en inglés o español). El orden marca la prioridad.
- L3898 constante `GYM_APPS`
- L3900 `gymSig(headers)`
- L3901 `gymApp(headers)`
- L3902 `hevyMapping()`
- L3903 `gymSaved()`
- L3904 `renderMapping(parsed)`
- L3921 `optionalNum(v,min=0,max=1e7)`
- L3926 `durSec(v)` — Segundos a partir de «45», «1:30», «01:02:03» o «1h 5m 3s».
- L3933 `buildHevy(parsed,map)`
- L3967 `cleanWorkout(s)`
- L3974 `formatGymAI(txt)`
- L3985 `analyzeGym()`

### Gimnasio: progresión por peso y repeticiones, buscador y gráficos interactivos

- L4010 constante `GP` — Lee state.workouts18 (formato existente). No modifica los entrenamientos salvo «Eliminar sesión».
- L4011 constante `GP_ALIAS`
- L4021 `gpNorm(s)`
- L4022 `gpKey(name)`
- L4026 `gpF(n,d=0)`
- L4027 `gpDate(d,opt)`
- L4028 `gpMonday(d)`
- L4029 constante `GP_GROUPS`
- L4044 constante `GP_COLORS`
- L4045 `gpGroup(name)`
- L4046 `gpWorkSets(s)`
- L4048 `gpModel()`
- L4076 `gpSessionMetrics(e,sets)`
- L4091 constante `GP_METRICS`
- L4096 `gpMetricsFor(e)`
- L4097 `gpRangeHist(e)`
- L4098 `gpPRs(model)`
- L4121 `gpStatus(e)`
- L4139 `gpNext(e)`
- L4147 `gpChart(e)`
- L4175 `gpPointDetail(e)`
- L4181 `gpRepTable(e)`
- L4188 `gpKpis(model)`
- L4197 `gpWeekData(model,w)` — Datos de una semana de gimnasio (series por músculo y sesiones).
- L4202 `gpWeekLabel(w,short)`
- L4203 `gpWeekly(model)`
- L4222 `gpMuscles(model)`
- L4230 `gpHeat(model)` — v69: «Constancia» — mapa de días entrenados (como antes), con días de la semana, meses, intensidad y detalle al tocar.
- L4250 `gpExList(model)`
- L4257 `gpExDetail(model)`
- L4270 `gpDayFood(dt)`
- L4271 `gpNutrition(model)`
- L4278 `gpRecentPRs(model)`
- L4282 `gpSessions(model)`
- L4288 `gpSessionModal(id)`
- L4299 `gpWeekModal(w)`
- L4306 `gpSelect(key)`
- L4307 `gpClick(e)`
- L4324 `renderGym()`
- L4348 `upgradeTo19(s,o)` — v26: calcio 1.500 → 2.000 mg (Peat/Dinkov) solo donde seguía el valor antiguo por defecto; el pasado no se toca.
- L4357 `upgradeTo20(s,o)` — v27: azúcar con micros a 0, fichas USDA para las vacías, sin campos de día que no se usan.
- L4363 `upgradeTo18(s,o)`

### Herramientas de uso diario: menú Más, comidas de un vistazo, buscador, repetir comida, rápidos, copias

- L4388 `openMoreMenu()` — Menú «Más»: todo lo que no está en la barra, en botones grandes al alcance del pulgar.
- L4392 `showHelp()`
- L4396 constante `BACKUP_KEY` — Copias JSON: una sola función para todos los botones.
- L4398 `markBackup()`
- L4402 `exportJSON()`
- L4407 `drawBackupReminder()`
- L4419 `applyDensity()`
- L4431 `syncDayComplete()`
- L4434 `drawMeals()` — Comidas del día de un vistazo.
- L4442 `filterLog()` — Buscador de Registro.
- L4455 `clampNotes()` — Textos largos: dos líneas y «ver más».
- L4461 `recentFoods()`
- L4466 `quickChip(e,fav)`
- L4484 `drawQuickFoods()`
- L4513 `syncAddTools()` — Botones de «¿Qué has comido?»: un panel abierto cada vez.
- L4517 `toggleAddPanel(id)`
- L4530 `extractBiopeat(raw)` — Pegar la respuesta de Gemini: localiza el bloque BIOPEAT o el JSON dentro del texto.
- L4541 `pasteMessage(text,ok)`
- L4549 `copyGoals(s,o)` — Copia las metas globales guardadas (antes de v33 se perdían al recargar).
- L4560 `upgradeTo23(s,o)` — Ahora: vuelve al plan por defecto (145P/75G entreno, 130P/65G descanso), Ca:P 1,20, PUFA 4 g, C:P 3, y referencias de ratio en cada día.
- L4571 `upgradeTo25(s,o)` — Se repara con la ficha HSN (1,5 g de polvo = 165 mg de magnesio, es decir 110 mg por gramo), en la pauta y en los días guardados.
- L4577 `upgradeTo27(s,o)`
- L4594 `migrate(o)`

### Guardado: no se almacenan días que solo contienen la pauta automática sin cambios

- L4616 `storableState()`

### Render único: actualiza toda la página

- L4625 `nearView(el)`
- L4627 `flushLazy(force='')` — Semana y Gimnasio son las partes más pesadas: se repintan cuando están cerca de la pantalla o al ir a ellas.
- L4632 `scheduleLazyRender()`
- L4636 `render()`

### v58: referencias oficiales para comparar (adultos 19-50 años)

- L4673 constante `REF_NAMES` — Solo sirven para comparar: no cambian tus metas. B1 y B3 de la EFSA van por energía; aquí se usan para unas 2.400 kcal (hombre) y 2.000 kcal (mujer).
- L4674 constante `REF_TABLE`
- L4681 `refTargets(mode)`
- L4682 `syncMicroMode()`
- L4695 `mealByHour(h=new Date()`
- L4702 `syncMealByHour()`

### v43: restaurar copia con resumen, compartir copia, aviso de versión nueva y sin conexión

- L4713 `dataSummary(s)`
- L4717 `confirmImport(next,name)`
- L4724 `shareOrDownload(name,text,type)` — En el móvil abre «Compartir» (WhatsApp, Drive, correo…); en el ordenador descarga el archivo.
- L4730 `checkUpdate()`
- L4735 `showUpdate(v)`

### v50: «¿Qué me falta?» de Semana

- L4751 constante `GAP_PREFER`
- L4752 constante `GAP_SKIP`
- L4753 constante `GAP_UNIT`
- L4754 `gapQty(f,x)`
- L4755 `gapFoods(key,gap,ctx)`
- L4774 `weekSources(key,sum)`
- L4780 `gapRows(sum)` — Estado de cada micro esta semana: media diaria frente a su zona (con un 10 % de margen en lo que falta).
- L4793 `gapRow(x,open,meal,sum,ctx)`
- L4809 `renderGaps(sum,s)`

### Perfiles: sexo, objetivo, semana, comidas habituales y asistente

- L4834 `getSex(s=state)` — «v54» es solo el nombre histórico de la clave guardada: no se renombra.
- L4835 `isFemale(s=state)`
- L4836 `sexLabel(s=state)`
- L4837 `sexBadge(sex)`
- L4839 constante `OPT_BASE` — Cambios por sexo sobre la tabla OPT (mismo formato). Solo se cambia lo que tiene fuente; el resto es igual para los dos.
- L4840 constante `OPT_FEMALE`
- L4851 constante `NEW_PROFILE_MICRO` — Metas de partida de un perfil nuevo. Mujer: hierro, zinc y magnesio de las fuentes de arriba; A (1.500 µg = 5.000 UI) y D (50 µg = 2.000 UI) mantienen A:D en zona verde (2,5:1).
- L4852 `applySexOpt(sex)`
- L4854 `femaleWhy(key)` — Equilibrios del día: frase extra para mujer, con su fuente.
- L4859 `cleanPreset(p,fb)`
- L4863 `dayNamesFor(types)`
- L4865 `cleanV54(v,sex)` — Limpia los ajustes del perfil guardados. Sin datos (copias antiguas) se usan los de un perfil nuevo.
- L4875 `upgradeTo26(s,o)` — Si el perfil lo usaba, sus cifras pasan a sus metas guardadas (entreno/descanso) y la energía se calcula igual que antes.
- L4883 `profV()`
- L4884 `isTrainDay(i)`
- L4885 `activityName(i)`
- L4886 `dayFaf(i)`
- L4887 `presetDesc(cfg,shake)`
- L4891 `profileDescription()`
- L4899 constante `WIZ_STEPS` — Un único borrador «wiz». Se pinta dentro de la ventana normal (modal) y se repinta sin perder la posición.
- L4901 `wizCatalog()`
- L4902 `wizOpen(opts={})`
- L4918 `wizTitle()`
- L4919 `wizPaint(sameStep=true)`
- L4928 `wizSync()`
- L4947 `wizFoodOptions()`
- L4950 `wizPresetSummary(cfg,whey)`
- L4955 `wizPresetHTML(kind)`
- L4963 `wizPreview()`
- L4974 `wizLiveHTML()`
- L4978 `wizHTML()`
- L5025 `isStandalonePWA()`
- L5026 `isInAppWebview()`
- L5027 `isBraveBrowser()`
- L5028 `syncInstallButtons()`
- L5034 `buildTransferUrl()`
- L5049 `triggerPWAInstall()`
- L5084 `wizCommit()`
- L5135 `showPostWizInstallBanner(name)`

### v56: app pública — sugerencias de suplementos, guía de uso, centro «Más», buzón de sugerencias y gestos de una mano

- L5197 constante `ALL_DAYS` — No son recomendaciones médicas: el usuario elige y ajusta la dosis a su etiqueta. También puede añadir cualquier otro a mano.
- L5198 constante `SUPP_CATALOG`
- L5223 constante `PEAT_BASIC` — «Lo básico de Peat» al crear un perfil: comidas habituales y suplementos que suele recomendar su entorno (se pueden quitar en el paso 4).
- L5224 constante `PEAT_BREAKFAST`
- L5225 constante `PEAT_SHAKE`
- L5227 constante `WIZ_HELP` — Ayuda corta que sale arriba de cada paso del asistente.
- L5234 `benfoUser()`
- L5236 constante `ICON` — Iconos de línea propios (se ven igual en todos los móviles, a diferencia de los emojis).
- L5252 `ico(n)`
- L5254 constante `TOUR` — ----- Guía de uso (sale al terminar el asistente y siempre en Más → Guía de uso) -----
- L5263 `showTour(i=0)`
- L5275 constante `HUB` — ----- Centro «Más»: todo a un toque del pulgar -----
- L5276 `hubAction(v)`
- L5284 constante `FB_CATS` — Envíos anónimos directos al buzón de BioPeat (sin cuentas ni datos personales).
- L5286 `openFeedback()`
- L5290 `feedbackData()`
- L5297 `feedbackText()`
- L5298 `sendFeedback()`
- L5318 `shareFeedback()`
- L5335 `bindSheetSwipe()` — Deslizar la ventana hacia abajo desde su cabecera la cierra.
- L5342 `bindDateSwipe()` — Deslizar el recuadro de la fecha a izquierda o derecha cambia de día.

### v59: traducciones al inglés (una por línea; el texto en español con # en lugar de las cifras)

- L5350 constante `I18N_EN`

### v59: idioma (español / inglés)

- L5355 constante `NUM_RE` — Para un texto nuevo: añade su línea a I18N_EN (está justo encima). Lo que no esté en la tabla se queda en español.
- L5356 constante `WD_EN`
- L5357 `trOne(s)`
- L5365 constante `TR_VERB` — Plantillas para etiquetas con un nombre dentro («Editar Leche entera»). Solo se usan si el nombre se traduce o en atributos (aria-label…).
- L5366 constante `ES_FOOD_GYM`
- L5403 `trFood(s)`
- L5415 constante `TR_TPL`
- L5456 `trLower(s)`
- L5457 `trTpl(s,attr)`
- L5458 constante `FOOD_SEL`
- L5459 `trText(s,attr=false)`
- L5469 `trNode(n)`
- L5488 `trEl(el)`
- L5501 `trTree(root)`
- L5510 `untrTree(root)` — Vuelve al español sin recargar: restaura los textos originales guardados.
- L5524 `flushTr()`
- L5525 `syncTrObserver()`
- L5530 `loadEnDict()`
- L5542 `setLang(l,quiet)`
- L5557 `langPickerHTML()`

### v59: estadísticas sin cookies (GoatCounter + Worker agregados), solo en la web publicada

- L5566 constante `GC_CODE`
- L5567 `pingAnalytics(extra={})`
- L5583 `startStats()`

### v59: mudanza de datos a otra dirección web (por ejemplo, un dominio propio)

- L5595 constante `MOVE_TAG` — Los datos viven en el navegador y van ligados a la dirección. Esto los empaqueta, comprimidos, en el enlace de la nueva dirección.
- L5596 `packMove()`
- L5604 `unpackMove(code)`
- L5615 `moveData()`
- L5625 `takeMoveCode()` — Se lee y se quita del enlace al arrancar (antes de abrir ninguna ventana, para que «Atrás» no lo devuelva).
- L5631 `checkMove(code)`
- L5650 `aiFrameworkLines()` — v69: marco de referencia del informe para IA. Así cualquier IA, aunque no conozca la app ni al usuario, sabe con qué comparar.

### Arranque

