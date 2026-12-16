# MAPA DEL CÓDIGO · BioPeat v92 (revisión de datos 27)

Generado con `python tools/mapa.py`. No lo edites a mano. Las líneas son orientativas: busca siempre por nombre.

Arquitectura modular: `index.html` (65 KB), `assets/styles.css`, `assets/data.js`, `assets/app.js` (530 KB) y `assets/i18n-en.js`.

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

- L81 constante `REF_MAP` — Valores de referencia USDA FoodData Central por 100 g (aprox.). Revisa tu etiqueta si difiere.
- L82 constante `REF_CACHE`
- L84 `ensureRefIndex()`
- L91 `refNutrients(id)`
- L99 constante `STRIP_PREP_RE`
- L100 `findRef(text,strict=false)`
- L123 `refCatalogCompact()`
- L124 `fromRef(id,amount,meal,note='',srcText='')`
- L129 `optInfo(k,goal)`
- L136 `optState(k,v,goal)` — Estado de un valor frente a su zona: 'none' | 'low' | 'ok' | 'high' | 'ref'
- L144 `optLine(k,goal,unit)`
- L151 `optRefHTML(k,goal,unit)`
- L152 constante `FAF`
- L154 constante `LOC`
- L158 `number(v,min=0,max=1e6)`
- L164 `decimalInputs(root=document)`
- L165 `localDate(d=new Date()`
- L166 `validDate(s)`
- L171 `shift(s,n)`
- L179 `stripProto(o)`
- L186 `cleanBio(b)`
- L195 constante `CONTEXT` — Contexto libre de cada perfil (lo escribe el usuario en sus notas). Vacío por defecto.
- L197 constante `GOAL_TYPES` — Ajustes de perfil por defecto (se usan ya en defaults(), por eso van aquí arriba). Detalle en «Perfiles: sexo, objetivo…».
- L203 constante `DAY_TYPES`
- L204 constante `NEW_V54`
- L208 `defaults()` — Usuario nuevo: sin pauta, sin desayuno ni batido fijos y sin alimentos de marca; el asistente lo configura.
- L211 `bmr(w=state.profile.weight)` — Mifflin-St Jeor: +5 en hombre, -161 en mujer.
- L217 `targetFor(d)` — Prioridad: 1) ajuste manual de ese día (state.days[d].macroGoals) 2) metas globales (targetMode all/split) 3) plan por defecto.
- L242 `cleanNutrients(o,required=false)`
- L261 `cleanEntry(e)`
- L266 `cleanPlan(p)`
- L270 `planEntry(p)`
- L279 `seedPlan(d,whichDate)`
- L283 `ensureDay(d=date)`
- L290 `effectiveEntries(d=day()`
- L291 constante `SALTED_IDS`
- L292 constante `SWEET_RE`
- L293 `inferFatShares(e,txt=normalize((e?.name||'')`
- L311 `inferredNutrients(e)`
- L353 `invalidateCalcCaches()`
- L354 `scheduleSnapRefresh()`
- L355 `totals(entries)`
- L367 `change(fn,message='Guardado')`
- L374 `afterPaint(fn)`
- L375 `queueSave(idle=false)`
- L382 `flushQueuedSave(hard=false)`
- L387 `undo()`
- L395 `toast(text,canUndo=false)`
- L403 constante `CLICK_HANDLERS` — Un solo listener de clic para toda la página; cada sección registra su manejador con onClick().
- L404 `onClick(fn)`
- L406 `attempt(fn)`
- L410 `modal(title,body)`
- L419 `modalRestore()`
- L429 `afterModal(fn)` — Cierra la ventana y espera a que el historial se asiente antes de desplazar la página.
- L430 `modalBack()`
- L431 `goDate(d)`
- L438 `renderHeader()`
- L451 `renderRows(entries)`
- L455 `entryValues(e)`
- L456 `renderLog()`
- L463 `fromFood(id,amount,meal)`
- L469 `pantryId(name)`
- L471 `rememberFood(e)` — Guarda en Mi despensa (por 100 g) un plato analizado por la IA, para reconocerlo después sin IA.
- L490 `addEntries(entries,message='Añadido',d=date,opts={})`
- L499 `recipe(kind)`
- L506 `summary(entries)`
- L510 `renderPresetInfo()`
- L523 `stripCode(raw)`
- L529 `sanitizeNutrients(o,grams=100,fallbackRefId='')`
- L562 `parseBIO(raw,meal=$('meal-select')`
- L574 `parseSmart(raw)`
- L578 constante `COUNT`
- L579 constante `UNIT_RE`
- L643 `offToNutrients(nut={},fallbackName='')` — Open Food Facts (gratis, sin clave, CORS nativo): consulta por código de barras o texto.
- L673 `lookupOFFBarcode(code,signal,ms=3200)`
- L689 `searchOFF(query,signal,ms=4500)`
- L708 `openProductSearch()`
- L747 `nutrientFields(n,prefix='n_')`
- L748 `readNutrients(form,prefix='n_')`
- L753 `editEntry(id)`
- L762 `editFood(id,pending=null)`
- L767 `usageStats(days=90)`
- L775 `renderFoods(forceList=false)`
- L787 `nutrientSources(key)`
- L794 constante `SUPP_SLOTS` — Tu pauta de hoy: checklist por momento del día. Marcar = toma confirmada; desmarcar = vuelve a prevista.
- L795 `suppSlot(meal)`
- L796 `renderSupps()`
- L811 `editPlan(id)`
- L818 `renderSettings()`

