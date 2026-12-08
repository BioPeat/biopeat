# MAPA DEL CÓDIGO · BioPeat v87 (revisión de datos 27)

Generado con `python tools/mapa.py`. No lo edites a mano. Las líneas son orientativas: busca siempre por nombre.

Arquitectura modular: `index.html` (65 KB), `assets/styles.css`, `assets/data.js`, `assets/app.js` (514 KB) y `assets/i18n-en.js`.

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
- L1840 `cloudPush(opts={})`
- L1886 `scheduleCloudPush()`
- L1892 `scheduleAutoCloudPull(delayMs=120)`
- L1908 `saveSyncToPassMgr()`
- L1915 `trySilentPassMgrRecovery()`
- L1925 `extractSyncKeyInput(val)`
- L1931 `applySyncKey(rawKey,opts={})`
- L1952 `takeSyncCode()`
- L1963 `renderCloudStatus()`
- L1986 `buildMagicSyncUrl()`
- L1993 `openMagicSyncModal()`
- L2002 `shareMagicSyncLink()`
- L2009 `copyMagicSyncLink()`
- L2014 `openCloudLinkModal()`
- L2017 `deleteCloudBackup(confirmed=false)`
- L2054 `mirrorToIDB(raw,profRaw)`
- L2057 `storageStatus()`
- L2064 `idbReadWrite(mode,value,key='current')`
- L2065 `openDB()`
- L2067 `flushDeferredSave()`
- L2077 `save(skipCloud=false)`

### Eventos generales: añadir con un toque, editar, eliminar

- L2106 `setQuantity(id,value,msg='Cantidad actualizada')`
- L2110 `niceStep(v)`
- L2111 `stepQuantity(id,dir)`
- L2165 `renderAppInfo(force=false)`
- L2197 `init()`
- L2233 `upgradeTo11(s,o)` — Revisión 11 (antigua): solo marca la revisión. La corrección de la pauta de entonces ya está en los datos.

### Navegación: una sola página; la barra inferior solo desplaza

- L2235 `setNav(v)`
- L2240 `go(v,focus)`
- L2251 constante `THEME_KEY`
- L2252 constante `SUN_SVG`
- L2253 constante `MOON_SVG`
- L2255 `syncThemeUI()`
- L2269 `toggleTheme()`
- L2279 `syncLogoTheme()`
- L2288 `applyMenuBtnState()`
- L2312 `syncDatePill()`
- L2324 `clampBtnPos(el,x,y)`
- L2334 `bindDraggableBtn(el,storeKey)`
- L2395 `bindDrawerGestures()`
- L2433 `animateValue(el,to,suffix='%',digits=0)`
- L2442 `tick(now)`
- L2445 `macroCard(key,name,color)`
- L2446 `renderToday()`
- L2470 `renderBio()`
- L2495 `kindTag(k)`

### Recomendación del día: ideas sencillas con lo que hay en casa y lo que sueles comer; IA opcional

- L2497 constante `HOME`
- L2499 `coachCandidates()`
- L2505 `coachIdeas(t,g,ref,meal)`
- L2524 `coachQuickAdd(key)`
- L2532 `renderCoach()`
- L2554 `coachPrompt()`
- L2563 `nutrientDetailStandard(key)`
- L2578 `updateMacroPreview()`

### Hoy: anillos de macros, ratios, micros (B1 = benfotiamina aparte)

- L2584 `upgradeTo12(s,o)`
- L2589 `benfotiamineTotals(entries=effectiveEntries()`
- L2598 `dayActive(d)` — Un día cuenta si tiene comidas o alguna toma real (manual o confirmada). Los días sin registro restan: el depósito se vacía.
- L2600 `rollingMicro(key,dt=date,source='all')` — Depósito de 7 días que termina en dt: suma de lo ingerido / (7 × meta). Cada día nuevo entra y el más antiguo sale.
- L2612 `microStat(m,t=totals()`
- L2617 `metric(m,t=totals()`

### Equilibrio del día: 5 ratios explicados en lenguaje sencillo, con el porqué y cómo llegar

