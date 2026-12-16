# MAPA DEL CÓDIGO · BioPeat v91 (revisión de datos 27)

Generado con `python tools/mapa.py`. No lo edites a mano. Las líneas son orientativas: busca siempre por nombre.

Arquitectura modular: `index.html` (65 KB), `assets/styles.css`, `assets/data.js`, `assets/app.js` (525 KB) y `assets/i18n-en.js`.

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

- L80 constante `REF_MAP` — Valores de referencia USDA FoodData Central por 100 g (aprox.). Revisa tu etiqueta si difiere.
- L81 constante `REF_CACHE`
- L83 `ensureRefIndex()`
- L90 `refNutrients(id)`
- L98 constante `STRIP_PREP_RE`
- L99 `findRef(text,strict=false)`
- L122 `refCatalogCompact()`
- L123 `fromRef(id,amount,meal,note='',srcText='')`
- L128 `optInfo(k,goal)`
- L135 `optState(k,v,goal)` — Estado de un valor frente a su zona: 'none' | 'low' | 'ok' | 'high' | 'ref'
- L143 `optLine(k,goal,unit)`
- L150 `optRefHTML(k,goal,unit)`
- L151 constante `FAF`
- L153 constante `LOC`
- L157 `number(v,min=0,max=1e6)`
- L163 `decimalInputs(root=document)`
- L164 `localDate(d=new Date()`
- L165 `validDate(s)`
- L170 `shift(s,n)`
- L178 `stripProto(o)`
- L185 `cleanBio(b)`
- L194 constante `CONTEXT` — Contexto libre de cada perfil (lo escribe el usuario en sus notas). Vacío por defecto.
- L196 constante `GOAL_TYPES` — Ajustes de perfil por defecto (se usan ya en defaults(), por eso van aquí arriba). Detalle en «Perfiles: sexo, objetivo…».
- L202 constante `DAY_TYPES`
- L203 constante `NEW_V54`
- L207 `defaults()` — Usuario nuevo: sin pauta, sin desayuno ni batido fijos y sin alimentos de marca; el asistente lo configura.
- L210 `bmr(w=state.profile.weight)` — Mifflin-St Jeor: +5 en hombre, -161 en mujer.
- L216 `targetFor(d)` — Prioridad: 1) ajuste manual de ese día (state.days[d].macroGoals) 2) metas globales (targetMode all/split) 3) plan por defecto.
- L241 `cleanNutrients(o,required=false)`
- L260 `cleanEntry(e)`
- L265 `cleanPlan(p)`
- L269 `planEntry(p)`
- L278 `seedPlan(d,whichDate)`
- L282 `ensureDay(d=date)`
- L289 `effectiveEntries(d=day()`
- L290 constante `SALTED_IDS`
- L291 constante `SWEET_RE`
- L292 `inferFatShares(e,txt=normalize((e?.name||'')`
- L310 `inferredNutrients(e)`
- L352 `invalidateCalcCaches()`
- L353 `scheduleSnapRefresh()`
- L354 `totals(entries)`
- L366 `change(fn,message='Guardado')`
- L373 `afterPaint(fn)`
- L374 `queueSave(idle=false)`
- L381 `flushQueuedSave(hard=false)`
- L386 `undo()`
- L394 `toast(text,canUndo=false)`
- L402 constante `CLICK_HANDLERS` — Un solo listener de clic para toda la página; cada sección registra su manejador con onClick().
- L403 `onClick(fn)`
- L405 `attempt(fn)`
- L409 `modal(title,body)`
- L418 `modalRestore()`
- L428 `afterModal(fn)` — Cierra la ventana y espera a que el historial se asiente antes de desplazar la página.
- L429 `modalBack()`
- L430 `goDate(d)`
- L437 `renderHeader()`
- L450 `renderRows(entries)`
- L454 `entryValues(e)`
- L455 `renderLog()`
- L462 `fromFood(id,amount,meal)`
- L468 `pantryId(name)`
- L470 `rememberFood(e)` — Guarda en Mi despensa (por 100 g) un plato analizado por la IA, para reconocerlo después sin IA.
- L489 `addEntries(entries,message='Añadido',d=date,opts={})`
- L498 `recipe(kind)`
- L505 `summary(entries)`
- L509 `renderPresetInfo()`
- L522 `stripCode(raw)`
- L528 `sanitizeNutrients(o,grams=100,fallbackRefId='')`
- L561 `parseBIO(raw,meal=$('meal-select')`
- L573 `parseSmart(raw)`
- L577 constante `COUNT`
- L578 constante `UNIT_RE`
- L642 `offToNutrients(nut={},fallbackName='')` — Open Food Facts (gratis, sin clave, CORS nativo): consulta por código de barras o texto.
- L672 `lookupOFFBarcode(code,signal,ms=3200)`
- L688 `searchOFF(query,signal,ms=4500)`
- L707 `openProductSearch()`
- L746 `nutrientFields(n,prefix='n_')`
- L747 `readNutrients(form,prefix='n_')`
- L752 `editEntry(id)`
- L761 `editFood(id,pending=null)`
- L766 `usageStats(days=90)`
- L774 `renderFoods(forceList=false)`
- L786 `nutrientSources(key)`
- L793 constante `SUPP_SLOTS` — Tu pauta de hoy: checklist por momento del día. Marcar = toma confirmada; desmarcar = vuelve a prevista.
- L794 `suppSlot(meal)`
- L795 `renderSupps()`
- L810 `editPlan(id)`
- L817 `renderSettings()`

