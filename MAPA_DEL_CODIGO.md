# MAPA DEL CÓDIGO · BioPeat v90 (revisión de datos 27)

Generado con `python tools/mapa.py`. No lo edites a mano. Las líneas son orientativas: busca siempre por nombre.

Arquitectura modular: `index.html` (65 KB), `assets/styles.css`, `assets/data.js`, `assets/app.js` (519 KB) y `assets/i18n-en.js`.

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

- L79 constante `REF_MAP` — Valores de referencia USDA FoodData Central por 100 g (aprox.). Revisa tu etiqueta si difiere.
- L80 constante `REF_CACHE`
- L82 `ensureRefIndex()`
- L89 `refNutrients(id)`
- L97 constante `STRIP_PREP_RE`
- L98 `findRef(text,strict=false)`
- L121 `refCatalogCompact()`
- L122 `fromRef(id,amount,meal,note='',srcText='')`
- L127 `optInfo(k,goal)`
- L134 `optState(k,v,goal)` — Estado de un valor frente a su zona: 'none' | 'low' | 'ok' | 'high' | 'ref'
- L142 `optLine(k,goal,unit)`
- L149 `optRefHTML(k,goal,unit)`
- L150 constante `FAF`
- L152 constante `LOC`
- L156 `number(v,min=0,max=1e6)`
- L162 `decimalInputs(root=document)`
- L163 `localDate(d=new Date()`
- L164 `validDate(s)`
- L169 `shift(s,n)`
- L177 `stripProto(o)`
- L184 `cleanBio(b)`
- L193 constante `CONTEXT` — Contexto libre de cada perfil (lo escribe el usuario en sus notas). Vacío por defecto.
- L195 constante `GOAL_TYPES` — Ajustes de perfil por defecto (se usan ya en defaults(), por eso van aquí arriba). Detalle en «Perfiles: sexo, objetivo…».
- L201 constante `DAY_TYPES`
- L202 constante `NEW_V54`
- L206 `defaults()` — Usuario nuevo: sin pauta, sin desayuno ni batido fijos y sin alimentos de marca; el asistente lo configura.
- L209 `bmr(w=state.profile.weight)` — Mifflin-St Jeor: +5 en hombre, -161 en mujer.
- L215 `targetFor(d)` — Prioridad: 1) ajuste manual de ese día (state.days[d].macroGoals) 2) metas globales (targetMode all/split) 3) plan por defecto.
- L240 `cleanNutrients(o,required=false)`
- L259 `cleanEntry(e)`
- L264 `cleanPlan(p)`
- L268 `planEntry(p)`
- L277 `seedPlan(d,whichDate)`
- L281 `ensureDay(d=date)`
- L288 `effectiveEntries(d=day()`
- L289 constante `SALTED_IDS`
- L290 constante `SWEET_RE`
- L291 `inferFatShares(e,txt=normalize((e?.name||'')`
- L309 `inferredNutrients(e)`
- L351 `totals(entries)`
- L363 `change(fn,message='Guardado')`
- L369 `afterPaint(fn)`
- L370 `queueSave(idle=false)`
- L377 `flushQueuedSave(hard=false)`
- L382 `undo()`
- L390 `toast(text,canUndo=false)`
- L398 constante `CLICK_HANDLERS` — Un solo listener de clic para toda la página; cada sección registra su manejador con onClick().
- L399 `onClick(fn)`
- L401 `attempt(fn)`
- L405 `modal(title,body)`
- L414 `modalRestore()`
- L424 `afterModal(fn)` — Cierra la ventana y espera a que el historial se asiente antes de desplazar la página.
- L425 `modalBack()`
- L426 `goDate(d)`
- L433 `renderHeader()`
- L446 `renderRows(entries)`
- L450 `entryValues(e)`
- L451 `renderLog()`
- L458 `fromFood(id,amount,meal)`
- L464 `pantryId(name)`
- L466 `rememberFood(e)` — Guarda en Mi despensa (por 100 g) un plato analizado por la IA, para reconocerlo después sin IA.
- L485 `addEntries(entries,message='Añadido',d=date,opts={})`
- L494 `recipe(kind)`
- L501 `summary(entries)`
- L505 `renderPresetInfo()`
- L518 `stripCode(raw)`
- L524 `sanitizeNutrients(o,grams=100,fallbackRefId='')`
- L557 `parseBIO(raw,meal=$('meal-select')`
- L569 `parseSmart(raw)`
- L573 constante `COUNT`
- L574 constante `UNIT_RE`
- L638 `offToNutrients(nut={},fallbackName='')` — Open Food Facts (gratis, sin clave, CORS nativo): consulta por código de barras o texto.
- L659 `lookupOFFBarcode(code,signal,ms=3200)`
- L675 `searchOFF(query,signal,ms=4500)`
- L694 `openProductSearch()`
- L733 `nutrientFields(n,prefix='n_')`
- L734 `readNutrients(form,prefix='n_')`
- L739 `editEntry(id)`
- L748 `editFood(id,pending=null)`
- L753 `usageStats(days=90)`
- L761 `renderFoods(forceList=false)`
- L773 `nutrientSources(key)`
- L780 constante `SUPP_SLOTS` — Tu pauta de hoy: checklist por momento del día. Marcar = toma confirmada; desmarcar = vuelve a prevista.
- L781 `suppSlot(meal)`
- L782 `renderSupps()`
- L797 `editPlan(id)`
- L804 `renderSettings()`