### IA y fotos: prompt BIOPEAT (ración completa; lo desconocido queda null, nunca 0)

- L839 `makePrompt(meal='Comida',note='')`
- L844 `pantryHint()` — Prompt específico de FOTO: un objeto por ingrediente, con tamaño estimado por referencias y tu despensa como base.
- L848 `pantryCompact()`
- L852 constante `MEAL_AI_SCHEMA`
- L914 `mealSystemPrompt(usePhoto)`
- L924 `hydrateAIItems(rawItems,fallback,usePhoto,aiModel,signal)`
- L973 `photoPrompt(meal,note)`
- L976 `resetPhoto()`
- L987 `openPhoto()`
- L993 `shrinkPhoto(file)`
- L1008 `blobToBase64(blob)`
- L1016 `selectPhoto(file)`

### Datos: validación, migración de copias antiguas, almacenamiento y copias

- L1047 `cleanDayGoals(g)` — Valida un ajuste manual de macros de un día: {p,f} y opcionalmente kcal.
- L1054 `cleanFood(id,f)`
- L1061 `migrateBase(o)`
- L1081 `download(name,text,type)`
- L1090 `portable()`
- L1146 `syncAppIcons()`
- L1157 `downloadAppIcons()`
- L1194 constante `PROFILES_KEY`
- L1196 `ensureProfilesStore()`
- L1216 `resetProfileSessionUI()`
- L1223 `saveProfilesStore(st)`
- L1232 `syncCurrentProfileToStore(snapObj=null,immediate=true)`
- L1243 `activeProfileName()`
- L1247 `renderProfilesList()`
- L1289 `switchProfile(id)`
- L1311 `deleteProfileById(id)`
- L1336 `refreshDrawerSummary()`
- L1353 `toggleLeftDrawer(force)`
- L1368 `buildAIExportText(rangeOverride)`
- L1623 `copyAIExport()`
- L1637 `downloadAIExport()`
- L1646 `renderDrawerChat()`
- L1665 `buildDrawerChatContext()`
- L1704 `buildDrawerChatPrompt(question)`
- L1716 `askDrawerAI(rawQuestion)`
- L1805 constante `CLOUD_OFF_KEY`
- L1816 `bytesToB64(u8)`
- L1817 `b64ToBytes(s)`
- L1818 `bytesToB64Url(u8)`
- L1819 `sha256Hex(str)`
- L1820 `sha256Bytes(str)`
- L1821 `generateSyncKey()`
- L1822 `ensureSyncKey()`
- L1823 `mirrorSyncKey(k)`
- L1824 `deriveSyncCreds(keyStr)`
- L1830 `hasMeaningfulData()`
- L1837 `buildCloudBundle()`
- L1844 `encryptVaultPayload(obj,keyStr)`
- L1852 `readDecompressedText(bytes,maxBytes=10*1024*1024)`
- L1868 `decryptVaultPayload(resp,keyStr)`
- L1880 `bundleHash(bundle)`
- L1884 `applyCloudBundle(o,rev=1)`
- L1894 `cloudPull(keyStr,opts={})`
- L1921 `mergeStateData(pm,sm)`
- L1944 `mergeCloudBundles(localB,remoteB)`
- L1959 `cloudPush(opts={})`
- L2024 `scheduleCloudPush()`
- L2031 `scheduleAutoCloudPull(delayMs=120)`
- L2051 `saveSyncToPassMgr()`
- L2058 `trySilentPassMgrRecovery()`
- L2068 `extractSyncKeyInput(val)`
- L2074 `applySyncKey(rawKey,opts={})`
- L2095 `takeSyncCode()`
- L2106 `renderCloudStatus()`
- L2129 `buildMagicSyncUrl()`
- L2136 `openMagicSyncModal()`
- L2145 `shareMagicSyncLink()`
- L2152 `copyMagicSyncLink()`
- L2157 `openCloudLinkModal()`
- L2160 `deleteCloudBackup(confirmed=false)`
- L2197 `mirrorToIDB(raw,profRaw)`
- L2200 `storageStatus()`
- L2207 `idbReadWrite(mode,value,key='current')`
- L2208 `openDB()`
- L2210 `flushDeferredSave()`
- L2220 `save(skipCloud=false)`

