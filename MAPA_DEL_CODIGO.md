# MAPA DEL CÓDIGO · BioPeat v89 (revisión de datos 27)

Generado con `python tools/mapa.py`. No lo edites a mano. Las líneas son orientativas: busca siempre por nombre.

Arquitectura modular: `index.html` (65 KB), `assets/styles.css`, `assets/data.js`, `assets/app.js` (518 KB) y `assets/i18n-en.js`.

## Secciones de la página (id)

- `#view-today` — Resumen del dÃ­a
- `#day-coach`
- `#balance-card`
- `#view-add` — AÃ±adir comidas
- `#view-log` — Registro de comidas
- `#view-micros` — Micronutrientes
- `#view-supplements` — Suplementos y medicaciÃ³n
- `#weekly`
- `#exercise`
- `#view-settings` — Ajustes y copias

## JavaScript: bloques y funciones (en orden)

- L78 constante `REF_MAP` — Valores de referencia USDA FoodData Central por 100 g (aprox.). Revisa tu etiqueta si difiere.
- L79 constante `REF_CACHE`
- L81 `ensureRefIndex()`
- L88 `refNutrients(id)`
- L96 constante `STRIP_PREP_RE`
- L97 `findRef(text,strict=false)`
- L120 `refCatalogCompact()`
- L121 `fromRef(id,amount,meal,note='',srcText='')`
- L126 `optInfo(k,goal)`
- L133 `optState(k,v,goal)` — Estado de un valor frente a su zona: 'none' | 'low' | 'ok' | 'high' | 'ref'
- L141 `optLine(k,goal,unit)`
- L148 `optRefHTML(k,goal,unit)`
- L149 constante `FAF`
- L151 constante `LOC`
- L155 `number(v,min=0,max=1e6)`
- L161 `decimalInputs(root=document)`
- L162 `localDate(d=new Date()`
- L163 `validDate(s)`
- L168 `shift(s,n)`
- L176 `stripProto(o)`
- L183 `cleanBio(b)`
- L192 constante `CONTEXT` — Contexto libre de cada perfil (lo escribe el usuario en sus notas). Vacío por defecto.
- L194 constante `GOAL_TYPES` — Ajustes de perfil por defecto (se usan ya en defaults(), por eso van aquí arriba). Detalle en «Perfiles: sexo, objetivo…».
- L200 constante `DAY_TYPES`
- L201 constante `NEW_V54`
- L205 `defaults()` — Usuario nuevo: sin pauta, sin desayuno ni batido fijos y sin alimentos de marca; el asistente lo configura.
- L208 `bmr(w=state.profile.weight)` — Mifflin-St Jeor: +5 en hombre, -161 en mujer.
- L214 `targetFor(d)` — Prioridad: 1) ajuste manual de ese día (state.days[d].macroGoals) 2) metas globales (targetMode all/split) 3) plan por defecto.
- L239 `cleanNutrients(o,required=false)`
- L258 `cleanEntry(e)`
- L263 `cleanPlan(p)`
- L267 `planEntry(p)`
- L276 `seedPlan(d,whichDate)`
- L280 `ensureDay(d=date)`
- L287 `effectiveEntries(d=day()`
- L288 constante `SALTED_IDS`
- L289 constante `SWEET_RE`
- L290 `inferFatShares(e,txt=normalize((e?.name||'')`
- L308 `inferredNutrients(e)`
- L350 `totals(entries)`
- L362 `change(fn,message='Guardado')`
- L368 `afterPaint(fn)`
- L369 `queueSave(idle=false)`
- L376 `flushQueuedSave(hard=false)`
- L381 `undo()`
- L389 `toast(text,canUndo=false)`
- L397 constante `CLICK_HANDLERS` — Un solo listener de clic para toda la página; cada sección registra su manejador con onClick().
- L398 `onClick(fn)`
- L400 `attempt(fn)`
- L404 `modal(title,body)`
- L413 `modalRestore()`
- L423 `afterModal(fn)` — Cierra la ventana y espera a que el historial se asiente antes de desplazar la página.
- L424 `modalBack()`
- L425 `goDate(d)`
- L432 `renderHeader()`
- L445 `renderRows(entries)`
- L449 `entryValues(e)`
- L450 `renderLog()`
- L457 `fromFood(id,amount,meal)`
- L463 `pantryId(name)`
- L465 `rememberFood(e)` — Guarda en Mi despensa (por 100 g) un plato analizado por la IA, para reconocerlo después sin IA.
- L484 `addEntries(entries,message='Añadido',d=date,opts={})`
- L493 `recipe(kind)`
- L500 `summary(entries)`
- L504 `renderPresetInfo()`
- L517 `stripCode(raw)`
- L523 `sanitizeNutrients(o,grams=100,fallbackRefId='')`
- L556 `parseBIO(raw,meal=$('meal-select')`
- L568 `parseSmart(raw)`
- L572 constante `COUNT`
- L573 constante `UNIT_RE`
- L637 `offToNutrients(nut={},fallbackName='')` — Open Food Facts (gratis, sin clave, CORS nativo): consulta por código de barras o texto.
- L658 `lookupOFFBarcode(code,signal,ms=3200)`
- L674 `searchOFF(query,signal,ms=4500)`
- L693 `openProductSearch()`
- L732 `nutrientFields(n,prefix='n_')`
- L733 `readNutrients(form,prefix='n_')`
- L738 `editEntry(id)`
- L747 `editFood(id,pending=null)`
- L752 `usageStats(days=90)`
- L760 `renderFoods(forceList=false)`
- L772 `nutrientSources(key)`
- L779 constante `SUPP_SLOTS` — Tu pauta de hoy: checklist por momento del día. Marcar = toma confirmada; desmarcar = vuelve a prevista.
- L780 `suppSlot(meal)`
- L781 `renderSupps()`
- L796 `editPlan(id)`
- L803 `renderSettings()`