### IA y fotos: prompt BIOPEAT (ración completa; lo desconocido queda null, nunca 0)

- L825 `makePrompt(meal='Comida',note='')`
- L830 `pantryHint()` — Prompt específico de FOTO: un objeto por ingrediente, con tamaño estimado por referencias y tu despensa como base.
- L834 `pantryCompact()`
- L838 constante `MEAL_AI_SCHEMA`
- L879 `mealSystemPrompt(usePhoto)`
- L895 `hydrateAIItems(rawItems,fallback,usePhoto,aiModel,signal)`
- L944 `photoPrompt(meal,note)`
- L947 `resetPhoto()`
- L958 `openPhoto()`
- L964 `shrinkPhoto(file)`
- L967 `selectPhoto(file)`

### Datos: validación, migración de copias antiguas, almacenamiento y copias

- L993 `cleanDayGoals(g)` — Valida un ajuste manual de macros de un día: {p,f} y opcionalmente kcal.
- L1000 `cleanFood(id,f)`
- L1007 `migrateBase(o)`
- L1027 `download(name,text,type)`
- L1036 `portable()`
- L1090 `syncAppIcons()`
- L1098 `downloadAppIcons()`
- L1135 constante `PROFILES_KEY`
- L1137 `ensureProfilesStore()`
- L1157 `resetProfileSessionUI()`
- L1164 `saveProfilesStore(st)`
- L1173 `syncCurrentProfileToStore(snapObj=null,immediate=true)`
- L1184 `activeProfileName()`
- L1188 `renderProfilesList()`
- L1230 `switchProfile(id)`
- L1252 `deleteProfileById(id)`
- L1277 `refreshDrawerSummary()`
- L1294 `toggleLeftDrawer(force)`
- L1309 `buildAIExportText(rangeOverride)`
- L1564 `copyAIExport()`
- L1578 `downloadAIExport()`
- L1587 `renderDrawerChat()`
- L1606 `buildDrawerChatContext()`
- L1645 `buildDrawerChatPrompt(question)`
- L1657 `askDrawerAI(rawQuestion)`
- L1746 constante `CLOUD_OFF_KEY`
- L1757 `bytesToB64(u8)`
- L1758 `b64ToBytes(s)`
- L1759 `bytesToB64Url(u8)`
- L1760 `sha256Hex(str)`
- L1761 `sha256Bytes(str)`
- L1762 `generateSyncKey()`
- L1763 `ensureSyncKey()`
- L1764 `mirrorSyncKey(k)`
- L1765 `deriveSyncCreds(keyStr)`
- L1771 `hasMeaningfulData()`
- L1778 `buildCloudBundle()`
- L1785 `encryptVaultPayload(obj,keyStr)`
- L1793 `readDecompressedText(bytes,maxBytes=10*1024*1024)`
- L1809 `decryptVaultPayload(resp,keyStr)`
- L1821 `bundleHash(bundle)`
- L1825 `applyCloudBundle(o,rev=1)`
- L1835 `cloudPull(keyStr,opts={})`
- L1855 `mergeCloudBundles(localB,remoteB)`
- L1879 `cloudPush(opts={})`
- L1941 `scheduleCloudPush()`
- L1947 `scheduleAutoCloudPull(delayMs=120)`
- L1963 `saveSyncToPassMgr()`
- L1970 `trySilentPassMgrRecovery()`
- L1980 `extractSyncKeyInput(val)`
- L1986 `applySyncKey(rawKey,opts={})`
- L2007 `takeSyncCode()`
- L2018 `renderCloudStatus()`
- L2041 `buildMagicSyncUrl()`
- L2048 `openMagicSyncModal()`
- L2057 `shareMagicSyncLink()`
- L2064 `copyMagicSyncLink()`
- L2069 `openCloudLinkModal()`
- L2072 `deleteCloudBackup(confirmed=false)`
- L2109 `mirrorToIDB(raw,profRaw)`
- L2112 `storageStatus()`
- L2119 `idbReadWrite(mode,value,key='current')`
- L2120 `openDB()`
- L2122 `flushDeferredSave()`
- L2132 `save(skipCloud=false)`