### Eventos generales: añadir con un toque, editar, eliminar

- L2249 `setQuantity(id,value,msg='Cantidad actualizada')`
- L2253 `niceStep(v)`
- L2254 `stepQuantity(id,dir)`
- L2308 `renderAppInfo(force=false)`
- L2340 `fastLoadLocal(raw)`
- L2358 `init()`
- L2394 `upgradeTo11(s,o)` — Revisión 11 (antigua): solo marca la revisión. La corrección de la pauta de entonces ya está en los datos.

### Navegación: una sola página; la barra inferior solo desplaza

- L2396 `setNav(v)`
- L2403 `scrollToEl(el,behavior)`
- L2418 `go(v,focus)`
- L2429 constante `THEME_KEY`
- L2430 constante `SUN_SVG`
- L2431 constante `MOON_SVG`
- L2433 `syncThemeUI()`
- L2447 `toggleTheme()`
- L2457 `syncLogoTheme()`
- L2467 `scRefs()`
- L2468 `invalidateScrollGeo()`
- L2469 `getScrollGeo()`
- L2484 `applyMenuBtnState(geo)`
- L2514 `syncDatePill(geo)`
- L2533 `clampBtnPos(el,x,y)`
- L2543 `bindDraggableBtn(el,storeKey)`
- L2604 `bindDrawerGestures()`
- L2633 `onResizeFrame()` — v89: un solo ajuste por fotograma al girar o redimensionar.
- L2647 `onScrollFrame()`
- L2656 `animateValue(el,to,suffix='%',digits=0)`
- L2667 `tick(now)`
- L2670 `macroCard(key,name,color)`
- L2671 `renderToday()`
- L2695 `renderBio()`
- L2720 `kindTag(k)`

### Recomendación del día: ideas sencillas con lo que hay en casa y lo que sueles comer; IA opcional

- L2722 constante `HOME`
- L2724 `coachCandidates()`
- L2730 `coachIdeas(t,g,ref,meal)`
- L2749 `coachQuickAdd(key)`
- L2757 `renderCoach()`
- L2779 `coachPrompt()`
- L2788 `nutrientDetailStandard(key)`
- L2803 `updateMacroPreview()`

### Hoy: anillos de macros, ratios, micros (B1 = benfotiamina aparte)

- L2809 `upgradeTo12(s,o)`
- L2814 `benfotiamineTotals(entries=effectiveEntries()`
- L2823 `dayActive(d)` — Un día cuenta si tiene comidas o alguna toma real (manual o confirmada). Los días sin registro restan: el depósito se vacía.
- L2825 `rollingWindow(dt=date,source='all')` — Depósito de 7 días que termina en dt: suma de lo ingerido / (7 × meta). Cada día nuevo entra y el más antiguo sale.
- L2842 `rollingMicro(key,dt=date,source='all')`
- L2856 `microStat(m,t=totals()`
- L2861 `metric(m,t=totals()`

### Equilibrio del día: 5 ratios explicados en lenguaje sencillo, con el porqué y cómo llegar

