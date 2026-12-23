"use strict";
/*
 BioPeat · app.js pinta «Hoy» al abrir; extra.js trae el resto justo después (loadExtra). Mismo ámbito global.
 Estructura (entre los dos):
   1. Datos base: FOODS, MICRO, utilidades y estado (state, date…).
   2. Lógica de nutrientes, pauta, totales, cambios con deshacer (change/undo).
   3. Secciones de la página: Hoy, Añadir, Registro, Micros, Pauta, Semana, Calendario, Gimnasio, Ajustes.
   4. Herramientas: menú Más, rápidos/favoritos, repetir comida, buscador, copias.
   5. migrate(): copia/almacenamiento antiguo -> formato actual (pipeline migrateBase + upgradeToNN).
   6. render(): ÚNICO punto que repinta toda la página. init(): arranque.
 Reglas: cada función se define una sola vez; no reasignar funciones para "envolverlas".
 Claves guardadas que NO deben renombrarse: compare17, workouts18, favorites22, microTargets17,
 goalOrigin17, ratioGoals17 y la clave de almacenamiento STORE ('biopeat_pro_v10').
 Metas del día: SIEMPRE con targetFor(fecha) / dayGoal(). Nunca guardar metas calculadas dentro de cada día.
 Migraciones: upgradeToNN(s,o) se ejecuta UNA vez: comprobar (Number(o.appRevision)||0)<NN y subir APP_REVISION.
 Registro de cambios (una línea por versión, la más nueva arriba; detalle en CONTEXTO_BIOPEAT.md):
   v105 · Claude · Colores suaves para distinguir de un vistazo músculos, comidas y menú, amarillo para «falta poco», Hoy con menos texto y lo importante en grande, equilibrios en palabras («Falta calcio»), apuntar y editar entrenos a mano, Añadir sin pestañas, mejora de cada ejercicio en 3 meses sin contar cambios de máquina y vídeo nuevo en la web.
   v104 · Claude · Más sobria y clara: tarjetas lisas y colores con un solo significado, botón de entreno o descanso en Hoy, equilibrio tras los macros, Progreso rehecho en Semana, Mes y 2 meses, gimnasio en un color, buscador en Comidas, frascos con la raya del 100 %, ajustes más limpios, guía nueva de seis láminas y vídeo nuevo en la web.
   v103 · Claude · Lectura más clara: barra Hoy · Gimnasio · + · Progreso · Más, pestañas del día dentro de Hoy, micros separados en diarios, depósitos y con tope, evolución del mes arriba con todas las macros y micros, batido recuperado, guía nueva de cinco pasos, menos tamaños de letra y menú lateral más rápido.
   v102 · Claude · Rediseño completo: cada sección en su pantalla (se cambia deslizando o con la barra de cristal), bandeja «Más» con todo, colores sobrios y menos texto. Registro, Semana, Gimnasio, Nutrientes y menú lateral nuevos; añadir comida va más rápido.
   v101 · Claude · La portada (inicio.html) cuenta sin cookies de qué red llegan las visitas y cuántas abren la app.
   v100 · Claude · Si se llena el espacio rápido del navegador, los datos pasan solos al almacén grande y al abrir se lee siempre la última versión (antes se perdía lo último). Si no se pueden leer, avisa y no sobrescribe nada, ni aquí ni en la nube.
   v99 · Claude · Mi despensa ya no olvida: lo que escribes sin IA también se guarda, y sale todo lo que hayas comido alguna vez aunque no tuviera ficha (cada perfil, lo suyo). Se encuentra con las palabras en otro orden, en plural o en inglés, y «Ver más» enseña la lista entera.
   v98 · Claude · Web de inicio: miniatura del vídeo en la portada y en la barra fija; al tocarla se ve a pantalla completa.
   v97 · Claude · El mismo plato da los mismos micronutrientes en español y en inglés: manda el plato y no el acompañamiento («pan con tomate» es pan; «sardinas en aceite», sardinas) y se reconocen decenas de nombres más en inglés. En inglés también se usa tu despensa y «1 naranja» ya es la fruta, no el zumo.
   v96 · Claude · Web de inicio (inicio.html) nueva: un día completo que avanza al bajar, demos que se tocan, vídeo de la app e instalación guiada en cualquier navegador. En inglés, la app entera sale traducida desde el primer arranque.
   v95 · Claude · Arranque en dos partes: «Hoy» se pinta primero (app.js) y el resto llega justo después (extra.js); toques más rápidos. Las bebidas con alcohol conservan sus calorías. El aspecto no cambia.
   v94 · Antigravity · IA del menú («Pregunta a tu IA»): espera generosa al modelo principal (45 s inicial, 28 s texto / 35 s foto en general) sin degradar mientras hace streaming, fallback solo por saturación/cuota/error real o timeout agotado, salida hasta 4096 tokens para evitar respuestas cortadas e indicador vivo de espera con cancelación.
   v93 · Antigravity · Poda semántica de código (-70 % de líneas en CSS sin capas duplicadas ni selectores muertos, -227 claves i18n huérfanas y código muerto retirado en JS), renderizado lazy por viewport para vistas fuera de pantalla (>2x–10x en toques), scroll 100 % libre de render/layout, caché de respuestas IA y normas permanentes de velocidad en AGENTS.md.
   v92 · Antigravity · Rendimiento medido >2x sobre v91: arranque rápido sin re-validar historial en la misma revisión, render incremental por firma de datos con traducción EN acotada a secciones modificadas, ventana rodante de 7 días en 1 sola pasada, scroll sin lecturas de layout (caché geométrica), detalles semanales bajo demanda, compresión de fotos acelerada por hardware y prompt de IA un 50 % más compacto.
   v91 · Antigravity · Rendimiento 2x (SW Cache-First para assets versionados, memoización de dayRow/goalsFor, snapshot diferido en change(), scroll sin layout thrashing, SVG cacheado y animación sin disparos de MutationObserver), IA de fotos 2x más rápida y clasificación nutricional completa (25 vitaminas/minerales), blindaje de sincronización E2EE y ciberseguridad en Worker, y nueva landing móvil interactiva de alta conversión.
   v90 · Antigravity · Corrección de codificación UTF-8 en index.html (eliminado mojibake y BOM de v89), reajuste automático del scroll al destino tras content-visibility en el menú Más (Ajustes, Gimnasio, Nutrientes, Tu pauta) y refresco de caché PWA (biopeat-v23).
   v89 · Copilot · Rendimiento sin cambios visibles: traducción EN memoizada (caché de textos), scroll sin consultas repetidas al DOM ni repintado de menú si no cambia la sección, resize agrupado por fotograma.
   v88 · Antigravity · Corrección de validación de grasas: normalización automática de satFat/monoFat/pufa frente a la grasa total y escalado proporcional desde fichas de referencia para evitar bloqueos en alimentos bajos en grasa (como yogur desnatado).
v45 · Claude · En cada barra de equilibrio se indica qué hay a cada lado (más fósforo / más calcio, etc.) y las metas se explican con «por cada 1 de…».
   v44 · Claude · Nueva comida «Media mañana» entre desayuno y comida (se elige sola de 10 a 13 h si ya has desayunado) y cada equilibrio del día indica qué te falta o te sobra y cuánto.
   v43 · Copilot · IA con reintentos automáticos si Gemini está saturado, aviso de versión nueva, restaurar copia con resumen previo, copia directa a WhatsApp/Drive desde el móvil y aviso sin conexión.
   v42 · Copilot · Logo nuevo desde cero (B dorada en línea con una P dorada maciza dentro, sobre azul noche), icono real del móvil en PNG y tema de la app en azul noche y dorado.
   v41 · Gemini · Corrección en la descarga simultánea de icon-512.png junto a los demás iconos de la app.
v40 · Gemini · Rediseño profesional del logo B+P (P dorada dentro de B esmeralda), descarga de iconos PNG para el cajón de apps y ajuste sutil de colores y brillos.
v39 · Claude · Logo nuevo: P verde con la barriga de la B en blanco sobre azul marino, también en la cabecera.
   v38 · Claude · Icono nuevo de la app: monograma B+P con degradado verde y detalle ámbar.
   v37 · Copilot · IA más rápida y fiable: API estable, razonamiento bajo, cambio automático a un modelo rápido si tarda y prueba de conexión que elige el que funciona.
   v36 · Gemini · El botón del plan Peat por defecto indica si ya estás usando ese plan.
   v35 · Copilot · Día anterior completo al añadir comida; foto IA más exacta (por ingrediente, despensa, referencias de tamaño, revisión 4/4/9), contador, 45 s y errores claros.
   v34 · Copilot · Equilibrio del día explicado (porqué y cómo), pauta simplificada, semana en 4 preguntas, calendario con tendencia.
   v33 · Copilot · Reparación de v30-v32: metas al vuelo, guardado que fallaba, pauta por momentos, objetivos que no se guardaban.
   v30-v32 · Jules · Perfil Peat/Dinkov, simulador Ca:P y C:P, tanques de 7 días, vista resumen.
   v25-v29 · Copilot/Jules · Gimnasio HEVY, recomendación del día, depósitos, despensa automática.
*/
const REF_MAP=new Map(REF_RAW.map(r=>[r[0],{id:r[0],name:r[1],unit:r[2],piece:r[3],aliases:r[4],vals:r[5]}]));
const REF_CACHE=new Map(),FIND_REF_CACHE=new Map();
let refIdxReady=false;
function ensureRefIndex(){
  if(refIdxReady)return;refIdxReady=true;
  for(const r of REF_MAP.values()){
    r._names=[normalize(r.name),...(r.aliases||[]).map(normalize)];
    r._res=r._names.filter(a=>a&&a.length>=3).map(a=>[a,new RegExp('(?:^|\\b)'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[a-rt-z](?= |$)/g,'$&(?:e?s)?')+'(?:\\b|$)')]);
  }
}
function refNutrients(id){
  if(REF_CACHE.has(id))return {...REF_CACHE.get(id)};
  const r=REF_MAP.get(id);if(!r)return null;
  const n={};
  REF_COLS.forEach((k,i)=>{const v=r.vals[i];if(v!=null&&Number.isFinite(v))n[k]=v;});
  REF_CACHE.set(id,n);
  return {...n};
}
const STRIP_PREP_RE=/\s+(?:a la plancha|plancha|cocid[oa]s?|hervid[oa]s?|asad[oa]s?|al horno|al vapor|fresc[oa]s?|crud[oa]s?|natural(?:es)?|madur[oa]s?|sin piel|sin hueso|escurrid[oa]s?|enter[oa]s?|cooked|raw|fresh|ripe|grilled|baked|roasted|steamed|plain|skinless|drained|sliced|shredded|melted)$/i;
/* Platos que mandan sobre su ingrediente: «pan de plátano» y «banana bread» son pan. */
const DISH_IDS=new Set(['pan_blanco','pan_integral','pan_molde','pizza_margarita','lechuga','leche_entera','yogur_natural','yogur_griego','helado_vainilla','pasta_cocida','arroz_blanco','arroz_integral','galletas','croissant']);
/* hits: [inicio, fin, alimento]. Manda lo que va antes de «con / with / en / in…»; después, el plato; si no, el nombre más largo. */
function pickRef(q,hits){
  const long=[];
  for(const h of hits.sort((x,y)=>(y[1]-y[0])-(x[1]-x[0])))if(!long.some(o=>h[0]<o[1]&&o[0]<h[1]))long.push(h);
  if(!long.length)return null;
  const cut=q.search(/\s(?:con|with|y|and|en|in|sobre|on)\s|\s*[,+\/;(]/),head=cut<0?long:long.filter(h=>h[0]<cut),scope=head.length?head:long;
  const byPos=scope.slice().sort((x,y)=>x[0]-y[0]),first=byPos[0],last=byPos[byPos.length-1];
  const main=/\s(?:de|del)\s/.test(q.slice(first[0],last[1]))?first:last;
  return (DISH_IDS.has(main[2].id)?main:scope[0])[2];
}
function findRef(text,strict=false){
  ensureRefIndex();
  const q=normalize(text||'').replace(/\s*\((g|ml)\)$/i,'').trim();
  if(!q)return null;
  const ck=(strict?'1:':'0:')+q;
  if(FIND_REF_CACHE.has(ck))return FIND_REF_CACHE.get(ck);
  const keep=res=>{if(FIND_REF_CACHE.size>1000)FIND_REF_CACHE.clear();FIND_REF_CACHE.set(ck,res);return res;};
  for(const r of REF_MAP.values())if(r._names.includes(q))return keep(r);
  if(REF_MAP.has(q))return keep(REF_MAP.get(q));
  let q2=q.replace(/^(?:un|una|uno|unos|unas|medio|media)\s+/,'').trim();
  if(strict){for(let i=0;i<3;i++){const nx=q2.replace(STRIP_PREP_RE,'').trim();if(nx===q2)break;q2=nx;}}
  if(REF_MAP.has(q2))return keep(REF_MAP.get(q2));
  const qSing=q2.split(/\s+/).map(w=>w.length>3?w.replace(/(?:es|s)$/,''):w).join(' ');
  const hits=[];
  for(const r of REF_MAP.values()){
    const names=r._names;
    if(names.includes(q2)||(strict&&qSing!==q2&&names.includes(qSing)))return keep(r);
    if(strict)continue;
    for(const [,re] of r._res){
      const m=re.exec(q2);if(m)hits.push([m.index,m.index+m[0].length,r]);
    }
  }
  return keep(pickRef(q2,hits));
}
const FAF=[1.65,1.45,1.65,1.45,1.65,1.45,1.45], STORE='biopeat_pro_v10', APP_VERSION='v105', APP_REVISION=27, CLOUD_API='https://biopeat-api.dramirezcp7.workers.dev';
let LANG=(()=>{if(window.__BP_INIT_LANG__==='es'||window.__BP_INIT_LANG__==='en')return window.__BP_INIT_LANG__;try{const l=localStorage.getItem('bp_lang');if(l==='es'||l==='en')return l;}catch(e){}const nav=(navigator.languages&&navigator.languages[0])||navigator.language||'en';return /^es\b/i.test(nav)?'es':'en';})();
const LOC=()=>LANG==='en'?'en-GB':'es-ES';
const $=id=>document.getElementById(id), own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), clone=x=>JSON.parse(JSON.stringify(x));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Igual que toLocaleString (es-ES / en-GB), unas 20 veces más rápido: se llama cientos de veces por toque. */
function fmt(n,d=0){
  const v=Number(n),a=Math.abs(v);
  if(!(a<1e9)||d>6)return v.toLocaleString(LOC(),{maximumFractionDigits:d});
  const r=!d?Math.round(a):a<1e-6?0:Number(Math.round(Number(a+'e'+d))+'e-'+d),en=LANG==='en';
  let [i,f='']=String(r).split('.');
  if(i.length>(en?3:4))i=i.replace(/\B(?=(\d{3})+$)/g,en?',':'.');
  return (v<0?'-':'')+i+(f?(en?'.':',')+f:'');
}
const _DTF=new Map();
function dfmt(d,o){const k=LANG+JSON.stringify(o);let f=_DTF.get(k);if(!f)_DTF.set(k,f=new Intl.DateTimeFormat(LOC(),o));return f.format(d);}
function number(v,min=0,max=1e6){
  if(v===''||v===null||v===undefined||typeof v==='boolean')throw Error('Introduce una cantidad válida.');
  const n=typeof v==='number'?v:Number(String(v).replace(',','.'));
  if(!Number.isFinite(n)||n<min||n>max)throw Error('Cantidad fuera de rango o no válida.');
  return n;
}
function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function shift(s,n){
  const d=new Date(s+'T12:00:00');
  d.setDate(d.getDate()+n);
  return localDate(d);
}
const weekday=s=>(new Date(s+'T12:00:00').getDay()+6)%7;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function stripProto(o){
  if(!o||typeof o!=='object')return o;
  if(Array.isArray(o))return o.map(stripProto);
  const out={};
  for(const k of Object.keys(o)){if(k==='__proto__'||k==='constructor'||k==='prototype')continue;out[k]=stripProto(o[k]);}
  return out;
}
function cleanBio(b){
  if(!b||typeof b!=='object'||Array.isArray(b))return null;
  const out={};
  if(b.temp!=null&&b.temp!==''){try{out.temp=number(b.temp,33,42);}catch(e){}}
  if(b.pulse!=null&&b.pulse!==''){try{out.pulse=Math.round(number(b.pulse,35,200));}catch(e){}}
  if(b.energy!=null&&b.energy!==''){try{out.energy=Math.round(number(b.energy,1,5));}catch(e){}}
  return Object.keys(out).length?out:null;
}
const CONTEXT='';
const GOAL_TYPES={
 prometabolic:{name:'Energía y salud hormonal',kcalMult:1,p:[1.75,1.6,1.87,1.68],f:[.95,.82,.97,.84],desc:'Calorías de mantenimiento, comidas frecuentes y sin déficit.'},
 muscle:{name:'Ganar músculo',kcalMult:1.08,p:[1.95,1.75,2.05,1.85],f:[.98,.85,1,.88],desc:'Un 8 % más de calorías y más proteína los días de entreno.'},
 performance:{name:'Rendimiento deportivo',kcalMult:1.06,p:[1.8,1.65,1.9,1.72],f:[.9,.8,.92,.82],desc:'Más hidratos para entrenar fuerte y recuperar.'},
 recomp:{name:'Perder grasa sin estrés',kcalMult:.93,p:[1.9,1.75,2,1.82],f:[.82,.72,.85,.75],desc:'Un 7 % menos de calorías, con proteína alta y sin quitar hidratos.'}
};
const DAY_TYPES={gym:{name:'Pesas',faf:{male:1.725,female:1.65}},sport:{name:'Deporte',faf:{male:1.75,female:1.7}},rest:{name:'Descanso',faf:{male:1.5,female:1.45}}};
const NEW_V54={goalType:'prometabolic',onboardingDone:true,dayTypes:['gym','rest','gym','rest','gym','rest','rest'],
 breakfast:{enabled:false,title:'Mi desayuno habitual',meal:'Desayuno',items:[{id:'leche_entera',amount:250},{id:'zumo_naranja',amount:250},{id:'platano',amount:120}]},
 shake:{enabled:false,title:'Mi batido',meal:'Merienda',useWhey:false,defaultWhey:0,items:[{id:'leche_entera',amount:300},{id:'gelatina',amount:10},{id:'miel',amount:20},{id:'zumo_naranja',amount:150}]}};