### Eventos generales: añadir con un toque, editar, eliminar

- L2161 `setQuantity(id,value,msg='Cantidad actualizada')`
- L2165 `niceStep(v)`
- L2166 `stepQuantity(id,dir)`
- L2220 `renderAppInfo(force=false)`
- L2252 `init()`
- L2288 `upgradeTo11(s,o)` — Revisión 11 (antigua): solo marca la revisión. La corrección de la pauta de entonces ya está en los datos.

### Navegación: una sola página; la barra inferior solo desplaza

- L2290 `setNav(v)`
- L2297 `scrollToEl(el,behavior)`
- L2312 `go(v,focus)`
- L2323 constante `THEME_KEY`
- L2324 constante `SUN_SVG`
- L2325 constante `MOON_SVG`
- L2327 `syncThemeUI()`
- L2341 `toggleTheme()`
- L2351 `syncLogoTheme()`
- L2360 `applyMenuBtnState()`
- L2384 `syncDatePill()`
- L2396 `clampBtnPos(el,x,y)`
- L2406 `bindDraggableBtn(el,storeKey)`
- L2467 `bindDrawerGestures()`
- L2496 `onResizeFrame()` — v89: un solo ajuste por fotograma al girar o redimensionar.
- L2509 `onScrollFrame()`
- L2518 `animateValue(el,to,suffix='%',digits=0)`
- L2527 `tick(now)`
- L2530 `macroCard(key,name,color)`
- L2531 `renderToday()`
- L2555 `renderBio()`
- L2580 `kindTag(k)`

### Recomendación del día: ideas sencillas con lo que hay en casa y lo que sueles comer; IA opcional

- L2582 constante `HOME`
- L2584 `coachCandidates()`
- L2590 `coachIdeas(t,g,ref,meal)`
- L2609 `coachQuickAdd(key)`
- L2617 `renderCoach()`
- L2639 `coachPrompt()`
- L2648 `nutrientDetailStandard(key)`
- L2663 `updateMacroPreview()`

### Hoy: anillos de macros, ratios, micros (B1 = benfotiamina aparte)

- L2669 `upgradeTo12(s,o)`
- L2674 `benfotiamineTotals(entries=effectiveEntries()`
- L2683 `dayActive(d)` — Un día cuenta si tiene comidas o alguna toma real (manual o confirmada). Los días sin registro restan: el depósito se vacía.
- L2685 `rollingMicro(key,dt=date,source='all')` — Depósito de 7 días que termina en dt: suma de lo ingerido / (7 × meta). Cada día nuevo entra y el más antiguo sale.
- L2697 `microStat(m,t=totals()`
- L2702 `metric(m,t=totals()`

### Equilibrio del día: 5 ratios explicados en lenguaje sencillo, con el porqué y cómo llegar