- L2868 constante `RATIO_NAMES` — solver: {num,den,target} → busca cuánto de un alimento hace que num/den alcance target (mantener ≥ target).
- L2869 `ratioInfo(key,t=totals()`
- L2908 `ratioFixes(info,t=totals()` — Alimentos de tu despensa que llevan el ratio a la meta, con la cantidad exacta (ración razonable).
- L2925 constante `RATIO_ENDS`
- L2927 `ratioZones(i)` — v68: cada equilibrio tiene una zona «aceptable» (ni verde ni mala) y su meta visible en la tarjeta.
- L2935 `ratioTone(i)`
- L2940 constante `NEAR_HEAD`
- L2941 `ratioBar(i,big=false)`
- L2950 `ratioNeedBase(i,t=totals()` — v44: qué te falta (o te sobra) en cada equilibrio, con la cantidad que cambia el resultado.
- L2968 `needHTML(i,t)`
- L2969 `ratioNeed(i,t=totals()`
- L2973 `adBalance(t=totals()`
- L3000 `zncuSuppKey()`
- L3001 `zncuSuppCfg()`
- L3023 `zncuDoseLabel(zn,cu)`
- L3026 `hasZncuSupp(d=day()`
- L3031 `toggleZncuSupp()`
- L3051 `openZncuConfig()`
- L3057 `renderRatios()`
- L3068 `ratioDetail(key)`
- L3085 `microCardHTML(m,x,personal)` — Tarjeta de un nutriente: cifra, barra con tu zona ideal en verde y una línea con la zona y de dónde sale.
- L3102 `renderMicrosForDay()` — Tus nutrientes en 3 bloques: Escudo Peat (límites), Diarios y Tanques (depósito 7 días). Respeta el filtro elegido.
- L3117 `renderMicroMap(t=totals()`
- L3130 `nutrientDetailForDay(key)`
- L3135 `editTargetsForm()`
- L3145 `mealData()`
- L3150 `renderMealSegments()`
- L3158 `mealDetail(index)`

### Registro: origen de la energía, tipos de grasa y «probar una ración»

- L3193 constante `FAT_KEYS`
- L3195 `fatData(entries=effectiveEntries()`
- L3201 `energyData(entries=effectiveEntries()`
- L3205 `segmentedBar(items,total,attr)`
- L3209 `renderMealChart()`
- L3214 `renderFat()`
- L3222 `fatDetail(key)`
- L3227 `energyDetail(key)`
- L3234 `portionCandidates(q='')`
- L3239 `openPortion()`
- L3252 `previewPortion()`

### Añadir: suplementos extra y batido con previsión de proteína

- L3267 `templates()`
- L3271 `renderExtra()`
- L3282 `updateExtra(reset=true)`
- L3294 `addExtra(id,amount)`
- L3310 `shakePreview()`
- L3311 `renderPresets()`

### Contexto Peat al tocar un gráfico (educativo, no clínico)

- L3326 constante `LENS`
- L3332 `lensKey(key)`
- L3333 `lensHTML(key)`
- L3337 `appendLens(key)`
- L3346 `weekDates()`

### IA en la página: conexión directa o por servidor

- L3356 constante `MEAL_WORD`
- L3357 `mealOfWord(w)`
- L3358 `mealFromText(raw,fallback)`
- L3362 `canonMeal(v,fallback)`
- L3370 `localMeal(raw,meal)`
- L3376 constante `AI_FALLBACK`
- L3377 constante `GEMINI_DEFAULTS`
- L3378 constante `GROQ_DEFAULTS`
- L3379 `aiTaskProfile(task,hasImg=false)`
- L3388 `geminiThinkLevel(model,want)`
- L3394 `supportsGeminiTemp(model)`
- L3395 `readSSE(res,onEvent)`
- L3414 `applyAIConfig(raw)`
- L3440 `aiError(msg,extra={})` — Si el modelo elegido tarda o falla (tiempo, 429, 5xx, 404), se reintenta solo con AI_FALLBACK.
- L3441 `callGemini(model,key,prompt,img,signal,opts={})`
- L3487 constante `AI_PROVIDERS` — Proveedores de IA: Gemini (gratis), Groq (gratis), ChatGPT, Claude, OpenRouter, cualquier API compatible con OpenAI, o servidor propio.
- L3495 `aiProv(m=$('ai-mode')`
- L3496 `aiBase(mode)`
- L3505 `chatHeaders(mode,key)`
- L3512 `callChat(mode,model,key,prompt,img,signal,opts={})` — ChatGPT, Claude, Groq, OpenRouter y APIs compatibles. Mismo contrato que callGemini: devuelve texto o lanza aiError (retry si merece reintento).
- L3566 `listModels(mode,key)` — Lista de modelos de la cuenta (para elegir uno sin saber su nombre exacto).
- L3581 constante `OLD_GEMINI_RE`
- L3582 constante `MODEL_PREF`
- L3583 `pickModel(ids,mode=$('ai-mode')`
- L3597 `ensureModel(st)`
- L3613 `syncProvider()`
- L3632 `requestAI(prompt,img,signal,modelOverride='',onStep=null,opts={})`
- L3669 constante `AI_PREF`
- L3670 `aiConnected()`
- L3671 `syncAI()`
- L3673 `saveAIPrefs()`
- L3674 `loadAIPrefs()`
- L3675 `openAISetup()`
- L3682 `upgradeTo16(s,o)`