function defaults(){return {version:10,appRevision:APP_REVISION,updated:0,profile:{weight:70,height:172,age:30,pufa:4,cap:1.2,sex:'male'},v54:clone(NEW_V54),foods:clone(FOODS),plan:[],targets:Object.fromEntries(MICRO.map(m=>[m.k,m.target])),context:CONTEXT,days:{},legacy:{},compare17:cleanCompare(),workouts18:[],favorites22:[],targetMode:'all',macroGoals:{all:{p:null,f:null},split:{workout:{p:null,f:null},rest:{p:null,f:null}}},aiNotes:''};}
let state=defaults(),date=localDate(),view='today',microFilter='all',undoStack=[],toastTimer,lastAddSignature='',lastAddTime=0,storageMode='memory',db=null,writeQueue=Promise.resolve(),ready=false,photo=null,photoURL=null;
function bmr(w=state.profile.weight){
  const p=state.profile;
  return 10*w+6.25*p.height-5*p.age+(isFemale()?-161:5);
}
/* plan=true: solo el plan de la semana, sin lo que se haya cambiado ese día. */
function targetFor(d,plan){
  const i=weekday(d),t={kcal:0,p:0,c:0,f:0,activity:i,cap:1.2,pufa:4,cp:3};
  for(const m of MICRO)t[m.k]=state?.targets?.[m.k]??m.target;
  if(!state||!state.profile)return t;
  const v=profV(),fem=isFemale(),train=plan?isTrainDay(i):dayTrain(d),wt=state.profile.weight,ht=Math.max(100,Number(state.profile.height)||172),bmi=wt/((ht/100)*(ht/100)),effWt=bmi>26?(24*(ht/100)*(ht/100)+.4*(wt-24*(ht/100)*(ht/100))):wt,mg=state.macroGoals||{},mode=state.targetMode==='split'?'split':'all';
  const dayG=state.days?.[d]?.macroGoals,modeG=mode==='split'?(train?mg.split?.workout:mg.split?.rest):mg.all;
  const use=g=>g&&g.p!=null&&g.f!=null;
  const g=use(dayG)?dayG:use(modeG)?modeG:null,gt=GOAL_TYPES[v.goalType]||GOAL_TYPES.prometabolic;
  let p,f;
  if(g){p=Number(g.p);f=Number(g.f);}
  else{const k=(fem?0:2)+(train?0:1);p=Math.round(Math.max(fem?80:100,effWt*gt.p[k]));f=Math.round(Math.max(fem?45:55,effWt*gt.f[k]));}
  const cp=state.ratioGoals17?.cp??3;
  let raw=bmr(effWt)*(plan?dayFaf(i):dayFafOn(d))*gt.kcalMult;
  if(fem)raw=Math.max(raw,effWt*(train?34.5:31.5)*gt.kcalMult);
  let kcal=g&&g.kcal?Number(g.kcal):Math.round(raw/5)*5;
  let c=(kcal-p*4-f*9)/4;
  if(!(g&&g.kcal)&&!g&&v.goalType==='recomp'&&c<p*cp){const minF=Math.round(Math.max(fem?42:50,effWt*.65));const roomF=Math.max(0,f-minF);const needC=p*cp-c;const dropF=Math.min(roomF,Math.ceil(needC*4/9));f-=dropF;c=(kcal-p*4-f*9)/4;}
  const minCp=v.goalType==='recomp'?Math.min(cp,2.2):cp;
  if(!(g&&g.kcal)&&c<p*minCp){c=p*minCp;kcal=Math.round((c*4+p*4+f*9)/5)*5;c=(kcal-p*4-f*9)/4;}
  Object.assign(t,{kcal,p,c:Math.max(0,c),f,cap:state.profile.cap??1.2,pufa:state.profile.pufa??4,cp,manual:use(dayG)});
  return t;
}
function cleanNutrients(o,required=false){
  if(!o||typeof o!=='object'||Array.isArray(o))throw Error('Formato de nutrientes inválido.');
  const n={};
  for(const k of KEYS){if(own(o,k)&&o[k]!==null&&o[k]!=='')n[k]=number(o[k]);}
  if(required)for(const k of ['kcal','p','c','f'])if(!own(n,k))throw Error('Falta '+k+'; completa los macros antes de añadir.');
  if(own(n,'f')){
    for(const k of ['satFat','monoFat','pufa'])if(own(n,k)&&n[k]>n.f)n[k]=n.f;
    const s=n.satFat||0,mo=n.monoFat||0,pu=n.pufa||0,sum=s+mo+pu;
    if(sum>n.f&&sum>0){
      const k=n.f/sum;
      if(own(n,'satFat'))n.satFat=Number((s*k).toFixed(3));
      if(own(n,'monoFat'))n.monoFat=Number((mo*k).toFixed(3));
      if(own(n,'pufa'))n.pufa=Number((pu*k).toFixed(3));
    }
  }
  if(own(n,'sugars')&&own(n,'c')&&n.sugars>n.c)n.sugars=n.c;
  if(own(n,'retinol')&&own(n,'vitA')&&n.retinol>n.vitA)n.retinol=n.vitA;
  return n;
}
function cleanEntry(e){
  if(!e||typeof e!=='object')throw Error('Registro inválido.');
  const kind=['food','supp','medicine','glycine','creatine'].includes(e.kind)?e.kind:'food';
  return {id:String(e.id||uid()).slice(0,120),kind,name:String(e.name||'Registro').slice(0,180),meal:String(e.meal||'Otro').slice(0,80),amount:number(e.amount,.001,10000),basis:number(e.basis,.001,10000),unit:['g','ml','toma'].includes(e.unit)?e.unit:'g',nutrients:cleanNutrients(e.nutrients||{},kind==='food'),source:String(e.source||'Sin fuente').slice(0,1200),foodId:String(e.foodId||'').slice(0,100),auto:e.auto===true,planId:String(e.planId||'').slice(0,100),confirmed:e.confirmed===true,dose:e.dose==null?null:number(e.dose,.001,1e6),doseUnit:String(e.doseUnit||'').slice(0,30),note:String(e.note||'').slice(0,1500)};
}
function planEntry(p){
  const n={};
  if(normalize(p.name).includes('benfotiamina')&&p.unit==='mg'&&p.dose!=null)n.benfotiamine=p.dose;
  if(p.key&&p.value!=null)n[p.key]=p.value;
  if(p.id==='retinol'&&own(n,'vitA'))n.retinol=n.vitA;
  if(p.kind==='glycine'&&p.unit==='g'&&p.dose!=null){n.glycine=p.dose;n.kcal=p.dose*4;}
  if(p.kind==='creatine'&&p.unit==='g'&&p.dose!=null)n.creatine=p.dose;
  return cleanEntry({id:'auto_'+p.id+'_'+uid(),kind:p.kind,name:p.name,meal:p.slot,amount:1,basis:1,unit:'toma',nutrients:n,source:'Pauta personal declarada; aporte previsto, equivalencia sin etiqueta verificada.',auto:true,planId:p.id,dose:p.dose,doseUnit:p.unit,note:p.note});
}
function seedPlan(d,whichDate){
  const wd=weekday(whichDate);
  return state.plan.filter(p=>p.enabled&&p.days.includes(wd)&&p.dose!=null).map(planEntry);
}
function ensureDay(d=date){
  const existed=own(state.days,d);
  if(!existed){const day={entries:[],autoEnabled:true,complete:false};day.entries=seedPlan(day,d);state.days[d]=day;}
  return snapshotDay(state.days[d],existed?'current-reference':'saved');
}
const day=()=>ensureDay(date);
const dayGoal=(dt=date)=>goalsFor(dt);
function effectiveEntries(d=day()){return d.entries.filter(e=>d.autoEnabled!==false||!e.auto);}
const SALTED_IDS=new Set(['huevos','ternera','patata','arroz','pescado','zanahoria','merluza','gambas','higado']);
const SWEET_RE=/^(leche|yogur|kefir|zumo|naranja|platano|fruta|manzana|pera|fresa|kiwi|melon|sandia|uva|mandarina|melocoton|pina|mango|cereza|miel|azucar|cacao|chocolate|helado|batido|whey|gominola|gelatina|agua|cafe|te\b|infusion|mantequilla|aceite|nata|queso\s+fresco|requeson)/;
function inferFatShares(e,txt=foodText(e||{})){
const id=e?.foodId||'';
if(id==='aceite_coco'||/coco/.test(txt))return [.90,.08,.02,'Coco (USDA): 90 % sat · 8 % mono · 2 % PUFA'];
if(id==='mantequilla_real'||id==='mantequilla'||/mantequilla|ghee/.test(txt))return [.68,.28,.04,'Mantequilla (USDA): 68 % sat · 28 % mono · 4 % PUFA'];
if(['leche_entera','parmigiano','whey'].includes(id)||/leche|yogur|kefir|queso|parmigiano|parmesano|mozzarella|cheddar|manchego|requeson|nata|helado|whey|suero|cuajada/.test(txt))return [.65,.31,.04,'Lácteo (USDA): 65 % sat · 31 % mono · 4 % PUFA'];
if(/cacao|chocolate/.test(txt)&&!/avellana|nocilla|nutella/.test(txt))return [.60,.36,.04,'Cacao (USDA): 60 % sat · 36 % mono · 4 % PUFA'];
if(id==='higado'||/higado/.test(txt))return [.47,.39,.14,'Hígado de rumiante (USDA): 47 % sat · 39 % mono · 14 % PUFA'];
if(id==='ternera'||/ternera|vaca|buey|novillo|carne|hamburguesa|burger|solomillo|entrecot|chuleton|albondiga|cordero/.test(txt))return [.49,.47,.04,'Rumiante / ternera (USDA): 49 % sat · 47 % mono · 4 % PUFA'];
if(id==='huevos'||/huevo|tortilla|revuelto|yema/.test(txt))return [.39,.49,.12,'Huevo (USDA): 39 % sat · 49 % mono · 12 % PUFA'];
if(/cerdo|jamon|lomo|bacon|panceta|chorizo|salchicha|embutido|secreto|presa|costilla/.test(txt))return [.39,.47,.14,'Cerdo / ibérico (USDA): 39 % sat · 47 % mono · 14 % PUFA'];
if(/pollo|pavo|pechuga|muslo|alita|\bave\b/.test(txt))return [.31,.47,.22,'Ave / pollo (USDA): 31 % sat · 47 % mono · 22 % PUFA'];
if(['pescado','merluza','gambas'].includes(id)||/pescado|merluza|bacalao|gamba|langostino|marisco|pulpo|calamar|sepia|dorada|lubina|rape/.test(txt))return [.31,.33,.36,'Pescado blanco / marisco (USDA): 31 % sat · 33 % mono · 36 % PUFA'];
if(/salmon|atun|sardina|caballa|boqueron|anchoa|trucha/.test(txt))return [.23,.37,.40,'Pescado azul (USDA): 23 % sat · 37 % mono · 40 % PUFA'];
if(/oliva|aove|aguacate|guacamole|aceituna/.test(txt))return [.15,.75,.10,'Aceite de oliva / aguacate (USDA): 15 % sat · 75 % mono · 10 % PUFA'];
if(/nuez|nueces|almendra|cacahuete|pistacho|avellana|anacardo|pipas|girasol|mayonesa|croqueta|frito/.test(txt))return [.12,.38,.50,'Semillas / frutos secos / fritura (USDA): 12 % sat · 38 % mono · 50 % PUFA'];
if(id==='zanahoria'||/zanahoria/.test(txt))return [.60,.20,.20,'Ensalada de zanahoria: 60 % sat · 20 % mono · 20 % PUFA'];
return [.48,.42,.10,'Perfil mixto estimado (base lácteos/carne/cocción habitual): 48 % sat · 42 % mono · 10 % PUFA'];
}
/* Las reglas de sal de cocinado y reparto de grasas miran palabras en español: aquí se añade la traducción de las inglesas. */
const EN_WORDS=new Map('beef ternera|veal ternera|steak ternera|meat carne|meatball albondiga|lamb cordero|chicken pollo|turkey pavo|pork cerdo|ham jamon|sausage salchicha|fish pescado|hake merluza|cod bacalao|tuna atun|sardine sardina|mackerel caballa|trout trucha|anchovy anchoa|anchovies anchoa|shrimp gamba|prawn gamba|seafood marisco|mussel mejillon|oyster ostra|octopus pulpo|squid calamar|egg huevo|omelette tortilla|omelet tortilla|yolk yema|potato patata|rice arroz|spaghetti espagueti|lentil lenteja|chickpea garbanzo|bean alubia|stew guiso|soup sopa|broth caldo|salad ensalada|vegetable verdura|veggie verdura|sandwich bocadillo|toast tostada|milk leche|yogurt yogur|yoghurt yogur|cheese queso|parmesan parmesano|butter mantequilla|coconut coco|cocoa cacao|liver higado|olive oliva|avocado aguacate|walnut nuez|almond almendra|peanut cacahuete|hazelnut avellana|pistachio pistacho|cashew anacardo|sunflower girasol|mayo mayonesa|mayonnaise mayonesa|fried frito|carrot zanahoria|juice zumo|dessert postre|sweet dulce|unsalted sin sal'.split('|').map(x=>[x.slice(0,x.indexOf(' ')),x.slice(x.indexOf(' ')+1)])),EN_WORDS_RE=new RegExp('\\b('+[...EN_WORDS.keys()].join('|')+')(?:e?s)?\\b','g'),FOOD_TXT=new Map();
function foodText(e){
  const raw=(e.name||'')+' '+(e.note||'');let t=FOOD_TXT.get(raw);
  if(t===undefined){
    t=normalize(raw);const add=new Set([...t.matchAll(EN_WORDS_RE)].map(m=>EN_WORDS.get(m[1])));
    if(/\b(?:no|without) salt\b/.test(t))add.add('sin sal');
    if(add.size)t+=' '+[...add].join(' ');
    if(FOOD_TXT.size>2000)FOOD_TXT.clear();FOOD_TXT.set(raw,t);
  }
  return t;
}
function inferredNutrients(e){
if(!e||e.kind!=='food')return e?.nutrients||{};
const n={...e.nutrients},scale=(e.basis||100)/100,base=FOODS[e.foodId];
if(base&&base.nutrients){
const bs=(e.basis||100)/(base.basis||100);
for(const [k,v] of Object.entries(base.nutrients)){
if(!own(n,k)||((k==='satFat'||k==='monoFat')&&!n[k])||(k==='na'&&SALTED_IDS.has(e.foodId)&&n.na<=130*bs))n[k]=v*bs;
}
}
const txt=foodText(e);
let ref=null;
if(!base){
const rm=findRef(e.name||'',false);
if(rm)ref=refNutrients(rm.id);
else if(/parmigiano|parmesano|manchego|cheddar|curado|oveja|cabra|gruyere|emmental/.test(txt))ref=FOODS.parmigiano.nutrients;
else if(/queso|mozzarella|pizza|lasana|gratin|quesadilla|fondue/.test(txt))ref={...FOODS.leche_entera.nutrients,ca:320,phos:240,na:420,zn:1.8,se:12,vitA:140,b12:.9};
else if(/leche|yogur|kefir|batido|helado|capuchino|cortado|cuajada|natillas|flan/.test(txt))ref=FOODS.leche_entera.nutrients;
else if(/higado/.test(txt))ref=FOODS.higado.nutrients;
else if(/gamba|langostino|marisco|pulpo|calamar|sepia|mejillon|almeja|ostra/.test(txt))ref=FOODS.gambas.nutrients;
else if(/pescado|merluza|bacalao|salmon|atun|dorada|lubina|sardina|boqueron|trucha|rape/.test(txt))ref=FOODS.merluza.nutrients;
else if(/huevo|tortilla|revuelto/.test(txt))ref=FOODS.huevos.nutrients;
else if(/ternera|vaca|buey|carne|hamburguesa|burger|solomillo|entrecot|chuleton|albondiga|cordero|pollo|pavo|cerdo|lomo|jamon|bacon|secreto|presa/.test(txt))ref=FOODS.ternera.nutrients;
else if(/patata|pure|boniato|batata/.test(txt))ref=FOODS.patata.nutrients;
else if(/arroz|paella|risotto|pasta|macarron|espagueti|fideo|pan\b|bocadillo|tostada/.test(txt))ref=FOODS.arroz.nutrients;
else if(/zumo|naranja|mandarina|pomelo|limon|kiwi|fresa/.test(txt))ref=FOODS.zumo_naranja.nutrients;
else if(/platano|fruta|manzana|\bperas?\b|melocoton|melon|sandia|\buvas?\b|mango|\bpinas?\b/.test(txt))ref=FOODS.platano.nutrients;
else if(/zanahoria|ensalada|verdura|calabacin|pimiento|tomate|gazpacho|crema/.test(txt))ref=FOODS.zanahoria.nutrients;
}
if(ref){
for(const m of MICRO)if(!own(n,m.k)&&own(ref,m.k))n[m.k]=ref[m.k]*scale;
}
const savoury=!SWEET_RE.test(txt)&&!/sin\s+sal|dulce|postre|macedonia|fruit salad|ensalada de frutas?/.test(txt)&&(/ternera|vaca|buey|carne|hamburguesa|burger|solomillo|entrecot|albondiga|cordero|pollo|pavo|cerdo|lomo|jamon|bacon|pescado|merluza|bacalao|salmon|atun|gamba|marisco|pulpo|calamar|huevo|tortilla|revuelto|patata|arroz|paella|pasta|macarron|espagueti|lenteja|garbanzo|alubia|guiso|estofado|sopa|caldo|ensalada|verdura|pizza|lasana|bocadillo|tostada/.test(txt)||SALTED_IDS.has(e.foodId));
if(savoury&&(!own(n,'na')||n.na<180*scale))n.na=Math.max(250*scale,(n.na||0)+220*scale);
if(own(n,'f')&&n.f>0&&(!own(n,'satFat')||!own(n,'monoFat'))){
const sh=inferFatShares(e,txt),pu=own(n,'pufa')?Math.min(n.f,n.pufa):n.f*sh[2],rem=Math.max(0,n.f-pu),sm=(sh[0]+sh[1])||1;
if(!own(n,'pufa'))n.pufa=Number(pu.toFixed(4));
if(!own(n,'satFat'))n.satFat=Number((rem*sh[0]/sm).toFixed(4));
if(!own(n,'monoFat'))n.monoFat=Number((rem*sh[1]/sm).toFixed(4));
}
return n;
}
let dayTotalsCache=null,dayRowCache=new Map(),goalsCache=new Map(),monthStatsCache=new Map(),rollWinCache=new Map(),lastStateSnap=null,snapPending=false;
function invalidateCalcCaches(){dayTotalsCache=null;dayRowCache.clear();goalsCache.clear();monthStatsCache.clear();rollWinCache.clear();}
function totals(entries){
  if(!entries&&dayTotalsCache)return dayTotalsCache;
  const list=entries||effectiveEntries();
  const food={},supp={},all={},known={},missing={},planned={};
  for(const k of KEYS){food[k]=0;supp[k]=0;known[k]=0;missing[k]=0;planned[k]=0;}
  for(const e of list){const r=e.amount/e.basis,n=e.kind==='food'?inferredNutrients(e):e.nutrients;for(const k of KEYS){if(own(n,k)){const v=n[k]*r;(e.kind==='food'?food:supp)[k]+=v;known[k]++;if(e.auto&&!e.confirmed)planned[k]+=v;}else if(e.kind==='food')missing[k]++;}}
  for(const k of KEYS)all[k]=food[k]+supp[k];
  for(const o of [food,supp,all,planned])o.fc=o.f-(1-SAT_W)*Math.min(o.satFat||0,o.f);
  known.fc=known.f;missing.fc=missing.f;
  return {food,supp,all,known,missing,planned};
}
function afterPaint(fn){let done=false;const run=()=>{if(done)return;done=true;fn();};requestAnimationFrame(()=>setTimeout(run,0));setTimeout(run,150);}
function toast(text,canUndo=false){
  clearTimeout(toastTimer);
  $('toast-text').textContent=text;
  $('toast-undo').hidden=!canUndo;
  $('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,6500);
}
/* Arranque en dos fases: app.js pinta «Hoy» y después entra extra.js con el resto. Un toque que llegue antes se guarda y se repite al terminar. */
let extraReady=false,extraLoading=null,heldTap=null;
const EXTRA_URL='assets/extra.js?v='+APP_VERSION.slice(1);
/* Cada sección es una pantalla: body[data-view] dice cuál se ve. day: la pantalla depende del día elegido. */
const SCREENS={today:{name:'Hoy',day:true,strip:true},add:{name:'Añadir',day:true},log:{name:'Comidas',day:true,strip:true},week:{name:'Progreso'},micros:{name:'Micros',day:true,strip:true},
  supplements:{name:'Suplementos',day:true,strip:true},exercise:{name:'Gimnasio'},settings:{name:'Ajustes'}};
/* Las secciones que no se ven al abrir van en <template id="bp-rest">: se colocan en su sitio al cargar el resto. */
function mountRest(){const t=$('bp-rest');if(t)t.replaceWith(t.content);}
function loadExtra(){
  if(extraReady)return Promise.resolve();
  mountRest();
  return extraLoading||(extraLoading=new Promise((res,rej)=>{
    let left=3;
    const pull=()=>{
      const s=document.createElement('script');
      s.src=EXTRA_URL;
      s.onload=()=>extraReady?res():rej(Error('archivo dañado'));
      s.onerror=()=>{s.remove();if(--left)setTimeout(pull,900);else{extraLoading=null;rej(Error('sin conexión'));}};
      document.head.append(s);
    };
    pull();
  }));
}
function extraLoaded(v){
  if(v!==APP_VERSION)try{if(sessionStorage.getItem('bp_mix')!==v){sessionStorage.setItem('bp_mix',v);location.reload();return;}}catch(e){}
  extraReady=true;
}
function holdTap(e){if(extraReady)return;e.preventDefault();e.stopImmediatePropagation();heldTap=e.target.closest('button,a,summary,label,input,select')||null;}
document.addEventListener('click',holdTap,true);
const CLICK_HANDLERS=[];
document.addEventListener('click',e=>{for(const h of CLICK_HANDLERS){try{h(e);}catch(err){console.error(err);}}});
/* Aro de cada día de la cabecera: energía frente a la meta de ese día. */
function dayRing(dt){
  const d=state.days[dt];
  if(!d||!d.entries.some(e=>e.kind==='food'))return {cls:'none',dash:0};
  const g=goalsFor(dt).kcal,pct=g>0?totals(effectiveEntries(d)).all.kcal/g*100:0;
  return {cls:tone(pct),dash:Math.min(100,Math.round(pct))};
}
function paintDayRing(){
  const b=$('week-days').querySelector('[data-date="'+date+'"]'),r=dayRing(date);
  if(!b)return;
  b.classList.remove('none','below','met','above');
  b.classList.add(r.cls);
  b.querySelector('.ds-fill').setAttribute('stroke-dasharray',r.dash+' 100');
}
/* Título de la pantalla y, debajo, el día elegido (o el perfil en Ajustes). */
function syncHead(){
  const s=SCREENS[view],at=new Date(date+'T12:00:00'),today=localDate();
  let name=s.name,sub='';
  if(s.day&&view!=='add')name=date===today?'Hoy':date===shift(today,-1)?'Ayer':dfmt(at,{weekday:'long'});
  if(s.day){
    sub='<span data-no-tr="1">'+dfmt(at,{weekday:'short',day:'numeric',month:'short'})+'</span>';
  }else if(view==='settings')sub='<span>'+esc(activeProfileName())+'</span>';
  $('screen-title').textContent=name;
  $('screen-sub').innerHTML=sub;
  $('screen-sub').hidden=!sub;
  $('go-today').hidden=!s.day||date===today;
}
function renderHeader(){
  if(!mealTouched&&$('meal-select'))$('meal-select').value=mealByHour();
  const i=weekday(date),start=shift(date,-i);
  $('date').value=date;
  $('date-label').textContent=dfmt(new Date(date+'T12:00:00'),{month:'short',year:'numeric'});
  if($('bp-prof-pill'))$('bp-prof-pill').textContent=activeProfileName();
  syncThemeUI();
  syncLogoTheme();
  const today=localDate();
  $('week-days').innerHTML=DAYS.map((_,j)=>{
    const dt=shift(start,j),on=dt===date,r=dayRing(dt),at=new Date(dt+'T12:00:00');
    const cls='ds-day '+r.cls+(on?' active':'')+(dt===today?' is-today':'')+(dt>today?' future':'');
    const svg='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5"/>'
      +'<circle class="ds-fill" cx="20" cy="20" r="17.5" pathLength="100" stroke-dasharray="'+r.dash+' 100"/></svg>';
    return '<button class="'+cls+'" type="button" data-date="'+dt+'" data-no-tr="1" aria-label="'+dfmt(at,{weekday:'long',day:'numeric'})+'" aria-pressed="'+on+'">'
      +'<small>'+dfmt(at,{weekday:'narrow'})+'</small><span class="ds-ring">'+svg+'<b>'+Number(dt.slice(8))+'</b></span></button>';
  }).join('');
  syncHead();
}
function entryValues(e){const n=e.kind==='food'?inferredNutrients(e):e.nutrients;return Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v*e.amount/e.basis]));}
function summary(entries){
  const t=totals(entries);
  return `${fmt(t.all.kcal)} kcal · ${fmt(t.all.p,1)} g prot. · ${fmt(t.all.c,1)} g carb. · ${fmt(t.all.f,1)} g grasa`;
}
let foodsQuery='',foodsFilter='all',usageCache=new Map(),foodsDirty=false;
function usageStats(days=90){
  if(usageCache.has(days))return usageCache.get(days);
  const from=shift(localDate(),-days),map=new Map();
  for(const [dt,d] of Object.entries(state.days)){if(dt<from)continue;for(const e of d.entries){if(e.kind!=='food')continue;const k=e.foodId||'n:'+normalize(e.name),x=map.get(k)||{count:0,amounts:[],meals:{},entry:e};x.count++;x.amounts.push(e.amount);x.meals[e.meal]=(x.meals[e.meal]||0)+1;x.entry=e;map.set(k,x);}}
  for(const x of map.values()){const a=x.amounts.slice().sort((p,q)=>p-q);x.usual=a[Math.floor(a.length/2)];}
  usageCache.set(days,map);
  return map;
}
function cleanDayGoals(g){
  if(!g||typeof g!=='object')return null;
  if(g.p==null||g.f==null||g.p===''||g.f==='')return null;
  const out={p:number(g.p,0,600),f:number(g.f,0,500)};
  if(g.kcal!=null&&g.kcal!==''){out.kcal=number(g.kcal,500,10000);if(out.kcal-out.p*4-out.f*9<0)throw Error('Objetivos incompatibles: la proteína y la grasa superan la energía.');}
  return out;
}
let _lastIconTheme='';
function syncAppIcons(){
const theme=document.body.classList.contains('bp-light')?'light':'dark';
if(_lastIconTheme===theme)return;
const base=document.querySelector('.brand-icon svg');
if(!base)return;
_lastIconTheme=theme;
const ns=['http','://www.w3.org/2000/svg'].join('');
const svg=base.outerHTML.replace('<svg ','<svg xmlns="'+ns+'" ');
const uri='data:image/svg+xml,'+encodeURIComponent(svg);
document.querySelectorAll('link[rel="icon"]').forEach(l=>l.href=uri);
}
const PROFILES_KEY='biopeat_profiles_v1';
let profilesMem=null,profEditingId='',profDeletingId='',drawerChatHistory=[],drawerChatCtl=null;
function ensureProfilesStore(){
  let st=profilesMem;
  if(!st){
    try{const raw=localStorage.getItem(PROFILES_KEY);if(raw)st=JSON.parse(raw);}catch(e){}
  }
  if(!st||typeof st!=='object'||!st.items||typeof st.items!=='object'){
    const snap=ready?storableState():clone(state);
    st={activeId:'p1',order:['p1'],items:{p1:{id:'p1',name:'Mi perfil',updated:Date.now(),data:snap}}};
  }
  if(!Array.isArray(st.order)||!st.order.length)st.order=Object.keys(st.items);
  if(!st.items[st.activeId]){
    const firstId=st.order.find(id=>st.items[id])||Object.keys(st.items)[0]||'p1';
    if(!st.items[firstId])st.items[firstId]={id:firstId,name:'Mi perfil',updated:Date.now(),data:ready?storableState():clone(state)};
    if(!st.order.includes(firstId))st.order.push(firstId);
    st.activeId=firstId;
  }
  profilesMem=st;
  return st;
}
function activeProfileName(){
  const st=ensureProfilesStore();
  return st.items[st.activeId]?.name||'Mi perfil';
}
const CLOUD_OFF_KEY='bp_cloud_off',SYNC_KEY_STORE='bp_sync_key',SYNC_REV_KEY='bp_sync_rev',SYNC_HASH_KEY='bp_sync_hash',SYNC_TAG='bp-sync=';
const cloudState={busy:false,err:'',lastAt:0,timer:null};
const syncGet=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}};
const syncSet=(k,v)=>{try{if(v==null||v==='')localStorage.removeItem(k);else localStorage.setItem(k,String(v));}catch(e){}};
const syncEnabled=()=>!storeLocked&&prefs.get(CLOUD_OFF_KEY)!=='1'&&!!window.crypto?.subtle;
const validSyncKey=k=>typeof k==='string'&&/^[A-Za-z0-9_-]{32,128}$/.test(k);
const getSyncKey=()=>{const k=syncGet(SYNC_KEY_STORE);return validSyncKey(k)?k:'';};
const getSyncRev=()=>Number(syncGet(SYNC_REV_KEY))||0;
function takeSyncCode(){
  const h=location.hash;
  if(!h.startsWith('#'+SYNC_TAG))return '';
  history.replaceState(null,'',location.pathname+location.search);
  try{return decodeURIComponent(h.slice(SYNC_TAG.length+1));}catch(e){return h.slice(SYNC_TAG.length+1);}
}
function storageStatus(){
  const names={local:'Guardado local',idb:'Guardado alternativo',session:'Solo esta sesión',memory:'Sin guardar automático'},on=syncEnabled()&&!!getSyncKey();
  $('storage-status').textContent=names[storageMode]+(cloudState.busy?' · guardando…':cloudState.err?' · sin conexión':on&&getSyncRev()>0?' · nube ✓':'');
  $('storage-warning').hidden=['local','idb'].includes(storageMode);
  if(!$('storage-warning').hidden)$('storage-warning').textContent='El navegador no permite guardar permanentemente aquí. Usa «Guardar copia» antes de cerrar. La copia HTML incluye tus datos.';
  if(extraReady)renderCloudStatus();
}
function idbReadWrite(mode,value,key='current'){return new Promise((resolve,reject)=>{try{const tx=db.transaction('state',mode),st=tx.objectStore('state');let result;const req=mode==='readonly'?st.get(key):st.put(value,key);req.onsuccess=()=>result=req.result;tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);}catch(e){reject(e);}});}
/* Lo que no cabe en localStorage vive en IndexedDB. BIG_KEY apunta qué partes («current», «profiles») hay que leer de allí. */
const BIG_KEY='bp_in_idb',bigParts=new Set(syncGet(BIG_KEY).split(',').filter(Boolean));
let storeLocked=false;
async function readBig(){
  for(let i=0;i<3;i++){
    try{
      db=await openDB();
      const main=bigParts.has('current')?await idbReadWrite('readonly',null,'current'):'';
      const prof=bigParts.has('profiles')?stripProto(JSON.parse(await idbReadWrite('readonly',null,'profiles'))):null;
      if((!bigParts.has('current')||main)&&(!bigParts.has('profiles')||prof?.items))return {main,prof};
    }catch(e){}
    await new Promise(r=>setTimeout(r,250));
  }
  return null;
}
async function openDB(){return new Promise((resolve,reject)=>{let settled=false;const timer=setTimeout(()=>{settled=true;reject(Error('Almacenamiento bloqueado'));},1500);try{const req=indexedDB.open('biopeat_v10',1);req.onupgradeneeded=()=>req.result.createObjectStore('state');req.onsuccess=()=>{if(settled){req.result.close();return;}settled=true;clearTimeout(timer);resolve(req.result);};req.onerror=()=>{settled=true;clearTimeout(timer);reject(req.error);};req.onblocked=()=>{settled=true;clearTimeout(timer);reject(Error('Almacenamiento bloqueado'));};}catch(e){clearTimeout(timer);settled=true;reject(e);}});}
function fastLoadLocal(raw){
  const o=stripProto(JSON.parse(raw));
  if(o&&o.version===10&&Number(o.appRevision)===APP_REVISION&&o.days&&typeof o.days==='object'&&o.profile&&o.foods&&typeof o.foods==='object'&&o.targets){
    const s=o;
    s.profile={weight:number(s.profile.weight,20,350),height:number(s.profile.height,80,250),age:number(s.profile.age,18,100),pufa:number(s.profile.pufa??4.5,.1,100),cap:number(s.profile.cap??1.2,.1,5),sex:s.profile.sex==='female'?'female':'male'};
    s.plan=Array.isArray(s.plan)?s.plan:[];
    s.workouts18=Array.isArray(s.workouts18)?s.workouts18:[];
    s.favorites22=Array.isArray(s.favorites22)?s.favorites22.slice(0,40):[];
    s.compare17=cleanCompare(s.compare17);
    s.v54=cleanV54(s.v54,s.profile.sex);
    s.aiNotes=String(s.aiNotes||'').slice(0,2000);
    if(!s.legacy||typeof s.legacy!=='object')s.legacy={};
    copyGoals(s,s);
    for(const [id,f] of Object.entries(FOODS))if(!s.foods[id])s.foods[id]=clone(f);
    return s;
  }
  return migrate(o);
}
async function loadSaved(raw){try{return fastLoadLocal(raw);}catch(e){if(extraReady)throw e;await loadExtra();return fastLoadLocal(raw);}}
  async function init(){
  if(LANG==='en')await loadEnDict();
    const moveCode=takeMoveCode(),syncCode=takeSyncCode();
    let raw=null,seed=null,recovery=false,firstRun=false;
  try{const el=$('biopeat-seed');if(el){await loadExtra();seed=migrate(stripProto(JSON.parse(el.textContent)));}}catch(e){recovery=true;}
  try{raw=localStorage.getItem(STORE);localStorage.setItem('bp_test','1');localStorage.removeItem('bp_test');storageMode='local';}catch(e){storageMode='memory';}
  if(storageMode==='local'&&bigParts.size&&!seed){
    const big=await readBig();
    if(big){if(big.main)raw=big.main;if(big.prof)profilesMem=big.prof;}
    else{storeLocked=true;storageMode='memory';raw=null;}
  }
  if(storeLocked);
  else if(storageMode!=='local'){try{db=await openDB();const alternate=await idbReadWrite('readonly');if(alternate)raw=alternate;const altP=await idbReadWrite('readonly',null,'profiles');if(altP&&!profilesMem){try{profilesMem=stripProto(JSON.parse(altP));}catch(e){}}const altK=await idbReadWrite('readonly',null,'sync_key');if(altK&&validSyncKey(altK)&&!getSyncKey())syncSet(SYNC_KEY_STORE,altK);await idbReadWrite('readwrite',raw||JSON.stringify(seed||state));storageMode='idb';}catch(e){try{const saved=sessionStorage.getItem(STORE);if(saved)raw=saved;sessionStorage.setItem('bp_test','1');sessionStorage.removeItem('bp_test');storageMode='session';}catch(e){storageMode='memory';}}}
  else if(!raw&&!seed){try{db=await openDB();const alt=await idbReadWrite('readonly',null,'current'),altP=await idbReadWrite('readonly',null,'profiles'),altK=await idbReadWrite('readonly',null,'sync_key');if(altK&&validSyncKey(altK)&&!getSyncKey())syncSet(SYNC_KEY_STORE,altK);if(alt){await loadExtra();migrate(stripProto(JSON.parse(alt)));raw=alt;try{localStorage.setItem(STORE,alt);}catch(e){}}if(altP){const ps=stripProto(JSON.parse(altP));if(ps&&ps.items){try{if(!localStorage.getItem(PROFILES_KEY))localStorage.setItem(PROFILES_KEY,JSON.stringify(ps));}catch(e){}profilesMem=ps;}}}catch(e){}}
  if(raw){try{const saved=await loadSaved(raw);state=seed&&seed.updated>saved.updated?seed:saved;}catch(e){recovery=true;state=seed||defaults();}}else if(seed)state=seed;
  if(!raw&&!seed){try{const old=localStorage.getItem('biopeat_diario_v8'),older=localStorage.getItem('biopeat_diego_pro_v6');if(old||older)await loadExtra();if(old)state=migrate(stripProto(JSON.parse(old)));else{if(older)state=migrate(stripProto(JSON.parse(older)));else firstRun=!localStorage.getItem(PROFILES_KEY);}}catch(e){recovery=true;}}
  ensureDay();
  ready=true;
  try{render();}catch(e){if(extraReady)throw e;await loadExtra();resetRenderSigs();render();}
  document.body.dataset.painted='true';
  const rest={raw,seed,recovery,firstRun,moveCode,syncCode};
  afterPaint(()=>loadExtra().then(()=>initRest(rest)).catch(e=>{toast('No se ha podido cargar la app entera ('+e.message+'). Vuelve a abrirla con conexión.');window.addEventListener('online',()=>location.reload(),{once:true});}));
}
const THEME_KEY='bp_theme';
const SUN_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>';
const MOON_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
let bpTheme=(()=>{try{return localStorage.getItem(THEME_KEY)==='light'?'light':'dark';}catch(e){return 'dark';}})();
function syncThemeUI(){
  const light=bpTheme==='light',en=LANG==='en';
  document.documentElement.dataset.theme=bpTheme;
  document.body.classList.toggle('bp-light',light);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',light?'#f1f5f9':'#0f172a');
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',light?'light':'dark');
  const nextTxt=light?(en?'Dark':'Oscuro'):(en?'Light':'Claro');
  const curTxt=light?(en?'Light mode':'Modo claro'):(en?'Dark mode':'Modo oscuro');
  const switchTxt=light?(en?'Switch to dark':'Cambiar a oscuro'):(en?'Switch to light':'Cambiar a claro');
  const icoSvg=light?MOON_SVG:SUN_SVG;
  if($('bp-theme-btn')){$('bp-theme-btn').innerHTML=icoSvg+'<span class="sr-only">'+nextTxt+'</span>';$('bp-theme-btn').setAttribute('aria-label',switchTxt);}
  if($('bp-top-theme')){$('bp-top-theme').innerHTML=icoSvg;$('bp-top-theme').setAttribute('aria-label',switchTxt);}
}
syncThemeUI();
function syncLogoTheme(){
  const light=document.body.classList.contains('bp-light');
  const bg=$('bp-bg'),rim=$('bp-rim'),amb=$('bp-amb'),cradle=$('bp-cradle');
  if(bg)bg.setAttribute('fill',light?'#fffdf7':'url(#bpBg)');
  if(rim)rim.setAttribute('stroke',light?'#e5cfa0':'url(#bpRim)');
  if(amb)amb.setAttribute('opacity',light?'0.38':'1');
  if(cradle)cradle.setAttribute('opacity',light?'0':'1');
  syncAppIcons();
}
let _scRefs=null,_scState={atTop:null,floating:null,pillHidden:null,pillText:'',pillPast:null,inGym:null},_scGeo=null;
function invalidateScrollGeo(){_scGeo=null;}
const anim=new WeakMap();
function animateValue(el,to,suffix='%',digits=0){
  if(!el)return;
  el.dataset.noTr='1';
  const old=Number(el.dataset.value??to);
  el.dataset.value=String(to);
  const previous=anim.get(el);
  if(previous)cancelAnimationFrame(previous);
  const write=txt=>{const was=typeof trBusy!=='undefined'?trBusy:false;if(typeof trBusy!=='undefined')trBusy=true;el.textContent=txt;if(typeof trBusy!=='undefined'){if(!was)flushTr();trBusy=was;}};
  if(!Number.isFinite(to)){write('—');return;}
  if(Math.abs(old-to)<.01||matchMedia('(prefers-reduced-motion: reduce)').matches){write(fmt(to,digits)+suffix);return;}
  const start=performance.now();
  function tick(now){const p=Math.min(1,(now-start)/120),ease=1-Math.pow(1-p,3);write(fmt(old+(to-old)*ease,digits)+suffix);if(p<1)anim.set(el,requestAnimationFrame(tick));}
  anim.set(el,requestAnimationFrame(tick));
}
const GYM_ICO='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/></svg>';
function macroCard(key,name){
  return '<button class="macro-card" type="button" data-macro="'+key+'" style="--m:var(--m-'+key+')"><span class="macro-name">'+name+'</span>'
    +'<span class="macro-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="ring-fill" data-ring="'+key+'" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="0 100"/></svg>'
    +'<b data-macro-pct="'+key+'">0%</b></span><span class="macro-grams"><b data-macro-current="'+key+'">0</b> / <span data-macro-goal="'+key+'">0</span> g</span>'
    +'<small data-macro-remaining="'+key+'"></small></button>';
}
function renderToday(){
  const t=totals(),g=dayGoal(),pct=g.kcal>0?t.all.kcal/g.kcal*100:0,names={c:'Hidratos',p:'Proteína',f:'Grasa'},fac={c:4,p:4,f:9};
  if(!$('energy-card')){
    const dt=(k,ic,n)=>'<button type="button" data-daytype="'+k+'">'+ic+n+'</button>';
    $('kpis').innerHTML='<div class="energy-card" id="energy-card"><div class="ec-h"><span>Energía<small id="energy-day"></small></span><div class="ec-day" role="group" aria-label="¿Entrenas este día?">'
      +dt('gym',GYM_ICO,'Entreno')+dt('rest','','Descanso')+'</div></div><button class="ec-b" type="button" data-macro="kcal">'
      +'<span class="ec-n"><strong id="energy-current">0</strong> <span id="energy-target"></span></span><b id="energy-pct">0%</b>'
      +'<i class="energy-track"><i id="energy-fill"></i></i></button></div>';
    $('macro-progress-grid').innerHTML=Object.keys(names).map(k=>macroCard(k,names[k])).join('');
  }
  const ec=$('energy-card');
  animateValue($('energy-current'),t.all.kcal,'',0);
  animateValue($('energy-pct'),pct);
  $('energy-day').textContent=dayTrain(date)&&dayActivity(date)!=='Entreno'?dayActivity(date):'';
  $('energy-target').textContent='/ '+fmt(g.kcal)+' kcal';
  $('energy-fill').style.width=Math.min(100,pct)+'%';
  ec.classList.toggle('over',pct>(state.compare17||cleanCompare()).macroHigh);
  const tr=dayTrain(date);
  ec.querySelectorAll('[data-daytype]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.daytype==='gym')===tr)));
  ec.querySelector('.ec-b').setAttribute('aria-label','Energía: '+fmt(t.all.kcal)+' de '+fmt(g.kcal)+' kcal');
  for(const key in names){
    const val=key==='f'?t.all.fc:t.all[key],p=g[key]>0?val/g[key]*100:null,b=$('macro-progress-grid').querySelector('[data-macro="'+key+'"]');
    animateValue(b.querySelector('[data-macro-pct]'),p);
    b.querySelector('[data-macro-current]').textContent=fmt(val);
    b.querySelector('[data-macro-goal]').textContent=fmt(g[key]);
    b.querySelector('[data-ring]').setAttribute('stroke-dasharray',Math.min(100,p||0).toFixed(1)+' 100');
    b.querySelector('[data-macro-remaining]').textContent=p==null?'Sin objetivo':p>100?'+'+fmt(val-g[key])+' g':'';
    b.classList.toggle('over',p>(state.compare17||cleanCompare()).macroHigh);
    b.setAttribute('aria-label',names[key]+': '+fmt(val)+' de '+fmt(g[key])+' g');
  }
  const cal=Object.keys(names).reduce((s,k)=>s+t.all[k]*fac[k],0),share=k=>cal?t.all[k]*fac[k]/cal*100:0;
  $('energy-fill').innerHTML=Object.keys(names).map(k=>'<b style="flex:'+share(k)+';background:var(--m-'+k+')"></b>').join('');
  renderRatios();
  renderCoach();
  renderBio();
}
function renderBio(){
  const b=cleanBio(day().bio)||{},eLbl=['','1 · Muy baja','2 · Baja','3 · Normal','4 · Buena','5 · Muy alta'];
  if($('bio-temp')&&document.activeElement!==$('bio-temp'))$('bio-temp').value=b.temp??'';
  if($('bio-pulse')&&document.activeElement!==$('bio-pulse'))$('bio-pulse').value=b.pulse??'';
  if($('bio-energy')&&document.activeElement!==$('bio-energy'))$('bio-energy').value=b.energy!=null?String(b.energy):'';
  const parts=[];
  if(b.temp!=null)parts.push(fmt(b.temp,1)+' °C');
  if(b.pulse!=null)parts.push(b.pulse+' lpm');
  if(b.energy!=null)parts.push(eLbl[b.energy]||String(b.energy));
  if($('bp-bio-summary'))$('bp-bio-summary').textContent=parts.length?parts.join(' · '):'Sin apuntar';
}
const HOME=[['leche_entera',250,'Un vaso de leche','🥛'],['zumo_naranja',250,'Un vaso de zumo de naranja','🍊'],['platano',120,'Un plátano','🍌'],['huevos',110,'2 huevos','🥚'],['parmigiano',30,'30 g de queso','🧀'],['miel',20,'Una cucharada de miel','🍯'],['patata',300,'Un plato de patata cocida','🥔'],['arroz',200,'Un plato de arroz','🍚'],['azucar_blanco',15,'Una cucharada de azúcar','🥄'],['gelatina',10,'10 g de gelatina','🍮'],['mantequilla_real',10,'10 g de mantequilla','🧈'],['ternera',150,'Un filete de ternera','🥩']];
let coachAI={date:'',text:'',meal:'',busy:false},coachOpen=false;
function coachCandidates(){
  const use=usageStats(45),out=new Map(),complete=n=>['kcal','p','c','f'].every(k=>own(n,k));
  for(const [k,x] of use){const e=x.entry;if(!complete(e.nutrients)||x.count<2)continue;const amount=x.usual,per=amount/e.basis,n=Object.fromEntries(Object.entries(e.nutrients).map(([kk,v])=>[kk,v*per]));out.set(e.foodId||k,{key:e.foodId||k,label:e.name.replace(/\s*\((g|ml)\)$/,'')+' ('+fmt(amount,1)+' '+e.unit+')',icon:'⭐',n,count:x.count,meals:x.meals,habit:true,simple:false});}
  for(const [id,amount,label,icon] of HOME){const f=state.foods[id];if(!f||!complete(f.nutrients))continue;const prev=out.get(id);if(!prev)continue;const n=Object.fromEntries(Object.entries(f.nutrients).map(([kk,v])=>[kk,v*amount/f.basis]));prev.label=label+' ('+fmt(amount)+' '+f.unit+')';prev.icon=icon;prev.n=n;prev.foodId=id;prev.amount=amount;prev.simple=true;}
  return [...out.values()];
}
function coachIdeas(t,g,ref,meal){
  const rem={c:Math.max(0,g.c-t.all.c),p:Math.max(0,g.p-t.all.p),f:Math.max(0,g.f-t.all.fc)},kcalRoom=g.kcal*1.05-t.all.kcal,capNow=t.all.phos>0?t.all.ca/t.all.phos:null;
  const scored=coachCandidates().map(c=>{let sc=0;for(const [k,w] of [['c',1],['p',1.3],['f',.8]]){if(!(g[k]>0))continue;const d=c.n[k]||0;sc+=w*Math.min(d,rem[k])/g[k]-.8*w*Math.max(0,d-rem[k]-g[k]*.05)/g[k];}
    if((c.n.kcal||0)>kcalRoom)sc-=((c.n.kcal-kcalRoom)/g.kcal)*2;
    if(capNow!=null&&capNow<ref.cap&&(c.n.ca||0)>(c.n.phos||0))sc+=.05;
    if((c.n.pufa||0)>.5&&t.all.pufa+(c.n.pufa||0)>ref.pufa)sc-=.1;
    if(t.all.pufa>=ref.pufa*.85&&(c.n.pufa||0)>.8)sc-=.65;
    if(rem.f<10&&(c.n.f||0)>rem.f+6)sc-=.35;
    if(c.simple)sc+=.06;
    sc+=.04*Math.min(1,c.count/5)+(c.count?.05*((c.meals[meal]||0)/c.count):0);
    return {...c,sc};}).filter(c=>c.sc>.03).sort((a,b)=>b.sc-a.sc);
  for(const c of scored)c.dom=['c','p','f'].sort((a,b)=>(c.n[b]||0)*(b==='f'?9:4)-(c.n[a]||0)*(a==='f'?9:4))[0];
  const order=['c','p','f'].filter(k=>g[k]>0).sort((a,b)=>rem[b]*(b==='f'?9:4)-rem[a]*(a==='f'?9:4));
  const first=scored.find(c=>c.dom===order[0])||scored[0];
  const second=scored.find(c=>c!==first&&c.dom!==first?.dom)||scored.find(c=>c!==first);
  const third=scored.find(c=>c!==first&&c!==second&&c.dom!==second?.dom)||scored.find(c=>c!==first&&c!==second);
  const top=[first,second,third].filter(Boolean);
  if(capNow==null||capNow>=ref.cap)return top;
  const fix=coachCandidates().filter(c=>(c.n.ca||0)>=100&&c.n.ca>(c.n.phos||0)*1.05).sort((a,b)=>b.n.ca-a.n.ca)[0];
  return fix?[{...fix,fix:'Calcio +'+fmt(fix.n.ca)+' mg'},...top.filter(c=>c.key!==fix.key)].slice(0,3):top;
}
function renderCoach(){
  const box=$('day-coach'),t=totals(),d=day(),g=dayGoal(),cnt=k=>k==='f'?t.all.fc:t.all[k],pct=k=>g[k]>0?cnt(k)/g[k]*100:0;
  const ref={cap:d.ratioGoals17?.cap??state.profile.cap??1.2,pufa:d.ratioGoals17?.pufa??state.profile.pufa},meal=$('meal-select')?.value||mealByHour();
  const over=pct('kcal')>105,full=over||['c','p','f'].every(k=>pct(k)>=92);
  if(!d.entries.some(e=>e.kind==='food')&&!coachCandidates().length){box.innerHTML='';return;}
  const ideas=full?[]:coachIdeas(t,g,ref,meal);
  const tip=t.all.pufa>ref.pufa?'PUFA alto: hoy evita aceites vegetales y frutos secos.'
    :t.all.phos>0&&t.all.ca/t.all.phos<ref.cap?'Leche o queso, por el calcio.':'';
  let html='<div class="cb"><div><b>'+(over?'Energía cubierta':full?'Metas cubiertas':'Qué comer ahora')+'</b>'+(tip?'<small class="cb-tip">'+tip+'</small>':'')+'</div>'
    +(ideas.length?'<button type="button" class="cb-b" id="coach-ideas-toggle" aria-expanded="'+coachOpen+'">Ideas</button>':'')
    +'<button type="button" class="cb-b" id="coach-ai-btn"'+(coachAI.busy?' disabled':'')+'>'+(coachAI.busy?'Pensando…':'✦ IA')+'</button></div>';
  if(coachOpen&&ideas.length)html+='<div class="ci">'+ideas.map(c=>'<button type="button" class="ci-row" data-coach-add="'+esc(c.key)+'" aria-label="Añadir '+esc(c.label)+'">'
    +'<b>'+esc(c.label.replace(/^(\d+ \S+) (de .+) \(\1\)$/,'$1 $2'))+'</b><small>'+(c.fix?'<em>'+c.fix+'</em>':'')+[['c','C'],['p','P'],['f','G']].map(([k,l])=>fmt(c.n[k]||0)==='0'?'':'<i style="color:var(--m-'+k+')">'+fmt(c.n[k])+' '+l+'</i>').join('')+'<i>'+fmt(c.n.kcal||0)+' kcal</i></small><span aria-hidden="true">+</span></button>').join('')+'</div>';
  if(coachAI.date===date&&coachAI.text)html+='<div class="coach-ai-out"><button type="button" class="coach-ai-close" id="coach-ai-close" aria-label="Cerrar sugerencia">×</button><span class="coach-ai-txt">'+esc(coachAI.text)+'</span></div>';
  box.innerHTML=html;
}
let logOpen='';
/* Momentos de comida: un dibujo para cada uno, igual en toda la app. */
const MEAL_ICO={
  Desayuno:'<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 5v4M5 10l2 2M19 10l-2 2"/>',
  'Media mañana':'<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.5a2 2 0 0 1 0 4H16M8 4v2M12 4v2"/>',
  Comida:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  Merienda:'<path d="M12 8c-2-2-7-1.5-7 4 0 4 3 8 5 8 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-5.5-5-6-7-4zM12 8c0-2 1-4 3-4"/>',
  Cena:'<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>'
};
const MEAL_C={Desayuno:3,'Media mañana':6,Comida:1,Merienda:8,Cena:11};
function mealMark(g){
  const p=MEAL_ICO[g]||'<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 0-3 2.5-3 5.5s1 4 3 4zM17 12v9"/>';
  return '<i class="mm" style="color:var(--c'+(MEAL_C[g]||9)+')"><svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg></i>';
}
let rollCache=new Map();
const RATIO_NAMES={ca:'Calcio : fósforo',pufa:'PUFA (grasas inestables)',c:'Hidratos : proteína',ad:'Vitamina A : D',zncu:'Zinc : cobre'};
function ratioInfo(key,t=totals()){
  const d=day(),capRef=d.ratioGoals17?.cap??state.profile.cap??1.2,pufaRef=d.ratioGoals17?.pufa??state.profile.pufa??4,baseCp=state.ratioGoals17?.cp??3,cpRef=profV().goalType==='recomp'?Math.min(baseCp,2.2):baseCp;
  const A=n=>(n.vitA||0)*3.33,D=n=>(n.vitD||0)*40;
  if(key==='ca'){const v=t.all.phos>0&&t.known.ca?t.all.ca/t.all.phos:null,ok=v!=null&&v>=capRef;return {key,name:RATIO_NAMES.ca,v,label:v==null?'Sin datos':fmt(v,2)+' : 1',ok,min:0,max:Math.max(2,capRef*1.6),zone:[capRef,Math.max(2,capRef*1.6)],goal:'Meta: '+fmt(capRef,2)+' de calcio por cada 1 de fósforo, o más',
    say:v==null?'Faltan datos de calcio o fósforo.':ok?'Bien: comes más calcio que fósforo.':'Te falta calcio: por cada 1 mg de fósforo llevas '+fmt(v,2)+' mg de calcio.',
    why:'Peat insistía en tomar al menos tanto calcio como fósforo. Cuando sobra fósforo (carne, huevos, cereales) y falta calcio, sube la PTH, una hormona que saca calcio del hueso y favorece la inflamación y el estrés.',
    solver:ok?null:{num:n=>n.ca||0,den:n=>n.phos||0,target:capRef,prefer:['leche_entera','parmigiano','zumo_naranja']},
    tips:['Leche y queso son la forma más fácil: tienen más calcio que fósforo.','La carne y los huevos bajan el ratio; acompáñalos de leche o queso.','Cuando la comida no llega, Peat usaba calcio de cáscara de huevo en polvo.'],
    parts:['ca','phos'],detail:'Calcio '+fmt(t.all.ca)+' mg · fósforo '+fmt(t.all.phos)+' mg'};}
  if(key==='pufa'){const v=t.known.pufa?t.all.pufa:null,ok=v!=null&&v<=pufaRef;return {key,name:RATIO_NAMES.pufa,v,label:v==null?'Sin datos':fmt(v,1)+' g',ok,min:0,max:pufaRef*2,zone:[0,pufaRef],goal:'Máximo '+fmt(pufaRef,1)+' g (menos es mejor)',
    say:v==null?'Faltan datos de grasa.':ok?'Bien: te quedan '+fmt(pufaRef-v,1)+' g hasta tu límite.':'Te has pasado '+fmt(v-pufaRef,1)+' g de tu límite.',
    why:'Peat: las grasas poliinsaturadas (aceites de semillas, frutos secos, pollo y cerdo de pienso, pescado azul) se oxidan con facilidad y frenan la tiroides y el gasto de energía. No es una meta a llenar: es un máximo.',
    solver:null,tips:ok?['Sigue cocinando con mantequilla o aceite de coco.','Leche, queso, fruta, zumo, patata, arroz y carne magra casi no suman PUFA.']:['El resto del día: evita aceites vegetales, frutos secos, mayonesa y fritos.','Elige leche, queso, fruta, zumo, patata, arroz o ternera magra.'],
    parts:['pufa'],detail:'Límite del día '+fmt(pufaRef,1)+' g'};}
  if(key==='c'){const v=t.all.p>0?t.all.c/t.all.p:null,ok=v!=null&&v>=cpRef;return {key,name:RATIO_NAMES.c,v,label:v==null?'Sin datos':fmt(v,1)+' : 1',ok,min:0,max:Math.max(6,cpRef*2),zone:[cpRef,Math.max(6,cpRef*2)],goal:'Meta: '+fmt(cpRef,1)+' g de hidratos por g de proteína',
    say:v==null?'Aún no hay proteína registrada.':ok?'Bien: '+fmt(v,1)+' g de hidratos por cada g de proteína.':v>=2?'Casi en tu meta ('+fmt(v,1)+' : 1): un rango de 2–3 : 1 ya frena el cortisol.':'Te faltan unos '+fmt(Math.max(0,cpRef*t.all.p-t.all.c))+' g de hidratos para llegar a '+fmt(cpRef,1)+' : 1.',
    why:'Peat: si faltan hidratos, el cuerpo quema proteína como combustible y sube el cortisol (hormona del estrés). En su comunidad se suele buscar 2–3 g de azúcar de fruta, zumo o miel por g de proteína (3 : 1 en días activos) para que la tiroides convierta mejor T4 en T3.',
    solver:ok?null:{num:n=>n.c||0,den:n=>n.p||0,target:cpRef,prefer:['zumo_naranja','miel','platano','azucar_blanco','patata','arroz']},
    tips:['Zumo de naranja, fruta madura y miel suben el ratio sin añadir proteína.','Si una comida lleva mucha carne, súmale patata, arroz o zumo.'],
    parts:['c','p'],detail:'Hidratos '+fmt(t.all.c)+' g · proteína '+fmt(t.all.p)+' g'};}
  if(key==='ad'){
    const ad=adBalance(t,date),A7=n=>((n===t.all?ad.vitA:(n.vitA||0))*3.33),D7=n=>((n===t.all?ad.vitD:(n.vitD||0))*40);
    const v=ad.vitD>0&&ad.vitA>0?A7(t.all)/D7(t.all):null,hi=v!=null&&v>4,lo=v!=null&&v<2,ok=v!=null&&!hi&&!lo;
    return {key,name:RATIO_NAMES.ad,v,label:v==null?'Sin datos':fmt(v,1)+' : 1',ok,min:0,max:8,zone:[2,4],goal:'Zona buena: entre 2 y 4 de A por cada 1 de D (en UI · media 7 d)',
      say:v==null?'Faltan datos de vitamina A o D.':ok?'Bien: la A y la D están equilibradas (media de 7 días).':hi?'Mucha vitamina A para la D que llevas en tu media de 7 días.':'Poca vitamina A para la D que llevas en tu media de 7 días.',
      why:'La vitamina A y la D son vitaminas de depósito (se acumulan y no se agotan en un día) y se regulan entre sí: mucha de una sin la otra bloquea su efecto, y el exceso de A puede frenar la tiroides. Por eso este equilibrio usa tu media diaria de 7 días (comidas + pauta semanal, contando los días que suplementas y los que descansas) en UI: A (µg × 3,33) frente a D (µg × 40).',
      solver:hi?{num:D7,den:A7,target:1/4,prefer:['huevos','leche_entera']}:lo?{num:A7,den:D7,target:2,prefer:['mantequilla_real','huevos','zanahoria']}:null,
      tips:hi?['Más D: sol o tu D3 de la pauta.','Si comes hígado, salta el retinol ese día.']:lo?['Mantequilla, huevos o hígado una vez por semana aportan A.']:['Tu media semanal de comidas y pauta de A y D3 ya lo mantiene en zona.'],
      parts:['vitA','vitD'],detail:'Media 7 d: A '+fmt(ad.vitA)+' µg RAE · D '+fmt(ad.vitD,1)+' µg · Hoy: A '+fmt(t.all.vitA)+' µg · D '+fmt(t.all.vitD,1)+' µg'};
  }
  const zn=t.all.zn||0,cu=t.all.cu||0,v=cu>0?zn/cu:null,hi=v!=null&&v>12,lo=v!=null&&v<8,ok=v!=null&&!hi&&!lo;
  return {key:'zncu',name:RATIO_NAMES.zncu,v,label:v==null?'Sin datos':fmt(v,1)+' : 1',ok,min:0,max:20,zone:[8,12],goal:'Zona buena: entre 8 y 12 de zinc por cada 1 de cobre',
    say:v==null?'Faltan datos de zinc o cobre.':ok?'Bien: zinc y cobre equilibrados.':hi?'Mucho zinc para el cobre que llevas: te falta cobre.':'Poco zinc para el cobre que llevas.',
    why:'Zinc y cobre compiten al absorberse. Peat daba mucha importancia al cobre: hace funcionar la enzima con la que la mitocondria usa el oxígeno. Lo ideal es unas 10 veces más zinc que cobre.',
    solver:hi?{num:n=>n.cu||0,den:n=>n.zn||0,target:1/12,prefer:['higado','gambas','merluza']}:lo?{num:n=>n.zn||0,den:n=>n.cu||0,target:8,prefer:['ternera','parmigiano','huevos']}:null,
    tips:hi?['Cobre: hígado (una ración pequeña a la semana), marisco o cacao.']:lo?['Zinc: carne roja, queso u ostras.']:['Sigue alternando carne roja con algo de marisco o hígado.'],
    parts:['zn','cu'],detail:'Zinc '+fmt(zn,1)+' mg · cobre '+fmt(cu,2)+' mg'};
}
const RATIO_ENDS={ca:['Más fósforo','Más calcio'],pufa:['Menos PUFA','Más PUFA'],c:['Más proteína','Más hidratos'],ad:['Más D','Más A'],zncu:['Más cobre','Más zinc']};
function ratioZones(i){
  const z=i.zone;
  if(i.key==='ca'){const c=z[0];return {near:[[Math.min(.95,c*.85),c]],goal:'≥ '+fmt(c,2)+' : 1'};}
  if(i.key==='pufa')return {near:[[z[1],z[1]*1.25]],goal:'≤ '+fmt(z[1],1)+' g'};
  if(i.key==='c')return {near:[[Math.min(2,z[0]*.8),z[0]]],goal:'≥ '+fmt(z[0],1)+' : 1'};
  if(i.key==='ad')return {near:[[1.6,2],[4,5]],goal:'2–4 : 1'};
  return {near:[[6.5,8],[12,15]],goal:'8–12 : 1'};
}
function ratioTone(i){
  if(i.v==null)return 'none';
  if(i.ok)return 'ok';
  return ratioZones(i).near.some(([a,b])=>i.v>=a&&i.v<=b)?'near':'warn';
}
const NEAR_HEAD={ca:'Calcio aceptable, casi en la meta',pufa:'Un poco por encima de tu límite',c:'Hidratos casi suficientes',ad:'A y D casi equilibradas',zncu:'Zinc y cobre casi equilibrados'};
function ratioBar(i,big=false){
  const pos=v=>Math.max(0,Math.min(100,(v-i.min)/(i.max-i.min)*100)),z=ratioZones(i);
  const near=z.near.map(([a,b])=>'<i class="rb-near" style="left:'+pos(a)+'%;width:'+Math.max(0,pos(b)-pos(a))+'%"></i>').join('');
  const marks=[i.zone[0],i.zone[1]].filter(v=>v>i.min&&v<i.max).map(v=>'<b class="rb-goal" style="left:'+pos(v)+'%"></b>').join('');
  const you=i.v!=null?'<b class="rb-you" style="left:'+pos(i.v)+'%">'+(big?'<span>Tú</span>':'')+'</b>':'';
  const ends=big&&RATIO_ENDS[i.key]?'<div class="rb-ends"><span>'+RATIO_ENDS[i.key][0]+'</span><span>'+RATIO_ENDS[i.key][1]+'</span></div>':'';
  return '<div class="rb'+(big?' big':'')+'">'+near+'<i class="rb-zone" style="left:'+pos(i.zone[0])+'%;width:'+(pos(i.zone[1])-pos(i.zone[0]))+'%"></i>'+marks+you+'</div>'+ends;
}
function ratioNeedBase(i,t=totals()){
  const d=day(),capRef=d.ratioGoals17?.cap??state.profile.cap??1.2,pufaRef=d.ratioGoals17?.pufa??state.profile.pufa??4,baseCp=state.ratioGoals17?.cp??3,cpRef=profV().goalType==='recomp'?Math.min(baseCp,2.2):baseCp,a=t.all;
  if(i.v==null)return {kind:'none',head:'Sin datos',amt:'Añade comidas para ver qué te falta.'};
  if(i.key==='ca')return i.ok?{kind:'ok',head:'Calcio suficiente',amt:'Llevas '+fmt(a.ca)+' mg de calcio frente a '+fmt(a.phos)+' mg de fósforo.'}:{kind:'low',head:'Te falta CALCIO',amt:'Llevas '+fmt(a.ca)+' mg de calcio y '+fmt(a.phos)+' mg de fósforo. Faltan unos '+fmt(Math.max(0,capRef*a.phos-a.ca))+' mg de calcio; el fósforo no hace falta bajarlo.'};
  if(i.key==='pufa')return i.ok?{kind:'ok',head:'Dentro de tu límite',amt:'Llevas '+fmt(a.pufa,1)+' g de PUFA; te quedan '+fmt(Math.max(0,pufaRef-a.pufa),1)+' g.'}:{kind:'high',head:'Te SOBRA PUFA',amt:'Llevas '+fmt(a.pufa,1)+' g: '+fmt(a.pufa-pufaRef,1)+' g por encima de tu máximo. No sumes más hoy.'};
  if(i.key==='c')return i.ok?{kind:'ok',head:'Hidratos suficientes',amt:'Llevas '+fmt(a.c)+' g de hidratos para '+fmt(a.p)+' g de proteína.'}:{kind:'low',head:'Te faltan HIDRATOS',amt:'Llevas '+fmt(a.c)+' g de hidratos y '+fmt(a.p)+' g de proteína. Faltan unos '+fmt(Math.max(0,cpRef*a.p-a.c))+' g de hidratos; la proteína no hace falta bajarla.'};
  if(i.key==='ad'){
    const ad=adBalance(t,date),A=ad.vitA*3.33,D=ad.vitD*40,tA=(a.vitA||0)*3.33,tD=(a.vitD||0)*40;
    const base='Media 7 d: '+fmt(A)+' UI de A y '+fmt(D)+' UI de D al día (hoy '+fmt(tA)+' y '+fmt(tD)+' UI). ';
    if(i.ok)return {kind:'ok',head:'A y D equilibradas',amt:base.trim()};
    if(i.v>4)return {kind:'low',head:'Te falta VITAMINA D',amt:base+'Faltan unas '+fmt(Math.max(0,A/4-D))+' UI de D (o quitar unas '+fmt(Math.max(0,A-4*D))+' UI de A) para llegar a 4 : 1.'};
    return {kind:'low',head:'Te falta VITAMINA A',amt:base+'Faltan unas '+fmt(Math.max(0,2*D-A))+' UI de A (o quitar unas '+fmt(Math.max(0,D-A/2))+' UI de D) para llegar a 2 : 1.'};
  }
  const zn=a.zn||0,cu=a.cu||0,base='Llevas '+fmt(zn,1)+' mg de zinc y '+fmt(cu,2)+' mg de cobre. ';
  if(i.ok)return {kind:'ok',head:'Zinc y cobre equilibrados',amt:base.trim()};
  if(i.v>12)return {kind:'low',head:'Te falta COBRE',amt:base+'Faltan unos '+fmt(Math.max(0,zn/12-cu),2)+' mg de cobre para llegar a 12 : 1.'};
  return {kind:'low',head:'Te falta ZINC',amt:base+'Faltan unos '+fmt(Math.max(0,8*cu-zn),1)+' mg de zinc para llegar a 8 : 1.'};
}
function needHTML(i,t){const n=ratioNeed(i,t);return `<div class="rg-need ${n.kind}"><b>${esc(n.head)}</b><span>${esc(n.amt)}</span></div>`;}
function ratioNeed(i,t=totals()){
  const n=ratioNeedBase(i,t);
  return ratioTone(i)==='near'?{...n,kind:'near',head:NEAR_HEAD[i.key]||n.head}:n;
}
function adBalance(t=totals(),dt=date){
  const d=state.days[dt]||day(),wd=weekday(dt),plans=(d.autoEnabled===false?[]:(state.plan||[])).filter(p=>p.enabled&&p.dose!=null);
  let hasA=false,hasD=false,planA=0,planD=0,autoA=0,autoD=0;
  for(const p of plans){
    const pe=planEntry(p),pA=pe.nutrients.vitA||0,pD=pe.nutrients.vitD||0;
    if(!pA&&!pD)continue;
    const cur=(d.entries||[]).find(e=>e.auto&&e.planId===p.id),cv=cur?entryValues(cur):null,inDay=(p.days||[]).includes(wd);
    const other=(p.days||[]).filter(x=>x!==wd).length;
    if(pA>0){hasA=true;const ta=inDay?(cv?cv.vitA||0:0):(cur&&cur.confirmed?cv.vitA||0:0);if(cur)autoA+=cv.vitA||0;planA+=(ta+pA*other)/7;}
    if(pD>0){hasD=true;const td=inDay?(cv?cv.vitD||0:0):(cur&&cur.confirmed?cv.vitD||0:0);if(cur)autoD+=cv.vitD||0;planD+=(td+pD*other)/7;}
  }
  const exTodayA=Math.max(0,(t.supp.vitA||0)-autoA),exTodayD=Math.max(0,(t.supp.vitD||0)-autoD);
  let exPastA=0,exPastD=0,fA=0,fD=0,fDays=0;
  for(let i=1;i<=6;i++){
    const st=state.days[shift(dt,-i)];
    if(!st||!Array.isArray(st.entries))continue;
    const foods=st.entries.filter(e=>e.kind==='food');
    if(foods.length){const tf=totals(foods).food;fA+=tf.vitA||0;fD+=tf.vitD||0;fDays++;}
    for(const e of st.entries)if(!e.auto&&e.kind!=='food'){const ev=entryValues(e);exPastA+=ev.vitA||0;exPastD+=ev.vitD||0;}
  }
  const hasFoodToday=(t.food.kcal||0)>0||(t.food.vitA||0)>0||(t.food.vitD||0)>0||(d.entries||[]).some(e=>e.kind==='food');
  if(hasFoodToday||!fDays){fA+=t.food.vitA||0;fD+=t.food.vitD||0;fDays++;}
  const foodA=fDays?fA/fDays:0,foodD=fDays?fD/fDays:0;
  const suppA=hasA?planA+(exTodayA+exPastA)/7:(exPastA>0?(exTodayA+exPastA)/7:(t.supp.vitA||0));
  const suppD=hasD?planD+(exTodayD+exPastD)/7:(exPastD>0?(exTodayD+exPastD)/7:(t.supp.vitD||0));
  return {vitA:foodA+suppA,vitD:foodD+suppD,foodA,foodD,suppA,suppD,fDays};
}
function zncuSuppKey(){return 'bp_zncu_supp_'+(ensureProfilesStore().activeId||'p1');}
function zncuSuppCfg(){
  try{
    const raw=prefs.get(zncuSuppKey())||prefs.get('bp_zncu_supp');
    if(raw){
      const o=JSON.parse(raw);
      if(o&&o.name&&Number(o.zn)>0)return {name:String(o.name).slice(0,80),zn:Number(o.zn),cu:Math.max(0,Number(o.cu)||0),unit:String(o.unit||'cápsula').slice(0,24)};
    }
  }catch(e){}
  const pl=(state.plan||[]).find(p=>p.key==='zn'||/\bzinc\b/i.test(p.name||''));
  if(pl){
    const zn=Number(pl.value||pl.dose)||15;
    return {name:pl.name.replace(/\s*\([^)]*\)\s*$/,'').trim()||'Zinc',zn,cu:0,unit:pl.unit==='mg'?'toma':(pl.unit||'cápsula')};
  }
  for(const d of Object.values(state.days||{})){
    const ex=(d.entries||[]).find(e=>e.kind==='supp'&&(e.foodId==='supp_zncu_quick'||e.foodId==='supp_zncu_hsn'||(!e.auto&&(e.nutrients?.zn||0)>0)));
    if(ex){
      const ev=entryValues(ex),zn=Number(ev.zn)||15,cu=Math.max(0,Number(ev.cu)||0);
      return {name:ex.name.replace(/\s*\([^)]*\)\s*$/,'').trim()||'Suplemento de zinc',zn,cu,unit:ex.doseUnit||'cápsula'};
    }
  }
  return {name:'Suplemento de zinc',zn:15,cu:0,unit:'cápsula'};
}
function zncuDoseLabel(zn,cu){
  return fmt(zn,1)+' mg Zn'+(cu>0?' + '+fmt(cu,2)+' mg Cu':'');
}
function hasZncuSupp(d=day()){
  const eff=effectiveEntries(d);
  return eff.find(e=>e.kind==='supp'&&!e.auto&&(e.foodId==='supp_zncu_quick'||e.foodId==='supp_zncu_hsn'||(e.nutrients?.zn||0)>0))
    ||eff.find(e=>e.kind==='supp'&&(e.nutrients?.zn||0)>0);
}
/* Qué le pasa a cada equilibrio, en dos palabras: «Falta calcio». */
function ratioHead(i){
  if(i.key==='ca')return 'Falta calcio';
  if(i.key==='pufa')return 'Sobra PUFA';
  if(i.key==='c')return 'Faltan hidratos';
  if(i.key==='ad')return i.v>4?'Falta vitamina D':'Falta vitamina A';
  return i.v>12?'Falta cobre':'Falta zinc';
}
/* Los que fallan: qué falta y cuánto, y debajo la proporción con su meta. Los que están bien, en una fila corta. */
function renderRatios(){
  const t=totals(),zn=hasZncuSupp(),cfg=zncuSuppCfg(),mg=zn?entryValues(zn):cfg;
  const znName=zn?zn.name.replace(/\s*\([^)]*\)\s*$/,'').trim()||cfg.name:cfg.name,znTxt=(zn?'✓ ':'+ ')+esc(znName)+' ('+zncuDoseLabel(mg.zn||cfg.zn,mg.cu||0)+')';
  const count={ok:0};
  const order=['warn','near','none','ok'],all=['ca','pufa','c','ad','zncu'].map(k=>{const i=ratioInfo(k,t);return {k,i,tone:ratioTone(i)};});
  $('ratio-summary').innerHTML=all.sort((a,b)=>order.indexOf(a.tone)-order.indexOf(b.tone)).map(({k,i,tone})=>{
    const n=ratioNeed(i,t),dot={ok:'✓',near:'≈',warn:'!',none:'·'}[tone];
    if(tone in count)count[tone]++;
    const bad=tone==='near'||tone==='warn',amt=!bad?'':k==='pufa'?'+'+fmt(i.v-i.zone[1],1)+' g':(n.amt.match(/Faltan un[oa]s ([\d.,]+ \S+?)(?= de |;|\.|$)/)||['',''])[1];
    return '<button class="rg '+tone+'" type="button" data-ratio-key="'+k+'" aria-label="'+esc(i.name)+': '+esc(i.label)+'. '+esc(i.say)+'">'
      +'<span class="rg-h"><em>'+dot+'</em><b>'+esc(bad?ratioHead(i):i.name)+'</b><strong>'+esc(bad?amt:i.label)+'</strong></span>'
      +(bad?'<span class="rg-f">'+esc(i.name.replace(/ \(.*\)/,''))+' <b>'+esc(i.label.replace(' : 1',''))+'</b> · meta '+esc(ratioZones(i).goal.replace(' : 1',''))+'</span>':'')+ratioBar(i)+'</button>'
      +(k==='zncu'&&(zn||cfg.cu>0||!(i.v>12))?'<button type="button" class="rg-supp-btn'+(zn?' on':'')+'" data-zncu-supp="1">'+znTxt+'</button>':'');
  }).join('');
  $('ratio-count').textContent=count.ok+' de 5 bien';
}
function cleanGoals(o,fallback){
  const r={};
  for(const m of MICRO){const v=o&&own(o,m.k)?o[m.k]:fallback?.[m.k];r[m.k]=v==null||v===''?null:number(v,.001,1e6);}
  return r;
}
function cleanCompare(o={}){
  const lo=number(o.macroLow??90,50,100),hi=number(o.macroHigh??110,100,200);
  return {macroLow:lo,macroHigh:hi};
}
function snapshotDay(d,reference='saved'){
  if(!d.microTargets17){d.microTargets17=cleanGoals(state.targets,state.targets);d.goalOrigin17=reference;}
  if(!d.ratioGoals17)d.ratioGoals17={cap:state.profile.cap??1.2,pufa:state.profile.pufa};
  return d;
}
function goalsFor(dt){
  const hit=goalsCache.get(dt);
  if(hit)return hit;
  const t=targetFor(dt),d=state.days[dt];
  if(d?.microTargets17)for(const m of MICRO)if(d.microTargets17[m.k]!=null)t[m.k]=d.microTargets17[m.k];
  if(d?.ratioGoals17){t.cap=d.ratioGoals17.cap??t.cap;t.pufa=d.ratioGoals17.pufa??t.pufa;}
  goalsCache.set(dt,t);
  return t;
}
function tone(pct,mode='macro'){
  if(pct==null)return 'none';
  const c=state.compare17||cleanCompare();
  if(mode==='micro')return pct>=100?'met':'below';
  if(mode==='budget')return pct<=100?'met':'above';
  return pct<c.macroLow?'below':pct>c.macroHigh?'above':'met';
}
const foodEntries=d=>(state.days[d]?.entries||[]).filter(e=>e.kind==='food');
const BACKUP_KEY='biopeat_lastBackup22',SNOOZE_KEY='biopeat_backupSnooze22';
const prefs={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
function drawBackupReminder(){
  const box=$('backup-reminder');
  if(syncEnabled()){box.hidden=true;return;}
  const hasData=Object.values(state.days||{}).some(d=>(d.entries||[]).some(x=>x.kind==='food')),last=Number(prefs.get(BACKUP_KEY))||0,snooze=Number(prefs.get(SNOOZE_KEY))||0,now=Date.now(),days=last?Math.floor((now-last)/864e5):null;
  box.hidden=!hasData||now<snooze||(days!==null&&days<7);
  $('bp-backup-txt').textContent=days===null?'Aún no has guardado ninguna copia. Tus registros solo viven en este navegador.':'Última copia hace '+days+' días.';
}
function syncDayComplete(){const c=!!day().complete;$('day-complete').textContent=c?'Día completo':'Marcar día completo';$('day-complete').setAttribute('aria-pressed',String(c));}
function drawMeals(){
  const a=foodEntries(date),y=foodEntries(shift(date,-1)),main=['Desayuno','Media mañana','Comida','Merienda','Cena'],groups=[...new Set([...main,...a.map(e=>e.meal)])],total=totals(a).all.kcal||0;
  $('bp-meals').innerHTML=groups.map(g=>{
    const rows=a.filter(e=>e.meal===g),yr=rows.length?[]:y.filter(e=>e.meal===g),q=esc(g);
    if(!rows.length)return '<div class="bp-meal empty"><button type="button" data-meal-add="'+q+'" aria-label="Añadir a '+q+'">'+mealMark(g)+'<b>'+q+'</b><small class="add">+ Añadir</small></button>'
      +(yr.length?'<button class="yesterday" type="button" data-yesterday="'+q+'">Igual que ayer</button>':'')+'</div>';
    const n=totals(rows).all,parts=[['c',4],['p',4],['f',9]].map(([k,x])=>'<b style="flex:'+(n[k]||0)*x+';background:var(--m-'+k+')"></b>').join('');
    return '<button class="bp-meal" type="button" data-meal-card="'+q+'">'+mealMark(g)+'<b>'+q+'</b><i class="bp-track"><i style="width:'+Math.min(100,total?100*n.kcal/total:0)+'%">'+parts+'</i></i>'
      +'<strong>'+fmt(n.kcal)+' <small>kcal</small></strong></button>';
  }).join('');
  $('bp-meals').querySelectorAll('[data-meal-card]').forEach(b=>b.onclick=()=>{go('log');const el=$('full-log').querySelector('[data-group="'+CSS.escape(b.dataset.mealCard)+'"]');if(el)reveal(el,{block:'center'});});
  $('bp-meals').querySelectorAll('[data-yesterday]').forEach(b=>b.onclick=()=>{
    const g=b.dataset.yesterday,rows=foodEntries(shift(date,-1)).filter(e=>e.meal===g).map(e=>{const c=clone(e);delete c.id;c.auto=false;c.confirmed=false;return c;});
    addEntries(rows,g+' copiada de ayer');
  });
}
function copyGoals(s,o){
  const clean=g=>{try{return cleanDayGoals(g)||{p:null,f:null};}catch(e){return {p:null,f:null};}};
  const mg=o.macroGoals||{};
  s.targetMode=o.targetMode==='split'?'split':'all';
  s.macroGoals={all:clean(mg.all),split:{workout:clean(mg.split?.workout),rest:clean(mg.split?.rest)}};
  const cp=Number(o.ratioGoals17?.cp);
  s.ratioGoals17={cp:Number.isFinite(cp)&&cp>0&&cp<20?cp:3};
}
function storableState(){
  const out={...state,days:{}},seedSigs={};
  const sig=list=>list.map(e=>e.planId+':'+e.dose+':'+JSON.stringify(e.nutrients)).sort().join('|');
  for(const [dt,d] of Object.entries(state.days)){const untouched=d.autoEnabled!==false&&!d.complete&&d.entries.every(e=>e.auto&&!e.confirmed);if(untouched&&!d.macroGoals&&!d.bio&&!d.dayType){const wd=weekday(dt);if(!(wd in seedSigs))seedSigs[wd]=sig(seedPlan(d,dt));if(sig(d.entries)===seedSigs[wd])continue;}out.days[dt]=d;}
  return out;
}
const lazyDirty={weekly:true,gym:true,micros:false,log:false,supps:false,settings:false,foods:false,presets:false};
/* Semana y Gimnasio se dejan listos cuando no hay nada que hacer, para que al ir a ellos ya estén. */
/* Repinta lo pendiente vista a vista, con un respiro entre ellas para no bloquear un toque. */
let _rSig={},_foodsRef=null,_daysRef=null;
function resetRenderSigs(){_rSig={};}
function render(){
  rollCache=new Map();
  usageCache=new Map();
  invalidateCalcCaches();
  invalidateScrollGeo();
  lastStateSnap=null;
  dayTotalsCache=totals();
  const isFirst=!_rSig.init;
  const dirtyRoots=[];
  try{
    applySexOpt(getSex());
    const d=day(),t=dayTotalsCache,g=dayGoal();
    const profSig=LANG+'|'+activeProfileName()+'|'+getSex()+'|'+state.profile.weight+'|'+state.profile.height+'|'+state.profile.age+'|'+state.profile.pufa+'|'+state.profile.cap+'|'+state.targetMode+'|'+JSON.stringify(state.macroGoals)+'|'+JSON.stringify(state.v54)+'|'+state.plan.length+'|'+Object.keys(state.foods).length+'|'+(state.favorites22?.length||0)+'|'+(state.aiNotes||'')+'|'+Object.keys(state.days).length+'|'+(state.workouts18?.length||0);
    const daySig=date+'|'+LANG+'|'+d.entries.length+'|'+t.all.kcal.toFixed(1)+'|'+t.all.p.toFixed(1)+'|'+t.all.c.toFixed(1)+'|'+t.all.f.toFixed(1)+'|'+t.all.ca.toFixed(1)+'|'+t.all.fe.toFixed(2)+'|'+t.all.mg.toFixed(1)+'|'+t.all.vitA.toFixed(1)+'|'+t.all.vitC.toFixed(1)+'|'+t.all.vitD.toFixed(2)+'|'+t.supp.kcal.toFixed(1)+'|'+JSON.stringify(d.macroGoals||null)+'|'+JSON.stringify(d.ratioGoals17||null)+'|'+JSON.stringify(d.bio||null)+'|'+(d.dayType||'')+'|'+d.entries.map(e=>e.id+':'+(e.amount??e.dose)+':'+(e.confirmed?1:0)+':'+e.meal).join(',');
    if(_daysRef!==state.days){_daysRef=state.days;_rSig.header='';}
    const headerSig=date+'|'+localDate()+'|'+profSig+'|'+g.kcal+'|'+(d.dayType||'');
    if(_rSig.header!==headerSig){_rSig.header=headerSig;renderHeader();dirtyRoots.push(document.querySelector('.header-bar'));}
    else if(_rSig.today!==daySig+'|'+profSig+'|'+coachOpen+'|'+coachAI.text)paintDayRing();
    const todaySig=daySig+'|'+profSig+'|'+coachOpen+'|'+coachAI.text;
    if(_rSig.today!==todaySig){_rSig.today=todaySig;renderToday();drawMeals();dirtyRoots.push($('view-today'));}
    syncDayComplete();
    if(!extraReady)Object.assign(lazyDirty,{presets:true,log:true,micros:true,supps:true,settings:true,foods:true,weekly:true,gym:true});
    else{
    const presetsSig=profSig+'|'+daySig+'|'+$('whey')?.value;
    if(_rSig.presets!==presetsSig){_rSig.presets=presetsSig;if(isFirst||view==='add'){lazyDirty.presets=false;renderPresets();dirtyRoots.push($('preset-area'));}else lazyDirty.presets=true;}
    const logSig=daySig;
    if(_rSig.log!==logSig){_rSig.log=logSig;if(isFirst||view==='log'){lazyDirty.log=false;renderLog();dirtyRoots.push($('view-log'));}else lazyDirty.log=true;}
    const microsSig=daySig+'|'+profSig+'|'+d.complete+'|'+microFilter+'|'+($('micro-mode')?.value||'')+'|'+JSON.stringify(state.targets)+'|'+JSON.stringify(d.microTargets17||null);
    if(_rSig.micros!==microsSig){_rSig.micros=microsSig;if(isFirst||view==='micros'){lazyDirty.micros=false;renderMicros();dirtyRoots.push($('view-micros'));}else lazyDirty.micros=true;}
    const suppsSig=daySig+'|'+state.plan.map(p=>p.id+':'+p.dose+':'+p.enabled+':'+p.meal).join(',');
    if(_rSig.supps!==suppsSig){_rSig.supps=suppsSig;if(isFirst||view==='supplements'){lazyDirty.supps=false;renderSupps();dirtyRoots.push($('view-supplements'));}else lazyDirty.supps=true;}
    const focus=document.activeElement;
    if((!focus||!$('view-settings').contains(focus))&&_rSig.settings!==profSig+'|'+daySig){_rSig.settings=profSig+'|'+daySig;if(isFirst||view==='settings'){lazyDirty.settings=false;renderSettings();dirtyRoots.push($('view-settings'));}else lazyDirty.settings=true;}
    lazyDirty.weekly=lazyDirty.gym=true;
    const foodsSig=LANG+'|'+Object.keys(state.foods).length+'|'+($('foods-q')?.value||'')+'|'+foodsFilter+'|'+(state.favorites22?.length||0)+'|'+Object.keys(state.days).length+'|'+daySig;
    /* Otra ficha editada u otro perfil: aunque el recuento coincida, hay que repintar. */
    if(_foodsRef!==state.foods){_foodsRef=state.foods;_rSig.foods='';}
    if(_rSig.foods!==foodsSig){_rSig.foods=foodsSig;if(isFirst||view==='add'){lazyDirty.foods=false;drawQuickFoods();renderFoods();dirtyRoots.push($('bp-fast'),$('foods-card'));}else lazyDirty.foods=true;}
    }
    drawBackupReminder();
    if(extraReady)syncAddTools();
    if($('undo-log'))$('undo-log').disabled=!undoStack.length;
    $('bp-undo').hidden=!undoStack.length;
    storageStatus();
    if(isFirst){_rSig.init=true;if(extraReady)decimalInputs();}
    else for(const rt of dirtyRoots)if(rt)decimalInputs(rt);
    if(extraReady)scheduleLazyRender();
    if(LANG==='en'&&typeof trTree==='function'){
      trBusy=true;
      try{
        const first=isFirst&&(extraReady?[document.body]:document.querySelectorAll('.header-bar,#day-strip,#view-today,.bottom-nav,#date-pill'));
        const roots=[...(first||dirtyRoots)];
        roots.forEach(trTree);
        flushTr(roots);
      }finally{trBusy=false;}
    }
    if(ready&&extraReady)scheduleSnapRefresh();
  }finally{
    dayTotalsCache=null;
  }
}
let mealTouched=false;
function mealByHour(h=new Date().getHours()){
  const f=foodEntries(date),has=m=>f.some(e=>e.meal===m);
  if(h<5)return 'Cena';
  if(h>=10&&h<13&&has('Desayuno')&&!has('Comida'))return 'Media mañana';
  return h<11?'Desayuno':h<16?'Comida':h<20?'Merienda':'Cena';
}
function getSex(s=state){return s?.profile?.sex==='female'?'female':'male';}
function isFemale(s=state){return getSex(s)==='female';}
function sexBadge(sex){return '<span class="bp-sex-badge'+(sex==='female'?' female':'')+'">'+(sex==='female'?'♀ Mujer':'♂ Hombre')+'</span>';}
const OPT_BASE=clone(OPT);
const OPT_FEMALE={
 vitA:{ref:'Peat: la vitamina A se opone al estrógeno («Nutrition for Women») y, con la tiroides y el colesterol, hace falta para fabricar las hormonas protectoras. Referencia Peat: unas 5.000–10.000 UI al día (≈1.500–3.000 µg de retinol) si la tiroides va bien (precaución en embarazo). Cuenta la media de 7 días.'},
 vitE:{ref:'Peat: la vitamina E actúa como antagonista del estrógeno (artículo «Vitamin E: Estrogen antagonist, energy promoter, and anti-inflammatory») y su falta provoca calambres («Nutrition for Women»). Cuenta la media de 7 días.'},
 b2:{kind:'min',src:'of',ref:'En un estudio del Nurses\' Health Study (citado en WikiPeatia), las mujeres con más riboflavina (B2) en la dieta tuvieron un 35 % menos de síndrome premenstrual. Fuentes: leche, huevos e hígado.'},
 ca:{ref:'Peat («From PMS to Menopause», capítulo de osteoporosis): la leche y el calcio frenan la PTH y protegen el hueso; él los prefería a la terapia de estrógenos. Peat/Dinkov: 2.000-3.000 mg al día con calcio y fósforo cerca de 1 : 1.'},
 mg:{src:'din',ref:'Peat («Nutrition for Women»): el magnesio mantiene el ATP y puede cortar los calambres menstruales; la sal ayuda a retenerlo. Peat/Dinkov: unos 400 mg al día desde comida si la tiroides va bien.'},
 na:{ref:'Peat («Nutrition for Women»): no restringir la sal. Con exceso de estrógeno se retiene agua, y un poco más de sodio suele mejorar el edema premenstrual y el insomnio. Es una referencia, no un mínimo obligatorio.'},
 fe:{kind:'max',hi:'goal',src:'of',ref:'Oficial: 18 mg al día para mujeres con menstruación. Peat («From PMS to Menopause», «The Dangers of Iron: Exacerbated by Estrogen»): el estrógeno hace absorber y retener más hierro, así que no conviene suplementarlo sin análisis. Mejor por debajo del tope. Cuenta la media de 7 días.'},
 zn:{src:'of',ref:'Oficial: 8 mg al día para mujeres. Peat: el estrógeno sube el cobre en sangre, y el zinc de ostras, carne, huevos y leche ayuda a equilibrarlo.'}
};
function applySexOpt(sex){for(const k of Object.keys(OPT)){if(OPT_BASE[k])OPT[k]=clone(OPT_BASE[k]);else delete OPT[k];}if(sex==='female')for(const [k,o] of Object.entries(OPT_FEMALE))OPT[k]={...OPT[k],...o};}
function cleanPreset(p,fb){
  const o=p&&typeof p==='object'?p:fb,items=(Array.isArray(o.items)?o.items:[]).filter(it=>it&&typeof it.id==='string').slice(0,20).map(it=>({id:it.id.slice(0,100),amount:number(it.amount,.1,10000)}));
  return {enabled:o.enabled!==false,title:String(o.title||fb.title).slice(0,60),meal:String(o.meal||fb.meal).slice(0,40),useWhey:o.useWhey!==false,defaultWhey:Math.max(0,Math.min(60,Number(o.defaultWhey)||0)),items};
}
function dayNamesFor(types){return types.map(t=>t==='gym'?'Entreno de fuerza':t==='sport'?'Deporte / partido':'Descanso');}
function cleanV54(v,sex){
  const src=v&&typeof v==='object'?v:NEW_V54,fb=NEW_V54;
  const types=Array.isArray(src.dayTypes)&&src.dayTypes.length===7?src.dayTypes.map(t=>DAY_TYPES[t]?t:'rest'):clone(fb.dayTypes);
  const goalType=GOAL_TYPES[src.goalType]?src.goalType:'prometabolic';
  const names=Array.isArray(src.dayNames)&&src.dayNames.length===7?src.dayNames.map(n=>String(n||'').slice(0,60)):dayNamesFor(types);
  const faf=Array.isArray(src.faf)&&src.faf.length===7&&src.faf.every(x=>Number(x)>=1&&Number(x)<=2.5)?src.faf.map(Number):types.map(t=>DAY_TYPES[t].faf[sex==='female'?'female':'male']);
  return {goalType,onboardingDone:src.onboardingDone!==false,dayTypes:types,dayNames:names,faf,breakfast:cleanPreset(src.breakfast,fb.breakfast),shake:cleanPreset(src.shake,fb.shake)};
}
function profV(){if(!state.v54)state.v54=cleanV54(null,getSex());return state.v54;}
function isTrainDay(i){return (profV().dayTypes[i]||'rest')!=='rest';}
function activityName(i){return state?.v54?.dayNames?.[i]||ACTIVITIES[i];}
function dayFaf(i){return state?.v54?.faf?.[i]??FAF[i];}
/* Un día puede no seguir el plan de la semana: days[fecha].dayType ('gym' o 'rest') manda sobre él. */
function dayTrain(d){const o=state.days?.[d]?.dayType;return o?o!=='rest':isTrainDay(weekday(d));}
function dayFafOn(d){
  const i=weekday(d),t=dayTrain(d);
  if(t===isTrainDay(i))return dayFaf(i);
  const j=profV().dayTypes.findIndex(x=>(x!=='rest')===t);
  return j>=0?dayFaf(j):DAY_TYPES[t?'gym':'rest'].faf[isFemale()?'female':'male'];
}
function dayActivity(d){const i=weekday(d),t=dayTrain(d);return t===isTrainDay(i)?activityName(i):t?'Entreno':'Descanso';}
const I18N_EN=window.I18N_EN||{};
const NUM_RE=/\d+(?:[.,]\d+)*/g,TR_ORIG=new WeakMap(),TR_DONE=new WeakMap(),TR_ATTR=new WeakMap(),TR_ATTR_DONE=new WeakMap(),TR_ATTRS=['placeholder','aria-label','title'];
const WD_EN=['M','T','W','T','F','S','S'];
function trOne(s){
  if(!s||!/[A-Za-zÀ-ÿ]/.test(s))return null;
  const t=I18N_EN[s.replace(NUM_RE,'#')];
  if(t==null)return null;
  const nums=s.match(NUM_RE)||[];let i=0;
  return t.replace(/#/g,()=>nums[i++]??'#');
}
const TR_VERB={Editar:'Edit',Eliminar:'Delete','Añadir':'Add',Quitar:'Remove',Configurar:'Set up',Renombrar:'Rename','Más':'More','Menos':'Less'};
const ES_FOOD_GYM=[
 [/\baceite de oliva virgen extra\b/gi,'extra virgin olive oil'],[/\baceite de oliva\b/gi,'olive oil'],[/\baceite de coco\b/gi,'coconut oil'],
 [/\bzumo de naranja\b/gi,'orange juice'],[/\bzumo naranja\b/gi,'orange juice'],[/\bleche entera\b/gi,'whole milk'],
 [/\bleche semidesnatada\b/gi,'semi-skimmed milk'],[/\bleche desnatada\b/gi,'skimmed milk'],[/\baz[uú]car blanco\b/gi,'white sugar'],
 [/\barroz blanco\b/gi,'white rice'],[/\bcarne magra\b/gi,'lean meat'],[/\bcarne picada\b/gi,'minced meat'],
 [/\bhuevos? camperos?\b/gi,'free-range eggs'],[/\bqueso fresco\b/gi,'fresh cheese'],[/\bqueso curado\b/gi,'cured cheese'],
 [/\byogur griego\b/gi,'Greek yogurt'],[/\bchocolate negro\b/gi,'dark chocolate'],[/\bcaf[eé] con leche\b/gi,'coffee with milk'],
 [/\bcrema de calabac[ií]n\b/gi,'zucchini cream soup'],[/\bensalada de zanahoria\b/gi,'carrot salad'],[/\bositos haribo\b/gi,'Haribo gummy bears'],
 [/\ba la plancha\b/gi,'grilled'],[/\bal horno\b/gi,'baked'],[/\bpeso muerto rumano\b/gi,'Romanian deadlift'],[/\bpeso muerto\b/gi,'deadlift'],
 [/\bsentadilla hack\b/gi,'hack squat'],[/\bpress de banca\b/gi,'bench press'],[/\bpress de hombros?\b/gi,'shoulder press'],
 [/\bpress militar\b/gi,'overhead press'],[/\bjal[oó]n al pecho\b/gi,'lat pulldown'],[/\brueda abdominal\b/gi,'ab wheel'],
 [/\belevaci[oó]n(?:es)? laterales?\b/gi,'lateral raises'],[/\belevaci[oó]n(?:es)? de tibiales?\b/gi,'tibialis raises'],
 [/\bextensi[oó]n(?:es)? de cu[aá]driceps\b/gi,'quad extensions'],[/\bextensi[oó]n(?:es)? de piernas?\b/gi,'leg extensions'],
 [/\bcurl de piernas?\b/gi,'leg curls'],[/\bcurl femoral\b/gi,'hamstring curls'],[/\bfondos? en paralelas\b/gi,'parallel bar dips'],
 [/\bternera\b/gi,'beef'],[/\bvaca\b/gi,'beef'],[/\bpollo\b/gi,'chicken'],[/\bpavo\b/gi,'turkey'],[/\bcerdo\b/gi,'pork'],[/\bcordero\b/gi,'lamb'],
 [/\bpechuga\b/gi,'breast'],[/\bsolomillo\b/gi,'sirloin'],[/\bentrecot\b/gi,'ribeye'],[/\bfiletes?\b/gi,'steak'],[/\bhamburguesas?\b/gi,'burger'],
 [/\bjam[oó]n\b/gi,'ham'],[/\blomo\b/gi,'loin'],[/\bpescado\b/gi,'fish'],[/\bmerluza\b/gi,'hake'],[/\bbacalao\b/gi,'cod'],
 [/\bsalm[oó]n\b/gi,'salmon'],[/\bat[uú]n\b/gi,'tuna'],[/\bsardinas?\b/gi,'sardines'],[/\bgambas?\b/gi,'prawns'],[/\blangostinos?\b/gi,'prawns'],
 [/\bpulpo\b/gi,'octopus'],[/\bcalamar(?:es)?\b/gi,'squid'],[/\bmejillones?\b/gi,'mussels'],[/\bostras?\b/gi,'oysters'],[/\bmarisco\b/gi,'shellfish'],
 [/\bhuevos\b/gi,'eggs'],[/\bhuevo\b/gi,'egg'],[/\btortilla\b/gi,'omelette'],[/\brevueltos?\b/gi,'scrambled'],
 [/\bleche\b/gi,'milk'],[/\bqueso\b/gi,'cheese'],[/\byogur\b/gi,'yogurt'],[/\bmantequilla\b/gi,'butter'],[/\bnata\b/gi,'cream'],
 [/\breques[oó]n\b/gi,'cottage cheese'],[/\bhelado\b/gi,'ice cream'],[/\bpatatas\b/gi,'potatoes'],[/\bpatata\b/gi,'potato'],
 [/\bboniato\b/gi,'sweet potato'],[/\bpur[eé]\b/gi,'mash'],[/\barroz\b/gi,'rice'],[/\bpasta\b/gi,'pasta'],[/\bpan\b/gi,'bread'],
 [/\btostadas?\b/gi,'toast'],[/\bbocadillo\b/gi,'sandwich'],[/\bpl[aá]tanos\b/gi,'bananas'],[/\bpl[aá]tano\b/gi,'banana'],
 [/\bnaranjas?\b/gi,'orange'],[/\bmandarinas?\b/gi,'tangerine'],[/\bmanzanas?\b/gi,'apple'],[/\bperas?\b/gi,'pear'],
 [/\bmelocot[oó]n(?:es)?\b/gi,'peach'],[/\bparaguayas?\b/gi,'flat peach'],[/\bfresas?\b/gi,'strawberries'],[/\buvas?\b/gi,'grapes'],
 [/\bsand[ií]a\b/gi,'watermelon'],[/\bmel[oó]n\b/gi,'melon'],[/\bpi[ñn]a\b/gi,'pineapple'],[/\bfruta\b/gi,'fruit'],[/\bzumo\b/gi,'juice'],
 [/\bzanahorias?\b/gi,'carrot'],[/\bcalabac[ií]n\b/gi,'zucchini'],[/\btomates?\b/gi,'tomato'],[/\bcebolla\b/gi,'onion'],
 [/\bensalada\b/gi,'salad'],[/\bverduras?\b/gi,'vegetables'],[/\bsopa\b/gi,'soup'],[/\bcaldo\b/gi,'broth'],[/\bcrema\b/gi,'cream soup'],
 [/\baz[uú]car\b/gi,'sugar'],[/\bmiel\b/gi,'honey'],[/\bgelatina\b/gi,'gelatin'],[/\bcol[aá]geno\b/gi,'collagen'],
 [/\bh[ií]gado\b/gi,'liver'],[/\bcacao\b/gi,'cocoa'],[/\bcaf[eé]\b/gi,'coffee'],[/\bbien cocid[oa]s?\b/gi,'well-cooked'],
 [/\bcocid[oa]s?\b/gi,'boiled'],[/\bfrit[oa]s?\b/gi,'fried'],[/\basad[oa]s?\b/gi,'roasted'],[/\bcrud[oa]s?\b/gi,'raw'],
 [/\bmadur[oa]s?\b/gi,'ripe'],[/\bexprimido\b/gi,'fresh'],[/\bsentadillas?\b/gi,'squat'],[/\bdominadas?\b/gi,'pull-ups'],
 [/\bfondos?\b/gi,'dips'],[/\bremo\b/gi,'row'],[/\bjal[oó]n\b/gi,'pulldown'],[/\bhiperextensiones?\b/gi,'hyperextensions'],
 [/\bzancadas?\b/gi,'lunges'],[/\bmancuernas?\b/gi,'dumbbell'],[/\bbarra\b/gi,'barbell'],[/\bm[aá]quina\b/gi,'machine'],
 [/\bpolea\b/gi,'cable'],[/\bcuerda\b/gi,'rope'],[/\bsaltos?\b/gi,'jumps']
];
function trFood(s){
  if(!s)return null;
  return trMemo('f'+s,()=>trFoodRaw(s));
}
function trFoodRaw(s){
  let r=trOne(s)??trLower(s);
  if(r!=null)return /^[A-ZÁÉÍÓÚÑ]/.test(s)?r[0].toUpperCase()+r.slice(1):r;
  const um=s.match(/^(.+?)(\s*\((?:g|ml)\))$/i);
  if(um){const b=trFood(um[1]);if(b)return b+um[2];}
  let out=s;
  for(const [re,en] of ES_FOOD_GYM)out=out.replace(re,en);
  if(out===s)return null;
  out=out.replace(/\bcon\b/gi,'with').replace(/\bsin\b/gi,'without').replace(/\bde\b/gi,'of').replace(/\by\b/gi,'and');
  return /^[A-ZÁÉÍÓÚÑ]/.test(s)?out[0].toUpperCase()+out.slice(1):out;
}
const DAYS_EN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const trPart=s=>trText(s)??trFood(s)??s;
const TR_TPL=[
 [/^Añadido a ([^:]+): (.+)$/,m=>'Added to '+trPart(m[1])+': '+m[2].split(', ').map(trPart).join(', ')],
 [/^(\d{1,2} \S+|\S+ \d{1,2}): (\d+) series$/,m=>m[1]+': '+m[2]+' sets'],
 [/^([^·:]+): ((?:Peso|Asistencia) [^·]+)$/,m=>trPart(m[1])+': '+trPart(m[2])],
 [/^([\d.,]+ \S+) de ([^.]+)$/,m=>{const x=trText(m[2]);return x==null?null:m[1]+' of '+x;}],
 [/^(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo)( [\d-]{10})?(?:: (.+))?$/,m=>DAYS_EN[DAYS.indexOf(m[1])]+(m[2]||'')+(m[3]?': '+trPart(m[3]):'')],
 [/^([\d-]{10}): (.+)$/,m=>m[1]+': '+trPart(m[2])],
 [/^Semana ([\d-]{10}), (.+), (\d) de 7 días completos$/,m=>'Week '+m[1]+', '+trPart(m[2])+', '+m[3]+' of 7 days complete'],
 [/^(Calcio : fósforo|PUFA \(grasas inestables\)|Hidratos : proteína|Vitamina A : D|Zinc : cobre): (.+?)\. (.+)$/,m=>trPart(m[1])+': '+trPart(m[2])+'. '+trPart(m[3])],
 [/^(.+), ([\d-]{10}): (.+)$/,m=>trPart(m[1])+', '+m[2]+': '+trPart(m[3])],
 [/^(.+): ([\d.,]+ kcal), ([\d.,]+) por ciento de la energía registrada$/,m=>trPart(m[1])+': '+m[2]+', '+m[3]+' percent of logged energy'],
 [/^(.+?): ([\d.,]+(?: \S+)?), ([\d.,]+) por ciento(, parcial)?$/,m=>trPart(m[1])+': '+m[2]+', '+m[3]+' percent'+(m[4]?', partial':'')],
 [/^Semana (\d{4}-\d\d-\d\d), (?:([\d.,]+) por ciento|sin datos)$/,m=>'Week '+m[1]+', '+(m[2]?m[2]+' percent':'no data')],
 [/^(.+): ([\d.,]+) por ciento$/,m=>trPart(m[1])+': '+m[2]+' percent'],
 [/^(.+?)( \([\d.,]+ mg Zn(?: \+ [\d.,]+ mg Cu)?\)): cuenta hoy\. Tocar si no la has tomado$/,m=>trPart(m[1])+m[2]+': counts today. Tap if you didn\'t take it'],
 [/^(Editar|Eliminar|Añadir|Quitar|Configurar|Renombrar|Más|Menos) (.+)$/,(m,attr)=>{const x=trFood(m[2]);return x!=null||attr?TR_VERB[m[1]]+' '+(x??m[2]):null;}],
 [/^\+\s*(?:(\d+)\s+(vasos?|huevos?)\s*\(([\d.,]+\s*(?:g|ml))\)|([\d.,]+\s*(?:g|ml)))\s+de\s+(.+)$/i,m=>{const f=trFood(m[5]);const q=m[1]?m[1]+' '+(/vaso/i.test(m[2])?(m[1]==='1'?'glass':'glasses'):(m[1]==='1'?'egg':'eggs'))+' ('+m[3]+')':m[4];return '+ '+q+' of '+(f||m[5]).toLowerCase();}],
 [/^([\d.,]+\s*(?:g|ml))\s+(.+?)(\s*\+\s*whey a tu gusto\.?|\.)?$/i,m=>{const x=trFood(m[2]);return x?m[1]+' '+x+(m[3]?(/whey/i.test(m[3])?' + whey to taste.':'.'):''):null;}],
 [/^(.+?)\s*\(([\d.,]+\s*(?:g|ml))\)$/,m=>{const x=trFood(m[1]);return x?x+' ('+m[2]+')':null;}],
 [/^(.+?)\s+([\d.,]+\s*(?:kcal|g|ml|mg|µg(?:\s*RAE)?|UI))$/,m=>{const x=trFood(m[1]);return x?x+' '+m[2].replace(/UI$/,'IU'):null;}],
 [/^Añadir\s+([\d.,]+\s*(?:g|ml))\s+a\s+(.+)$/,m=>'Add '+m[1]+' to '+(trOne(m[2])||m[2])],
 [/^Un toque = añadir a ([^·]+)$/,m=>'One tap = add to '+(trOne(m[1])||m[1])],
 [/^se añade a (.+)$/i,m=>'added to '+(trOne(m[1])||m[1])],
 [/^\. Ideas sencillas para (.+):$/i,m=>'. Simple ideas for '+(trLower(m[1])||m[1]).toLowerCase()+':'],
 [/^Sugerencia para (.+)$/,m=>'Suggestion for '+(trOne(m[1])||m[1])],
 [/^Dosis \((.+)\)$/,m=>'Dose ('+(m[1]==='UI'?'IU':trOne(m[1])||m[1])+')'],
 [/^Cantidad \((.+)\)$/,m=>'Amount ('+(m[1]==='UI'?'IU':m[1]==='toma'?'dose':trOne(m[1])||m[1])+')'],
 [/^[LMXJVSD](?: [LMXJVSD])+$/,m=>m[0].split(' ').map(c=>({L:'M',M:'T',X:'W',J:'T',V:'F',S:'S',D:'S'}[c]||c)).join(' ')],
 [/^([\d.,]+\s*\S+)\s+de\s+(.+?)\.\s*Es una toma extra; no sustituye la automática\.$/,m=>m[1].replace(/UI/,'IU')+' of '+(trOne(m[2])||m[2])+'. This is an extra dose; it doesn\'t replace the automatic one.'],
 [/^última\s+(.+)$/i,m=>'last '+m[1]],
 [/^(\d+)\s+sesiones desde\s+(.+)$/i,m=>m[1]+' sessions since '+m[2]],
 [/^Semana del\s+(.+)$/i,m=>'Week of '+m[1]],
 [/^Anterior\s*\((.+?)\):\s*(.+)$/,m=>'Previous ('+m[1]+'): '+m[2]],
 [/^asist\.\s*(.+)$/i,m=>'assist. '+m[1]],
 [/^Cantidad de (.+) en (g|ml)$/,m=>'Amount of '+(trFood(m[1])||m[1])+' in '+m[2]],
 [/^Cantidad de (.+)$/,(m,attr)=>{const x=trFood(m[1]);return x!=null||attr?'Amount of '+(x??m[1]):null;}],
 [/^(Añadir a|Quitar de) favoritos: (.+)$/,m=>(m[1]==='Añadir a'?'Add to':'Remove from')+' favorites: '+(trFood(m[2])||m[2])],
 [/^Ver aportes de (.+)$/,m=>'See contributions of '+(trFood(m[1])||m[1])],
 [/^(.+): cuenta hoy\. Tocar si no la has tomado$/,m=>(trFood(m[1])||m[1])+': counts today. Tap if you didn\'t take it'],
 [/^(.+): no tomada hoy\. Tocar para recuperarla$/,m=>(trFood(m[1])||m[1])+': not taken today. Tap to restore it'],
 [/^Añadido a (.+?): (.+)$/,m=>'Added to '+(trOne(m[1])||m[1])+': '+(trFood(m[2])||m[2])],
 [/^Perfil activo: (.+)$/,m=>'Active profile: '+(trOne(m[1])||m[1])],
 [/^Tu perfil: (.+)$/,m=>'Your profile: '+(trOne(m[1])||m[1])],
 [/^Perfil «(.+)» guardado$/,m=>'Profile "'+m[1]+'" saved'],
 [/^Perfil «(.+)» creado y activado \((.+)\)$/,m=>'Profile "'+m[1]+'" created and active ('+(trOne(m[2])||m[2])+')'],
 [/^\+\s*(.+?)\s*\(([\d.,]+\s*mg\s*Zn(?:\s*\+\s*[\d.,]+\s*mg\s*Cu)?)\)$/,m=>'+ '+(trFood(m[1])||m[1])+' ('+m[2]+')'],
 [/^✓\s*(.+?)\s*\(([\d.,]+\s*mg\s*Zn(?:\s*\+\s*[\d.,]+\s*mg\s*Cu)?)\)\s*·\s*tocar para quitar$/,m=>'✓ '+(trFood(m[1])||m[1])+' ('+m[2]+') · tap to remove'],
 [/^\+\s*Añadir\s+1\s+(cápsula|comprimido|gotas|toma)\s+de\s+(.+?)\s*\((.+)\)$/,m=>'+ Add 1 '+(trOne(m[1])||m[1])+' of '+(trFood(m[2])||m[2])+' ('+m[3]+')'],
 [/^✓\s*(.+?)\s+añadido hoy \(tocar para quitar\)$/,m=>'✓ '+(trFood(m[1])||m[1])+' added today (tap to remove)'],
 [/^(.+?)\s*\(([\d.,]+\s*mg\s*Zn(?:\s*\+\s*[\d.,]+\s*mg\s*Cu)?)\)\s*añadido al día$/,m=>(trFood(m[1])||m[1])+' ('+m[2]+') added to the day'],
 [/^Añadido sin IA:\s*(.+?)\s*·\s*(\d{4}-\d{2}-\d{2})\.?$/,m=>'Added without AI: '+m[1].split(/,\s*/).map(x=>trOne(x)||x).join(', ')+' · '+m[2]+'.'],
 [/^((?:energía|proteína|hidratos|grasa)\s*\([\d.,]+\s*%\)(?:,\s*(?:energía|proteína|hidratos|grasa)\s*\([\d.,]+\s*%\))*)$/i,m=>m[1].replace(/energía/gi,'energy').replace(/proteína/gi,'protein').replace(/hidratos/gi,'carbs').replace(/grasa/gi,'fat')]
];
let trLowMap=null;
function trLower(s){if(!trLowMap){trLowMap={};for(const k of Object.keys(I18N_EN))trLowMap[k.toLowerCase()]=I18N_EN[k];}return trOne(s)??trLowMap[s.toLowerCase()]??null;}
let trPhrases=null;
/* Frases de I18N_TPL: «Editando {}. Los cambios…». El trozo fijo inicial descarta rápido las que no tocan. */
function trPhrase(s){
  if(!trPhrases){
    if(!window.I18N_TPL)return null;
    trPhrases=window.I18N_TPL.map(([es,en])=>[es.split('{}')[0],new RegExp('^'+es.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{\}/g,'(.+?)')+'$','s'),en]);
  }
  for(const [head,re,en] of trPhrases){
    if(head&&!s.startsWith(head))continue;
    const m=s.match(re);if(!m)continue;
    let i=0;return en.replace(/\{\}/g,()=>trPart(m[++i]));
  }
  return null;
}
function trTpl(s,attr){for(const [re,fn] of TR_TPL){const m=s.match(re);if(m){const r=fn(m,attr);if(r!=null)return r;}}return trPhrase(s);}
const FOOD_SEL='.lr-b b,.ci-row b,.src b,.gf b,.pantry-row b,.bp-chip span,.plan-item b,.portion-list span,.bp-ing-row b,.gap-src span,.gp-pick b,.gp-exrow b,.gp-exhead h3,.gp-prrow b,.gp-ses b,.gp-sm-name,.gp-mu-ex button,#preset-area h3,.sc b,.pl b,#preset-area .ps-d';
const TR_MEMO=new Map();
function trMemo(k,fn){if(TR_MEMO.has(k))return TR_MEMO.get(k);const r=fn();if(TR_MEMO.size>8000)TR_MEMO.clear();TR_MEMO.set(k,r);return r;}
function trText(s,attr=false){return trMemo((attr?'a':'t')+s,()=>trTextRaw(s,attr));}
function trTextRaw(s,attr){
  let r=trOne(s);if(r!=null)return r;
  const pm=s.match(/^(.+?)([.:])$/);
  if(pm){r=trOne(pm[1]);if(r!=null)return r+pm[2];}
  const sm=s.match(/^([✓▼▲↻🍽🏆🎯📅💊🥛🥤+•●]\s*)(.+)$/);
  if(sm){r=trText(sm[2],attr)??trFood(sm[2]);if(r!=null)return sm[1]+r;}
  r=trTpl(s,attr);if(r!=null)return r;
  if(s.includes(' · ')){let any=false;const out=s.split(' · ').map(p=>{const x=trText(p.trim(),attr);if(x!=null){any=true;return x;}return p;});if(any)return out.join(' · ');}
  return null;
}
function trNode(n){
  const p=n.parentElement;
  if(!p||p.closest('script,style,textarea,[data-no-tr]'))return;
  const raw=n.nodeValue;
  if(TR_DONE.get(n)===raw)return;
  const s=raw.trim();
  if(!s)return;
  let t=null;
  if(s.length===1&&p.matches('.calendar-weekdays span'))t=WD_EN[[...p.parentElement.children].indexOf(p)]??null;
  else if(s.length===1&&p.matches('.bp-day-col b'))t=WD_EN[[...p.closest('.bp-day-sched').children].indexOf(p.closest('.bp-day-col'))]??null;
  else if(s.length===1&&p.matches('.day-picks label'))t=WD_EN[Number(p.querySelector('input')?.value)]??({L:'M',M:'T',X:'W',J:'T',V:'F',S:'S',D:'S'})[s]??null;
  else{t=trText(s);if(t==null&&p.matches(FOOD_SEL))t=trFood(s);}
  if(t==null||t===s){TR_DONE.set(n,raw);return;}
  if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',s);
  if(!TR_ORIG.has(n)||TR_DONE.get(n)!==raw)TR_ORIG.set(n,raw);
  const out=raw.replace(s,t);
  TR_DONE.set(n,out);
  n.nodeValue=out;
}
function trEl(el){
  if(!el.getAttribute||el.closest?.('[data-no-tr]'))return;
  const done=TR_ATTR_DONE.get(el)||{};
  for(const a of TR_ATTRS){
    const v=el.getAttribute(a);if(!v||done[a]===v)continue;
    const t=trText(v.trim(),true);
    if(t==null||t===v){done[a]=v;continue;}
    const o=TR_ATTR.get(el)||{};if(!(a in o))o[a]=v;TR_ATTR.set(el,o);
    done[a]=t;
    el.setAttribute(a,t);
  }
  TR_ATTR_DONE.set(el,done);
}
function trTree(root){
  if(LANG!=='en'||!root)return;
  if(root.nodeType===3){trNode(root);return;}
  if(root.nodeType!==1)return;
  trEl(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
  while((n=w.nextNode()))n.nodeType===3?trNode(n):trEl(n);
}
let trBusy=false;
function trRecord(m){if(m.type==='childList')m.addedNodes.forEach(trTree);else if(m.type==='characterData')trNode(m.target);else trEl(m.target);}
const trObserver=new MutationObserver(list=>{
  if(LANG!=='en'||trBusy)return;
  trBusy=true;
  try{list.forEach(trRecord);}
  finally{trObserver.takeRecords();trBusy=false;}
});
/* Vacía los cambios pendientes sin perder ninguno: lo que cae en roots ya está traducido; el resto (avisos, botones) se traduce aquí. */
function flushTr(roots=[]){
  let list=[];try{list=trObserver.takeRecords();}catch(e){return;}
  if(LANG!=='en'||!list.length)return;
  const was=trBusy;trBusy=true;
  try{for(const m of list)if(!roots.some(x=>x&&x!==m.target&&x.contains(m.target)||x===m.target))trRecord(m);}
  finally{trObserver.takeRecords();trBusy=was;}
}
function syncTrObserver(){
  if(LANG==='en')trObserver.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TR_ATTRS});
  else trObserver.disconnect();
}
let enDictPromise=null;
function loadEnDict(){
  if(window.I18N_EN&&Object.keys(window.I18N_EN).length){Object.assign(I18N_EN,window.I18N_EN);TR_MEMO.clear();return Promise.resolve();}
  if(enDictPromise)return enDictPromise;
  enDictPromise=new Promise(res=>{
    const ok=()=>{if(window.I18N_EN)Object.assign(I18N_EN,window.I18N_EN);trLowMap=null;TR_MEMO.clear();res();};
    let s=document.querySelector('script[src*="i18n-en.js"]');
    const own=!s;if(own){s=document.createElement('script');s.src='assets/i18n-en.js?v='+APP_VERSION.slice(1);}
    s.addEventListener('load',ok);s.addEventListener('error',()=>res());
    if(own)document.head.appendChild(s);else setTimeout(ok,6000);
  });
  return enDictPromise;
}
document.documentElement.lang=LANG;
syncTrObserver();
const MOVE_TAG='bp-move=';
function takeMoveCode(){
  const h=location.hash;
  if(!h.startsWith('#'+MOVE_TAG))return '';
  history.replaceState(null,'',location.pathname+location.search);
  return h.slice(MOVE_TAG.length+1);
}
queueMicrotask(()=>init().catch(e=>{storageMode='memory';ensureDay();ready=true;toast('Inicio sin guardado: '+e.message);render();document.body.dataset.ready='true';}));