- L2709 constante `RATIO_NAMES` — solver: {num,den,target} → busca cuánto de un alimento hace que num/den alcance target (mantener ≥ target).
- L2710 `ratioInfo(key,t=totals()`
- L2749 `ratioFixes(info,t=totals()` — Alimentos de tu despensa que llevan el ratio a la meta, con la cantidad exacta (ración razonable).
- L2766 constante `RATIO_ENDS`
- L2768 `ratioZones(i)` — v68: cada equilibrio tiene una zona «aceptable» (ni verde ni mala) y su meta visible en la tarjeta.
- L2776 `ratioTone(i)`
- L2781 constante `NEAR_HEAD`
- L2782 `ratioBar(i,big=false)`
- L2791 `ratioNeedBase(i,t=totals()` — v44: qué te falta (o te sobra) en cada equilibrio, con la cantidad que cambia el resultado.
- L2809 `needHTML(i,t)`
- L2810 `ratioNeed(i,t=totals()`
- L2814 `adBalance(t=totals()`
- L2841 `zncuSuppKey()`
- L2842 `zncuSuppCfg()`
- L2864 `zncuDoseLabel(zn,cu)`
- L2867 `hasZncuSupp(d=day()`
- L2872 `toggleZncuSupp()`
- L2892 `openZncuConfig()`
- L2898 `renderRatios()`
- L2909 `ratioDetail(key)`
- L2926 `microCardHTML(m,x,personal)` — Tarjeta de un nutriente: cifra, barra con tu zona ideal en verde y una línea con la zona y de dónde sale.
- L2943 `renderMicrosForDay()` — Tus nutrientes en 3 bloques: Escudo Peat (límites), Diarios y Tanques (depósito 7 días). Respeta el filtro elegido.
- L2958 `renderMicroMap(t=totals()`
- L2971 `nutrientDetailForDay(key)`
- L2976 `editTargetsForm()`
- L2986 `mealData()`
- L2991 `renderMealSegments()`
- L2999 `mealDetail(index)`

### Registro: origen de la energía, tipos de grasa y «probar una ración»

- L3034 constante `FAT_KEYS`
- L3036 `fatData(entries=effectiveEntries()`
- L3042 `energyData(entries=effectiveEntries()`
- L3046 `segmentedBar(items,total,attr)`
- L3050 `renderMealChart()`
- L3055 `renderFat()`
- L3063 `fatDetail(key)`
- L3068 `energyDetail(key)`
- L3075 `portionCandidates(q='')`
- L3080 `openPortion()`
- L3093 `previewPortion()`

### Añadir: suplementos extra y batido con previsión de proteína

- L3108 `templates()`
- L3112 `renderExtra()`
- L3123 `updateExtra(reset=true)`
- L3135 `addExtra(id,amount)`
- L3151 `shakePreview()`
- L3152 `renderPresets()`

### Contexto Peat al tocar un gráfico (educativo, no clínico)

- L3167 constante `LENS`
- L3173 `lensKey(key)`
- L3174 `lensHTML(key)`
- L3178 `appendLens(key)`
- L3187 `weekDates()`

### IA en la página: conexión directa o por servidor

- L3197 constante `MEAL_WORD`
- L3198 `mealOfWord(w)`
- L3199 `mealFromText(raw,fallback)`
- L3203 `canonMeal(v,fallback)`
- L3211 `localMeal(raw,meal)`
- L3217 constante `AI_FALLBACK`
- L3218 constante `GEMINI_DEFAULTS`
- L3219 constante `GROQ_DEFAULTS`
- L3220 `aiTaskProfile(task,hasImg=false)`
- L3228 `geminiThinkLevel(model,want)`
- L3234 `supportsGeminiTemp(model)`
- L3235 `readSSE(res,onEvent)`
- L3254 `applyAIConfig(raw)`
- L3280 `aiError(msg,extra={})` — Si el modelo elegido tarda o falla (tiempo, 429, 5xx, 404), se reintenta solo con AI_FALLBACK.
- L3281 `callGemini(model,key,prompt,img,signal,opts={})`
- L3327 constante `AI_PROVIDERS` — Proveedores de IA: Gemini (gratis), Groq (gratis), ChatGPT, Claude, OpenRouter, cualquier API compatible con OpenAI, o servidor propio.
- L3335 `aiProv(m=$('ai-mode')`
- L3336 `aiBase(mode)`
- L3345 `chatHeaders(mode,key)`
- L3352 `callChat(mode,model,key,prompt,img,signal,opts={})` — ChatGPT, Claude, Groq, OpenRouter y APIs compatibles. Mismo contrato que callGemini: devuelve texto o lanza aiError (retry si merece reintento).
- L3406 `listModels(mode,key)` — Lista de modelos de la cuenta (para elegir uno sin saber su nombre exacto).
- L3421 constante `OLD_GEMINI_RE`
- L3422 constante `MODEL_PREF`
- L3423 `pickModel(ids,mode=$('ai-mode')`
- L3437 `ensureModel(st)`
- L3453 `syncProvider()`
- L3472 `requestAI(prompt,img,signal,modelOverride='',onStep=null,opts={})`
- L3509 constante `AI_PREF`
- L3510 `aiConnected()`
- L3511 `syncAI()`
- L3513 `saveAIPrefs()`
- L3514 `loadAIPrefs()`
- L3515 `openAISetup()`
- L3522 `upgradeTo16(s,o)`