### Semana: totales, 25 micros, ratios, mapa por día

- L3689 constante `MACROS`
- L3691 `cleanGoals(o,fallback)`
- L3696 `cleanCompare(o={})`
- L3700 `snapshotDay(d,reference='saved')`
- L3705 `upgradeTo17(s,o)`
- L3710 `entriesFor(d,source=weekSource)`
- L3714 `dayRow(dt,source=weekSource)`
- L3723 `goalsFor(dt)`
- L3732 `metricValue(r,key)`
- L3738 `targetOf(dt,key)`
- L3742 `weekSummary()`
- L3746 `aggregate(key,summary=weekSummary()`
- L3750 `tone(pct,mode='macro')`
- L3757 `pctText(a)`
- L3758 `weekProgress(a,color)`
- L3759 `renderWeekMicros(s)`
- L3771 `ratioAggregate(s,num,den)`
- L3775 `renderWeekRatios(s)`
- L3781 `renderWeekTable(s)`
- L3782 `weeklyDetail(key,oneDate=null)`
- L3791 `weekRatioDetail(key)`
- L3799 `shiftMonth(n)` — Calendar: compare explicit personal goals, never classify health or infer unrecorded days.
- L3805 `openDay(dt)`
- L3843 `withDayGoals(fn)`
- L3848 `renderMicros()`
- L3849 `nutrientDetail(key)`
- L3850 `editTargets()`
- L3851 `revealSection(id)`

### Semana: resumen rápido y tendencia de ocho semanas

- L3861 `summaryFor(start)`
- L3865 `ringSVG(pct,color,marker)`
- L3867 `trendData()` — Vista rápida de la semana: 4 anillos de macros, micros y ratios, y una tira de 7 días con colores.
- L3871 `renderTrends()`

### Semana y calendario (v34): 4 preguntas claras + calendario con tendencia

- L3888 constante `MACRO4` — 1 ¿Cómo voy? (media diaria frente a tu meta) · 2 Día a día · 3 Lo que más falta · 4 Tendencia. Luego el calendario.
- L3889 constante `MACRO4_COL`
- L3893 `macroTone(p)`
- L3894 `dayMacroPct(dt,k)`
- L3895 `renderWeekly()`
- L3922 `weekDetail(dt,picked)`
- L3930 `dayCard(dt)` — Ficha rápida de un día: 4 barras de macros + ratios en palabras. Se usa en Semana y en Calendario.
- L3940 `monthStats(month,key)` — Estadística de un mes para una métrica: % diario frente a la meta y media.
- L3951 `sparkline(pts)`
- L3957 `renderCalendar()`
- L3974 constante `MEALS` — One message can describe multiple meals; all-or-nothing import, no forced single meal.
- L3975 `splitMeals(raw)`
- L3985 `localDay(raw,fallback)`
- L3992 `askUnitWeightAI(foodName)`
- L4002 `promptUnitWeight(foodId,count,meal)`
- L4018 `analyzeDay(usePhoto=false)`

### Gimnasio: importación del CSV de cualquier app (Hevy, Strong, Fitbod, FitNotes…), sesiones y análisis IA

- L4078 `parseCsv(text)`
- L4093 `hevyDate(value,format='auto')`
- L4110 constante `MAP` — Columnas que se reconocen solas (Hevy, Strong, Fitbod, FitNotes, Jefit y CSV genéricos en inglés o español). El orden marca la prioridad.
- L4125 constante `GYM_APPS`
- L4127 `gymSig(headers)`
- L4128 `gymApp(headers)`
- L4129 `hevyMapping()`
- L4130 `gymSaved()`
- L4131 `renderMapping(parsed)`
- L4148 `optionalNum(v,min=0,max=1e7)`
- L4153 `durSec(v)` — Segundos a partir de «45», «1:30», «01:02:03» o «1h 5m 3s».
- L4160 `buildHevy(parsed,map)`
- L4194 `cleanWorkout(s)`
- L4201 `formatGymAI(txt)`
- L4212 `analyzeGym()`