### IA y fotos: prompt BIOPEAT (ración completa; lo desconocido queda null, nunca 0)

- L824 `makePrompt(meal='Comida',note='')`
- L829 `pantryHint()` — Prompt específico de FOTO: un objeto por ingrediente, con tamaño estimado por referencias y tu despensa como base.
- L833 `pantryCompact()`
- L837 constante `MEAL_AI_SCHEMA`
- L878 `mealSystemPrompt(usePhoto)`
- L894 `hydrateAIItems(rawItems,fallback,usePhoto,aiModel,signal)`
- L943 `photoPrompt(meal,note)`
- L946 `resetPhoto()`
- L957 `openPhoto()`
- L963 `shrinkPhoto(file)`
- L966 `selectPhoto(file)`

### Datos: validación, migración de copias antiguas, almacenamiento y copias

- L992 `cleanDayGoals(g)` — Valida un ajuste manual de macros de un día: {p,f} y opcionalmente kcal.
- L999 `cleanFood(id,f)`
- L1006 `migrateBase(o)`
- L1026 `download(name,text,type)`
- L1035 `portable()`
- L1089 `syncAppIcons()`
- L1097 `downloadAppIcons()`
- L1134 constante `PROFILES_KEY`
- L1136 `ensureProfilesStore()`
- L1156 `resetProfileSessionUI()`
- L1163 `saveProfilesStore(st)`
- L1172 `syncCurrentProfileToStore(snapObj=null,immediate=true)`
- L1183 `activeProfileName()`
- L1187 `renderProfilesList()`
- L1229 `switchProfile(id)`
- L1251 `deleteProfileById(id)`
- L1276 `refreshDrawerSummary()`
- L1293 `toggleLeftDrawer(force)`
- L1308 `buildAIExportText(rangeOverride)`
- L1563 `copyAIExport()`
- L1577 `downloadAIExport()`
- L1586 `renderDrawerChat()`
- L1605 `buildDrawerChatContext()`
- L1644 `buildDrawerChatPrompt(question)`
- L1656 `askDrawerAI(rawQuestion)`
- L1745 constante `CLOUD_OFF_KEY`
- L1756 `bytesToB64(u8)`
- L1757 `b64ToBytes(s)`
- L1758 `bytesToB64Url(u8)`
- L1759 `sha256Hex(str)`
- L1760 `sha256Bytes(str)`
- L1761 `generateSyncKey()`
- L1762 `ensureSyncKey()`
- L1763 `mirrorSyncKey(k)`
- L1764 `deriveSyncCreds(keyStr)`
- L1770 `hasMeaningfulData()`
- L1777 `buildCloudBundle()`
- L1784 `encryptVaultPayload(obj,keyStr)`
- L1792 `readDecompressedText(bytes,maxBytes=10*1024*1024)`
- L1808 `decryptVaultPayload(resp,keyStr)`
- L1820 `bundleHash(bundle)`
- L1824 `applyCloudBundle(o,rev=1)`
- L1834 `cloudPull(keyStr,opts={})`
- L1854 `mergeCloudBundles(localB,remoteB)`
- L1878 `cloudPush(opts={})`
- L1940 `scheduleCloudPush()`
- L1946 `scheduleAutoCloudPull(delayMs=120)`
- L1962 `saveSyncToPassMgr()`
- L1969 `trySilentPassMgrRecovery()`
- L1979 `extractSyncKeyInput(val)`
- L1985 `applySyncKey(rawKey,opts={})`
- L2006 `takeSyncCode()`
- L2017 `renderCloudStatus()`
- L2040 `buildMagicSyncUrl()`
- L2047 `openMagicSyncModal()`
- L2056 `shareMagicSyncLink()`
- L2063 `copyMagicSyncLink()`
- L2068 `openCloudLinkModal()`
- L2071 `deleteCloudBackup(confirmed=false)`
- L2108 `mirrorToIDB(raw,profRaw)`
- L2111 `storageStatus()`
- L2118 `idbReadWrite(mode,value,key='current')`
- L2119 `openDB()`
- L2121 `flushDeferredSave()`
- L2131 `save(skipCloud=false)`