### Semana: totales, 25 micros, ratios, mapa por día

- L3529 constante `MACROS`
- L3531 `cleanGoals(o,fallback)`
- L3536 `cleanCompare(o={})`
- L3540 `snapshotDay(d,reference='saved')`
- L3545 `upgradeTo17(s,o)`
- L3550 `entriesFor(d,source=weekSource)`
- L3554 `dayRow(dt,source=weekSource)`
- L3558 `goalsFor(dt)`
- L3564 `metricValue(r,key)`
- L3570 `targetOf(dt,key)`
- L3574 `weekSummary()`
- L3578 `aggregate(key,summary=weekSummary()`
- L3582 `tone(pct,mode='macro')`
- L3589 `pctText(a)`
- L3590 `weekProgress(a,color)`
- L3591 `renderWeekMicros(s)`
- L3603 `ratioAggregate(s,num,den)`
- L3607 `renderWeekRatios(s)`
- L3613 `renderWeekTable(s)`
- L3614 `weeklyDetail(key,oneDate=null)`
- L3623 `weekRatioDetail(key)`
- L3631 `shiftMonth(n)` — Calendar: compare explicit personal goals, never classify health or infer unrecorded days.
- L3637 `openDay(dt)`
- L3675 `withDayGoals(fn)`
- L3680 `renderMicros()`
- L3681 `nutrientDetail(key)`
- L3682 `editTargets()`
- L3683 `revealSection(id)`

### Semana: resumen rápido y tendencia de ocho semanas

- L3693 `summaryFor(start)`
- L3697 `ringSVG(pct,color,marker)`
- L3699 `trendData()` — Vista rápida de la semana: 4 anillos de macros, micros y ratios, y una tira de 7 días con colores.
- L3703 `renderTrends()`

### Semana y calendario (v34): 4 preguntas claras + calendario con tendencia

- L3720 constante `MACRO4` — 1 ¿Cómo voy? (media diaria frente a tu meta) · 2 Día a día · 3 Lo que más falta · 4 Tendencia. Luego el calendario.
- L3721 `macroTone(p)`
- L3722 `dayMacroPct(dt,k)`
- L3723 `renderWeekly()`
- L3746 `weekDetail(dt,picked)`
- L3754 `dayCard(dt)` — Ficha rápida de un día: 4 barras de macros + ratios en palabras. Se usa en Semana y en Calendario.
- L3764 `monthStats(month,key)` — Estadística de un mes para una métrica: % diario frente a la meta y media.
- L3770 `sparkline(pts)`
- L3776 `renderCalendar()`
- L3793 constante `MEALS` — One message can describe multiple meals; all-or-nothing import, no forced single meal.
- L3794 `splitMeals(raw)`
- L3804 `localDay(raw,fallback)`
- L3811 `askUnitWeightAI(foodName)`
- L3821 `promptUnitWeight(foodId,count,meal)`
- L3837 `analyzeDay(usePhoto=false)`

### Gimnasio: importación del CSV de cualquier app (Hevy, Strong, Fitbod, FitNotes…), sesiones y análisis IA

- L3897 `parseCsv(text)`
- L3912 `hevyDate(value,format='auto')`
- L3929 constante `MAP` — Columnas que se reconocen solas (Hevy, Strong, Fitbod, FitNotes, Jefit y CSV genéricos en inglés o español). El orden marca la prioridad.
- L3944 constante `GYM_APPS`
- L3946 `gymSig(headers)`
- L3947 `gymApp(headers)`
- L3948 `hevyMapping()`
- L3949 `gymSaved()`
- L3950 `renderMapping(parsed)`
- L3967 `optionalNum(v,min=0,max=1e7)`
- L3972 `durSec(v)` — Segundos a partir de «45», «1:30», «01:02:03» o «1h 5m 3s».
- L3979 `buildHevy(parsed,map)`
- L4013 `cleanWorkout(s)`
- L4020 `formatGymAI(txt)`
- L4031 `analyzeGym()`

### Gimnasio: progresión por peso y repeticiones, buscador y gráficos interactivos