### IA y fotos: prompt BIOPEAT (ración completa; lo desconocido queda null, nunca 0)

- L838 `makePrompt(meal='Comida',note='')`
- L843 `pantryHint()` — Prompt específico de FOTO: un objeto por ingrediente, con tamaño estimado por referencias y tu despensa como base.
- L847 `pantryCompact()`
- L851 constante `MEAL_AI_SCHEMA`
- L913 `mealSystemPrompt(usePhoto)`
- L929 `hydrateAIItems(rawItems,fallback,usePhoto,aiModel,signal)`
- L978 `photoPrompt(meal,note)`
- L981 `resetPhoto()`
- L992 `openPhoto()`
- L998 `shrinkPhoto(file)`
- L1010 `selectPhoto(file)`

### Datos: validación, migración de copias antiguas, almacenamiento y copias

- L1036 `cleanDayGoals(g)` — Valida un ajuste manual de macros de un día: {p,f} y opcionalmente kcal.
- L1043 `cleanFood(id,f)`
- L1050 `migrateBase(o)`
- L1070 `download(name,text,type)`
- L1079 `portable()`
- L1135 `syncAppIcons()`
- L1146 `downloadAppIcons()`
- L1183 constante `PROFILES_KEY`
- L1185 `ensureProfilesStore()`
- L1205 `resetProfileSessionUI()`
- L1212 `saveProfilesStore(st)`
- L1221 `syncCurrentProfileToStore(snapObj=null,immediate=true)`
- L1232 `activeProfileName()`
- L1236 `renderProfilesList()`
- L1278 `switchProfile(id)`
- L1300 `deleteProfileById(id)`
- L1325 `refreshDrawerSummary()`
- L1342 `toggleLeftDrawer(force)`
- L1357 `buildAIExportText(rangeOverride)`
- L1612 `copyAIExport()`
- L1626 `downloadAIExport()`
- L1635 `renderDrawerChat()`
- L1654 `buildDrawerChatContext()`
- L1693 `buildDrawerChatPrompt(question)`
- L1705 `askDrawerAI(rawQuestion)`
- L1794 constante `CLOUD_OFF_KEY`
- L1805 `bytesToB64(u8)`
- L1806 `b64ToBytes(s)`
- L1807 `bytesToB64Url(u8)`
- L1808 `sha256Hex(str)`
- L1809 `sha256Bytes(str)`
- L1810 `generateSyncKey()`
- L1811 `ensureSyncKey()`
- L1812 `mirrorSyncKey(k)`
- L1813 `deriveSyncCreds(keyStr)`
- L1819 `hasMeaningfulData()`
- L1826 `buildCloudBundle()`
- L1833 `encryptVaultPayload(obj,keyStr)`
- L1841 `readDecompressedText(bytes,maxBytes=10*1024*1024)`
- L1857 `decryptVaultPayload(resp,keyStr)`
- L1869 `bundleHash(bundle)`
- L1873 `applyCloudBundle(o,rev=1)`
- L1883 `cloudPull(keyStr,opts={})`
- L1910 `mergeStateData(pm,sm)`
- L1933 `mergeCloudBundles(localB,remoteB)`
- L1948 `cloudPush(opts={})`
- L2013 `scheduleCloudPush()`
- L2020 `scheduleAutoCloudPull(delayMs=120)`
- L2040 `saveSyncToPassMgr()`
- L2047 `trySilentPassMgrRecovery()`
- L2057 `extractSyncKeyInput(val)`
- L2063 `applySyncKey(rawKey,opts={})`
- L2084 `takeSyncCode()`
- L2095 `renderCloudStatus()`
- L2118 `buildMagicSyncUrl()`
- L2125 `openMagicSyncModal()`
- L2134 `shareMagicSyncLink()`
- L2141 `copyMagicSyncLink()`
- L2146 `openCloudLinkModal()`
- L2149 `deleteCloudBackup(confirmed=false)`
- L2186 `mirrorToIDB(raw,profRaw)`
- L2189 `storageStatus()`
- L2196 `idbReadWrite(mode,value,key='current')`
- L2197 `openDB()`
- L2199 `flushDeferredSave()`
- L2209 `save(skipCloud=false)`