### Eventos generales: añadir con un toque, editar, eliminar

- L2160 `setQuantity(id,value,msg='Cantidad actualizada')`
- L2164 `niceStep(v)`
- L2165 `stepQuantity(id,dir)`
- L2219 `renderAppInfo(force=false)`
- L2251 `init()`
- L2287 `upgradeTo11(s,o)` — Revisión 11 (antigua): solo marca la revisión. La corrección de la pauta de entonces ya está en los datos.

### Navegación: una sola página; la barra inferior solo desplaza

- L2289 `setNav(v)`
- L2295 `go(v,focus)`
- L2306 constante `THEME_KEY`
- L2307 constante `SUN_SVG`
- L2308 constante `MOON_SVG`
- L2310 `syncThemeUI()`
- L2324 `toggleTheme()`
- L2334 `syncLogoTheme()`
- L2343 `applyMenuBtnState()`
- L2367 `syncDatePill()`
- L2379 `clampBtnPos(el,x,y)`
- L2389 `bindDraggableBtn(el,storeKey)`
- L2450 `bindDrawerGestures()`
- L2479 `onResizeFrame()` — v89: un solo ajuste por fotograma al girar o redimensionar.
- L2492 `onScrollFrame()`
- L2501 `animateValue(el,to,suffix='%',digits=0)`
- L2510 `tick(now)`
- L2513 `macroCard(key,name,color)`
- L2514 `renderToday()`
- L2538 `renderBio()`
- L2563 `kindTag(k)`

### Recomendación del día: ideas sencillas con lo que hay en casa y lo que sueles comer; IA opcional

- L2565 constante `HOME`
- L2567 `coachCandidates()`
- L2573 `coachIdeas(t,g,ref,meal)`
- L2592 `coachQuickAdd(key)`
- L2600 `renderCoach()`
- L2622 `coachPrompt()`
- L2631 `nutrientDetailStandard(key)`
- L2646 `updateMacroPreview()`

### Hoy: anillos de macros, ratios, micros (B1 = benfotiamina aparte)

- L2652 `upgradeTo12(s,o)`
- L2657 `benfotiamineTotals(entries=effectiveEntries()`
- L2666 `dayActive(d)` — Un día cuenta si tiene comidas o alguna toma real (manual o confirmada). Los días sin registro restan: el depósito se vacía.
- L2668 `rollingMicro(key,dt=date,source='all')` — Depósito de 7 días que termina en dt: suma de lo ingerido / (7 × meta). Cada día nuevo entra y el más antiguo sale.
- L2680 `microStat(m,t=totals()`
- L2685 `metric(m,t=totals()`

### Equilibrio del día: 5 ratios explicados en lenguaje sencillo, con el porqué y cómo llegar