- L2624 constante `RATIO_NAMES` — solver: {num,den,target} → busca cuánto de un alimento hace que num/den alcance target (mantener ≥ target).
- L2625 `ratioInfo(key,t=totals()`
- L2664 `ratioFixes(info,t=totals()` — Alimentos de tu despensa que llevan el ratio a la meta, con la cantidad exacta (ración razonable).
- L2681 constante `RATIO_ENDS`
- L2683 `ratioZones(i)` — v68: cada equilibrio tiene una zona «aceptable» (ni verde ni mala) y su meta visible en la tarjeta.
- L2691 `ratioTone(i)`
- L2696 constante `NEAR_HEAD`
- L2697 `ratioBar(i,big=false)`
- L2706 `ratioNeedBase(i,t=totals()` — v44: qué te falta (o te sobra) en cada equilibrio, con la cantidad que cambia el resultado.
- L2724 `needHTML(i,t)`
- L2725 `ratioNeed(i,t=totals()`
- L2729 `adBalance(t=totals()`
- L2756 `zncuSuppKey()`
- L2757 `zncuSuppCfg()`
- L2779 `zncuDoseLabel(zn,cu)`
- L2782 `hasZncuSupp(d=day()`
- L2787 `toggleZncuSupp()`
- L2807 `openZncuConfig()`
- L2813 `renderRatios()`
- L2824 `ratioDetail(key)`
- L2841 `microCardHTML(m,x,personal)` — Tarjeta de un nutriente: cifra, barra con tu zona ideal en verde y una línea con la zona y de dónde sale.
- L2858 `renderMicrosForDay()` — Tus nutrientes en 3 bloques: Escudo Peat (límites), Diarios y Tanques (depósito 7 días). Respeta el filtro elegido.
- L2873 `renderMicroMap(t=totals()`
- L2886 `nutrientDetailForDay(key)`
- L2891 `editTargetsForm()`
- L2901 `mealData()`
- L2906 `renderMealSegments()`
- L2914 `mealDetail(index)`

### Registro: origen de la energía, tipos de grasa y «probar una ración»

- L2949 constante `FAT_KEYS`
- L2951 `fatData(entries=effectiveEntries()`
- L2957 `energyData(entries=effectiveEntries()`
- L2961 `segmentedBar(items,total,attr)`
- L2965 `renderMealChart()`
- L2970 `renderFat()`
- L2978 `fatDetail(key)`
- L2983 `energyDetail(key)`
- L2990 `portionCandidates(q='')`
- L2995 `openPortion()`
- L3008 `previewPortion()`

### Añadir: suplementos extra y batido con previsión de proteína

- L3023 `templates()`
- L3027 `renderExtra()`
- L3038 `updateExtra(reset=true)`
- L3050 `addExtra(id,amount)`
- L3066 `shakePreview()`
- L3067 `renderPresets()`

### Contexto Peat al tocar un gráfico (educativo, no clínico)

- L3082 constante `LENS`
- L3088 `lensKey(key)`
- L3089 `lensHTML(key)`
- L3093 `appendLens(key)`
- L3102 `weekDates()`

### IA en la página: conexión directa o por servidor

- L3112 constante `MEAL_WORD`
- L3113 `mealOfWord(w)`
- L3114 `mealFromText(raw,fallback)`
- L3118 `canonMeal(v,fallback)`
- L3126 `localMeal(raw,meal)`
- L3132 constante `AI_FALLBACK`
- L3133 constante `GEMINI_DEFAULTS`
- L3134 constante `GROQ_DEFAULTS`
- L3135 `aiTaskProfile(task,hasImg=false)`
- L3143 `geminiThinkLevel(model,want)`
- L3149 `supportsGeminiTemp(model)`
- L3150 `readSSE(res,onEvent)`
- L3169 `applyAIConfig(raw)`
- L3195 `aiError(msg,extra={})` — Si el modelo elegido tarda o falla (tiempo, 429, 5xx, 404), se reintenta solo con AI_FALLBACK.
- L3196 `callGemini(model,key,prompt,img,signal,opts={})`
- L3242 constante `AI_PROVIDERS` — Proveedores de IA: Gemini (gratis), Groq (gratis), ChatGPT, Claude, OpenRouter, cualquier API compatible con OpenAI, o servidor propio.
- L3250 `aiProv(m=$('ai-mode')`
- L3251 `aiBase(mode)`
- L3260 `chatHeaders(mode,key)`
- L3267 `callChat(mode,model,key,prompt,img,signal,opts={})` — ChatGPT, Claude, Groq, OpenRouter y APIs compatibles. Mismo contrato que callGemini: devuelve texto o lanza aiError (retry si merece reintento).
- L3321 `listModels(mode,key)` — Lista de modelos de la cuenta (para elegir uno sin saber su nombre exacto).
- L3336 constante `OLD_GEMINI_RE`
- L3337 constante `MODEL_PREF`
- L3338 `pickModel(ids,mode=$('ai-mode')`
- L3352 `ensureModel(st)`
- L3368 `syncProvider()`
- L3387 `requestAI(prompt,img,signal,modelOverride='',onStep=null,opts={})`
- L3424 constante `AI_PREF`
- L3425 `aiConnected()`
- L3426 `syncAI()`
- L3428 `saveAIPrefs()`
- L3429 `loadAIPrefs()`
- L3430 `openAISetup()`
- L3437 `upgradeTo16(s,o)`