### Eventos generales: añadir con un toque, editar, eliminar

- L2238 `setQuantity(id,value,msg='Cantidad actualizada')`
- L2242 `niceStep(v)`
- L2243 `stepQuantity(id,dir)`
- L2297 `renderAppInfo(force=false)`
- L2329 `init()`
- L2365 `upgradeTo11(s,o)` — Revisión 11 (antigua): solo marca la revisión. La corrección de la pauta de entonces ya está en los datos.

### Navegación: una sola página; la barra inferior solo desplaza

- L2367 `setNav(v)`
- L2374 `scrollToEl(el,behavior)`
- L2389 `go(v,focus)`
- L2400 constante `THEME_KEY`
- L2401 constante `SUN_SVG`
- L2402 constante `MOON_SVG`
- L2404 `syncThemeUI()`
- L2418 `toggleTheme()`
- L2428 `syncLogoTheme()`
- L2438 `scRefs()`
- L2439 `applyMenuBtnState()`
- L2468 `syncDatePill()`
- L2484 `clampBtnPos(el,x,y)`
- L2494 `bindDraggableBtn(el,storeKey)`
- L2555 `bindDrawerGestures()`
- L2584 `onResizeFrame()` — v89: un solo ajuste por fotograma al girar o redimensionar.
- L2597 `onScrollFrame()`
- L2606 `animateValue(el,to,suffix='%',digits=0)`
- L2617 `tick(now)`
- L2620 `macroCard(key,name,color)`
- L2621 `renderToday()`
- L2645 `renderBio()`
- L2670 `kindTag(k)`

### Recomendación del día: ideas sencillas con lo que hay en casa y lo que sueles comer; IA opcional

- L2672 constante `HOME`
- L2674 `coachCandidates()`
- L2680 `coachIdeas(t,g,ref,meal)`
- L2699 `coachQuickAdd(key)`
- L2707 `renderCoach()`
- L2729 `coachPrompt()`
- L2738 `nutrientDetailStandard(key)`
- L2753 `updateMacroPreview()`

### Hoy: anillos de macros, ratios, micros (B1 = benfotiamina aparte)

- L2759 `upgradeTo12(s,o)`
- L2764 `benfotiamineTotals(entries=effectiveEntries()`
- L2773 `dayActive(d)` — Un día cuenta si tiene comidas o alguna toma real (manual o confirmada). Los días sin registro restan: el depósito se vacía.
- L2775 `rollingMicro(key,dt=date,source='all')` — Depósito de 7 días que termina en dt: suma de lo ingerido / (7 × meta). Cada día nuevo entra y el más antiguo sale.
- L2787 `microStat(m,t=totals()`
- L2792 `metric(m,t=totals()`

### Equilibrio del día: 5 ratios explicados en lenguaje sencillo, con el porqué y cómo llegar