- L2692 constante `RATIO_NAMES` — solver: {num,den,target} → busca cuánto de un alimento hace que num/den alcance target (mantener ≥ target).
- L2693 `ratioInfo(key,t=totals()`
- L2732 `ratioFixes(info,t=totals()` — Alimentos de tu despensa que llevan el ratio a la meta, con la cantidad exacta (ración razonable).
- L2749 constante `RATIO_ENDS`
- L2751 `ratioZones(i)` — v68: cada equilibrio tiene una zona «aceptable» (ni verde ni mala) y su meta visible en la tarjeta.
- L2759 `ratioTone(i)`
- L2764 constante `NEAR_HEAD`
- L2765 `ratioBar(i,big=false)`
- L2774 `ratioNeedBase(i,t=totals()` — v44: qué te falta (o te sobra) en cada equilibrio, con la cantidad que cambia el resultado.
- L2792 `needHTML(i,t)`
- L2793 `ratioNeed(i,t=totals()`
- L2797 `adBalance(t=totals()`
- L2824 `zncuSuppKey()`
- L2825 `zncuSuppCfg()`
- L2847 `zncuDoseLabel(zn,cu)`
- L2850 `hasZncuSupp(d=day()`
- L2855 `toggleZncuSupp()`
- L2875 `openZncuConfig()`
- L2881 `renderRatios()`
- L2892 `ratioDetail(key)`
- L2909 `microCardHTML(m,x,personal)` — Tarjeta de un nutriente: cifra, barra con tu zona ideal en verde y una línea con la zona y de dónde sale.
- L2926 `renderMicrosForDay()` — Tus nutrientes en 3 bloques: Escudo Peat (límites), Diarios y Tanques (depósito 7 días). Respeta el filtro elegido.
- L2941 `renderMicroMap(t=totals()`
- L2954 `nutrientDetailForDay(key)`
- L2959 `editTargetsForm()`
- L2969 `mealData()`
- L2974 `renderMealSegments()`
- L2982 `mealDetail(index)`

### Registro: origen de la energía, tipos de grasa y «probar una ración»

- L3017 constante `FAT_KEYS`
- L3019 `fatData(entries=effectiveEntries()`
- L3025 `energyData(entries=effectiveEntries()`
- L3029 `segmentedBar(items,total,attr)`
- L3033 `renderMealChart()`
- L3038 `renderFat()`
- L3046 `fatDetail(key)`
- L3051 `energyDetail(key)`
- L3058 `portionCandidates(q='')`
- L3063 `openPortion()`
- L3076 `previewPortion()`

### Añadir: suplementos extra y batido con previsión de proteína

- L3091 `templates()`
- L3095 `renderExtra()`
- L3106 `updateExtra(reset=true)`
- L3118 `addExtra(id,amount)`
- L3134 `shakePreview()`
- L3135 `renderPresets()`

### Contexto Peat al tocar un gráfico (educativo, no clínico)

- L3150 constante `LENS`
- L3156 `lensKey(key)`
- L3157 `lensHTML(key)`
- L3161 `appendLens(key)`
- L3170 `weekDates()`

### IA en la página: conexión directa o por servidor

- L3180 constante `MEAL_WORD`
- L3181 `mealOfWord(w)`
- L3182 `mealFromText(raw,fallback)`
- L3186 `canonMeal(v,fallback)`
- L3194 `localMeal(raw,meal)`
- L3200 constante `AI_FALLBACK`
- L3201 constante `GEMINI_DEFAULTS`
- L3202 constante `GROQ_DEFAULTS`
- L3203 `aiTaskProfile(task,hasImg=false)`
- L3211 `geminiThinkLevel(model,want)`
- L3217 `supportsGeminiTemp(model)`
- L3218 `readSSE(res,onEvent)`
- L3237 `applyAIConfig(raw)`
- L3263 `aiError(msg,extra={})` — Si el modelo elegido tarda o falla (tiempo, 429, 5xx, 404), se reintenta solo con AI_FALLBACK.
- L3264 `callGemini(model,key,prompt,img,signal,opts={})`
- L3310 constante `AI_PROVIDERS` — Proveedores de IA: Gemini (gratis), Groq (gratis), ChatGPT, Claude, OpenRouter, cualquier API compatible con OpenAI, o servidor propio.
- L3318 `aiProv(m=$('ai-mode')`
- L3319 `aiBase(mode)`
- L3328 `chatHeaders(mode,key)`
- L3335 `callChat(mode,model,key,prompt,img,signal,opts={})` — ChatGPT, Claude, Groq, OpenRouter y APIs compatibles. Mismo contrato que callGemini: devuelve texto o lanza aiError (retry si merece reintento).
- L3389 `listModels(mode,key)` — Lista de modelos de la cuenta (para elegir uno sin saber su nombre exacto).
- L3404 constante `OLD_GEMINI_RE`
- L3405 constante `MODEL_PREF`
- L3406 `pickModel(ids,mode=$('ai-mode')`
- L3420 `ensureModel(st)`
- L3436 `syncProvider()`
- L3455 `requestAI(prompt,img,signal,modelOverride='',onStep=null,opts={})`
- L3492 constante `AI_PREF`
- L3493 `aiConnected()`
- L3494 `syncAI()`
- L3496 `saveAIPrefs()`
- L3497 `loadAIPrefs()`
- L3498 `openAISetup()`
- L3505 `upgradeTo16(s,o)`