### Gimnasio: progresión por peso y repeticiones, buscador y gráficos interactivos

- L4237 constante `GP` — Lee state.workouts18 (formato existente). No modifica los entrenamientos salvo «Eliminar sesión».
- L4238 constante `GP_ALIAS`
- L4248 `gpNorm(s)`
- L4249 `gpKey(name)`
- L4253 `gpF(n,d=0)`
- L4254 `gpDate(d,opt)`
- L4255 `gpMonday(d)`
- L4256 constante `GP_GROUPS`
- L4271 constante `GP_COLORS`
- L4272 `gpGroup(name)`
- L4273 `gpWorkSets(s)`
- L4275 `gpModel()`
- L4303 `gpSessionMetrics(e,sets)`
- L4318 constante `GP_METRICS`
- L4323 `gpMetricsFor(e)`
- L4324 `gpRangeHist(e)`
- L4325 `gpPRs(model)`
- L4348 `gpStatus(e)`
- L4366 `gpNext(e)`
- L4374 `gpChart(e)`
- L4402 `gpPointDetail(e)`
- L4408 `gpRepTable(e)`
- L4415 `gpKpis(model)`
- L4424 `gpWeekData(model,w)` — Datos de una semana de gimnasio (series por músculo y sesiones).
- L4429 `gpWeekLabel(w,short)`
- L4430 `gpWeekly(model)`
- L4449 `gpMuscles(model)`
- L4457 `gpHeat(model)` — v69: «Constancia» — mapa de días entrenados (como antes), con días de la semana, meses, intensidad y detalle al tocar.
- L4477 `gpExList(model)`
- L4484 `gpExDetail(model)`
- L4497 `gpDayFood(dt)`
- L4498 `gpNutrition(model)`
- L4505 `gpRecentPRs(model)`
- L4509 `gpSessions(model)`
- L4515 `gpSessionModal(id)`
- L4526 `gpWeekModal(w)`
- L4533 `gpSelect(key)`
- L4534 `gpClick(e)`
- L4551 `renderGym()`
- L4575 `upgradeTo19(s,o)` — v26: calcio 1.500 → 2.000 mg (Peat/Dinkov) solo donde seguía el valor antiguo por defecto; el pasado no se toca.
- L4584 `upgradeTo20(s,o)` — v27: azúcar con micros a 0, fichas USDA para las vacías, sin campos de día que no se usan.
- L4590 `upgradeTo18(s,o)`

### Herramientas de uso diario: menú Más, comidas de un vistazo, buscador, repetir comida, rápidos, copias

- L4615 `openMoreMenu()` — Menú «Más»: todo lo que no está en la barra, en botones grandes al alcance del pulgar.
- L4619 `showHelp()`
- L4623 constante `BACKUP_KEY` — Copias JSON: una sola función para todos los botones.
- L4625 `markBackup()`
- L4629 `exportJSON()`
- L4634 `drawBackupReminder()`
- L4646 `applyDensity()`
- L4658 `syncDayComplete()`
- L4661 `drawMeals()` — Comidas del día de un vistazo.
- L4669 `filterLog()` — Buscador de Registro.
- L4682 `clampNotes(root=document)` — Textos largos: dos líneas y «ver más».
- L4688 `recentFoods()`
- L4693 `quickChip(e,fav)`
- L4711 `drawQuickFoods()`
- L4740 `syncAddTools()` — Botones de «¿Qué has comido?»: un panel abierto cada vez.
- L4744 `toggleAddPanel(id)`
- L4757 `extractBiopeat(raw)` — Pegar la respuesta de Gemini: localiza el bloque BIOPEAT o el JSON dentro del texto.
- L4768 `pasteMessage(text,ok)`
- L4776 `copyGoals(s,o)` — Copia las metas globales guardadas (antes de v33 se perdían al recargar).
- L4787 `upgradeTo23(s,o)` — Ahora: vuelve al plan por defecto (145P/75G entreno, 130P/65G descanso), Ca:P 1,20, PUFA 4 g, C:P 3, y referencias de ratio en cada día.
- L4798 `upgradeTo25(s,o)` — Se repara con la ficha HSN (1,5 g de polvo = 165 mg de magnesio, es decir 110 mg por gramo), en la pauta y en los días guardados.
- L4804 `upgradeTo27(s,o)`
- L4821 `migrate(o)`

### Guardado: no se almacenan días que solo contienen la pauta automática sin cambios

- L4843 `storableState()`