- L2799 constante `RATIO_NAMES` — solver: {num,den,target} → busca cuánto de un alimento hace que num/den alcance target (mantener ≥ target).
- L2800 `ratioInfo(key,t=totals()`
- L2839 `ratioFixes(info,t=totals()` — Alimentos de tu despensa que llevan el ratio a la meta, con la cantidad exacta (ración razonable).
- L2856 constante `RATIO_ENDS`
- L2858 `ratioZones(i)` — v68: cada equilibrio tiene una zona «aceptable» (ni verde ni mala) y su meta visible en la tarjeta.
- L2866 `ratioTone(i)`
- L2871 constante `NEAR_HEAD`
- L2872 `ratioBar(i,big=false)`
- L2881 `ratioNeedBase(i,t=totals()` — v44: qué te falta (o te sobra) en cada equilibrio, con la cantidad que cambia el resultado.
- L2899 `needHTML(i,t)`
- L2900 `ratioNeed(i,t=totals()`
- L2904 `adBalance(t=totals()`
- L2931 `zncuSuppKey()`
- L2932 `zncuSuppCfg()`
- L2954 `zncuDoseLabel(zn,cu)`
- L2957 `hasZncuSupp(d=day()`
- L2962 `toggleZncuSupp()`
- L2982 `openZncuConfig()`
- L2988 `renderRatios()`
- L2999 `ratioDetail(key)`
- L3016 `microCardHTML(m,x,personal)` — Tarjeta de un nutriente: cifra, barra con tu zona ideal en verde y una línea con la zona y de dónde sale.
- L3033 `renderMicrosForDay()` — Tus nutrientes en 3 bloques: Escudo Peat (límites), Diarios y Tanques (depósito 7 días). Respeta el filtro elegido.
- L3048 `renderMicroMap(t=totals()`
- L3061 `nutrientDetailForDay(key)`
- L3066 `editTargetsForm()`
- L3076 `mealData()`
- L3081 `renderMealSegments()`
- L3089 `mealDetail(index)`

### Registro: origen de la energía, tipos de grasa y «probar una ración»

- L3124 constante `FAT_KEYS`
- L3126 `fatData(entries=effectiveEntries()`
- L3132 `energyData(entries=effectiveEntries()`
- L3136 `segmentedBar(items,total,attr)`
- L3140 `renderMealChart()`
- L3145 `renderFat()`
- L3153 `fatDetail(key)`
- L3158 `energyDetail(key)`
- L3165 `portionCandidates(q='')`
- L3170 `openPortion()`
- L3183 `previewPortion()`

### Añadir: suplementos extra y batido con previsión de proteína

- L3198 `templates()`
- L3202 `renderExtra()`
- L3213 `updateExtra(reset=true)`
- L3225 `addExtra(id,amount)`
- L3241 `shakePreview()`
- L3242 `renderPresets()`

### Contexto Peat al tocar un gráfico (educativo, no clínico)

- L3257 constante `LENS`
- L3263 `lensKey(key)`
- L3264 `lensHTML(key)`
- L3268 `appendLens(key)`
- L3277 `weekDates()`

### IA en la página: conexión directa o por servidor

- L3287 constante `MEAL_WORD`
- L3288 `mealOfWord(w)`
- L3289 `mealFromText(raw,fallback)`
- L3293 `canonMeal(v,fallback)`
- L3301 `localMeal(raw,meal)`
- L3307 constante `AI_FALLBACK`
- L3308 constante `GEMINI_DEFAULTS`
- L3309 constante `GROQ_DEFAULTS`
- L3310 `aiTaskProfile(task,hasImg=false)`
- L3319 `geminiThinkLevel(model,want)`
- L3325 `supportsGeminiTemp(model)`
- L3326 `readSSE(res,onEvent)`
- L3345 `applyAIConfig(raw)`
- L3371 `aiError(msg,extra={})` — Si el modelo elegido tarda o falla (tiempo, 429, 5xx, 404), se reintenta solo con AI_FALLBACK.
- L3372 `callGemini(model,key,prompt,img,signal,opts={})`
- L3418 constante `AI_PROVIDERS` — Proveedores de IA: Gemini (gratis), Groq (gratis), ChatGPT, Claude, OpenRouter, cualquier API compatible con OpenAI, o servidor propio.
- L3426 `aiProv(m=$('ai-mode')`
- L3427 `aiBase(mode)`
- L3436 `chatHeaders(mode,key)`
- L3443 `callChat(mode,model,key,prompt,img,signal,opts={})` — ChatGPT, Claude, Groq, OpenRouter y APIs compatibles. Mismo contrato que callGemini: devuelve texto o lanza aiError (retry si merece reintento).
- L3497 `listModels(mode,key)` — Lista de modelos de la cuenta (para elegir uno sin saber su nombre exacto).
- L3512 constante `OLD_GEMINI_RE`
- L3513 constante `MODEL_PREF`
- L3514 `pickModel(ids,mode=$('ai-mode')`
- L3528 `ensureModel(st)`
- L3544 `syncProvider()`
- L3563 `requestAI(prompt,img,signal,modelOverride='',onStep=null,opts={})`
- L3600 constante `AI_PREF`
- L3601 `aiConnected()`
- L3602 `syncAI()`
- L3604 `saveAIPrefs()`
- L3605 `loadAIPrefs()`
- L3606 `openAISetup()`
- L3613 `upgradeTo16(s,o)`