### Semana: totales, 25 micros, ratios, mapa por día

- L3512 constante `MACROS`
- L3514 `cleanGoals(o,fallback)`
- L3519 `cleanCompare(o={})`
- L3523 `snapshotDay(d,reference='saved')`
- L3528 `upgradeTo17(s,o)`
- L3533 `entriesFor(d,source=weekSource)`
- L3537 `dayRow(dt,source=weekSource)`
- L3541 `goalsFor(dt)`
- L3547 `metricValue(r,key)`
- L3553 `targetOf(dt,key)`
- L3557 `weekSummary()`
- L3561 `aggregate(key,summary=weekSummary()`
- L3565 `tone(pct,mode='macro')`
- L3572 `pctText(a)`
- L3573 `weekProgress(a,color)`
- L3574 `renderWeekMicros(s)`
- L3586 `ratioAggregate(s,num,den)`
- L3590 `renderWeekRatios(s)`
- L3596 `renderWeekTable(s)`
- L3597 `weeklyDetail(key,oneDate=null)`
- L3606 `weekRatioDetail(key)`
- L3614 `shiftMonth(n)` — Calendar: compare explicit personal goals, never classify health or infer unrecorded days.
- L3620 `openDay(dt)`
- L3658 `withDayGoals(fn)`
- L3663 `renderMicros()`
- L3664 `nutrientDetail(key)`
- L3665 `editTargets()`
- L3666 `revealSection(id)`

### Semana: resumen rápido y tendencia de ocho semanas

- L3676 `summaryFor(start)`
- L3680 `ringSVG(pct,color,marker)`
- L3682 `trendData()` — Vista rápida de la semana: 4 anillos de macros, micros y ratios, y una tira de 7 días con colores.
- L3686 `renderTrends()`

### Semana y calendario (v34): 4 preguntas claras + calendario con tendencia

- L3703 constante `MACRO4` — 1 ¿Cómo voy? (media diaria frente a tu meta) · 2 Día a día · 3 Lo que más falta · 4 Tendencia. Luego el calendario.
- L3704 `macroTone(p)`
- L3705 `dayMacroPct(dt,k)`
- L3706 `renderWeekly()`
- L3729 `weekDetail(dt,picked)`
- L3737 `dayCard(dt)` — Ficha rápida de un día: 4 barras de macros + ratios en palabras. Se usa en Semana y en Calendario.
- L3747 `monthStats(month,key)` — Estadística de un mes para una métrica: % diario frente a la meta y media.
- L3753 `sparkline(pts)`
- L3759 `renderCalendar()`
- L3776 constante `MEALS` — One message can describe multiple meals; all-or-nothing import, no forced single meal.
- L3777 `splitMeals(raw)`
- L3787 `localDay(raw,fallback)`
- L3794 `askUnitWeightAI(foodName)`
- L3804 `promptUnitWeight(foodId,count,meal)`
- L3820 `analyzeDay(usePhoto=false)`

### Gimnasio: importación del CSV de cualquier app (Hevy, Strong, Fitbod, FitNotes…), sesiones y análisis IA

- L3880 `parseCsv(text)`
- L3895 `hevyDate(value,format='auto')`
- L3912 constante `MAP` — Columnas que se reconocen solas (Hevy, Strong, Fitbod, FitNotes, Jefit y CSV genéricos en inglés o español). El orden marca la prioridad.
- L3927 constante `GYM_APPS`
- L3929 `gymSig(headers)`
- L3930 `gymApp(headers)`
- L3931 `hevyMapping()`
- L3932 `gymSaved()`
- L3933 `renderMapping(parsed)`
- L3950 `optionalNum(v,min=0,max=1e7)`
- L3955 `durSec(v)` — Segundos a partir de «45», «1:30», «01:02:03» o «1h 5m 3s».
- L3962 `buildHevy(parsed,map)`
- L3996 `cleanWorkout(s)`
- L4003 `formatGymAI(txt)`
- L4014 `analyzeGym()`