- L4056 constante `GP` — Lee state.workouts18 (formato existente). No modifica los entrenamientos salvo «Eliminar sesión».
- L4057 constante `GP_ALIAS`
- L4067 `gpNorm(s)`
- L4068 `gpKey(name)`
- L4072 `gpF(n,d=0)`
- L4073 `gpDate(d,opt)`
- L4074 `gpMonday(d)`
- L4075 constante `GP_GROUPS`
- L4090 constante `GP_COLORS`
- L4091 `gpGroup(name)`
- L4092 `gpWorkSets(s)`
- L4094 `gpModel()`
- L4122 `gpSessionMetrics(e,sets)`
- L4137 constante `GP_METRICS`
- L4142 `gpMetricsFor(e)`
- L4143 `gpRangeHist(e)`
- L4144 `gpPRs(model)`
- L4167 `gpStatus(e)`
- L4185 `gpNext(e)`
- L4193 `gpChart(e)`
- L4221 `gpPointDetail(e)`
- L4227 `gpRepTable(e)`
- L4234 `gpKpis(model)`
- L4243 `gpWeekData(model,w)` — Datos de una semana de gimnasio (series por músculo y sesiones).
- L4248 `gpWeekLabel(w,short)`
- L4249 `gpWeekly(model)`
- L4268 `gpMuscles(model)`
- L4276 `gpHeat(model)` — v69: «Constancia» — mapa de días entrenados (como antes), con días de la semana, meses, intensidad y detalle al tocar.
- L4296 `gpExList(model)`
- L4303 `gpExDetail(model)`
- L4316 `gpDayFood(dt)`
- L4317 `gpNutrition(model)`
- L4324 `gpRecentPRs(model)`
- L4328 `gpSessions(model)`
- L4334 `gpSessionModal(id)`
- L4345 `gpWeekModal(w)`
- L4352 `gpSelect(key)`
- L4353 `gpClick(e)`
- L4370 `renderGym()`
- L4394 `upgradeTo19(s,o)` — v26: calcio 1.500 → 2.000 mg (Peat/Dinkov) solo donde seguía el valor antiguo por defecto; el pasado no se toca.
- L4403 `upgradeTo20(s,o)` — v27: azúcar con micros a 0, fichas USDA para las vacías, sin campos de día que no se usan.
- L4409 `upgradeTo18(s,o)`

### Herramientas de uso diario: menú Más, comidas de un vistazo, buscador, repetir comida, rápidos, copias

- L4434 `openMoreMenu()` — Menú «Más»: todo lo que no está en la barra, en botones grandes al alcance del pulgar.
- L4438 `showHelp()`
- L4442 constante `BACKUP_KEY` — Copias JSON: una sola función para todos los botones.
- L4444 `markBackup()`
- L4448 `exportJSON()`
- L4453 `drawBackupReminder()`
- L4465 `applyDensity()`
- L4477 `syncDayComplete()`
- L4480 `drawMeals()` — Comidas del día de un vistazo.
- L4488 `filterLog()` — Buscador de Registro.
- L4501 `clampNotes()` — Textos largos: dos líneas y «ver más».
- L4507 `recentFoods()`
- L4512 `quickChip(e,fav)`
- L4530 `drawQuickFoods()`
- L4559 `syncAddTools()` — Botones de «¿Qué has comido?»: un panel abierto cada vez.
- L4563 `toggleAddPanel(id)`
- L4576 `extractBiopeat(raw)` — Pegar la respuesta de Gemini: localiza el bloque BIOPEAT o el JSON dentro del texto.
- L4587 `pasteMessage(text,ok)`
- L4595 `copyGoals(s,o)` — Copia las metas globales guardadas (antes de v33 se perdían al recargar).
- L4606 `upgradeTo23(s,o)` — Ahora: vuelve al plan por defecto (145P/75G entreno, 130P/65G descanso), Ca:P 1,20, PUFA 4 g, C:P 3, y referencias de ratio en cada día.
- L4617 `upgradeTo25(s,o)` — Se repara con la ficha HSN (1,5 g de polvo = 165 mg de magnesio, es decir 110 mg por gramo), en la pauta y en los días guardados.
- L4623 `upgradeTo27(s,o)`
- L4640 `migrate(o)`

### Guardado: no se almacenan días que solo contienen la pauta automática sin cambios

- L4662 `storableState()`

### Render único: actualiza toda la página