### Semana: totales, 25 micros, ratios, mapa por día

- L3620 constante `MACROS`
- L3622 `cleanGoals(o,fallback)`
- L3627 `cleanCompare(o={})`
- L3631 `snapshotDay(d,reference='saved')`
- L3636 `upgradeTo17(s,o)`
- L3641 `entriesFor(d,source=weekSource)`
- L3645 `dayRow(dt,source=weekSource)`
- L3654 `goalsFor(dt)`
- L3663 `metricValue(r,key)`
- L3669 `targetOf(dt,key)`
- L3673 `weekSummary()`
- L3677 `aggregate(key,summary=weekSummary()`
- L3681 `tone(pct,mode='macro')`
- L3688 `pctText(a)`
- L3689 `weekProgress(a,color)`
- L3690 `renderWeekMicros(s)`
- L3702 `ratioAggregate(s,num,den)`
- L3706 `renderWeekRatios(s)`
- L3712 `renderWeekTable(s)`
- L3713 `weeklyDetail(key,oneDate=null)`
- L3722 `weekRatioDetail(key)`
- L3730 `shiftMonth(n)` — Calendar: compare explicit personal goals, never classify health or infer unrecorded days.
- L3736 `openDay(dt)`
- L3774 `withDayGoals(fn)`
- L3779 `renderMicros()`
- L3780 `nutrientDetail(key)`
- L3781 `editTargets()`
- L3782 `revealSection(id)`

### Semana: resumen rápido y tendencia de ocho semanas

- L3792 `summaryFor(start)`
- L3796 `ringSVG(pct,color,marker)`
- L3798 `trendData()` — Vista rápida de la semana: 4 anillos de macros, micros y ratios, y una tira de 7 días con colores.
- L3802 `renderTrends()`

### Semana y calendario (v34): 4 preguntas claras + calendario con tendencia

- L3819 constante `MACRO4` — 1 ¿Cómo voy? (media diaria frente a tu meta) · 2 Día a día · 3 Lo que más falta · 4 Tendencia. Luego el calendario.
- L3820 `macroTone(p)`
- L3821 `dayMacroPct(dt,k)`
- L3822 `renderWeekly()`
- L3845 `weekDetail(dt,picked)`
- L3853 `dayCard(dt)` — Ficha rápida de un día: 4 barras de macros + ratios en palabras. Se usa en Semana y en Calendario.
- L3863 `monthStats(month,key)` — Estadística de un mes para una métrica: % diario frente a la meta y media.
- L3869 `sparkline(pts)`
- L3875 `renderCalendar()`
- L3892 constante `MEALS` — One message can describe multiple meals; all-or-nothing import, no forced single meal.
- L3893 `splitMeals(raw)`
- L3903 `localDay(raw,fallback)`
- L3910 `askUnitWeightAI(foodName)`
- L3920 `promptUnitWeight(foodId,count,meal)`
- L3936 `analyzeDay(usePhoto=false)`

### Gimnasio: importación del CSV de cualquier app (Hevy, Strong, Fitbod, FitNotes…), sesiones y análisis IA

- L3996 `parseCsv(text)`
- L4011 `hevyDate(value,format='auto')`
- L4028 constante `MAP` — Columnas que se reconocen solas (Hevy, Strong, Fitbod, FitNotes, Jefit y CSV genéricos en inglés o español). El orden marca la prioridad.
- L4043 constante `GYM_APPS`
- L4045 `gymSig(headers)`
- L4046 `gymApp(headers)`
- L4047 `hevyMapping()`
- L4048 `gymSaved()`
- L4049 `renderMapping(parsed)`
- L4066 `optionalNum(v,min=0,max=1e7)`
- L4071 `durSec(v)` — Segundos a partir de «45», «1:30», «01:02:03» o «1h 5m 3s».
- L4078 `buildHevy(parsed,map)`
- L4112 `cleanWorkout(s)`
- L4119 `formatGymAI(txt)`
- L4130 `analyzeGym()`

### Gimnasio: progresión por peso y repeticiones, buscador y gráficos interactivos