### Gimnasio: progresión por peso y repeticiones, buscador y gráficos interactivos

- L4039 constante `GP` — Lee state.workouts18 (formato existente). No modifica los entrenamientos salvo «Eliminar sesión».
- L4040 constante `GP_ALIAS`
- L4050 `gpNorm(s)`
- L4051 `gpKey(name)`
- L4055 `gpF(n,d=0)`
- L4056 `gpDate(d,opt)`
- L4057 `gpMonday(d)`
- L4058 constante `GP_GROUPS`
- L4073 constante `GP_COLORS`
- L4074 `gpGroup(name)`
- L4075 `gpWorkSets(s)`
- L4077 `gpModel()`
- L4105 `gpSessionMetrics(e,sets)`
- L4120 constante `GP_METRICS`
- L4125 `gpMetricsFor(e)`
- L4126 `gpRangeHist(e)`
- L4127 `gpPRs(model)`
- L4150 `gpStatus(e)`
- L4168 `gpNext(e)`
- L4176 `gpChart(e)`
- L4204 `gpPointDetail(e)`
- L4210 `gpRepTable(e)`
- L4217 `gpKpis(model)`
- L4226 `gpWeekData(model,w)` — Datos de una semana de gimnasio (series por músculo y sesiones).
- L4231 `gpWeekLabel(w,short)`
- L4232 `gpWeekly(model)`
- L4251 `gpMuscles(model)`
- L4259 `gpHeat(model)` — v69: «Constancia» — mapa de días entrenados (como antes), con días de la semana, meses, intensidad y detalle al tocar.
- L4279 `gpExList(model)`
- L4286 `gpExDetail(model)`
- L4299 `gpDayFood(dt)`
- L4300 `gpNutrition(model)`
- L4307 `gpRecentPRs(model)`
- L4311 `gpSessions(model)`
- L4317 `gpSessionModal(id)`
- L4328 `gpWeekModal(w)`
- L4335 `gpSelect(key)`
- L4336 `gpClick(e)`
- L4353 `renderGym()`
- L4377 `upgradeTo19(s,o)` — v26: calcio 1.500 → 2.000 mg (Peat/Dinkov) solo donde seguía el valor antiguo por defecto; el pasado no se toca.
- L4386 `upgradeTo20(s,o)` — v27: azúcar con micros a 0, fichas USDA para las vacías, sin campos de día que no se usan.
- L4392 `upgradeTo18(s,o)`

### Herramientas de uso diario: menú Más, comidas de un vistazo, buscador, repetir comida, rápidos, copias

- L4417 `openMoreMenu()` — Menú «Más»: todo lo que no está en la barra, en botones grandes al alcance del pulgar.
- L4421 `showHelp()`
- L4425 constante `BACKUP_KEY` — Copias JSON: una sola función para todos los botones.
- L4427 `markBackup()`
- L4431 `exportJSON()`
- L4436 `drawBackupReminder()`
- L4448 `applyDensity()`
- L4460 `syncDayComplete()`
- L4463 `drawMeals()` — Comidas del día de un vistazo.
- L4471 `filterLog()` — Buscador de Registro.
- L4484 `clampNotes()` — Textos largos: dos líneas y «ver más».
- L4490 `recentFoods()`
- L4495 `quickChip(e,fav)`
- L4513 `drawQuickFoods()`
- L4542 `syncAddTools()` — Botones de «¿Qué has comido?»: un panel abierto cada vez.
- L4546 `toggleAddPanel(id)`
- L4559 `extractBiopeat(raw)` — Pegar la respuesta de Gemini: localiza el bloque BIOPEAT o el JSON dentro del texto.
- L4570 `pasteMessage(text,ok)`
- L4578 `copyGoals(s,o)` — Copia las metas globales guardadas (antes de v33 se perdían al recargar).
- L4589 `upgradeTo23(s,o)` — Ahora: vuelve al plan por defecto (145P/75G entreno, 130P/65G descanso), Ca:P 1,20, PUFA 4 g, C:P 3, y referencias de ratio en cada día.
- L4600 `upgradeTo25(s,o)` — Se repara con la ficha HSN (1,5 g de polvo = 165 mg de magnesio, es decir 110 mg por gramo), en la pauta y en los días guardados.
- L4606 `upgradeTo27(s,o)`
- L4623 `migrate(o)`

### Guardado: no se almacenan días que solo contienen la pauta automática sin cambios