### Semana: totales, 25 micros, ratios, mapa por día

- L3444 constante `MACROS`
- L3446 `cleanGoals(o,fallback)`
- L3451 `cleanCompare(o={})`
- L3455 `snapshotDay(d,reference='saved')`
- L3460 `upgradeTo17(s,o)`
- L3465 `entriesFor(d,source=weekSource)`
- L3469 `dayRow(dt,source=weekSource)`
- L3473 `goalsFor(dt)`
- L3479 `metricValue(r,key)`
- L3485 `targetOf(dt,key)`
- L3489 `weekSummary()`
- L3493 `aggregate(key,summary=weekSummary()`
- L3497 `tone(pct,mode='macro')`
- L3504 `pctText(a)`
- L3505 `weekProgress(a,color)`
- L3506 `renderWeekMicros(s)`
- L3518 `ratioAggregate(s,num,den)`
- L3522 `renderWeekRatios(s)`
- L3528 `renderWeekTable(s)`
- L3529 `weeklyDetail(key,oneDate=null)`
- L3538 `weekRatioDetail(key)`
- L3546 `shiftMonth(n)` — Calendar: compare explicit personal goals, never classify health or infer unrecorded days.
- L3552 `openDay(dt)`
- L3590 `withDayGoals(fn)`
- L3595 `renderMicros()`
- L3596 `nutrientDetail(key)`
- L3597 `editTargets()`
- L3598 `revealSection(id)`

### Semana: resumen rápido y tendencia de ocho semanas

- L3608 `summaryFor(start)`
- L3612 `ringSVG(pct,color,marker)`
- L3614 `trendData()` — Vista rápida de la semana: 4 anillos de macros, micros y ratios, y una tira de 7 días con colores.
- L3618 `renderTrends()`

### Semana y calendario (v34): 4 preguntas claras + calendario con tendencia

- L3635 constante `MACRO4` — 1 ¿Cómo voy? (media diaria frente a tu meta) · 2 Día a día · 3 Lo que más falta · 4 Tendencia. Luego el calendario.
- L3636 `macroTone(p)`
- L3637 `dayMacroPct(dt,k)`
- L3638 `renderWeekly()`
- L3661 `weekDetail(dt,picked)`
- L3669 `dayCard(dt)` — Ficha rápida de un día: 4 barras de macros + ratios en palabras. Se usa en Semana y en Calendario.
- L3679 `monthStats(month,key)` — Estadística de un mes para una métrica: % diario frente a la meta y media.
- L3685 `sparkline(pts)`
- L3691 `renderCalendar()`
- L3708 constante `MEALS` — One message can describe multiple meals; all-or-nothing import, no forced single meal.
- L3709 `splitMeals(raw)`
- L3719 `localDay(raw,fallback)`
- L3726 `askUnitWeightAI(foodName)`
- L3736 `promptUnitWeight(foodId,count,meal)`
- L3752 `analyzeDay(usePhoto=false)`

### Gimnasio: importación del CSV de cualquier app (Hevy, Strong, Fitbod, FitNotes…), sesiones y análisis IA

- L3812 `parseCsv(text)`
- L3827 `hevyDate(value,format='auto')`
- L3844 constante `MAP` — Columnas que se reconocen solas (Hevy, Strong, Fitbod, FitNotes, Jefit y CSV genéricos en inglés o español). El orden marca la prioridad.
- L3859 constante `GYM_APPS`
- L3861 `gymSig(headers)`
- L3862 `gymApp(headers)`
- L3863 `hevyMapping()`
- L3864 `gymSaved()`
- L3865 `renderMapping(parsed)`
- L3882 `optionalNum(v,min=0,max=1e7)`
- L3887 `durSec(v)` — Segundos a partir de «45», «1:30», «01:02:03» o «1h 5m 3s».
- L3894 `buildHevy(parsed,map)`
- L3928 `cleanWorkout(s)`
- L3935 `formatGymAI(txt)`
- L3946 `analyzeGym()`