- L4155 constante `GP` — Lee state.workouts18 (formato existente). No modifica los entrenamientos salvo «Eliminar sesión».
- L4156 constante `GP_ALIAS`
- L4166 `gpNorm(s)`
- L4167 `gpKey(name)`
- L4171 `gpF(n,d=0)`
- L4172 `gpDate(d,opt)`
- L4173 `gpMonday(d)`
- L4174 constante `GP_GROUPS`
- L4189 constante `GP_COLORS`
- L4190 `gpGroup(name)`
- L4191 `gpWorkSets(s)`
- L4193 `gpModel()`
- L4221 `gpSessionMetrics(e,sets)`
- L4236 constante `GP_METRICS`
- L4241 `gpMetricsFor(e)`
- L4242 `gpRangeHist(e)`
- L4243 `gpPRs(model)`
- L4266 `gpStatus(e)`
- L4284 `gpNext(e)`
- L4292 `gpChart(e)`
- L4320 `gpPointDetail(e)`
- L4326 `gpRepTable(e)`
- L4333 `gpKpis(model)`
- L4342 `gpWeekData(model,w)` — Datos de una semana de gimnasio (series por músculo y sesiones).
- L4347 `gpWeekLabel(w,short)`
- L4348 `gpWeekly(model)`
- L4367 `gpMuscles(model)`
- L4375 `gpHeat(model)` — v69: «Constancia» — mapa de días entrenados (como antes), con días de la semana, meses, intensidad y detalle al tocar.
- L4395 `gpExList(model)`
- L4402 `gpExDetail(model)`
- L4415 `gpDayFood(dt)`
- L4416 `gpNutrition(model)`
- L4423 `gpRecentPRs(model)`
- L4427 `gpSessions(model)`
- L4433 `gpSessionModal(id)`
- L4444 `gpWeekModal(w)`
- L4451 `gpSelect(key)`
- L4452 `gpClick(e)`
- L4469 `renderGym()`
- L4493 `upgradeTo19(s,o)` — v26: calcio 1.500 → 2.000 mg (Peat/Dinkov) solo donde seguía el valor antiguo por defecto; el pasado no se toca.
- L4502 `upgradeTo20(s,o)` — v27: azúcar con micros a 0, fichas USDA para las vacías, sin campos de día que no se usan.
- L4508 `upgradeTo18(s,o)`

### Herramientas de uso diario: menú Más, comidas de un vistazo, buscador, repetir comida, rápidos, copias

- L4533 `openMoreMenu()` — Menú «Más»: todo lo que no está en la barra, en botones grandes al alcance del pulgar.
- L4537 `showHelp()`
- L4541 constante `BACKUP_KEY` — Copias JSON: una sola función para todos los botones.
- L4543 `markBackup()`
- L4547 `exportJSON()`
- L4552 `drawBackupReminder()`
- L4564 `applyDensity()`
- L4576 `syncDayComplete()`
- L4579 `drawMeals()` — Comidas del día de un vistazo.
- L4587 `filterLog()` — Buscador de Registro.
- L4600 `clampNotes()` — Textos largos: dos líneas y «ver más».
- L4606 `recentFoods()`
- L4611 `quickChip(e,fav)`
- L4629 `drawQuickFoods()`
- L4658 `syncAddTools()` — Botones de «¿Qué has comido?»: un panel abierto cada vez.
- L4662 `toggleAddPanel(id)`
- L4675 `extractBiopeat(raw)` — Pegar la respuesta de Gemini: localiza el bloque BIOPEAT o el JSON dentro del texto.
- L4686 `pasteMessage(text,ok)`
- L4694 `copyGoals(s,o)` — Copia las metas globales guardadas (antes de v33 se perdían al recargar).
- L4705 `upgradeTo23(s,o)` — Ahora: vuelve al plan por defecto (145P/75G entreno, 130P/65G descanso), Ca:P 1,20, PUFA 4 g, C:P 3, y referencias de ratio en cada día.
- L4716 `upgradeTo25(s,o)` — Se repara con la ficha HSN (1,5 g de polvo = 165 mg de magnesio, es decir 110 mg por gramo), en la pauta y en los días guardados.
- L4722 `upgradeTo27(s,o)`
- L4739 `migrate(o)`

### Guardado: no se almacenan días que solo contienen la pauta automática sin cambios

- L4761 `storableState()`

### Render único: actualiza toda la página