- L4645 `storableState()`

### Render único: actualiza toda la página

- L4654 `nearView(el)`
- L4656 `flushLazy(force='')` — Semana y Gimnasio son las partes más pesadas: se repintan cuando están cerca de la pantalla o al ir a ellas.
- L4661 `scheduleLazyRender()`
- L4665 `render()`

### v58: referencias oficiales para comparar (adultos 19-50 años)

- L4702 constante `REF_NAMES` — Solo sirven para comparar: no cambian tus metas. B1 y B3 de la EFSA van por energía; aquí se usan para unas 2.400 kcal (hombre) y 2.000 kcal (mujer).
- L4703 constante `REF_TABLE`
- L4710 `refTargets(mode)`
- L4711 `syncMicroMode()`
- L4724 `mealByHour(h=new Date()`
- L4731 `syncMealByHour()`

### v43: restaurar copia con resumen, compartir copia, aviso de versión nueva y sin conexión

- L4742 `dataSummary(s)`
- L4746 `confirmImport(next,name)`
- L4753 `shareOrDownload(name,text,type)` — En el móvil abre «Compartir» (WhatsApp, Drive, correo…); en el ordenador descarga el archivo.
- L4759 `checkUpdate()`
- L4764 `showUpdate(v)`

### v50: «¿Qué me falta?» de Semana

- L4780 constante `GAP_PREFER`
- L4781 constante `GAP_SKIP`
- L4782 constante `GAP_UNIT`
- L4783 `gapQty(f,x)`
- L4784 `gapFoods(key,gap,ctx)`
- L4803 `weekSources(key,sum)`
- L4809 `gapRows(sum)` — Estado de cada micro esta semana: media diaria frente a su zona (con un 10 % de margen en lo que falta).
- L4822 `gapRow(x,open,meal,sum,ctx)`
- L4838 `renderGaps(sum,s)`

### Perfiles: sexo, objetivo, semana, comidas habituales y asistente

- L4863 `getSex(s=state)` — «v54» es solo el nombre histórico de la clave guardada: no se renombra.
- L4864 `isFemale(s=state)`
- L4865 `sexLabel(s=state)`
- L4866 `sexBadge(sex)`
- L4868 constante `OPT_BASE` — Cambios por sexo sobre la tabla OPT (mismo formato). Solo se cambia lo que tiene fuente; el resto es igual para los dos.
- L4869 constante `OPT_FEMALE`
- L4880 constante `NEW_PROFILE_MICRO` — Metas de partida de un perfil nuevo. Mujer: hierro, zinc y magnesio de las fuentes de arriba; A (1.500 µg = 5.000 UI) y D (50 µg = 2.000 UI) mantienen A:D en zona verde (2,5:1).
- L4881 `applySexOpt(sex)`
- L4883 `femaleWhy(key)` — Equilibrios del día: frase extra para mujer, con su fuente.
- L4888 `cleanPreset(p,fb)`
- L4892 `dayNamesFor(types)`
- L4894 `cleanV54(v,sex)` — Limpia los ajustes del perfil guardados. Sin datos (copias antiguas) se usan los de un perfil nuevo.
- L4904 `upgradeTo26(s,o)` — Si el perfil lo usaba, sus cifras pasan a sus metas guardadas (entreno/descanso) y la energía se calcula igual que antes.
- L4912 `profV()`
- L4913 `isTrainDay(i)`
- L4914 `activityName(i)`
- L4915 `dayFaf(i)`
- L4916 `presetDesc(cfg,shake)`
- L4920 `profileDescription()`
- L4928 constante `WIZ_STEPS` — Un único borrador «wiz». Se pinta dentro de la ventana normal (modal) y se repinta sin perder la posición.
- L4930 `wizCatalog()`
- L4931 `wizOpen(opts={})`
- L4947 `wizTitle()`
- L4948 `wizPaint(sameStep=true)`
- L4957 `wizSync()`
- L4976 `wizFoodOptions()`
- L4979 `wizPresetSummary(cfg,whey)`
- L4984 `wizPresetHTML(kind)`
- L4992 `wizPreview()`
- L5003 `wizLiveHTML()`
- L5007 `wizHTML()`
- L5054 `isStandalonePWA()`
- L5055 `isInAppWebview()`
- L5056 `isBraveBrowser()`
- L5057 `syncInstallButtons()`
- L5063 `buildTransferUrl()`
- L5078 `triggerPWAInstall()`
- L5113 `wizCommit()`
- L5164 `showPostWizInstallBanner(name)`