### Render único: actualiza toda la página

- L4852 `nearView(el)`
- L4854 `flushLazy(force='',geo=null,sy=null)` — Semana y Gimnasio son las partes más pesadas: se repintan cuando están cerca de la pantalla o al ir a ellas.
- L4861 `scheduleLazyRender()`
- L4866 `resetRenderSigs()`
- L4867 `render()`

### v58: referencias oficiales para comparar (adultos 19-50 años)

- L4923 constante `REF_NAMES` — Solo sirven para comparar: no cambian tus metas. B1 y B3 de la EFSA van por energía; aquí se usan para unas 2.400 kcal (hombre) y 2.000 kcal (mujer).
- L4924 constante `REF_TABLE`
- L4931 `refTargets(mode)`
- L4932 `syncMicroMode()`
- L4945 `mealByHour(h=new Date()`
- L4952 `syncMealByHour()`

### v43: restaurar copia con resumen, compartir copia, aviso de versión nueva y sin conexión

- L4963 `dataSummary(s)`
- L4967 `confirmImport(next,name)`
- L4974 `shareOrDownload(name,text,type)` — En el móvil abre «Compartir» (WhatsApp, Drive, correo…); en el ordenador descarga el archivo.
- L4980 `checkUpdate()`
- L4985 `showUpdate(v)`

### v50: «¿Qué me falta?» de Semana

- L5001 constante `GAP_PREFER`
- L5002 constante `GAP_SKIP`
- L5003 constante `GAP_UNIT`
- L5004 `gapQty(f,x)`
- L5005 `gapFoods(key,gap,ctx)`
- L5024 `weekSources(key,sum)`
- L5030 `gapRows(sum)` — Estado de cada micro esta semana: media diaria frente a su zona (con un 10 % de margen en lo que falta).
- L5043 `gapRow(x,open,meal,sum,ctx)`
- L5059 `renderGaps(sum,s)`

### Perfiles: sexo, objetivo, semana, comidas habituales y asistente

- L5084 `getSex(s=state)` — «v54» es solo el nombre histórico de la clave guardada: no se renombra.
- L5085 `isFemale(s=state)`
- L5086 `sexLabel(s=state)`
- L5087 `sexBadge(sex)`
- L5089 constante `OPT_BASE` — Cambios por sexo sobre la tabla OPT (mismo formato). Solo se cambia lo que tiene fuente; el resto es igual para los dos.
- L5090 constante `OPT_FEMALE`
- L5101 constante `NEW_PROFILE_MICRO` — Metas de partida de un perfil nuevo. Mujer: hierro, zinc y magnesio de las fuentes de arriba; A (1.500 µg = 5.000 UI) y D (50 µg = 2.000 UI) mantienen A:D en zona verde (2,5:1).
- L5102 `applySexOpt(sex)`
- L5104 `femaleWhy(key)` — Equilibrios del día: frase extra para mujer, con su fuente.
- L5109 `cleanPreset(p,fb)`
- L5113 `dayNamesFor(types)`
- L5115 `cleanV54(v,sex)` — Limpia los ajustes del perfil guardados. Sin datos (copias antiguas) se usan los de un perfil nuevo.
- L5125 `upgradeTo26(s,o)` — Si el perfil lo usaba, sus cifras pasan a sus metas guardadas (entreno/descanso) y la energía se calcula igual que antes.
- L5133 `profV()`
- L5134 `isTrainDay(i)`
- L5135 `activityName(i)`
- L5136 `dayFaf(i)`
- L5137 `presetDesc(cfg,shake)`
- L5141 `profileDescription()`
- L5149 constante `WIZ_STEPS` — Un único borrador «wiz». Se pinta dentro de la ventana normal (modal) y se repinta sin perder la posición.
- L5151 `wizCatalog()`
- L5152 `wizOpen(opts={})`
- L5168 `wizTitle()`
- L5169 `wizPaint(sameStep=true)`
- L5178 `wizSync()`
- L5197 `wizFoodOptions()`
- L5200 `wizPresetSummary(cfg,whey)`
- L5205 `wizPresetHTML(kind)`
- L5213 `wizPreview()`
- L5224 `wizLiveHTML()`
- L5228 `wizHTML()`
- L5275 `isStandalonePWA()`
- L5276 `isInAppWebview()`
- L5277 `isBraveBrowser()`
- L5278 `syncInstallButtons()`
- L5284 `buildTransferUrl()`
- L5299 `triggerPWAInstall()`
- L5334 `wizCommit()`
- L5385 `showPostWizInstallBanner(name)`