- L4770 `nearView(el)`
- L4772 `flushLazy(force='')` — Semana y Gimnasio son las partes más pesadas: se repintan cuando están cerca de la pantalla o al ir a ellas.
- L4777 `scheduleLazyRender()`
- L4781 `render()`

### v58: referencias oficiales para comparar (adultos 19-50 años)

- L4820 constante `REF_NAMES` — Solo sirven para comparar: no cambian tus metas. B1 y B3 de la EFSA van por energía; aquí se usan para unas 2.400 kcal (hombre) y 2.000 kcal (mujer).
- L4821 constante `REF_TABLE`
- L4828 `refTargets(mode)`
- L4829 `syncMicroMode()`
- L4842 `mealByHour(h=new Date()`
- L4849 `syncMealByHour()`

### v43: restaurar copia con resumen, compartir copia, aviso de versión nueva y sin conexión

- L4860 `dataSummary(s)`
- L4864 `confirmImport(next,name)`
- L4871 `shareOrDownload(name,text,type)` — En el móvil abre «Compartir» (WhatsApp, Drive, correo…); en el ordenador descarga el archivo.
- L4877 `checkUpdate()`
- L4882 `showUpdate(v)`

### v50: «¿Qué me falta?» de Semana

- L4898 constante `GAP_PREFER`
- L4899 constante `GAP_SKIP`
- L4900 constante `GAP_UNIT`
- L4901 `gapQty(f,x)`
- L4902 `gapFoods(key,gap,ctx)`
- L4921 `weekSources(key,sum)`
- L4927 `gapRows(sum)` — Estado de cada micro esta semana: media diaria frente a su zona (con un 10 % de margen en lo que falta).
- L4940 `gapRow(x,open,meal,sum,ctx)`
- L4956 `renderGaps(sum,s)`

### Perfiles: sexo, objetivo, semana, comidas habituales y asistente

- L4981 `getSex(s=state)` — «v54» es solo el nombre histórico de la clave guardada: no se renombra.
- L4982 `isFemale(s=state)`
- L4983 `sexLabel(s=state)`
- L4984 `sexBadge(sex)`
- L4986 constante `OPT_BASE` — Cambios por sexo sobre la tabla OPT (mismo formato). Solo se cambia lo que tiene fuente; el resto es igual para los dos.
- L4987 constante `OPT_FEMALE`
- L4998 constante `NEW_PROFILE_MICRO` — Metas de partida de un perfil nuevo. Mujer: hierro, zinc y magnesio de las fuentes de arriba; A (1.500 µg = 5.000 UI) y D (50 µg = 2.000 UI) mantienen A:D en zona verde (2,5:1).
- L4999 `applySexOpt(sex)`
- L5001 `femaleWhy(key)` — Equilibrios del día: frase extra para mujer, con su fuente.
- L5006 `cleanPreset(p,fb)`
- L5010 `dayNamesFor(types)`
- L5012 `cleanV54(v,sex)` — Limpia los ajustes del perfil guardados. Sin datos (copias antiguas) se usan los de un perfil nuevo.
- L5022 `upgradeTo26(s,o)` — Si el perfil lo usaba, sus cifras pasan a sus metas guardadas (entreno/descanso) y la energía se calcula igual que antes.
- L5030 `profV()`
- L5031 `isTrainDay(i)`
- L5032 `activityName(i)`
- L5033 `dayFaf(i)`
- L5034 `presetDesc(cfg,shake)`
- L5038 `profileDescription()`
- L5046 constante `WIZ_STEPS` — Un único borrador «wiz». Se pinta dentro de la ventana normal (modal) y se repinta sin perder la posición.
- L5048 `wizCatalog()`
- L5049 `wizOpen(opts={})`
- L5065 `wizTitle()`
- L5066 `wizPaint(sameStep=true)`
- L5075 `wizSync()`
- L5094 `wizFoodOptions()`
- L5097 `wizPresetSummary(cfg,whey)`
- L5102 `wizPresetHTML(kind)`
- L5110 `wizPreview()`
- L5121 `wizLiveHTML()`
- L5125 `wizHTML()`
- L5172 `isStandalonePWA()`
- L5173 `isInAppWebview()`
- L5174 `isBraveBrowser()`
- L5175 `syncInstallButtons()`
- L5181 `buildTransferUrl()`
- L5196 `triggerPWAInstall()`
- L5231 `wizCommit()`
- L5282 `showPostWizInstallBanner(name)`