- L4671 `nearView(el)`
- L4673 `flushLazy(force='')` — Semana y Gimnasio son las partes más pesadas: se repintan cuando están cerca de la pantalla o al ir a ellas.
- L4678 `scheduleLazyRender()`
- L4682 `render()`

### v58: referencias oficiales para comparar (adultos 19-50 años)

- L4719 constante `REF_NAMES` — Solo sirven para comparar: no cambian tus metas. B1 y B3 de la EFSA van por energía; aquí se usan para unas 2.400 kcal (hombre) y 2.000 kcal (mujer).
- L4720 constante `REF_TABLE`
- L4727 `refTargets(mode)`
- L4728 `syncMicroMode()`
- L4741 `mealByHour(h=new Date()`
- L4748 `syncMealByHour()`

### v43: restaurar copia con resumen, compartir copia, aviso de versión nueva y sin conexión

- L4759 `dataSummary(s)`
- L4763 `confirmImport(next,name)`
- L4770 `shareOrDownload(name,text,type)` — En el móvil abre «Compartir» (WhatsApp, Drive, correo…); en el ordenador descarga el archivo.
- L4776 `checkUpdate()`
- L4781 `showUpdate(v)`

### v50: «¿Qué me falta?» de Semana

- L4797 constante `GAP_PREFER`
- L4798 constante `GAP_SKIP`
- L4799 constante `GAP_UNIT`
- L4800 `gapQty(f,x)`
- L4801 `gapFoods(key,gap,ctx)`
- L4820 `weekSources(key,sum)`
- L4826 `gapRows(sum)` — Estado de cada micro esta semana: media diaria frente a su zona (con un 10 % de margen en lo que falta).
- L4839 `gapRow(x,open,meal,sum,ctx)`
- L4855 `renderGaps(sum,s)`

### Perfiles: sexo, objetivo, semana, comidas habituales y asistente

- L4880 `getSex(s=state)` — «v54» es solo el nombre histórico de la clave guardada: no se renombra.
- L4881 `isFemale(s=state)`
- L4882 `sexLabel(s=state)`
- L4883 `sexBadge(sex)`
- L4885 constante `OPT_BASE` — Cambios por sexo sobre la tabla OPT (mismo formato). Solo se cambia lo que tiene fuente; el resto es igual para los dos.
- L4886 constante `OPT_FEMALE`
- L4897 constante `NEW_PROFILE_MICRO` — Metas de partida de un perfil nuevo. Mujer: hierro, zinc y magnesio de las fuentes de arriba; A (1.500 µg = 5.000 UI) y D (50 µg = 2.000 UI) mantienen A:D en zona verde (2,5:1).
- L4898 `applySexOpt(sex)`
- L4900 `femaleWhy(key)` — Equilibrios del día: frase extra para mujer, con su fuente.
- L4905 `cleanPreset(p,fb)`
- L4909 `dayNamesFor(types)`
- L4911 `cleanV54(v,sex)` — Limpia los ajustes del perfil guardados. Sin datos (copias antiguas) se usan los de un perfil nuevo.
- L4921 `upgradeTo26(s,o)` — Si el perfil lo usaba, sus cifras pasan a sus metas guardadas (entreno/descanso) y la energía se calcula igual que antes.
- L4929 `profV()`
- L4930 `isTrainDay(i)`
- L4931 `activityName(i)`
- L4932 `dayFaf(i)`
- L4933 `presetDesc(cfg,shake)`
- L4937 `profileDescription()`
- L4945 constante `WIZ_STEPS` — Un único borrador «wiz». Se pinta dentro de la ventana normal (modal) y se repinta sin perder la posición.
- L4947 `wizCatalog()`
- L4948 `wizOpen(opts={})`
- L4964 `wizTitle()`
- L4965 `wizPaint(sameStep=true)`
- L4974 `wizSync()`
- L4993 `wizFoodOptions()`
- L4996 `wizPresetSummary(cfg,whey)`
- L5001 `wizPresetHTML(kind)`
- L5009 `wizPreview()`
- L5020 `wizLiveHTML()`
- L5024 `wizHTML()`
- L5071 `isStandalonePWA()`
- L5072 `isInAppWebview()`
- L5073 `isBraveBrowser()`
- L5074 `syncInstallButtons()`
- L5080 `buildTransferUrl()`
- L5095 `triggerPWAInstall()`
- L5130 `wizCommit()`
- L5181 `showPostWizInstallBanner(name)`