### Gimnasio: progresión por peso y repeticiones, buscador y gráficos interactivos

- L3971 constante `GP` — Lee state.workouts18 (formato existente). No modifica los entrenamientos salvo «Eliminar sesión».
- L3972 constante `GP_ALIAS`
- L3982 `gpNorm(s)`
- L3983 `gpKey(name)`
- L3987 `gpF(n,d=0)`
- L3988 `gpDate(d,opt)`
- L3989 `gpMonday(d)`
- L3990 constante `GP_GROUPS`
- L4005 constante `GP_COLORS`
- L4006 `gpGroup(name)`
- L4007 `gpWorkSets(s)`
- L4009 `gpModel()`
- L4037 `gpSessionMetrics(e,sets)`
- L4052 constante `GP_METRICS`
- L4057 `gpMetricsFor(e)`
- L4058 `gpRangeHist(e)`
- L4059 `gpPRs(model)`
- L4082 `gpStatus(e)`
- L4100 `gpNext(e)`
- L4108 `gpChart(e)`
- L4136 `gpPointDetail(e)`
- L4142 `gpRepTable(e)`
- L4149 `gpKpis(model)`
- L4158 `gpWeekData(model,w)` — Datos de una semana de gimnasio (series por músculo y sesiones).
- L4163 `gpWeekLabel(w,short)`
- L4164 `gpWeekly(model)`
- L4183 `gpMuscles(model)`
- L4191 `gpHeat(model)` — v69: «Constancia» — mapa de días entrenados (como antes), con días de la semana, meses, intensidad y detalle al tocar.
- L4211 `gpExList(model)`
- L4218 `gpExDetail(model)`
- L4231 `gpDayFood(dt)`
- L4232 `gpNutrition(model)`
- L4239 `gpRecentPRs(model)`
- L4243 `gpSessions(model)`
- L4249 `gpSessionModal(id)`
- L4260 `gpWeekModal(w)`
- L4267 `gpSelect(key)`
- L4268 `gpClick(e)`
- L4285 `renderGym()`
- L4309 `upgradeTo19(s,o)` — v26: calcio 1.500 → 2.000 mg (Peat/Dinkov) solo donde seguía el valor antiguo por defecto; el pasado no se toca.
- L4318 `upgradeTo20(s,o)` — v27: azúcar con micros a 0, fichas USDA para las vacías, sin campos de día que no se usan.
- L4324 `upgradeTo18(s,o)`

### Herramientas de uso diario: menú Más, comidas de un vistazo, buscador, repetir comida, rápidos, copias

- L4349 `openMoreMenu()` — Menú «Más»: todo lo que no está en la barra, en botones grandes al alcance del pulgar.
- L4353 `showHelp()`
- L4357 constante `BACKUP_KEY` — Copias JSON: una sola función para todos los botones.
- L4359 `markBackup()`
- L4363 `exportJSON()`
- L4368 `drawBackupReminder()`
- L4380 `applyDensity()`
- L4392 `syncDayComplete()`
- L4395 `drawMeals()` — Comidas del día de un vistazo.
- L4403 `filterLog()` — Buscador de Registro.
- L4416 `clampNotes()` — Textos largos: dos líneas y «ver más».
- L4422 `recentFoods()`
- L4427 `quickChip(e,fav)`
- L4445 `drawQuickFoods()`
- L4474 `syncAddTools()` — Botones de «¿Qué has comido?»: un panel abierto cada vez.
- L4478 `toggleAddPanel(id)`
- L4491 `extractBiopeat(raw)` — Pegar la respuesta de Gemini: localiza el bloque BIOPEAT o el JSON dentro del texto.
- L4502 `pasteMessage(text,ok)`
- L4510 `copyGoals(s,o)` — Copia las metas globales guardadas (antes de v33 se perdían al recargar).
- L4521 `upgradeTo23(s,o)` — Ahora: vuelve al plan por defecto (145P/75G entreno, 130P/65G descanso), Ca:P 1,20, PUFA 4 g, C:P 3, y referencias de ratio en cada día.
- L4532 `upgradeTo25(s,o)` — Se repara con la ficha HSN (1,5 g de polvo = 165 mg de magnesio, es decir 110 mg por gramo), en la pauta y en los días guardados.
- L4538 `upgradeTo27(s,o)`
- L4555 `migrate(o)`