### v56: app pública — sugerencias de suplementos, guía de uso, centro «Más», buzón de sugerencias y gestos de una mano

- L5344 constante `ALL_DAYS` — No son recomendaciones médicas: el usuario elige y ajusta la dosis a su etiqueta. También puede añadir cualquier otro a mano.
- L5345 constante `SUPP_CATALOG`
- L5370 constante `PEAT_BASIC` — «Lo básico de Peat» al crear un perfil: comidas habituales y suplementos que suele recomendar su entorno (se pueden quitar en el paso 4).
- L5371 constante `PEAT_BREAKFAST`
- L5372 constante `PEAT_SHAKE`
- L5374 constante `WIZ_HELP` — Ayuda corta que sale arriba de cada paso del asistente.
- L5381 `benfoUser()`
- L5383 constante `ICON` — Iconos de línea propios (se ven igual en todos los móviles, a diferencia de los emojis).
- L5399 `ico(n)`
- L5401 constante `TOUR` — ----- Guía de uso (sale al terminar el asistente y siempre en Más → Guía de uso) -----
- L5410 `showTour(i=0)`
- L5422 constante `HUB` — ----- Centro «Más»: todo a un toque del pulgar -----
- L5423 `hubAction(v)`
- L5431 constante `FB_CATS` — Envíos anónimos directos al buzón de BioPeat (sin cuentas ni datos personales).
- L5433 `openFeedback()`
- L5437 `feedbackData()`
- L5444 `feedbackText()`
- L5445 `sendFeedback()`
- L5465 `shareFeedback()`
- L5482 `bindSheetSwipe()` — Deslizar la ventana hacia abajo desde su cabecera la cierra.
- L5489 `bindDateSwipe()` — Deslizar el recuadro de la fecha a izquierda o derecha cambia de día.

### v59: traducciones al inglés (una por línea; el texto en español con # en lugar de las cifras)

- L5497 constante `I18N_EN`

### v59: idioma (español / inglés)

- L5502 constante `NUM_RE` — Para un texto nuevo: añade su línea a I18N_EN (está justo encima). Lo que no esté en la tabla se queda en español.
- L5503 constante `WD_EN`
- L5504 `trOne(s)`
- L5512 constante `TR_VERB` — Plantillas para etiquetas con un nombre dentro («Editar Leche entera»). Solo se usan si el nombre se traduce o en atributos (aria-label…).
- L5513 constante `ES_FOOD_GYM`
- L5550 `trFood(s)`
- L5554 `trFoodRaw(s)`
- L5565 constante `TR_TPL`
- L5606 `trLower(s)`
- L5607 `trTpl(s,attr)`
- L5608 constante `FOOD_SEL`
- L5609 constante `TR_MEMO`
- L5611 `trMemo(k,fn)` — v89: caché de traducciones (mismo texto → mismo resultado). Se vacía al cargar el diccionario.
- L5612 `trText(s,attr=false)`
- L5613 `trTextRaw(s,attr)`
- L5623 `trNode(n)`
- L5642 `trEl(el)`
- L5655 `trTree(root)`
- L5664 `untrTree(root)` — Vuelve al español sin recargar: restaura los textos originales guardados.
- L5678 `flushTr()`
- L5679 `syncTrObserver()`
- L5684 `loadEnDict()`
- L5696 `setLang(l,quiet)`
- L5711 `langPickerHTML()`

### v59: estadísticas sin cookies (GoatCounter + Worker agregados), solo en la web publicada

- L5720 constante `GC_CODE`
- L5721 `pingAnalytics(extra={})`
- L5737 `startStats()`

### v59: mudanza de datos a otra dirección web (por ejemplo, un dominio propio)

- L5749 constante `MOVE_TAG` — Los datos viven en el navegador y van ligados a la dirección. Esto los empaqueta, comprimidos, en el enlace de la nueva dirección.
- L5750 `packMove()`
- L5758 `unpackMove(code)`
- L5769 `moveData()`
- L5779 `takeMoveCode()` — Se lee y se quita del enlace al arrancar (antes de abrir ninguna ventana, para que «Atrás» no lo devuelva).
- L5785 `checkMove(code)`
- L5804 `aiFrameworkLines()` — v69: marco de referencia del informe para IA. Así cualquier IA, aunque no conozca la app ni al usuario, sabe con qué comparar.

### Arranque