### v56: app pública — sugerencias de suplementos, guía de uso, centro «Más», buzón de sugerencias y gestos de una mano

- L5447 constante `ALL_DAYS` — No son recomendaciones médicas: el usuario elige y ajusta la dosis a su etiqueta. También puede añadir cualquier otro a mano.
- L5448 constante `SUPP_CATALOG`
- L5473 constante `PEAT_BASIC` — «Lo básico de Peat» al crear un perfil: comidas habituales y suplementos que suele recomendar su entorno (se pueden quitar en el paso 4).
- L5474 constante `PEAT_BREAKFAST`
- L5475 constante `PEAT_SHAKE`
- L5477 constante `WIZ_HELP` — Ayuda corta que sale arriba de cada paso del asistente.
- L5484 `benfoUser()`
- L5486 constante `ICON` — Iconos de línea propios (se ven igual en todos los móviles, a diferencia de los emojis).
- L5502 `ico(n)`
- L5504 constante `TOUR` — ----- Guía de uso (sale al terminar el asistente y siempre en Más → Guía de uso) -----
- L5513 `showTour(i=0)`
- L5525 constante `HUB` — ----- Centro «Más»: todo a un toque del pulgar -----
- L5526 `hubAction(v)`
- L5534 constante `FB_CATS` — Envíos anónimos directos al buzón de BioPeat (sin cuentas ni datos personales).
- L5536 `openFeedback()`
- L5540 `feedbackData()`
- L5547 `feedbackText()`
- L5548 `sendFeedback()`
- L5568 `shareFeedback()`
- L5585 `bindSheetSwipe()` — Deslizar la ventana hacia abajo desde su cabecera la cierra.
- L5592 `bindDateSwipe()` — Deslizar el recuadro de la fecha a izquierda o derecha cambia de día.

### v59: traducciones al inglés (una por línea; el texto en español con # en lugar de las cifras)

- L5600 constante `I18N_EN`

### v59: idioma (español / inglés)

- L5605 constante `NUM_RE` — Para un texto nuevo: añade su línea a I18N_EN (está justo encima). Lo que no esté en la tabla se queda en español.
- L5606 constante `WD_EN`
- L5607 `trOne(s)`
- L5615 constante `TR_VERB` — Plantillas para etiquetas con un nombre dentro («Editar Leche entera»). Solo se usan si el nombre se traduce o en atributos (aria-label…).
- L5616 constante `ES_FOOD_GYM`
- L5653 `trFood(s)`
- L5657 `trFoodRaw(s)`
- L5668 constante `TR_TPL`
- L5709 `trLower(s)`
- L5710 `trTpl(s,attr)`
- L5711 constante `FOOD_SEL`
- L5712 constante `TR_MEMO`
- L5714 `trMemo(k,fn)` — v89: caché de traducciones (mismo texto → mismo resultado). Se vacía al cargar el diccionario.
- L5715 `trText(s,attr=false)`
- L5716 `trTextRaw(s,attr)`
- L5726 `trNode(n)`
- L5745 `trEl(el)`
- L5758 `trTree(root)`
- L5767 `untrTree(root)` — Vuelve al español sin recargar: restaura los textos originales guardados.
- L5781 `flushTr()`
- L5782 `syncTrObserver()`
- L5787 `loadEnDict()`
- L5799 `setLang(l,quiet)`
- L5814 `langPickerHTML()`

### v59: estadísticas sin cookies (GoatCounter + Worker agregados), solo en la web publicada

- L5822 constante `GC_CODE`
- L5823 `pingAnalytics(extra={})`
- L5839 `startStats()`

### v59: mudanza de datos a otra dirección web (por ejemplo, un dominio propio)

- L5851 constante `MOVE_TAG` — Los datos viven en el navegador y van ligados a la dirección. Esto los empaqueta, comprimidos, en el enlace de la nueva dirección.
- L5852 `packMove()`
- L5860 `unpackMove(code)`
- L5871 `moveData()`
- L5881 `takeMoveCode()` — Se lee y se quita del enlace al arrancar (antes de abrir ninguna ventana, para que «Atrás» no lo devuelva).
- L5887 `checkMove(code)`
- L5906 `aiFrameworkLines()` — v69: marco de referencia del informe para IA. Así cualquier IA, aunque no conozca la app ni al usuario, sabe con qué comparar.

### Arranque