### Guardado: no se almacenan días que solo contienen la pauta automática sin cambios

- L4577 `storableState()`

### Render único: actualiza toda la página

- L4586 `nearView(el)`
- L4588 `flushLazy(force='')` — Semana y Gimnasio son las partes más pesadas: se repintan cuando están cerca de la pantalla o al ir a ellas.
- L4593 `scheduleLazyRender()`
- L4597 `render()`

### v58: referencias oficiales para comparar (adultos 19-50 años)

- L4634 constante `REF_NAMES` — Solo sirven para comparar: no cambian tus metas. B1 y B3 de la EFSA van por energía; aquí se usan para unas 2.400 kcal (hombre) y 2.000 kcal (mujer).
- L4635 constante `REF_TABLE`
- L4642 `refTargets(mode)`
- L4643 `syncMicroMode()`
- L4656 `mealByHour(h=new Date()`
- L4663 `syncMealByHour()`

### v43: restaurar copia con resumen, compartir copia, aviso de versión nueva y sin conexión

- L4674 `dataSummary(s)`
- L4678 `confirmImport(next,name)`
- L4685 `shareOrDownload(name,text,type)` — En el móvil abre «Compartir» (WhatsApp, Drive, correo…); en el ordenador descarga el archivo.
- L4691 `checkUpdate()`
- L4696 `showUpdate(v)`

### v50: «¿Qué me falta?» de Semana

- L4712 constante `GAP_PREFER`
- L4713 constante `GAP_SKIP`
- L4714 constante `GAP_UNIT`
- L4715 `gapQty(f,x)`
- L4716 `gapFoods(key,gap,ctx)`
- L4735 `weekSources(key,sum)`
- L4741 `gapRows(sum)` — Estado de cada micro esta semana: media diaria frente a su zona (con un 10 % de margen en lo que falta).
- L4754 `gapRow(x,open,meal,sum,ctx)`
- L4770 `renderGaps(sum,s)`

### Perfiles: sexo, objetivo, semana, comidas habituales y asistente

- L4795 `getSex(s=state)` — «v54» es solo el nombre histórico de la clave guardada: no se renombra.
- L4796 `isFemale(s=state)`
- L4797 `sexLabel(s=state)`
- L4798 `sexBadge(sex)`
- L4800 constante `OPT_BASE` — Cambios por sexo sobre la tabla OPT (mismo formato). Solo se cambia lo que tiene fuente; el resto es igual para los dos.
- L4801 constante `OPT_FEMALE`
- L4812 constante `NEW_PROFILE_MICRO` — Metas de partida de un perfil nuevo. Mujer: hierro, zinc y magnesio de las fuentes de arriba; A (1.500 µg = 5.000 UI) y D (50 µg = 2.000 UI) mantienen A:D en zona verde (2,5:1).
- L4813 `applySexOpt(sex)`
- L4815 `femaleWhy(key)` — Equilibrios del día: frase extra para mujer, con su fuente.
- L4820 `cleanPreset(p,fb)`
- L4824 `dayNamesFor(types)`
- L4826 `cleanV54(v,sex)` — Limpia los ajustes del perfil guardados. Sin datos (copias antiguas) se usan los de un perfil nuevo.
- L4836 `upgradeTo26(s,o)` — Si el perfil lo usaba, sus cifras pasan a sus metas guardadas (entreno/descanso) y la energía se calcula igual que antes.
- L4844 `profV()`
- L4845 `isTrainDay(i)`
- L4846 `activityName(i)`
- L4847 `dayFaf(i)`
- L4848 `presetDesc(cfg,shake)`
- L4852 `profileDescription()`
- L4860 constante `WIZ_STEPS` — Un único borrador «wiz». Se pinta dentro de la ventana normal (modal) y se repinta sin perder la posición.
- L4862 `wizCatalog()`
- L4863 `wizOpen(opts={})`
- L4879 `wizTitle()`
- L4880 `wizPaint(sameStep=true)`
- L4889 `wizSync()`
- L4908 `wizFoodOptions()`
- L4911 `wizPresetSummary(cfg,whey)`
- L4916 `wizPresetHTML(kind)`
- L4924 `wizPreview()`
- L4935 `wizLiveHTML()`
- L4939 `wizHTML()`
- L4986 `isStandalonePWA()`
- L4987 `isInAppWebview()`
- L4988 `isBraveBrowser()`
- L4989 `syncInstallButtons()`
- L4995 `buildTransferUrl()`
- L5010 `triggerPWAInstall()`
- L5045 `wizCommit()`
- L5096 `showPostWizInstallBanner(name)`