### v56: app pública — sugerencias de suplementos, guía de uso, centro «Más», buzón de sugerencias y gestos de una mano

- L5226 constante `ALL_DAYS` — No son recomendaciones médicas: el usuario elige y ajusta la dosis a su etiqueta. También puede añadir cualquier otro a mano.
- L5227 constante `SUPP_CATALOG`
- L5252 constante `PEAT_BASIC` — «Lo básico de Peat» al crear un perfil: comidas habituales y suplementos que suele recomendar su entorno (se pueden quitar en el paso 4).
- L5253 constante `PEAT_BREAKFAST`
- L5254 constante `PEAT_SHAKE`
- L5256 constante `WIZ_HELP` — Ayuda corta que sale arriba de cada paso del asistente.
- L5263 `benfoUser()`
- L5265 constante `ICON` — Iconos de línea propios (se ven igual en todos los móviles, a diferencia de los emojis).
- L5281 `ico(n)`
- L5283 constante `TOUR` — ----- Guía de uso (sale al terminar el asistente y siempre en Más → Guía de uso) -----
- L5292 `showTour(i=0)`
- L5304 constante `HUB` — ----- Centro «Más»: todo a un toque del pulgar -----
- L5305 `hubAction(v)`
- L5313 constante `FB_CATS` — Envíos anónimos directos al buzón de BioPeat (sin cuentas ni datos personales).
- L5315 `openFeedback()`
- L5319 `feedbackData()`
- L5326 `feedbackText()`
- L5327 `sendFeedback()`
- L5347 `shareFeedback()`
- L5364 `bindSheetSwipe()` — Deslizar la ventana hacia abajo desde su cabecera la cierra.
- L5371 `bindDateSwipe()` — Deslizar el recuadro de la fecha a izquierda o derecha cambia de día.

### v59: traducciones al inglés (una por línea; el texto en español con # en lugar de las cifras)

- L5379 constante `I18N_EN`

### v59: idioma (español / inglés)

- L5384 constante `NUM_RE` — Para un texto nuevo: añade su línea a I18N_EN (está justo encima). Lo que no esté en la tabla se queda en español.
- L5385 constante `WD_EN`
- L5386 `trOne(s)`
- L5394 constante `TR_VERB` — Plantillas para etiquetas con un nombre dentro («Editar Leche entera»). Solo se usan si el nombre se traduce o en atributos (aria-label…).
- L5395 constante `ES_FOOD_GYM`
- L5432 `trFood(s)`
- L5436 `trFoodRaw(s)`
- L5447 constante `TR_TPL`
- L5488 `trLower(s)`
- L5489 `trTpl(s,attr)`
- L5490 constante `FOOD_SEL`
- L5491 constante `TR_MEMO`
- L5493 `trMemo(k,fn)` — v89: caché de traducciones (mismo texto → mismo resultado). Se vacía al cargar el diccionario.
- L5494 `trText(s,attr=false)`
- L5495 `trTextRaw(s,attr)`
- L5505 `trNode(n)`
- L5524 `trEl(el)`
- L5537 `trTree(root)`
- L5546 `untrTree(root)` — Vuelve al español sin recargar: restaura los textos originales guardados.
- L5560 `flushTr()`
- L5561 `syncTrObserver()`
- L5566 `loadEnDict()`
- L5578 `setLang(l,quiet)`
- L5593 `langPickerHTML()`

### v59: estadísticas sin cookies (GoatCounter + Worker agregados), solo en la web publicada

- L5602 constante `GC_CODE`
- L5603 `pingAnalytics(extra={})`
- L5619 `startStats()`

### v59: mudanza de datos a otra dirección web (por ejemplo, un dominio propio)

- L5631 constante `MOVE_TAG` — Los datos viven en el navegador y van ligados a la dirección. Esto los empaqueta, comprimidos, en el enlace de la nueva dirección.
- L5632 `packMove()`
- L5640 `unpackMove(code)`
- L5651 `moveData()`
- L5661 `takeMoveCode()` — Se lee y se quita del enlace al arrancar (antes de abrir ninguna ventana, para que «Atrás» no lo devuelva).
- L5667 `checkMove(code)`
- L5686 `aiFrameworkLines()` — v69: marco de referencia del informe para IA. Así cualquier IA, aunque no conozca la app ni al usuario, sabe con qué comparar.

### Arranque