### v56: app pública — sugerencias de suplementos, guía de uso, centro «Más», buzón de sugerencias y gestos de una mano

- L5243 constante `ALL_DAYS` — No son recomendaciones médicas: el usuario elige y ajusta la dosis a su etiqueta. También puede añadir cualquier otro a mano.
- L5244 constante `SUPP_CATALOG`
- L5269 constante `PEAT_BASIC` — «Lo básico de Peat» al crear un perfil: comidas habituales y suplementos que suele recomendar su entorno (se pueden quitar en el paso 4).
- L5270 constante `PEAT_BREAKFAST`
- L5271 constante `PEAT_SHAKE`
- L5273 constante `WIZ_HELP` — Ayuda corta que sale arriba de cada paso del asistente.
- L5280 `benfoUser()`
- L5282 constante `ICON` — Iconos de línea propios (se ven igual en todos los móviles, a diferencia de los emojis).
- L5298 `ico(n)`
- L5300 constante `TOUR` — ----- Guía de uso (sale al terminar el asistente y siempre en Más → Guía de uso) -----
- L5309 `showTour(i=0)`
- L5321 constante `HUB` — ----- Centro «Más»: todo a un toque del pulgar -----
- L5322 `hubAction(v)`
- L5330 constante `FB_CATS` — Envíos anónimos directos al buzón de BioPeat (sin cuentas ni datos personales).
- L5332 `openFeedback()`
- L5336 `feedbackData()`
- L5343 `feedbackText()`
- L5344 `sendFeedback()`
- L5364 `shareFeedback()`
- L5381 `bindSheetSwipe()` — Deslizar la ventana hacia abajo desde su cabecera la cierra.
- L5388 `bindDateSwipe()` — Deslizar el recuadro de la fecha a izquierda o derecha cambia de día.

### v59: traducciones al inglés (una por línea; el texto en español con # en lugar de las cifras)

- L5396 constante `I18N_EN`

### v59: idioma (español / inglés)

- L5401 constante `NUM_RE` — Para un texto nuevo: añade su línea a I18N_EN (está justo encima). Lo que no esté en la tabla se queda en español.
- L5402 constante `WD_EN`
- L5403 `trOne(s)`
- L5411 constante `TR_VERB` — Plantillas para etiquetas con un nombre dentro («Editar Leche entera»). Solo se usan si el nombre se traduce o en atributos (aria-label…).
- L5412 constante `ES_FOOD_GYM`
- L5449 `trFood(s)`
- L5453 `trFoodRaw(s)`
- L5464 constante `TR_TPL`
- L5505 `trLower(s)`
- L5506 `trTpl(s,attr)`
- L5507 constante `FOOD_SEL`
- L5508 constante `TR_MEMO`
- L5510 `trMemo(k,fn)` — v89: caché de traducciones (mismo texto → mismo resultado). Se vacía al cargar el diccionario.
- L5511 `trText(s,attr=false)`
- L5512 `trTextRaw(s,attr)`
- L5522 `trNode(n)`
- L5541 `trEl(el)`
- L5554 `trTree(root)`
- L5563 `untrTree(root)` — Vuelve al español sin recargar: restaura los textos originales guardados.
- L5577 `flushTr()`
- L5578 `syncTrObserver()`
- L5583 `loadEnDict()`
- L5595 `setLang(l,quiet)`
- L5610 `langPickerHTML()`

### v59: estadísticas sin cookies (GoatCounter + Worker agregados), solo en la web publicada

- L5619 constante `GC_CODE`
- L5620 `pingAnalytics(extra={})`
- L5636 `startStats()`

### v59: mudanza de datos a otra dirección web (por ejemplo, un dominio propio)

- L5648 constante `MOVE_TAG` — Los datos viven en el navegador y van ligados a la dirección. Esto los empaqueta, comprimidos, en el enlace de la nueva dirección.
- L5649 `packMove()`
- L5657 `unpackMove(code)`
- L5668 `moveData()`
- L5678 `takeMoveCode()` — Se lee y se quita del enlace al arrancar (antes de abrir ninguna ventana, para que «Atrás» no lo devuelva).
- L5684 `checkMove(code)`
- L5703 `aiFrameworkLines()` — v69: marco de referencia del informe para IA. Así cualquier IA, aunque no conozca la app ni al usuario, sabe con qué comparar.

### Arranque