### v56: app pública — sugerencias de suplementos, guía de uso, centro «Más», buzón de sugerencias y gestos de una mano

- L5158 constante `ALL_DAYS` — No son recomendaciones médicas: el usuario elige y ajusta la dosis a su etiqueta. También puede añadir cualquier otro a mano.
- L5159 constante `SUPP_CATALOG`
- L5184 constante `PEAT_BASIC` — «Lo básico de Peat» al crear un perfil: comidas habituales y suplementos que suele recomendar su entorno (se pueden quitar en el paso 4).
- L5185 constante `PEAT_BREAKFAST`
- L5186 constante `PEAT_SHAKE`
- L5188 constante `WIZ_HELP` — Ayuda corta que sale arriba de cada paso del asistente.
- L5195 `benfoUser()`
- L5197 constante `ICON` — Iconos de línea propios (se ven igual en todos los móviles, a diferencia de los emojis).
- L5213 `ico(n)`
- L5215 constante `TOUR` — ----- Guía de uso (sale al terminar el asistente y siempre en Más → Guía de uso) -----
- L5224 `showTour(i=0)`
- L5236 constante `HUB` — ----- Centro «Más»: todo a un toque del pulgar -----
- L5237 `hubAction(v)`
- L5245 constante `FB_CATS` — Envíos anónimos directos al buzón de BioPeat (sin cuentas ni datos personales).
- L5247 `openFeedback()`
- L5251 `feedbackData()`
- L5258 `feedbackText()`
- L5259 `sendFeedback()`
- L5279 `shareFeedback()`
- L5296 `bindSheetSwipe()` — Deslizar la ventana hacia abajo desde su cabecera la cierra.
- L5303 `bindDateSwipe()` — Deslizar el recuadro de la fecha a izquierda o derecha cambia de día.

### v59: traducciones al inglés (una por línea; el texto en español con # en lugar de las cifras)

- L5311 constante `I18N_EN`

### v59: idioma (español / inglés)

- L5316 constante `NUM_RE` — Para un texto nuevo: añade su línea a I18N_EN (está justo encima). Lo que no esté en la tabla se queda en español.
- L5317 constante `WD_EN`
- L5318 `trOne(s)`
- L5326 constante `TR_VERB` — Plantillas para etiquetas con un nombre dentro («Editar Leche entera»). Solo se usan si el nombre se traduce o en atributos (aria-label…).
- L5327 constante `ES_FOOD_GYM`
- L5364 `trFood(s)`
- L5376 constante `TR_TPL`
- L5417 `trLower(s)`
- L5418 `trTpl(s,attr)`
- L5419 constante `FOOD_SEL`
- L5420 `trText(s,attr=false)`
- L5430 `trNode(n)`
- L5449 `trEl(el)`
- L5462 `trTree(root)`
- L5471 `untrTree(root)` — Vuelve al español sin recargar: restaura los textos originales guardados.
- L5485 `flushTr()`
- L5486 `syncTrObserver()`
- L5491 `loadEnDict()`
- L5503 `setLang(l,quiet)`
- L5518 `langPickerHTML()`

### v59: estadísticas sin cookies (GoatCounter + Worker agregados), solo en la web publicada

- L5527 constante `GC_CODE`
- L5528 `pingAnalytics(extra={})`
- L5544 `startStats()`

### v59: mudanza de datos a otra dirección web (por ejemplo, un dominio propio)

- L5556 constante `MOVE_TAG` — Los datos viven en el navegador y van ligados a la dirección. Esto los empaqueta, comprimidos, en el enlace de la nueva dirección.
- L5557 `packMove()`
- L5565 `unpackMove(code)`
- L5576 `moveData()`
- L5586 `takeMoveCode()` — Se lee y se quita del enlace al arrancar (antes de abrir ninguna ventana, para que «Atrás» no lo devuelva).
- L5592 `checkMove(code)`
- L5611 `aiFrameworkLines()` — v69: marco de referencia del informe para IA. Así cualquier IA, aunque no conozca la app ni al usuario, sabe con qué comparar.

### Arranque

