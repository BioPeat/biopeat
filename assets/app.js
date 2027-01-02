"use strict";
/*
 BioPeat · app.js pinta «Hoy» al abrir; extra.js trae el resto (loadExtra). Mismo ámbito global.
 Reglas: una definición por función; no reasignar funciones; metas siempre con targetFor()/dayGoal().
 Claves guardadas fijas: biopeat_pro_v10, biopeat_profiles_v1, compare17, workouts18, favorites22, microTargets17, goalOrigin17, ratioGoals17.
 Registro de cambios (una línea por versión, la más nueva arriba; detalle en CONTEXTO_BIOPEAT.md):
   v167 · Lanzamiento · Sale BioPeat 1.6.2 para todo el mundo.
   v166 · Claude · El chat de IA vuelve al menú lateral, con más sitio para leer, sin que el teclado lo tape y sin saltar al final de la respuesta.
   v165 · Lanzamiento · Sale BioPeat 1.6.1 para todo el mundo.
   v164 · Claude · Dos pestañas abiertas ya no se pisan; lo borrado (comidas, entrenos, perfiles) no vuelve al sincronizar; se recuperan los perfiles y los datos si una copia se daña.
   v163 · Lanzamiento · Sale BioPeat 1.6 para todo el mundo.
   v162 · Claude · Correcciones: dosis de insulina (lecturas caducadas, pauta, insulina activa y dobles al sincronizar), perfiles mezclados en la nube, edad de 14 a 17, copia dañada y cantidades mal leídas.
   v161 · Claude · Equilibrios: vuelve «Lo que más aporta hoy» y, en Zinc : cobre, se ve cuánto zinc tomas al día y se puede añadir el suplemento aunque la proporción esté bien.
   v160 · Antigravity · Indicador «›» en Equilibrio del día, referencia 1:1 corregida en LENS.minerals y etiqueta clicable en Micros al comparar con UE/EE. UU.
   v159 · Antigravity · Botón compacto «+ Apuntar» visible en la cabecera de Gimnasio desde la primera pestaña y conservación de scroll y foco al añadir series.
   v158 · Antigravity · El chat de IA sale del cajón lateral a una hoja modal dedicada y cómoda en móvil, con el botón «Pregunta a tu IA» en el menú.
   v157 · Lanzamiento · Sale BioPeat 1.5 para todo el mundo.
   v156 · Antigravity · Mejoras UX aprobadas: sugerencias con + en Micros, Despensa desplegada y botón contextual en Añadir, Calcular dosis en Glucosa → Día, Toma extra en modal desde Suplementos, auto-scroll en calendario, flecha en Más y hora activa + CTA escritorio en inicio.html.
   v155 · Antigravity · Correcciones de revisión crítica: traducción de botones de modal en inglés y sincronización completa de instantánea tras Deshacer.
   v154 · Antigravity · Rendimiento con historiales largos y cambio a inglés: instantáneas incrementales por bloque en «Deshacer», caché de nutrientes conservada entre toques y motor de traducción más rápido y perezoso sin cambios visuales ni funcionales.
   v153 · Antigravity · Correcciones de revisión crítica: orden seguro de arranque en inicio.html con anclas/scroll, orden cronológico en el barrido de guFx para recenas de madrugada e invalidación de días adyacentes en guPaintLog.
   v152 · Antigravity · Rendimiento y limpieza: caché de nutrientes inferidos y totales más rápidos, calendario/micros/gimnasio/glucosa/inglés más ágiles y scroll de inicio más fluido sin cambiar diseño ni funciones.
   v151 · Lanzamiento · Sale BioPeat 1.4 para todo el mundo.
   v150 · Claude · La barra de cada equilibrio lleva su número en cada corte: dónde empieza «Casi» y dónde empieza y acaba la zona buena (en verde).
   v149 · Claude · Equilibrio del día: tu número, grande y con su color, va con la meta justo debajo; en la ventana, los dos van sobre la propia barra.
   v148 · Lanzamiento · Sale BioPeat 1.3 para todo el mundo.
   v147 · Claude · La meta de calcio : fósforo pasa de 1,2 a 1 : 1 desde hoy (Peat: al menos tanto calcio como fósforo). Quien puso otra cifra a mano la conserva.
   v146 · Claude · El equilibrio del día vuelve a enseñar los números: el tuyo dentro de cada medidor, la meta debajo y los dos juntos en la ventana. Toda la tarjeta se puede tocar.
   v145 · Lanzamiento · Sale BioPeat 1.2 para todo el mundo.
   v144 · Claude · Donde Peat y Dinkov no coinciden (vitaminas A y D, K, E y proteína), la app dice qué defendía cada uno, qué muestran los estudios y a quién sigue. Las zonas y las metas no cambian.
   v143 · Claude · Revisión a fondo de macros, micros y equilibrios con las entrevistas, artículos y correos de Ray Peat: el caroteno ya no cuenta como vitamina A, zinc y cobre se miran por semana y con una zona más amplia, A y D de 2 a 5, tope de yodo de 500 µg, dosis de zinc y vitamina E más bajas, leche sin vitamina D añadida, ostras corregidas y cada meta dice de dónde sale de verdad.
   v142 · Lanzamiento · Sale BioPeat 1.1.7 para todo el mundo.
   v141 · Antigravity y Claude · La app responde antes a cada cambio con historiales largos: la copia de «Deshacer» se hace en una fracción del tiempo, y una prueba nueva comprueba cada tipo de cambio.
   v140 · Lanzamiento · Sale BioPeat 1.1.6 para todo el mundo.
   v139 · Inglés · Vídeo de presentación en inglés natural en la web de inicio; al buscar productos la grasa sale como F y no como G, y el yogur griego natural se traduce entero.
   v138 · Lanzamiento · Sale BioPeat 1.1.5 para todo el mundo.
   v137 · Claude · Los datos ya no se guardan por duplicado: con un solo perfil, la lista de perfiles no lleva otra copia de lo que ya está en el guardado principal. Ocupa la mitad y abre antes.
   v136 · Claude · Arranque mucho más rápido: «Hoy» sale ya dibujado de la última vez (bp_snap), los datos solo se escriben si han cambiado y una sola vez, la copia en la nube no se descifra si no hay nada nuevo, cambiar de día ya no guarda y el móvil lee la app de su copia local sin esperar.
   v135 · Lanzamiento · Sale BioPeat 1.1.4 para todo el mundo.
   v134 · Claude · El vídeo de presentación de la web tiene música y efectos propios: suena al abrirlo a pantalla completa y, dentro de la página, con el botón «Activar sonido». La app no cambia.
   v133 · Lanzamiento · Sale BioPeat 1.1.3 para todo el mundo.
   v132 · Claude · Favoritos con la estrella siempre a la vista: en «Lo que más repites» (antes solo salía al pulsar «Ver todos») y en cada alimento de la despensa, para marcar y desmarcar. En la despensa se edita tocando el nombre.
   v131 · Claude · Ray Peat en dibujo en la web de inicio: acompaña el día, empuja la bola del calcio al arrastrarla y toca el botón de instalar. También sale en el vídeo de presentación. La app no cambia.
   v130 · Lanzamiento · Sale BioPeat 1.1.2 para todo el mundo.
   v129 · Claude · Proteínas en polvo sin huecos: lo que nadie publica medido (selenio y B12 de la caseína, vitaminas B, colina, PUFA) se estima desde datos de la leche, y el selenio del aislado de leche pasa al de leche europea. También en lo ya apuntado.
   v128 · Claude · Editar desayuno y batido: los ingredientes se añaden escribiendo («200 ml de leche»), sin la lista de toda la despensa, y la proteína en polvo se elige y se cambia ahí mismo, también en el desayuno. Las dos whey y la caseína ganan zinc, yodo y, las whey, selenio, cobre y vitaminas de análisis reales.
   v127 · Lanzamiento · Sale BioPeat 1.1.1 para todo el mundo.
   v126 · Claude · Proteínas en polvo con sus minerales: calcio, fósforo, magnesio y potasio de análisis del mismo ingrediente (y zinc, selenio y B12 en el aislado de leche). Ya no suman 0 ni tuercen el equilibrio calcio y fósforo, tampoco en las tomas ya apuntadas.
   v125 · Lanzamiento · Sale BioPeat 1.1 para todo el mundo.
   v124 · Claude · Proteínas en polvo con los valores exactos de su etiqueta (HSN), también la whey de siempre: calorías, macros, saturadas, azúcares y sodio, y calcio en la caseína. Lo que la etiqueta no declara ya no se rellena con estimaciones.
   v123 · Claude · Añadir: desayuno y batido se editan desde su propia tarjeta (ingredientes, cantidades y momento) y sus botones ocupan todo el ancho. El batido deja elegir la proteína en polvo: whey, aislado de whey, aislado de proteína de leche (recomendación Peat), caseína, colágeno o ninguna.
   v122 · Claude · En los días pasados, el título de la pantalla ya no sale cortado: la fecha va debajo. Ajustes de glucosa separa el nombre de la insulina lenta de sus unidades y «Escanear código de barras» lleva un icono de línea.
   v121 · Claude · BioPeat 1.0: el número que ve la gente pasa a ser el de lanzamiento (1.0) en Ajustes y en el título; el interno (vNN) queda al lado para localizar fallos. En inglés, la etiqueta flotante de Micros ya no dice «null» y los alimentos de una comida de Glucosa salen traducidos.
   v120 · Claude · Glucosa: «Comidas» pasa a ser un botón y un gráfico. «¿Cuánta insulina me pongo?» estima la dosis de lo que vas a comer con tus propias pautas, tu glucosa y la insulina que queda, con la cuenta a la vista y cómo acabaron otras veces parecidas. El gráfico dice en qué momento del día te falta o te sobra. Se retiran los platos.
   v119 · Claude · Recena también para lo de antes: si hay noches con algo apuntado bastante después de la cena, Hoy ofrece pasarlas a Recena; se ve la lista, se quita lo que no toque y se puede deshacer.
   v118 · Claude · Glucosa: «Comidas» y «Tendencias» rehechas. Comidas es una lista de tus platos por momento (antes → máximo), que se abren en su sitio con su curva, cada vez que lo comiste y según cuándo te pones la rápida. Tendencias son tres tarjetas: el % con tus días en barras, tu día típico por tramos (o el día que toques encima) y, al tocar, mejores días, insulina, preguntas e informe. La hora de cada comida sale sola de cuándo la apuntaste y de tu dosis, y los nombres distintos de lo mismo cuentan como un solo plato. Nueva comida «Recena» (antes de dormir) en toda la app. Sugerencias: llegan con móvil, pantalla y últimos fallos, esperan sin conexión y guardan el borrador.
   v117 · Claude · Glucosa que se entiende: glucosas reales (antes → máximo) en vez de subidas sueltas, frases en vez de cifras, «Tus mejores días» en lugar de «Cruza tus datos» y pauta de insulina lenta (cuál, cuánta, qué días y a qué hora) que entra en el diario, las tendencias y los informes.
   v116 · Claude · Traer el historial de LibreView vale para archivos de años enteros (antes, tope de 12 MB y 50.000 filas), dice qué está haciendo y qué falla, y los avisos ya no quedan tapados cuando hay una ventana abierta
   v115 · Claude · Glucosa unida a la app: «Comidas» usa todas las apuntadas (sin hora, la pone la dosis de la pluma), cada comida de Hoy enseña su efecto, la curva dice qué había en cada momento, tarjeta para cruzar dos datos cualesquiera, calendario con hidratos e insulina y aviso claro de los días sin lecturas con la forma de traer el historial. El logo ya no se arrastra: está siempre en su sitio
   v114 · Claude · bienvenida rehecha paso a paso con la pregunta de diabetes, y glucosa ampliada: diario del día, curva tras comer, qué cambia tu subida, cada alimento, bajadas y subidas con lo que había antes, insulina, ejercicio y notas, preguntas a la IA e informe para el médico
   v113 · Claude · Diabetes (opcional, se activa en Ajustes y tiene su propia zona en «Más»): glucosa automática desde LibreLinkUp, también con la app cerrada si se quiere; insulina a mano, con el archivo de LibreView o leyendo la NovoPen con una miniapp de Android; el día en un gráfico con comidas e insulina, tendencias, día típico, qué alimentos suben más e informe con IA. Cada comida guarda ya su hora y se puede cambiar en Comidas
   v112 · Claude · Ventana de equilibrio mucho más simple: una frase, una barra con Falta, Casi y Bien, qué comer y la semana en siete círculos; fuera lo repetido con Micros
   v111 · Claude · Equilibrio del día: medidores más finos con la zona aceptable en verde suave, y ventana completa de cada uno (medidor grande, cantidades, últimos 7 días, qué comer, de dónde sale y por qué importa) con las cinco a un toque
   v110 · Claude · Equilibrio del día con cinco medidores en una fila (y sin avisar de más con poca comida) y estilos perdidos en v106 recuperados: frascos de Micros en cuatro columnas, márgenes de Ajustes y botones de 44 px
   v109 · Claude · En Comidas, cada alimento lleva un lápiz a la vista: al tocarlo salen la cantidad, editar y eliminar (antes no se veía que se podía). Las franjas fijas del asistente ya son opacas en modo oscuro.
   v108 · Claude · «Hoy» solo propone tu suplemento de zinc si una toma mejora de verdad el equilibrio zinc : cobre (antes lo ofrecía aunque te pasaras de largo); al tocar el equilibrio se ve cómo quedaría. El aviso de versión nueva ya es opaco.
   v107 · Claude · Las fotos y textos analizados con IA ya no se atascan en «Falta kcal»: si un plato llega sin macros se calculan aparte, y repetir vuelve a preguntar de verdad. Gráfico de cada ejercicio más claro: línea azul, récords en verde, sin puntos de relleno y escala con números redondos.
   v106 · Antigravity · Arranque ~2× más rápido (-71 % bloqueo, -62 % memoria y -44 % nodos), gestos de deslizar nativos a 60 fps con velocidad real y goma elástica, y poda/compactación general (-21 % bytes y -37 % líneas) sin cambiar diseño ni funciones.
   v105 · Claude · Colores suaves para distinguir de un vistazo músculos, comidas y menú, amarillo para «falta poco», Hoy con menos texto y lo importante en grande, equilibrios en palabras («Falta calcio»), apuntar y editar entrenos a mano, Añadir sin pestañas, mejora de cada ejercicio en 3 meses sin contar cambios de máquina y vídeo nuevo en la web.
   v104 · Claude · Más sobria y clara: tarjetas lisas y colores con un solo significado, botón de entreno o descanso en Hoy, equilibrio tras los macros, Progreso rehecho en Semana, Mes y 2 meses, gimnasio en un color, buscador en Comidas, frascos con la raya del 100 %, ajustes más limpios, guía nueva de seis láminas y vídeo nuevo en la web.
   v103 · Claude · Lectura más clara: barra Hoy · Gimnasio · + · Progreso · Más, pestañas del día dentro de Hoy, micros separados en diarios, depósitos y con tope, evolución del mes arriba con todas las macros y micros, batido recuperado, guía nueva de cinco pasos, menos tamaños de letra y menú lateral más rápido.
   v102 · Claude · Rediseño completo: cada sección en su pantalla (se cambia deslizando o con la barra de cristal), bandeja «Más» con todo, colores sobrios y menos texto. Registro, Semana, Gimnasio, Nutrientes y menú lateral nuevos; añadir comida va más rápido.
   v101 · Claude · La portada (inicio.html) cuenta sin cookies de qué red llegan las visitas y cuántas abren la app.
   v100 · Claude · Si se llena el espacio rápido del navegador, los datos pasan solos al almacén grande y al abrir se lee siempre la última versión (antes se perdía lo último). Si no se pueden leer, avisa y no sobrescribe nada, ni aquí ni en la nube.
   v99 · Claude · Mi despensa ya no olvida: lo que escribes sin IA también se guarda, y sale todo lo que hayas comido alguna vez aunque no tuviera ficha (cada perfil, lo suyo). Se encuentra con las palabras en otro orden, en plural o en inglés, y «Ver más» enseña la lista entera.
   v98 · Claude · Web de inicio: miniatura del vídeo en la portada y en la barra fija; al tocarla se ve a pantalla completa.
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
function _refN(id){
let n=REF_CACHE.get(id);if(n)return n;
const r=REF_MAP.get(id);if(!r)return null;
n={};REF_COLS.forEach((k,i)=>{const v=r.vals[i];if(v!=null&&Number.isFinite(v))n[k]=v;});
REF_CACHE.set(id,n);return n;
}
function refNutrients(id){const n=_refN(id);return n?{...n}:null;}
const STRIP_PREP_RE=/\s+(?:a la plancha|plancha|cocid[oa]s?|hervid[oa]s?|asad[oa]s?|al horno|al vapor|fresc[oa]s?|crud[oa]s?|natural(?:es)?|madur[oa]s?|sin piel|sin hueso|escurrid[oa]s?|enter[oa]s?|cooked|raw|fresh|ripe|grilled|baked|roasted|steamed|plain|skinless|drained|sliced|shredded|melted)$/i;
const DISH_IDS=new Set(['pan_blanco','pan_integral','pan_molde','pizza_margarita','lechuga','leche_entera','yogur_natural','yogur_griego','helado_vainilla','pasta_cocida','arroz_blanco','arroz_integral','galletas','croissant']);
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
const FAF=[1.65,1.45,1.65,1.45,1.65,1.45,1.45], STORE='biopeat_pro_v10', APP_VERSION='v167', APP_PUBLIC='1.6.2', APP_REVISION=34, CLOUD_API='https://biopeat-api.dramirezcp7.workers.dev';
let LANG=(()=>{if(window.__BP_INIT_LANG__==='es'||window.__BP_INIT_LANG__==='en')return window.__BP_INIT_LANG__;try{const l=localStorage.getItem('bp_lang');if(l==='es'||l==='en')return l;}catch(e){}const nav=(navigator.languages&&navigator.languages[0])||navigator.language||'en';return /^es\b/i.test(nav)?'es':'en';})();
const LOC=()=>LANG==='en'?'en-GB':'es-ES';
const $=id=>document.getElementById(id), own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), clone=x=>JSON.parse(JSON.stringify(x));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fmt(n,d=0){
const v=Number(n),a=Math.abs(v);
if(!(a<1e9)||d>6)return v.toLocaleString(LOC(),{maximumFractionDigits:d});
const r=!d?Math.round(a):a<1e-6?0:Number(Math.round(Number(a+'e'+d))+'e-'+d),en=LANG==='en';
let [i,f='']=String(r).split('.');
if(i.length>(en?3:4))i=i.replace(/\B(?=(\d{3})+$)/g,en?',':'.');
return (v<0?'-':'')+i+(f?(en?'.':',')+f:'');
}
const _DTF=new Map();
function dfmt(d,o){const k=LANG+'|'+(o.weekday||'')+'|'+(o.day||'')+'|'+(o.month||'')+'|'+(o.year||'');let f=_DTF.get(k);if(!f)_DTF.set(k,f=new Intl.DateTimeFormat(LOC(),o));return f.format(d);}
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
function defaults(){return {version:10,appRevision:APP_REVISION,updated:0,profile:{weight:70,height:172,age:30,pufa:4,cap:1,sex:'male'},v54:clone(NEW_V54),foods:clone(FOODS),plan:[],targets:Object.fromEntries(MICRO.map(m=>[m.k,m.target])),context:CONTEXT,days:{},legacy:{},compare17:cleanCompare(),workouts18:[],favorites22:[],targetMode:'all',macroGoals:{all:{p:null,f:null},split:{workout:{p:null,f:null},rest:{p:null,f:null}}},aiNotes:''};}
let state=defaults(),date=localDate(),view='today',microFilter='all',undoStack=[],toastTimer,lastAddSignature='',lastAddTime=0,storageMode='memory',db=null,writeQueue=Promise.resolve(),ready=false,photo=null,photoURL=null;
function bmr(w=state.profile.weight){
const p=state.profile;
return 10*w+6.25*p.height-5*p.age+(isFemale()?-161:5);
}
function targetFor(d,plan){
const i=weekday(d),t={kcal:0,p:0,c:0,f:0,activity:i,cap:1,pufa:4,cp:3};
for(const m of MICRO)t[m.k]=state?.targets?.[m.k]??m.target;
if(!state?.profile)return t;
const v=profV(),fem=isFemale(),tr=plan?isTrainDay(i):dayTrain(d),wt=state.profile.weight,ht=Math.max(100,+state.profile.height||172),h2=(ht/100)**2,ew=wt/h2>26?24*h2+.4*(wt-24*h2):wt,mg=state.macroGoals||{},use=g=>g&&g.p!=null&&g.f!=null;
const dayG=state.days?.[d]?.macroGoals,modeG=state.targetMode==='split'?(tr?mg.split?.workout:mg.split?.rest):mg.all,g=use(dayG)?dayG:use(modeG)?modeG:null,gt=GOAL_TYPES[v.goalType]||GOAL_TYPES.prometabolic;
const k=(fem?0:2)+(tr?0:1);
let p=g?+g.p:Math.round(Math.max(fem?80:100,ew*gt.p[k])),f=g?+g.f:Math.round(Math.max(fem?45:55,ew*gt.f[k]));
const cp=state.ratioGoals17?.cp??3;
let raw=bmr(ew)*(plan?dayFaf(i):dayFafOn(d))*gt.kcalMult;
if(fem)raw=Math.max(raw,ew*(tr?34.5:31.5)*gt.kcalMult);
let kcal=g?.kcal?+g.kcal:Math.round(raw/5)*5,c=(kcal-p*4-f*9)/4;
if(!g?.kcal&&!g&&v.goalType==='recomp'&&c<p*cp){f-=Math.min(Math.max(0,f-Math.round(Math.max(fem?42:50,ew*.65))),Math.ceil((p*cp-c)*4/9));c=(kcal-p*4-f*9)/4;}
const minCp=v.goalType==='recomp'?Math.min(cp,2.2):cp;
if(!g?.kcal&&c<p*minCp){kcal=Math.round((p*minCp*4+p*4+f*9)/5)*5;c=(kcal-p*4-f*9)/4;}
return Object.assign(t,{kcal,p,c:Math.max(0,c),f,cap:state.profile.cap??1,pufa:state.profile.pufa??4,cp,manual:use(dayG)});
}
function cleanNutrients(o,req=false){
if(!o||typeof o!=='object'||Array.isArray(o))throw Error('Formato de nutrientes inválido.');
const n={};
for(const k of KEYS)if(own(o,k)&&o[k]!=null&&o[k]!=='')n[k]=number(o[k]);
if(req)for(const k of ['kcal','p','c','f'])if(!own(n,k))throw Error('Falta '+k+'; completa los macros antes de añadir.');
if(own(n,'f')){
const fs=['satFat','monoFat','pufa'];
for(const k of fs)if(n[k]>n.f)n[k]=n.f;
const sum=(n.satFat||0)+(n.monoFat||0)+(n.pufa||0);
if(sum>n.f&&sum>0)for(const k of fs)if(own(n,k))n[k]=Number((n[k]*n.f/sum).toFixed(3));
}
if(n.sugars>n.c)n.sugars=n.c;
if(n.retinol>n.vitA)n.retinol=n.vitA;
return n;
}
const TIME_RE=/^([01]\d|2[0-3]):[0-5]\d$/;
function cleanEntry(e){
if(!e||typeof e!=='object')throw Error('Registro inválido.');
const kind=['food','supp','medicine','glycine','creatine'].includes(e.kind)?e.kind:'food',sl=(v,d,m)=>String(v||d).slice(0,m);
return {id:sl(e.id,uid(),120),kind,name:sl(e.name,'Registro',180),meal:sl(e.meal,'Otro',80),amount:number(e.amount,.001,10000),basis:number(e.basis,.001,10000),unit:['g','ml','toma'].includes(e.unit)?e.unit:'g',nutrients:cleanNutrients(e.nutrients||{},kind==='food'),source:sl(e.source,'Sin fuente',1200),foodId:sl(e.foodId,'',100),auto:e.auto===true,planId:sl(e.planId,'',100),confirmed:e.confirmed===true,dose:e.dose==null?null:number(e.dose,.001,1e6),doseUnit:sl(e.doseUnit,'',30),note:sl(e.note,'',1500),...(TIME_RE.test(e.time)?{time:e.time}:{}),...(Number.isFinite(+e.updated)&&+e.updated>0?{updated:+e.updated}:{})};
}
function planEntry(p){
const n={};
if(p.key&&p.value!=null)n[p.key]=p.value;
if(p.id==='retinol'&&own(n,'vitA'))n.retinol=n.vitA;
if(p.dose!=null){
if(p.unit==='mg'&&normalize(p.name).includes('benfotiamina'))n.benfotiamine=p.dose;
if(p.unit==='g'&&p.kind==='glycine'){n.glycine=p.dose;n.kcal=p.dose*4;}
if(p.unit==='g'&&p.kind==='creatine')n.creatine=p.dose;
}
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
const fatFmt=(s,m,p,l)=>l+': '+Math.round(s*100)+' % sat · '+Math.round(m*100)+' % mono · '+Math.round(p*100)+' % PUFA';
const FAT_SHARES=[
[/coco|aceite_coco/,.90,.08,.02,'Coco (USDA)'],
[/mantequilla|ghee/,.68,.28,.04,'Mantequilla (USDA)'],
[/leche|yogur|kefir|queso|parmigiano|parmesano|mozzarella|cheddar|manchego|requeson|nata|helado|whey|suero|cuajada/,.65,.31,.04,'Lácteo (USDA)'],
[/higado/,.47,.39,.14,'Hígado de rumiante (USDA)'],
[/ternera|vaca|buey|novillo|carne|hamburguesa|burger|solomillo|entrecot|chuleton|albondiga|cordero/,.49,.47,.04,'Rumiante / ternera (USDA)'],
[/huevo|tortilla|revuelto|yema/,.39,.49,.12,'Huevo (USDA)'],
[/cerdo|jamon|lomo|bacon|panceta|chorizo|salchicha|embutido|secreto|presa|costilla/,.39,.47,.14,'Cerdo / ibérico (USDA)'],
[/pollo|pavo|pechuga|muslo|alita|\bave\b/,.31,.47,.22,'Ave / pollo (USDA)'],
[/pescado|merluza|bacalao|gamba|langostino|marisco|pulpo|calamar|sepia|dorada|lubina|rape/,.31,.33,.36,'Pescado blanco / marisco (USDA)'],
[/salmon|atun|sardina|caballa|boqueron|anchoa|trucha/,.23,.37,.40,'Pescado azul (USDA)'],
[/oliva|aove|aguacate|guacamole|aceituna/,.15,.75,.10,'Aceite de oliva / aguacate (USDA)'],
[/nuez|nueces|almendra|cacahuete|pistacho|avellana|anacardo|pipas|girasol|mayonesa|croqueta|frito/,.12,.38,.50,'Semillas / frutos secos / fritura (USDA)'],
[/zanahoria/,.60,.20,.20,'Ensalada de zanahoria']
];
function inferFatShares(e,txt=foodText(e||{})){
const q=(e?.foodId||'')+' '+txt;
if(/cacao|chocolate/.test(txt)&&!/avellana|nocilla|nutella/.test(txt))return [.60,.36,.04,fatFmt(.6,.36,.04,'Cacao (USDA)')];
for(const [re,s,m,p,l] of FAT_SHARES)if(re.test(q))return [s,m,p,fatFmt(s,m,p,l)];
return [.48,.42,.10,fatFmt(.48,.42,.1,'Perfil mixto estimado (base lácteos/carne/cocción habitual)')];
}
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
const INF_REF=[
[/parmigiano|parmesano|manchego|cheddar|curado|oveja|cabra|gruyere|emmental/,'parmigiano'],
[/leche|yogur|kefir|batido|helado|capuchino|cortado|cuajada|natillas|flan/,'leche_entera'],
[/higado/,'higado'],[/gamba|langostino|marisco|pulpo|calamar|sepia|mejillon|almeja|ostra/,'gambas'],
[/pescado|merluza|bacalao|salmon|atun|dorada|lubina|sardina|boqueron|trucha|rape/,'merluza'],
[/huevo|tortilla|revuelto/,'huevos'],
[/ternera|vaca|buey|carne|hamburguesa|burger|solomillo|entrecot|chuleton|albondiga|cordero|pollo|pavo|cerdo|lomo|jamon|bacon|secreto|presa/,'ternera'],
[/patata|pure|boniato|batata/,'patata'],[/arroz|paella|risotto|pasta|macarron|espagueti|fideo|pan\b|bocadillo|tostada/,'arroz'],
[/zumo|naranja|mandarina|pomelo|limon|kiwi|fresa/,'zumo_naranja'],
[/platano|fruta|manzana|\bperas?\b|melocoton|melon|sandia|\buvas?\b|mango|\bpinas?\b/,'platano'],
[/zanahoria|ensalada|verdura|calabacin|pimiento|tomate|gazpacho|crema/,'zanahoria']
];
const SAVOURY_RE=/ternera|vaca|buey|carne|hamburguesa|burger|solomillo|entrecot|albondiga|cordero|pollo|pavo|cerdo|lomo|jamon|bacon|pescado|merluza|bacalao|salmon|atun|gamba|marisco|pulpo|calamar|huevo|tortilla|revuelto|patata|arroz|paella|pasta|macarron|espagueti|lenteja|garbanzo|alubia|guiso|estofado|sopa|caldo|ensalada|verdura|pizza|lasana|bocadillo|tostada/;
// Peat no contaba el caroteno como vitamina A: del total solo queda el retinol y el resto va aparte (`carot`). Lo guardado no cambia.
const VEG_A=new RegExp('zanahoria|calaba[cz]|boniato|batata|espinaca|acelga|lechuga|brocoli|pimiento|pimenton|esparrago|guisante|judias? verde'
+'|\\b(?:kale|berza|col|coles|repollo|lombarda|grelos?|nabizas?|puerros?|apio|perejil|cilantro|albahaca|rucula|canonigos|escarola|endivias?)\\b'
+'|tomate|ketchup|pisto\\b|gazpacho|salmorejo|verdura|ensalada|alcachofa|\\bmaiz\\b|naranja|mandarina|pomelo|sandia|melon|mango|melocoton|nectarina'
+'|albaricoque|papaya|platano|\\bcaquis?\\b|nispero|ciruela|maracuya|guayaba|cereza|\\bkiwis?\\b|\\bpina\\b|\\buvas?\\b|fruta|pistacho|\\bzumo'
+'|spinach|pumpkin|squash|broccoli|lettuce|tomato|sweet potato|parsley|\\bpeppers?\\b|\\borange|\\bpeach|apricot|\\bplums?\\b|\\bfruit');
const RET_A=new RegExp('leche|queso|parmes|parmigiano|mozzarella|ricotta|requeson|burrata|yogur|kefir|cuajada|natillas|\\bflan\\b|\\bnata\\b|bechamel|\\bcream\\b'
+'|batido|\\bshake\\b|mantequilla|\\bghee\\b|huevo|\\byemas?\\b|tortilla|revuelto|higado|\\bpate\\b|foie|helado|pizza|lasana|atun|salmon|anguila|caballa|sardina');
// Un plato que mezcla verdura con huevo, leche o hígado cuenta entero: no se sabe cuánto es de cada uno. `ref` es el alimento que más se le parece.
function onlyRetinol(n,txt,ref,scale=1){
const a=n.vitA;if(!(a>0))return n;
let r=a;
if(n.retinol>0)r=Math.min(a,n.retinol);
else{
const ani=RET_A.test(txt),rr=ref?.retinol;
// Un 0 guardado en algo con leche o huevo venía de otro alimento parecido (el pan de una tostada con mantequilla): no vale.
if(own(n,'retinol')&&!ani)r=0;
else if(VEG_A.test(txt))r=ani?a:Math.min(a,(rr||0)*scale);
else if(ref?.vitA>0&&rr!=null&&(rr>0||!ani))r=Math.min(a,a*rr/ref.vitA);
}
if(r<a){n.vitA=r;n.carot=a-r;}
return n;
}
let _infCache=new WeakMap();
function _sameN(a,b,len){let c=0;for(const k in a){if(!own(a,k))continue;c++;if(!own(b,k)||a[k]!==b[k])return false;}return c===len;}
function inferredNutrients(e){
if(!e||e.kind!=='food')return e?.nutrients||{};
const en=e.nutrients||{},hit=_infCache.get(e);
if(hit&&hit.b===e.basis&&hit.fId===e.foodId&&hit.nm===e.name&&hit.nt===e.note&&_sameN(en,hit.raw,hit.len))return hit.out;
const raw={...en},len=Object.keys(raw).length,saveC=out=>{_infCache.set(e,{b:e.basis,fId:e.foodId,nm:e.name,nt:e.note,raw,len,out});return out;};
const lb=own(LABEL_N,e.foodId),n={...en},scale=(e.basis||100)/100,base=lb?{basis:100,nutrients:LABEL_N[e.foodId]}:FOODS[e.foodId];
if(base?.nutrients){
const bs=(e.basis||100)/(base.basis||100);
for(const [k,v] of Object.entries(base.nutrients))
if(k==='retinol'&&own(en,'vitA'))continue;
else if(!own(n,k)||((k==='satFat'||k==='monoFat')&&!n[k])||(k==='na'&&SALTED_IDS.has(e.foodId)&&n.na<=130*bs))n[k]=v*bs;
}
if(lb)return saveC(onlyRetinol(n,'',base.nutrients,scale));
const txt=foodText(e);
let ref=null;
if(!base){
const rm=findRef(e.name||'',false);
if(rm)ref=_refN(rm.id);
else if(/queso|mozzarella|pizza|lasana|gratin|quesadilla|fondue/.test(txt))ref={...FOODS.leche_entera.nutrients,ca:320,phos:240,na:420,zn:1.8,se:12,vitA:140,b12:.9};
else for(const [re,fk] of INF_REF)if(re.test(txt)){ref=FOODS[fk].nutrients;break;}
}
if(ref)for(const m of MICRO)if(!own(n,m.k)&&own(ref,m.k))n[m.k]=ref[m.k]*scale;
const savoury=!SWEET_RE.test(txt)&&!/sin\s+sal|dulce|postre|macedonia|fruit salad|ensalada de frutas?/.test(txt)&&(SAVOURY_RE.test(txt)||SALTED_IDS.has(e.foodId));
if(savoury&&(!own(n,'na')||n.na<180*scale))n.na=Math.max(250*scale,(n.na||0)+220*scale);
if(own(n,'f')&&n.f>0&&(!own(n,'satFat')||!own(n,'monoFat'))){
const sh=inferFatShares(e,txt),pu=own(n,'pufa')?Math.min(n.f,n.pufa):n.f*sh[2],rem=Math.max(0,n.f-pu),sm=(sh[0]+sh[1])||1;
if(!own(n,'pufa'))n.pufa=Number(pu.toFixed(4));
if(!own(n,'satFat'))n.satFat=Number((rem*sh[0]/sm).toFixed(4));
if(!own(n,'monoFat'))n.monoFat=Number((rem*sh[1]/sm).toFixed(4));
}
return saveC(onlyRetinol(n,txt,ref||base?.nutrients,scale));
}
let dayTotalsCache=null,dayRowCache=new Map(),goalsCache=new Map(),monthStatsCache=new Map(),rollWinCache=new Map(),lastStateSnap=null,snapPending=false,_skipFullInv=false;
function invalidateCalcCaches(){dayTotalsCache=null;dayRowCache.clear();goalsCache.clear();monthStatsCache.clear();rollWinCache.clear();}
function invalidateDayCaches(days){
dayTotalsCache=null;monthStatsCache.clear();
for(const dt of days){
goalsCache.delete(dt);
rollWinCache.delete('pd|'+dt);rollWinCache.delete('t|'+dt);
for(const k of rollWinCache.keys())if(k.startsWith('mt|'+dt+'|')||(!k.startsWith('pd|')&&!k.startsWith('t|')&&!k.startsWith('mt|')))rollWinCache.delete(k);
for(const k of dayRowCache.keys())if(k.startsWith(dt+'|'))dayRowCache.delete(k);
}
}
function totals(entries){
if(!entries&&dayTotalsCache)return dayTotalsCache;
const list=entries||effectiveEntries();
const food={},supp={},all={},known={},missing={},planned={};
for(const k of KEYS){food[k]=0;supp[k]=0;known[k]=0;missing[k]=0;planned[k]=0;}
let fc=0;
for(const e of list){
const isF=e.kind==='food',r=e.amount/e.basis,n=isF?inferredNutrients(e):e.nutrients,to=isF?food:supp,un=e.auto&&!e.confirmed;
if(isF)fc++;
for(const k in n){if(!own(n,k)||!own(food,k))continue;const v=n[k]*r;to[k]+=v;known[k]++;if(isF)missing[k]++;if(un)planned[k]+=v;}
}
for(const k of KEYS){all[k]=food[k]+supp[k];missing[k]=fc-missing[k];}
for(const o of [food,supp,all,planned])o.fc=o.f-(1-SAT_W)*Math.min(o.satFat||0,o.f);
known.fc=known.f;missing.fc=missing.f;
return {food,supp,all,known,missing,planned};
}
function afterPaint(fn){let done=false;const run=()=>{if(done)return;done=true;fn();};requestAnimationFrame(()=>setTimeout(run,0));setTimeout(run,150);}
function toast(text,canUndo=false){
clearTimeout(toastTimer);
$('toast-text').textContent=text;
$('toast-undo').hidden=!canUndo;
const t=$('toast');t.hidden=false;
// Con una ventana abierta, el aviso va dentro y por encima: fuera quedaría tapado y sus botones no responderían.
if(t.popover!=null)t.removeAttribute('popover');
const m=$('modal'),home=m?.open?m:document.body;if(t.parentNode!==home)home.append(t);
if(m?.open&&t.showPopover){t.popover='manual';t.showPopover();}
toastTimer=setTimeout(()=>$('toast').hidden=true,6500);
}
let extraReady=false,extraLoading=null,heldTap=null;
const EXTRA_URL='assets/extra.js?v='+APP_VERSION.slice(1);
const SCREENS={today:{name:'Hoy',day:true,strip:true},add:{name:'Añadir',day:true},log:{name:'Comidas',day:true,strip:true},week:{name:'Progreso'},micros:{name:'Micros',day:true,strip:true},
supplements:{name:'Suplementos',day:true,strip:true},gluco:{name:'Glucosa',day:true,strip:true},exercise:{name:'Gimnasio'},settings:{name:'Ajustes'}};
function mountRest(){
const t=$('bp-rest');if(!t)return;
t.replaceWith(t.content);
const dt=document.querySelector('#view-today .day-tabs');
if(dt)document.querySelectorAll('[data-day-tabs]').forEach(el=>{
const v=el.dataset.dayTabs,c=dt.cloneNode(true);
c.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)));
el.replaceWith(c);
});
const ms=$('meal-select'),pm=$('bp-paste-meal');
if(ms&&pm&&!pm.options.length){pm.innerHTML=ms.innerHTML;pm.value='Comida';}
document.querySelectorAll('details[data-lazy-det]').forEach(d=>d.addEventListener('toggle',()=>{
if(!d.open)return;
const tp=d.querySelector('template');
if(tp){tp.replaceWith(tp.content);if(LANG==='en'&&typeof trTree==='function')trTree(d);}
}));
}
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
document.addEventListener('click',e=>{for(const h of CLICK_HANDLERS){try{h(e);}catch(err){console.error(err);window.noteErr?.(err);}}});
function fastMacros(list){
let kcal=0,p=0,c=0,f=0;
for(const e of list){
const r=e.amount/e.basis,n=e.nutrients;
if(!n)continue;
if(n.kcal)kcal+=n.kcal*r;if(n.p)p+=n.p*r;if(n.c)c+=n.c*r;if(n.f)f+=n.f*r;
}
return {kcal,p,c,f};
}
function dayRing(dt){
const d=state.days[dt];
if(!d||!d.entries.some(e=>e.kind==='food'))return {cls:'none',dash:0};
const g=goalsFor(dt).kcal,k=dt===date&&dayTotalsCache?dayTotalsCache.all.kcal:fastMacros(effectiveEntries(d)).kcal;
const pct=g>0?k/g*100:0;
return {cls:tone(pct),dash:Math.min(100,Math.round(pct))};
}
function paintDayRing(){
const b=$('week-days').querySelector('[data-date="'+date+'"]'),r=dayRing(date);
if(!b)return;
b.classList.remove('none','below','met','above');
b.classList.add(r.cls);
b.querySelector('.ds-fill').setAttribute('stroke-dasharray',r.dash+' 100');
}
function syncHead(){
const s=SCREENS[view],at=new Date(date+'T12:00:00'),today=localDate();
let name=s.name,sub='';
if(s.strip&&view!=='gluco')name=date===today?'Hoy':date===shift(today,-1)?'Ayer':dfmt(at,{weekday:'long'});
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
const start=shift(date,-weekday(date)),today=localDate();
$('date').value=date;
$('date-label').textContent=dfmt(new Date(date+'T12:00:00'),{month:'short',year:'numeric'});
if($('bp-prof-pill'))$('bp-prof-pill').textContent=activeProfileName();
syncThemeUI();
syncLogoTheme();
$('week-days').innerHTML=DAYS.map((_,j)=>{
const dt=shift(start,j),on=dt===date,r=dayRing(dt),at=new Date(dt+'T12:00:00');
const cls='ds-day '+r.cls+(on?' active':'')+(dt===today?' is-today':'')+(dt>today?' future':'');
return '<button class="'+cls+'" type="button" data-date="'+dt+'" data-no-tr="1" aria-label="'+dfmt(at,{weekday:'long',day:'numeric'})+'" aria-pressed="'+on+'"><small>'+dfmt(at,{weekday:'narrow'})+'</small><span class="ds-ring"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5"/><circle class="ds-fill" cx="20" cy="20" r="17.5" pathLength="100" stroke-dasharray="'+r.dash+' 100"/></svg><b>'+Number(dt.slice(8))+'</b></span></button>';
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
// Lo último que se sabe escrito en localStorage, para no volver a escribir lo mismo (fitsLocal).
const lastLocal={};
let profilesMem=null,profEditingId='',profDeletingId='',drawerChatHistory=[],drawerChatCtl=null;
function ensureProfilesStore(){
let st=profilesMem;
if(!st)try{const raw=localStorage.getItem(PROFILES_KEY);if(raw){const p=JSON.parse(raw);if(p&&typeof p==='object'&&p.items&&typeof p.items==='object'){st=p;lastLocal.profiles=raw;}else throw 1;}}catch(e){try{const raw=localStorage.getItem(PROFILES_KEY);if(raw)localStorage.setItem('bp_profiles_corrupt',raw);}catch(e2){}}
const def=id=>({id,name:'Mi perfil',updated:Date.now(),data:ready?storableState():clone(state)});
if(!st||typeof st!=='object'||!st.items||typeof st.items!=='object')st={activeId:'p1',order:['p1'],items:{p1:def('p1')}};
if(!Array.isArray(st.order)||!st.order.length)st.order=Object.keys(st.items);
if(!st.items[st.activeId]){
const fid=st.order.find(id=>st.items[id])||Object.keys(st.items)[0]||'p1';
st.items[fid]||=def(fid);
if(!st.order.includes(fid))st.order.push(fid);
st.activeId=fid;
}
// Con un solo perfil, sus datos no van aquí al guardar (soloText): son los del estado.
const cu=st.items[st.activeId];
if(ready&&cu&&!cu.data)cu.data=storableState();
return profilesMem=st;
}
function _profMeta(){
if(profilesMem)return [profilesMem.activeId||'p1',profilesMem.items[profilesMem.activeId]?.name||'Mi perfil'];
if(!bigParts.has('profiles')){
try{
const raw=localStorage.getItem(PROFILES_KEY);
if(!raw)return ['p1','Mi perfil'];
const m=localStorage.getItem('bp_prof_meta');
if(m){const i=m.indexOf('|'),j=m.indexOf('|',i+1);if(i>0&&j>i&&Number(m.slice(0,i))===raw.length)return [m.slice(i+1,j)||'p1',m.slice(j+1)||'Mi perfil'];}
const st=ensureProfilesStore(),id=st.activeId||'p1',nm=st.items[id]?.name||'Mi perfil';
try{localStorage.setItem('bp_prof_meta',raw.length+'|'+id+'|'+nm);}catch(e){}
return [id,nm];
}catch(e){}
}
const st=ensureProfilesStore();
return [st.activeId||'p1',st.items[st.activeId]?.name||'Mi perfil'];
}
function activeProfileId(){return _profMeta()[0];}
function activeProfileName(){return _profMeta()[1];}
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
// Quitar claves peligrosas recorre todo el historial: solo si aparece alguna (o si el texto trae escapes que la escondan).
const j=JSON.parse(raw),o=/__proto__|"constructor"|"prototype"|\\u00[5-7]/.test(raw)?stripProto(j):j;
if(o?.version===10&&Number(o.appRevision)===APP_REVISION&&o.days&&typeof o.days==='object'&&o.profile&&o.foods&&typeof o.foods==='object'&&o.targets){
const p=o.profile;
o.profile={weight:number(p.weight,20,350),height:number(p.height,80,250),age:number(p.age,14,100),pufa:number(p.pufa??4.5,.1,100),cap:number(p.cap??1,.1,5),sex:p.sex==='female'?'female':'male'};
o.plan=Array.isArray(o.plan)?o.plan:[];
o.workouts18=Array.isArray(o.workouts18)?o.workouts18:[];
o.favorites22=Array.isArray(o.favorites22)?o.favorites22.slice(0,40):[];
o.compare17=cleanCompare(o.compare17);
o.v54=cleanV54(o.v54,o.profile.sex);
o.aiNotes=String(o.aiNotes||'').slice(0,2000);
if(!o.legacy||typeof o.legacy!=='object')o.legacy={};
copyGoals(o,o);
for(const [id,f] of Object.entries(FOODS))if(!o.foods[id])o.foods[id]=clone(f);
return o;
}
return migrate(o);
}
async function loadSaved(raw){try{return fastLoadLocal(raw);}catch(e){if(extraReady)throw e;await loadExtra();return fastLoadLocal(raw);}}
async function init(){
if(LANG==='en')await loadEnDict();
const moveCode=takeMoveCode(),syncCode=takeSyncCode();
let raw=null,seed=null,recovery=false,firstRun=false,profilesCorrupt=false;
const pullKey=async()=>{const k=await idbReadWrite('readonly',null,'sync_key');if(k&&validSyncKey(k)&&!getSyncKey())syncSet(SYNC_KEY_STORE,k);};
try{const el=$('biopeat-seed');if(el){await loadExtra();seed=migrate(stripProto(JSON.parse(el.textContent)));}}catch(e){recovery=true;}
try{raw=localStorage.getItem(STORE);localStorage.setItem('bp_test','1');localStorage.removeItem('bp_test');storageMode='local';}catch(e){storageMode='memory';}
if(storageMode==='local'&&bigParts.size&&!seed){
const big=await readBig();
if(big){if(big.main)raw=big.main;if(big.prof)profilesMem=big.prof;}
else{storeLocked=true;storageMode='memory';raw=null;}
}
if(!storeLocked&&storageMode==='local'&&!profilesMem){const rp=localStorage.getItem(PROFILES_KEY);if(rp)try{const pp=stripProto(JSON.parse(rp));if(!pp||typeof pp!=='object'||!pp.items||typeof pp.items!=='object')throw 1;}catch(e){try{localStorage.setItem('bp_profiles_corrupt',rp);}catch(e2){}try{if(!db)db=await openDB();const altP=await idbReadWrite('readonly',null,'profiles');const ps=altP?stripProto(JSON.parse(altP)):null;if(ps?.items&&typeof ps.items==='object'){profilesMem=ps;try{localStorage.setItem(PROFILES_KEY,altP);lastLocal.profiles=altP;}catch(e2){}}else profilesCorrupt=true;}catch(e2){profilesCorrupt=true;}}}
if(!storeLocked&&storageMode!=='local'){
try{
db=await openDB();
raw=await idbReadWrite('readonly')||raw;
const altP=await idbReadWrite('readonly',null,'profiles');
if(altP&&!profilesMem)try{profilesMem=stripProto(JSON.parse(altP));}catch(e){}
await pullKey();
await idbReadWrite('readwrite',raw||JSON.stringify(seed||state));
storageMode='idb';
}catch(e){try{raw=sessionStorage.getItem(STORE)||raw;sessionStorage.setItem('bp_test','1');sessionStorage.removeItem('bp_test');storageMode='session';}catch(e){storageMode='memory';}}
}else if(!storeLocked&&!raw&&!seed){
try{
db=await openDB();
const alt=await idbReadWrite('readonly',null,'current'),altP=await idbReadWrite('readonly',null,'profiles');
await pullKey();
if(alt){await loadExtra();migrate(stripProto(JSON.parse(alt)));raw=alt;try{localStorage.setItem(STORE,alt);}catch(e){}}
if(altP){const ps=stripProto(JSON.parse(altP));if(ps?.items){try{if(!localStorage.getItem(PROFILES_KEY))localStorage.setItem(PROFILES_KEY,JSON.stringify(ps));}catch(e){}profilesMem=ps;}}
}catch(e){}
}
if(raw)try{const saved=await loadSaved(raw);state=seed&&seed.updated>saved.updated?seed:saved;}catch(e){
// Copia ilegible: antes de empezar de cero se prueban las otras dos (IndexedDB y la del perfil) y, si no, la nube.
let alt=null;
for(const get of[async()=>{if(!db)db=await openDB();return idbReadWrite('readonly',null,'current');},()=>JSON.stringify(ensureProfilesStore().items[activeProfileId()].data)])
try{const t=await get(),s=t&&t!==raw?await loadSaved(t):null;if(s&&s.updated>(alt?.updated||0))alt=s;}catch(e){}
state=alt||seed||defaults();recovery=!alt;
try{if(!db)db=await openDB();await pullKey();}catch(e2){}
if(!alt&&getSyncKey())for(const k of[SYNC_REV_KEY,SYNC_HASH_KEY,'bp_sync_iv','bp_sync_dirty'])syncSet(k,'');
}
else if(seed)state=seed;
else try{const old=localStorage.getItem('biopeat_diario_v8')||localStorage.getItem('biopeat_diego_pro_v6');if(old){await loadExtra();state=migrate(stripProto(JSON.parse(old)));}else firstRun=!localStorage.getItem(PROFILES_KEY);}catch(e){recovery=true;}
ensureDay();
ready=true;
try{render();}catch(e){if(extraReady)throw e;await loadExtra();resetRenderSigs();render();}
document.body.dataset.painted='true';
const rest={raw,seed,recovery,firstRun,moveCode,syncCode,profilesCorrupt};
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
if(document.body.dataset.painted)syncAppIcons();else afterPaint(syncAppIcons);
}
let _scRefs=null,_scState={atTop:null,pillHidden:null,pillText:'',pillPast:null,inGym:null},_scGeo=null;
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
const t=totals(),g=dayGoal(),pct=g.kcal>0?t.all.kcal/g.kcal*100:0,names={c:'Hidratos',p:'Proteína',f:'Grasa'},ks=Object.keys(names),fac={c:4,p:4,f:9},hi=(state.compare17||cleanCompare()).macroHigh;
if(!$('energy-card')){
const dt=(k,ic,n)=>'<button type="button" data-daytype="'+k+'">'+ic+n+'</button>';
$('kpis').innerHTML='<div class="energy-card" id="energy-card"><div class="ec-h"><span>Energía<small id="energy-day"></small></span><div class="ec-day" role="group" aria-label="¿Entrenas este día?">'+dt('gym',GYM_ICO,'Entreno')+dt('rest','','Descanso')+'</div></div><button class="ec-b" type="button" data-macro="kcal"><span class="ec-n"><strong id="energy-current">0</strong> <span id="energy-target"></span></span><b id="energy-pct">0%</b><i class="energy-track"><i id="energy-fill"></i></i></button></div>';
$('macro-progress-grid').innerHTML=ks.map(k=>macroCard(k,names[k])).join('');
}
const ec=$('energy-card'),tr=dayTrain(date);
animateValue($('energy-current'),t.all.kcal,'',0);
animateValue($('energy-pct'),pct);
$('energy-day').textContent=tr&&dayActivity(date)!=='Entreno'?dayActivity(date):'';
$('energy-target').textContent='/ '+fmt(g.kcal)+' kcal';
$('energy-fill').style.width=Math.min(100,pct)+'%';
ec.classList.toggle('over',pct>hi);
ec.querySelectorAll('[data-daytype]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.daytype==='gym')===tr)));
ec.querySelector('.ec-b').setAttribute('aria-label','Energía: '+fmt(t.all.kcal)+' de '+fmt(g.kcal)+' kcal');
for(const key of ks){
const val=key==='f'?t.all.fc:t.all[key],p=g[key]>0?val/g[key]*100:null,b=$('macro-progress-grid').querySelector('[data-macro="'+key+'"]');
animateValue(b.querySelector('[data-macro-pct]'),p);
b.querySelector('[data-macro-current]').textContent=fmt(val);
b.querySelector('[data-macro-goal]').textContent=fmt(g[key]);
b.querySelector('[data-ring]').setAttribute('stroke-dasharray',Math.min(100,p||0).toFixed(1)+' 100');
b.querySelector('[data-macro-remaining]').textContent=p==null?'Sin objetivo':p>100?'+'+fmt(val-g[key])+' g':'';
b.classList.toggle('over',p>hi);
b.setAttribute('aria-label',names[key]+': '+fmt(val)+' de '+fmt(g[key])+' g');
}
const cal=ks.reduce((s,k)=>s+t.all[k]*fac[k],0);
$('energy-fill').innerHTML=ks.map(k=>'<b style="flex:'+(cal?t.all[k]*fac[k]/cal*100:0)+';background:var(--m-'+k+')"></b>').join('');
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
function coachIdeas(t,g,ref,meal,cands=coachCandidates()){
const rem={c:Math.max(0,g.c-t.all.c),p:Math.max(0,g.p-t.all.p),f:Math.max(0,g.f-t.all.fc)},kcalRoom=g.kcal*1.05-t.all.kcal,capNow=t.all.phos>0?t.all.ca/t.all.phos:null,wM=k=>k==='f'?9:4;
const sc=cands.map(c=>{
let s=0,n=c.n;
for(const [k,w] of [['c',1],['p',1.3],['f',.8]])if(g[k]>0){const d=n[k]||0;s+=w*Math.min(d,rem[k])/g[k]-.8*w*Math.max(0,d-rem[k]-g[k]*.05)/g[k];}
if((n.kcal||0)>kcalRoom)s-=((n.kcal-kcalRoom)/g.kcal)*2;
if(capNow!=null&&capNow<ref.cap&&(n.ca||0)>(n.phos||0))s+=.05;
if((n.pufa||0)>.5&&t.all.pufa+n.pufa>ref.pufa)s-=.1;
if(t.all.pufa>=ref.pufa*.85&&(n.pufa||0)>.8)s-=.65;
if(rem.f<10&&(n.f||0)>rem.f+6)s-=.35;
if(c.simple)s+=.06;
s+=.04*Math.min(1,c.count/5)+(c.count?.05*((c.meals[meal]||0)/c.count):0);
return {...c,sc:s,dom:['c','p','f'].sort((a,b)=>(n[b]||0)*wM(b)-(n[a]||0)*wM(a))[0]};
}).filter(c=>c.sc>.03).sort((a,b)=>b.sc-a.sc);
const ord=['c','p','f'].filter(k=>g[k]>0).sort((a,b)=>rem[b]*wM(b)-rem[a]*wM(a));
const a=sc.find(c=>c.dom===ord[0])||sc[0],b=sc.find(c=>c!==a&&c.dom!==a?.dom)||sc.find(c=>c!==a),c=sc.find(x=>x!==a&&x!==b&&x.dom!==b?.dom)||sc.find(x=>x!==a&&x!==b),top=[a,b,c].filter(Boolean);
if(capNow==null||capNow>=ref.cap)return top;
const fix=cands.filter(x=>(x.n.ca||0)>=100&&x.n.ca>(x.n.phos||0)*1.05).sort((x,y)=>y.n.ca-x.n.ca)[0];
return fix?[{...fix,fix:'Calcio +'+fmt(fix.n.ca)+' mg'},...top.filter(x=>x.key!==fix.key)].slice(0,3):top;
}
function renderCoach(){
const box=$('day-coach'),t=totals(),d=day(),g=dayGoal(),pct=k=>g[k]>0?(k==='f'?t.all.fc:t.all[k])/g[k]*100:0;
const ref={cap:d.ratioGoals17?.cap??state.profile.cap??1,pufa:d.ratioGoals17?.pufa??state.profile.pufa},meal=$('meal-select')?.value||mealByHour();
const hasF=d.entries.some(e=>e.kind==='food'),over=pct('kcal')>105,full=over||['c','p','f'].every(k=>pct(k)>=92),cands=full&&hasF?[]:coachCandidates();
if(!hasF&&!cands.length){box.innerHTML='';return;}
const ideas=full?[]:coachIdeas(t,g,ref,meal,cands);
const tip=t.all.pufa>ref.pufa?'PUFA alto: hoy evita aceites vegetales y frutos secos.':t.all.phos>0&&t.all.ca/t.all.phos<ref.cap?'Leche o queso, por el calcio.':'';
let html='<div class="cb"><div><b>'+(over?'Energía cubierta':full?'Metas cubiertas':'Qué comer ahora')+'</b>'+(tip?'<small class="cb-tip">'+tip+'</small>':'')+'</div>'+(ideas.length?'<button type="button" class="cb-b" id="coach-ideas-toggle" aria-expanded="'+coachOpen+'">Ideas</button>':'')+'<button type="button" class="cb-b" id="coach-ai-btn"'+(coachAI.busy?' disabled':'')+'>'+(coachAI.busy?'Pensando…':'✦ IA')+'</button></div>';
if(coachOpen&&ideas.length)html+='<div class="ci">'+ideas.map(c=>'<button type="button" class="ci-row" data-coach-add="'+esc(c.key)+'" aria-label="Añadir '+esc(c.label)+'"><b>'+esc(c.label.replace(/^(\d+ \S+) (de .+) \(\1\)$/,'$1 $2'))+'</b><small>'+(c.fix?'<em>'+c.fix+'</em>':'')+[['c','C'],['p','P'],['f','G']].map(([k,l])=>fmt(c.n[k]||0)==='0'?'':'<i style="color:var(--m-'+k+')">'+fmt(c.n[k])+' '+l+'</i>').join('')+'<i>'+fmt(c.n.kcal||0)+' kcal</i></small><span aria-hidden="true">+</span></button>').join('')+'</div>';
if(coachAI.date===date&&coachAI.text)html+='<div class="coach-ai-out"><button type="button" class="coach-ai-close" id="coach-ai-close" aria-label="Cerrar sugerencia">×</button><span class="coach-ai-txt">'+esc(coachAI.text)+'</span></div>';
box.innerHTML=html;
}
let logOpen='';
const MEAL_ICO={
Desayuno:'<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 5v4M5 10l2 2M19 10l-2 2"/>',
'Media mañana':'<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.5a2 2 0 0 1 0 4H16M8 4v2M12 4v2"/>',
Comida:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
Merienda:'<path d="M12 8c-2-2-7-1.5-7 4 0 4 3 8 5 8 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-5.5-5-6-7-4zM12 8c0-2 1-4 3-4"/>',
Cena:'<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
Recena:'<path d="M3 18v-5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v5M3 16h18M7 10V7h10v3"/>'
};
const MEAL_C={Desayuno:3,'Media mañana':6,Comida:1,Merienda:8,Cena:11,Recena:5};
function mealMark(g){
const p=MEAL_ICO[g]||'<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 0-3 2.5-3 5.5s1 4 3 4zM17 12v9"/>';
return '<i class="mm" style="color:var(--c'+(MEAL_C[g]||9)+')"><svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg></i>';
}
let rollCache=new Map();
const RATIO_NAMES={ca:'Calcio : fósforo',pufa:'PUFA (grasas inestables)',c:'Hidratos : proteína',ad:'Vitamina A : D',zncu:'Zinc : cobre'};
function ratioRefs(){
const rg=day().ratioGoals17,bc=state.ratioGoals17?.cp??3;
return [rg?.cap??state.profile.cap??1,rg?.pufa??state.profile.pufa??4,profV().goalType==='recomp'?Math.min(bc,2.2):bc];
}
// Zonas buenas de A:D y zinc:cobre: los textos y los informes las leen de aquí.
const AD_Z=[2,5],ZC_Z=[5,15];
// `dt`: día en el que acaba la semana de A:D y zinc:cobre; con null, zinc:cobre sale de los totales que se le pasan.
function ratioInfo(key,t=totals(),dt=date){
const [capRef,pufaRef,cpRef]=ratioRefs(),a=t.all,d=v=>v==null?'Sin datos':fmt(v,2)+' : 1',mk=(v,ok,max,zone,goal,say,why,solver,tips,parts,detail,label)=>({key,name:RATIO_NAMES[key],v,label,ok,min:0,max,zone,goal,say,why,solver,tips,parts,detail});
if(key==='ca'){const v=a.phos>0&&t.known.ca?a.ca/a.phos:null,ok=v!=null&&v>=capRef,mx=Math.max(2,capRef*1.6);return mk(v,ok,mx,[capRef,mx],'Meta: '+fmt(capRef,2)+' de calcio por cada 1 de fósforo, o más',v==null?'Faltan datos de calcio o fósforo.':ok?'Bien: comes al menos tanto calcio como fósforo.':'Te falta calcio: por cada 1 mg de fósforo llevas '+fmt(v,2)+' mg de calcio.','Peat insistía en tomar al menos tanto calcio como fósforo. Cuando sobra fósforo (carne, huevos, cereales) y falta calcio, sube la PTH, una hormona que saca calcio del hueso y favorece la inflamación y el estrés.',ok?null:{num:n=>n.ca||0,den:n=>n.phos||0,target:capRef,prefer:['leche_entera','parmigiano','zumo_naranja']},['Leche y queso son la forma más fácil: tienen más calcio que fósforo.','La carne y los huevos bajan el ratio; acompáñalos de leche o queso.','Cuando la comida no llega, Peat usaba calcio de cáscara de huevo en polvo.'],['ca','phos'],'Calcio '+fmt(a.ca)+' mg · fósforo '+fmt(a.phos)+' mg',d(v));}
if(key==='pufa'){const v=t.known.pufa?a.pufa:null,ok=v!=null&&v<=pufaRef;return mk(v,ok,pufaRef*2,[0,pufaRef],'Máximo '+fmt(pufaRef,1)+' g (menos es mejor)',v==null?'Faltan datos de grasa.':ok?'Bien: te quedan '+fmt(pufaRef-v,1)+' g hasta tu límite.':'Te has pasado '+fmt(v-pufaRef,1)+' g de tu límite.','Peat: las grasas poliinsaturadas (aceites de semillas, frutos secos, pollo y cerdo de pienso, pescado azul) se oxidan con facilidad y frenan la tiroides y el gasto de energía. No es una meta a llenar: es un máximo.',null,ok?['Sigue cocinando con mantequilla o aceite de coco.','Leche, queso, fruta, zumo, patata, arroz y carne magra casi no suman PUFA.']:['El resto del día: evita aceites vegetales, frutos secos, mayonesa y fritos.','Elige leche, queso, fruta, zumo, patata, arroz o ternera magra.'],['pufa'],'Límite del día '+fmt(pufaRef,1)+' g',v==null?'Sin datos':fmt(v,1)+' g');}
if(key==='c'){const v=a.p>0?a.c/a.p:null,ok=v!=null&&v>=cpRef,mx=Math.max(6,cpRef*2);return mk(v,ok,mx,[cpRef,mx],'Meta: '+fmt(cpRef,1)+' g de hidratos por g de proteína',v==null?'Aún no hay proteína registrada.':ok?'Bien: '+fmt(v,1)+' g de hidratos por cada g de proteína.':v>=2?'Casi en tu meta ('+fmt(v,1)+' : 1): un rango de 2–3 : 1 ya frena el cortisol.':'Te faltan unos '+fmt(Math.max(0,cpRef*a.p-a.c))+' g de hidratos para llegar a '+fmt(cpRef,1)+' : 1.','Peat: si faltan hidratos, el cuerpo quema proteína como combustible y sube el cortisol (hormona del estrés). Aconsejaba 2–3 g de hidratos por cada g de proteína, sobre todo de fruta, zumo, leche y miel, para que la tiroides convierta mejor T4 en T3.',ok?null:{num:n=>n.c||0,den:n=>n.p||0,target:cpRef,prefer:['zumo_naranja','miel','platano','azucar_blanco','patata','arroz']},['Zumo de naranja, fruta madura y miel suben el ratio sin añadir proteína.','Si una comida lleva mucha carne, súmale patata, arroz o zumo.'],['c','p'],'Hidratos '+fmt(a.c)+' g · proteína '+fmt(a.p)+' g',v==null?'Sin datos':fmt(v,1)+' : 1');}
// Lo que falta se calcula sobre la semana entera (media × días): así las cantidades propuestas sirven para hoy.
if(key==='ad'){
const w=adBalance(t,dt||date),A7=n=>(n===a?w.vitA*w.days:n.vitA||0)*3.33,D7=n=>(n===a?w.vitD*w.days:n.vitD||0)*40,[z0,z1]=AD_Z;
const v=w.vitD>0&&w.vitA>0?A7(a)/D7(a):null,hi=v!=null&&v>z1,lo=v!=null&&v<z0,ok=v!=null&&!hi&&!lo;
const say=v==null?'Faltan datos de vitamina A o D.':ok?'Bien: la A y la D están equilibradas (media de 7 días).':(hi?'Mucha':'Poca')+' vitamina A para la D que llevas en tu media de 7 días.';
const why='Con mucha vitamina A y poca D, la D hace menos efecto. Dinkov usa de 3 a 5 de A por cada 1 de D, y las cantidades oficiales caen ahí. '
+'Peat no creía en una proporción fija, y no hay estudios que fijen una: por eso esta zona es más ancha. '
+'Cuenta la media de 7 días. El sol no se apunta: si lo tomas, te falta menos D de la que sale aquí.';
const fix=hi?{num:D7,den:A7,target:1/z1,prefer:['huevos','leche_entera']}:lo?{num:A7,den:D7,target:z0,prefer:['higado','mantequilla_real','huevos','leche_entera']}:null;
const tips=hi?['Más D: sol o tu D3 de la pauta.','Si comes hígado, salta el retinol ese día.']:lo?['Hígado una vez por semana, mantequilla o huevos aportan A.']:['Tu media semanal de comidas y pauta ya lo mantiene en zona.'];
const det='Media 7 d: A '+fmt(w.vitA)+' µg RAE · D '+fmt(w.vitD,1)+' µg · Hoy: A '+fmt(a.vitA)+' µg · D '+fmt(a.vitD,1)+' µg';
return {...mk(v,ok,10,AD_Z,'Zona buena: entre '+z0+' y '+z1+' de A por cada 1 de D (en UI · media 7 d)',say,why,fix,tips,['vitA','vitD'],det,v==null?'Sin datos':fmt(v,1)+' : 1'),wk:w};
}
const w=dt?weekMean(['zn','cu'],t,dt):{zn:a.zn||0,cu:a.cu||0,days:1},Z=n=>n===a?w.zn*w.days:n.zn||0,C=n=>n===a?w.cu*w.days:n.cu||0,[z0,z1]=ZC_Z;
const v=w.cu>0?w.zn/w.cu:null,hi=v!=null&&v>z1,lo=v!=null&&v<z0,ok=v!=null&&!hi&&!lo;
const say=v==null?'Faltan datos de zinc o cobre.':ok?'Bien: zinc y cobre equilibrados.':hi?'Mucho zinc para el cobre que llevas: te falta cobre.':'Poco zinc para el cobre que llevas.';
const why='Zinc y cobre compiten al absorberse: mucho zinc suelto baja el cobre, que Peat cuidaba porque hace funcionar la enzima con la que la célula usa el oxígeno. '
+'Ni Peat ni Dinkov dieron una proporción: esta zona, amplia, sale de las cantidades oficiales de cada uno. Cuenta la media de 7 días.';
const fix=hi?{num:C,den:Z,target:1/z1,prefer:['higado','gambas','merluza']}:lo?{num:Z,den:C,target:z0,prefer:['ternera','parmigiano','huevos']}:null;
const tips=hi?['Cobre: hígado (una ración pequeña a la semana), marisco o cacao.']:lo?['Zinc: carne roja, queso u ostras.']:['Sigue alternando carne roja con algo de marisco o hígado.'];
return {...mk(v,ok,30,ZC_Z,'Zona buena: entre '+z0+' y '+z1+' de zinc por cada 1 de cobre',say,why,fix,tips,['zn','cu'],
'Zinc '+fmt(w.zn,1)+' mg · cobre '+fmt(w.cu,2)+' mg',v==null?'Sin datos':fmt(v,1)+' : 1'),wk:w};
}
function ratioZones(i){
const [a,b]=i.zone;
return i.key==='ca'?{near:[[Math.min(.95,a*.85),a]],goal:'≥ '+fmt(a,2)+' : 1'}:i.key==='pufa'?{near:[[b,b*1.25]],goal:'≤ '+fmt(b,1)+' g'}:i.key==='c'?{near:[[Math.min(2,a*.8),a]],goal:'≥ '+fmt(a,1)+' : 1'}:{near:i.key==='ad'?[[1.6,a],[b,6.5]]:[[3.5,a],[b,20]],goal:a+'–'+b+' : 1'};
}
const ratioTone=i=>i.v==null?'none':i.ok?'ok':ratioZones(i).near.some(([a,b])=>i.v>=a&&i.v<=b)?'near':'warn';
const NEAR_HEAD={ca:'Calcio aceptable, casi en la meta',pufa:'Un poco por encima de tu límite',c:'Hidratos casi suficientes',ad:'A y D casi equilibradas',zncu:'Zinc y cobre casi equilibrados'};
function ratioNeedBase(i,t=totals()){
const [capRef,pufaRef,cpRef]=ratioRefs(),a=t.all,R=(kind,head,amt)=>({kind,head,amt});
if(i.v==null)return R('none','Sin datos','Añade comidas para ver qué te falta.');
if(i.key==='ca')return i.ok?R('ok','Calcio suficiente','Llevas '+fmt(a.ca)+' mg de calcio frente a '+fmt(a.phos)+' mg de fósforo.'):R('low','Te falta CALCIO','Llevas '+fmt(a.ca)+' mg de calcio y '+fmt(a.phos)+' mg de fósforo. Faltan unos '+fmt(Math.max(0,capRef*a.phos-a.ca))+' mg de calcio; el fósforo no hace falta bajarlo.');
if(i.key==='pufa')return i.ok?R('ok','Dentro de tu límite','Llevas '+fmt(a.pufa,1)+' g de PUFA; te quedan '+fmt(Math.max(0,pufaRef-a.pufa),1)+' g.'):R('high','Te SOBRA PUFA','Llevas '+fmt(a.pufa,1)+' g: '+fmt(a.pufa-pufaRef,1)+' g por encima de tu máximo. No sumes más hoy.');
if(i.key==='c')return i.ok?R('ok','Hidratos suficientes','Llevas '+fmt(a.c)+' g de hidratos para '+fmt(a.p)+' g de proteína.'):R('low','Te faltan HIDRATOS','Llevas '+fmt(a.c)+' g de hidratos y '+fmt(a.p)+' g de proteína. Faltan unos '+fmt(Math.max(0,cpRef*a.p-a.c))+' g de hidratos; la proteína no hace falta bajarla.');
const [z0,z1]=i.zone,w=i.wk,hi=i.v>z1;
if(i.key==='ad'){
const A=w.vitA*3.33,D=w.vitD*40,base='Media 7 d: '+fmt(A)+' UI de A y '+fmt(D)+' UI de D al día (hoy '+fmt((a.vitA||0)*3.33)+' y '+fmt((a.vitD||0)*40)+' UI). ';
return i.ok?R('ok','A y D equilibradas',base.trim()):hi?R('low','Te falta VITAMINA D',base+'Faltan unas '+fmt(A/z1-D)+' UI de D para llegar a '+z1+' : 1.')
:R('low','Te falta VITAMINA A',base+'Faltan unas '+fmt(z0*D-A)+' UI de A para llegar a '+z0+' : 1.');
}
const base='Media 7 d: '+fmt(w.zn,1)+' mg de zinc y '+fmt(w.cu,2)+' mg de cobre al día. ';
return i.ok?R('ok','Zinc y cobre equilibrados',base.trim()):hi?R('low','Te falta COBRE',base+'Faltan unos '+fmt(w.zn/z1-w.cu,2)+' mg de cobre para llegar a '+z1+' : 1.')
:R('low','Te falta ZINC',base+'Faltan unos '+fmt(z0*w.cu-w.zn,1)+' mg de zinc para llegar a '+z0+' : 1.');
}
function ratioNeed(i,t=totals()){
const n=ratioNeedBase(i,t);
return ratioTone(i)==='near'?{...n,kind:'near',head:NEAR_HEAD[i.key]||n.head}:n;
}
// Lo que suma un día en los nutrientes que se miran por semana: comida, y tomas sueltas fuera de la pauta.
function dayDepot(dt){
const ck='pd|'+dt,hit=rollWinCache.get(ck);if(hit)return hit;
const o={eat:false,any:false,food:{},extra:{}};
for(const e of state.days[dt]?.entries||[]){
const f=e.kind==='food';if(!f&&e.auto)continue;
o.any=true;
const n=f?inferredNutrients(e):e.nutrients,r=e.amount/e.basis,to=f?o.food:o.extra;
if(f)o.eat=true;
for(const k of ['vitA','vitD','zn','cu'])if(n[k])to[k]=(to[k]||0)+n[k]*r;
}
rollWinCache.set(ck,o);return o;
}
// Media de 7 días: comida de los días apuntados, pauta semanal (con sus descansos) y tomas sueltas.
function weekMean(keys,t=totals(),dt=date){
const ck=t===dayTotalsCache?'wk|'+keys+'|'+dt:'';
if(ck&&rollCache.has(ck))return rollCache.get(ck);
const d=state.days[dt]||day(),wd=weekday(dt);
let plans=d.autoEnabled===false?[]:rollCache.get('plans');
if(d.autoEnabled!==false&&!plans){plans=(state.plan||[]).filter(p=>p.enabled&&p.dose!=null).map(p=>[p,planEntry(p).nutrients]);rollCache.set('plans',plans);}
const past=[1,2,3,4,5,6].map(i=>dayDepot(shift(dt,-i))),n0=past.filter(p=>p.eat).length;
const today=(t.food.kcal||0)>0||keys.some(k=>t.food[k]>0)||(d.entries||[]).some(e=>e.kind==='food'),days=n0+(today||!n0?1:0),out={days};
const seen=Math.max(days,past.filter(p=>p.any).length+(today||(d.entries||[]).some(e=>!e.auto)?1:0));
for(const k of keys){
let plan=0,auto=0;
for(const [p,n] of plans){
const v=n[k]||0;if(!(v>0))continue;
const cur=(d.entries||[]).find(e=>e.auto&&e.planId===p.id),cv=cur?entryValues(cur)[k]||0:0,on=(p.days||[]).includes(wd);
auto+=cv;plan+=((on||cur?.confirmed?cv:0)+v*(p.days||[]).filter(x=>x!==wd).length)/7;
}
const extra=Math.max(0,(t.supp[k]||0)-auto)+past.reduce((s,p)=>s+(p.extra[k]||0),0);
out[k]=plan+extra/seen+(past.reduce((s,p)=>s+(p.food[k]||0),0)+(t.food[k]||0))/days;
}
if(ck)rollCache.set(ck,out);
return out;
}
const adBalance=(t=totals(),dt=date)=>weekMean(['vitA','vitD'],t,dt);
function zncuSuppKey(){return 'bp_zncu_supp_'+activeProfileId();}
function zncuSuppCfg(){
const cl=s=>String(s||'').replace(/\s*\([^)]*\)\s*$/,'').trim();
try{const raw=prefs.get(zncuSuppKey())||prefs.get('bp_zncu_supp'),o=raw&&JSON.parse(raw);if(o?.name&&+o.zn>0)return {name:String(o.name).slice(0,80),zn:+o.zn,cu:Math.max(0,+o.cu||0),unit:String(o.unit||'cápsula').slice(0,24)};}catch(e){}
const hit=rollCache.get('zncuCfg');if(hit)return hit;
const pl=(state.plan||[]).find(p=>p.key==='zn'||/\bzinc\b/i.test(p.name||''));
if(pl){const r={name:cl(pl.name)||'Zinc',zn:+(pl.value||pl.dose)||10,cu:0,unit:pl.unit==='mg'?'toma':pl.unit||'cápsula'};rollCache.set('zncuCfg',r);return r;}
for(const d of Object.values(state.days||{})){
const ex=(d.entries||[]).find(e=>e.kind==='supp'&&(e.foodId==='supp_zncu_quick'||e.foodId==='supp_zncu_hsn'||(!e.auto&&e.nutrients?.zn>0)));
if(ex){const ev=entryValues(ex),r={name:cl(ex.name)||'Suplemento de zinc',zn:+ev.zn||10,cu:Math.max(0,+ev.cu||0),unit:ex.doseUnit||'cápsula'};rollCache.set('zncuCfg',r);return r;}
}
const r={name:'Suplemento de zinc',zn:10,cu:0,unit:'cápsula'};rollCache.set('zncuCfg',r);return r;
}
function zncuDoseLabel(zn,cu){
return fmt(zn,1)+' mg Zn'+(cu>0?' + '+fmt(cu,2)+' mg Cu':'');
}
function hasZncuSupp(){
const eff=effectiveEntries();
return eff.find(e=>e.kind==='supp'&&!e.auto&&(e.foodId==='supp_zncu_quick'||e.foodId==='supp_zncu_hsn'||(e.nutrients?.zn||0)>0))
||eff.find(e=>e.kind==='supp'&&(e.nutrients?.zn||0)>0);
}
// El zinc solo se ofrece si en la semana falta y la cápsula lleva más zinc por cobre de lo que ya hay.
function zncuHelps(t,c,dt=date){const {v,zone}=ratioInfo('zncu',t,dt);return v!=null&&v<zone[0]&&!(c.cu>0&&c.zn/c.cu<=v);}
function ratioHead(i){
if(i.key==='ca')return 'Falta calcio';
if(i.key==='pufa')return 'Sobra PUFA';
if(i.key==='c')return 'Faltan hidratos';
const hi=i.v>i.zone[1];
return i.key==='ad'?hi?'Falta vitamina D':'Falta vitamina A':hi?'Falta cobre':'Falta zinc';
}
function ratioGauge(i){
const at=v=>Math.max(0,Math.min(100,(v-i.min)/(i.max-i.min)*100)),[z0,z1]=i.zone.map(at),near=(i.near||ratioZones(i).near);
const xy=(p,r)=>{const w=Math.PI*(1-p/100);return [(30+r*Math.cos(w)).toFixed(1),(31-r*Math.sin(w)).toFixed(1)];};
const arc=(c,p,q)=>'<path class="'+c+'" d="M7 31A23 23 0 0 1 53 31" pathLength="100"'+(q==null?'':' stroke-dasharray="0 '+p.toFixed(1)+' '+(q-p).toFixed(1)+' 200"')+'/>';
const dot=(c,p,r)=>{const [x,y]=xy(p,23);return '<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';};
// La zona aceptable va pegada a la buena, con un hueco fino entre las dos.
let h=arc('eq-t')+near.map(([p,q])=>{p=at(p);q=at(q);return arc('eq-n',p>=z1?p+1.6:p,p>=z1?q:q-1.6);}).join('')+arc('eq-z',z0,z1);
h+=[z0,z1].filter(p=>p===0||p===100).map(p=>dot('eq-c',p,3)).join('');
if(i.v!=null)h+=dot('eq-d',at(i.v),5.4)+'<text class="eq-v" x="30" y="40">'+fmt(i.v,i.v>=100?0:i.key==='ca'?2:1)+'</text>';
return '<svg viewBox="0 0 60 43" aria-hidden="true">'+h+'</svg>';
}
function ratioShort(i,tone){
const bad=tone==='near'||tone==='warn',hi=i.v>i.zone[1];
const n={ca:'Calcio',pufa:'PUFA',c:'Hidratos',ad:!bad?'A y D':hi?'Vit. D':'Vit. A',zncu:bad&&hi?'Cobre':'Zinc'}[i.key];
const low=i.key==='pufa'?'De más':i.key==='c'?'Faltan':'Falta';
return [n,{ok:'Bien',near:i.key==='pufa'?'Al límite':'Casi',warn:low,soon:'Pronto',none:'Sin datos'}[tone]];
}
const ratioAmt=(i,t)=>(ratioNeed(i,t).amt.match(/Faltan un[oa]s ([\d.,]+ \S+?)(?= de |;|\.|$)/)||['',''])[1];
// Con poca comida apuntada hoy, lo que aún puede completarse no se da por malo («soon»).
function ratioTones(t=totals()){
const early=date===localDate()&&t.all.kcal<dayGoal().kcal*.3,waits=['ca','c'];
return {early,all:['ca','pufa','c','ad','zncu'].map(k=>{
const i=ratioInfo(k,t),r=ratioTone(i);
return {k,i,tone:early&&(waits.includes(k)||i.wk?.days<2)&&(r==='warn'||r==='near')?'soon':r};
})};
}
// Lo primero que mirar: lo que falla, lo que casi está o, si todo va bien, el calcio.
const ratioTop=all=>all.find(x=>x.tone==='warn')||all.find(x=>x.tone==='near');
function renderRatios(){
const t=totals(),zn=hasZncuSupp(),cfg=zncuSuppCfg(),mg=zn?entryValues(zn):cfg;
const znName=zn?zn.name.replace(/\s*\([^)]*\)\s*$/,'').trim()||cfg.name:cfg.name,znTxt=(zn?'✓ ':'+ ')+esc(znName)+' ('+zncuDoseLabel(mg.zn||cfg.zn,mg.cu||0)+')';
const {early,all}=ratioTones(t);
const top=ratioTop(all);
let h=all.map(({k,i,tone})=>{
const [n,st]=ratioShort(i,tone),goal=ratioZones(i).goal;
return '<button class="eq '+tone+'" type="button" data-ratio-key="'+k+'" aria-label="'+esc(i.name)+': '+esc(i.label)+'. '+esc(i.say)+'"><b>'+n+'</b>'+ratioGauge(i)+'<small class="eq-g">'+goal+'</small><small>'+st+'</small></button>';
}).join('');
if(top){
const {k,i}=top,amt=k==='pufa'?'+'+fmt(i.v-i.zone[1],1)+' g':ratioAmt(i,t);
h+='<button class="eq-tip '+top.tone+'" type="button" data-ratio-key="'+k+'"><b>'+ratioHead(i)+'</b><strong>'+esc(amt)+'</strong><span>Cómo corregirlo</span></button>';
}
if(zn||!early&&zncuHelps(t,cfg))h+='<button type="button" class="rg-supp-btn'+(zn?' on':'')+'" data-zncu-supp="1">'+znTxt+'</button>';
$('ratio-summary').innerHTML=h;
$('ratio-count').textContent=early&&all.some(x=>x.tone==='soon'||x.tone==='none')?'Aún es pronto':all.filter(x=>x.tone==='ok').length+' de 5 bien';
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
if(!d.ratioGoals17)d.ratioGoals17={cap:state.profile.cap??1,pufa:state.profile.pufa};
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
const last=Number(prefs.get(BACKUP_KEY))||0,snooze=Number(prefs.get(SNOOZE_KEY))||0,now=Date.now(),days=last?Math.floor((now-last)/864e5):null;
if(now<snooze||(days!==null&&days<7)){box.hidden=true;return;}
const hasData=Object.values(state.days||{}).some(d=>(d.entries||[]).some(x=>x.kind==='food'));
box.hidden=!hasData;
if(hasData)$('bp-backup-txt').textContent=days===null?'Aún no has guardado ninguna copia. Tus registros solo viven en este navegador.':'Última copia hace '+days+' días.';
}
function syncDayComplete(){const c=!!day().complete;$('day-complete').textContent=c?'Día completo':'Marcar día completo';$('day-complete').setAttribute('aria-pressed',String(c));}
function drawMeals(){
const a=foodEntries(date),y=foodEntries(shift(date,-1)),groups=[...new Set(['Desayuno','Media mañana','Comida','Merienda','Cena','Recena',...a.map(e=>e.meal)])],total=fastMacros(a).kcal||0;
const box=$('bp-meals');
box.innerHTML=groups.map(g=>{
const rows=a.filter(e=>e.meal===g),q=esc(g);
if(!rows.length)return '<div class="bp-meal empty"><button type="button" data-meal-add="'+q+'" aria-label="Añadir a '+q+'">'+mealMark(g)+'<b>'+q+'</b><small class="add">+ Añadir</small></button>'+(y.some(e=>e.meal===g)?'<button class="yesterday" type="button" data-yesterday="'+q+'">Igual que ayer</button>':'')+'</div>';
const n=fastMacros(rows),parts=[['c',4],['p',4],['f',9]].map(([k,x])=>'<b style="flex:'+(n[k]||0)*x+';background:var(--m-'+k+')"></b>').join('');
return '<button class="bp-meal" type="button" data-meal-card="'+q+'">'+mealMark(g)+'<b>'+q+'</b><i class="bp-track"><i style="width:'+Math.min(100,total?100*n.kcal/total:0)+'%">'+parts+'</i></i><strong>'+fmt(n.kcal)+' <small>kcal</small></strong></button>';
}).join('');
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
let _rSig={},_foodsRef=null,_daysRef=null,_paintAt=0;
function resetRenderSigs(keepInit){_rSig=keepInit&&_rSig.init?{init:true}:{};}
// Al abrir, index.html ya ha puesto el dibujo de la última vez (saveSnap). Si nada ha cambiado, no se repite.
function useSnap(hSig,tSig){
const p=window.__snap;window.__snap=null;
if(!p||LANG!=='es'||p.u!==state.updated||p.r!==new Date().getHours()||p.hs!==hSig||p.ts!==tSig)return;
_rSig.header=hSig;_rSig.today=tSig;
$('date').value=date;if($('bp-prof-pill'))$('bp-prof-pill').textContent=activeProfileName();
syncThemeUI();syncLogoTheme();renderBio();
}
function render(){
rollCache=new Map();usageCache=new Map();if(!_skipFullInv)invalidateCalcCaches();invalidateScrollGeo();lastStateSnap=null;dayTotalsCache=totals();
const isFirst=!_rSig.init,dirtyRoots=[];
try{
applySexOpt(getSex());
const d=day(),t=dayTotalsCache,g=dayGoal(),pf=state.profile,al=t.all;
const profSig=[LANG,activeProfileName(),getSex(),pf.weight,pf.height,pf.age,pf.pufa,pf.cap,state.targetMode,JSON.stringify(state.macroGoals),JSON.stringify(state.v54),state.plan.map(p=>[p.id,p.dose,p.value,p.days,p.enabled?1:0]).join(';'),Object.keys(state.foods).length,state.favorites22?.length||0,state.aiNotes||'',Object.keys(state.days).length,state.workouts18?.length||0].join('|');
const daySig=[date,LANG,d.entries.length,al.kcal.toFixed(1),al.p.toFixed(1),al.c.toFixed(1),al.f.toFixed(1),al.ca.toFixed(1),al.fe.toFixed(2),al.mg.toFixed(1),al.vitA.toFixed(1),al.vitC.toFixed(1),al.vitD.toFixed(2),al.zn.toFixed(2),al.cu.toFixed(3),t.supp.kcal.toFixed(1),JSON.stringify(d.macroGoals||null),JSON.stringify(d.ratioGoals17||null),JSON.stringify(d.bio||null),d.dayType||'',d.entries.map(e=>e.id+':'+(e.amount??e.dose)+':'+(e.confirmed?1:0)+':'+e.meal+':'+(e.time||'')).join(',')].join('|');
if(_daysRef!==state.days){_daysRef=state.days;_rSig.header='';}
const hSig=date+'|'+localDate()+'|'+profSig+'|'+g.kcal+'|'+(d.dayType||''),tSig=daySig+'|'+profSig+'|'+coachOpen+'|'+coachAI.text;
_paintAt=performance.now();
if(isFirst)useSnap(hSig,tSig);
if(_rSig.header!==hSig){_rSig.header=hSig;renderHeader();dirtyRoots.push(document.querySelector('.header-bar'));}
else if(_rSig.today!==tSig)paintDayRing();
if(_rSig.today!==tSig){_rSig.today=tSig;renderToday();drawMeals();dirtyRoots.push($('view-today'));}
syncDayComplete();
if(!extraReady)Object.assign(lazyDirty,{presets:true,log:true,micros:true,supps:true,settings:true,foods:true,weekly:true,gym:true});
else{
const syncV=(k,v,sig,fn,rts)=>{if(_rSig[k]===sig)return;_rSig[k]=sig;if(view===v){lazyDirty[k]=false;fn();dirtyRoots.push(...rts);}else lazyDirty[k]=true;};
syncV('presets','add',profSig+'|'+daySig+'|'+$('whey')?.value,renderPresets,[$('preset-area')]);
syncV('log','log',daySig,renderLog,[$('view-log')]);
syncV('micros','micros',daySig+'|'+profSig+'|'+d.complete+'|'+microFilter+'|'+($('micro-mode')?.value||'')+'|'+JSON.stringify(state.targets)+'|'+JSON.stringify(d.microTargets17||null),renderMicros,[$('view-micros')]);
syncV('supps','supplements',daySig+'|'+state.plan.map(p=>p.id+':'+p.dose+':'+p.enabled+':'+p.meal).join(','),renderSupps,[$('view-supplements')]);
if(!document.activeElement||!$('view-settings').contains(document.activeElement))syncV('settings','settings',profSig+'|'+daySig,renderSettings,[$('view-settings')]);
lazyDirty.weekly=lazyDirty.gym=true;
if(_foodsRef!==state.foods){_foodsRef=state.foods;_rSig.foods='';}
syncV('foods','add',LANG+'|'+Object.keys(state.foods).length+'|'+($('foods-q')?.value||'')+'|'+foodsFilter+'|'+(state.favorites22?.length||0)+'|'+Object.keys(state.days).length+'|'+daySig,()=>{drawQuickFoods();renderFoods();},[$('bp-fast'),$('foods-card')]);
}
drawBackupReminder();
if(extraReady){syncAddTools();syncGluco();}
if($('undo-log'))$('undo-log').disabled=!undoStack.length;
$('bp-undo').hidden=!undoStack.length;
storageStatus();
if(isFirst){_rSig.init=true;if(extraReady)decimalInputs();}
else for(const rt of dirtyRoots)if(rt)decimalInputs(rt);
if(extraReady)scheduleLazyRender();
if(LANG==='en'&&typeof trTree==='function'){
trBusy=true;
try{
const roots=[...(isFirst&&(extraReady?[document.body]:document.querySelectorAll('.header-bar,#day-strip,#view-today,.bottom-nav,#date-pill'))||dirtyRoots)];
roots.forEach(trTree);flushTr(roots);
}finally{trBusy=false;}
}
if(ready&&extraReady&&!_skipFullInv)scheduleSnapRefresh();
}finally{dayTotalsCache=null;}
}
let mealTouched=false;
function mealByHour(h=new Date().getHours()){
const f=foodEntries(date),has=m=>f.some(e=>e.meal===m);
// De noche, con la cena apuntada hace más de una hora, lo siguiente es la recena. Pasadas las doce, la cena es la de ayer.
if(h<5||h>=21){const c=foodEntries(h<5&&date===localDate()?shift(date,-1):date).filter(e=>e.meal==='Cena').map(e=>parseInt(e.id.slice(0,8),36)||0);if(has('Recena')||(c.length&&Date.now()-Math.max(...c)>36e5))return 'Recena';}
if(h<5)return 'Cena';
if(h>=10&&h<13&&has('Desayuno')&&!has('Comida'))return 'Media mañana';
return h<11?'Desayuno':h<16?'Comida':h<20?'Merienda':'Cena';
}
function getSex(s=state){return s?.profile?.sex==='female'?'female':'male';}
function isFemale(s=state){return getSex(s)==='female';}
function sexBadge(sex){return '<span class="bp-sex-badge'+(sex==='female'?' female':'')+'">'+(sex==='female'?'♀ Mujer':'♂ Hombre')+'</span>';}
let OPT_BASE=null,_optSex='male';
const OPT_FEMALE={
vitA:{ref:'Peat: la vitamina A se opone al estrógeno («Nutrition for Women») y, con la tiroides y el colesterol, hace falta para fabricar las hormonas protectoras. Referencia Peat: unas 5.000–10.000 UI al día (1.500–3.000 µg) de retinol si la tiroides va bien (precaución en el embarazo). El caroteno de las verduras no se cuenta. Cuenta la media de 7 días.'},
vitE:{ref:'Peat: la vitamina E actúa como antagonista del estrógeno (artículo «Vitamin E: Estrogen antagonist, energy promoter, and anti-inflammatory») y su falta provoca calambres («Nutrition for Women»). Cuenta la media de 7 días.'},
b2:{kind:'min',src:'of',ref:'En un estudio del Nurses\' Health Study (citado en WikiPeatia), las mujeres con más riboflavina (B2) en la dieta tuvieron un 35 % menos de síndrome premenstrual. Fuentes: leche, huevos e hígado.'},
ca:{ref:'Peat («From PMS to Menopause», capítulo de osteoporosis): la leche y el calcio frenan la PTH y protegen el hueso; él los prefería a la terapia de estrógenos. Unos 2.000 mg al día, con al menos tanto calcio como fósforo.'},
mg:{src:'din',ref:'Peat («Nutrition for Women»): el magnesio mantiene el ATP y puede cortar los calambres menstruales; la sal ayuda a retenerlo. Peat/Dinkov: unos 400 mg al día desde comida si la tiroides va bien.'},
na:{ref:'Peat («Nutrition for Women»): no restringir la sal. Con exceso de estrógeno se retiene agua, y un poco más de sodio suele mejorar el edema premenstrual y el insomnio. Es una referencia, no un mínimo obligatorio.'},
fe:{kind:'max',hi:'goal',src:'of',ref:'Oficial: 18 mg al día para mujeres con menstruación. Peat no creía que la mujer necesite más que el hombre («From PMS to Menopause», «The Dangers of Iron»): el estrógeno hace absorber y retener más hierro, así que no conviene suplementarlo sin análisis. Mejor por debajo del tope. Cuenta la media de 7 días.'},
zn:{src:'of',ref:'Oficial: 8 mg al día para mujeres. Peat: el estrógeno sube el cobre en sangre, y el zinc de ostras, carne, huevos y leche ayuda a equilibrarlo.'}
};
function applySexOpt(sex){
const s=sex==='female'?'female':'male';
if(s===_optSex)return;
if(!OPT_BASE)OPT_BASE=clone(OPT);
_optSex=s;
for(const k of Object.keys(OPT)){if(OPT_BASE[k])OPT[k]={...OPT_BASE[k]};else delete OPT[k];}
if(s==='female')for(const [k,o] of Object.entries(OPT_FEMALE))OPT[k]={...OPT[k],...o};
}
const PROT_IDS=['whey','whey_isolate','milk_protein','casein','gelatina'];
function cleanPreset(p,fb){
const o=p&&typeof p==='object'?p:fb,items=(Array.isArray(o.items)?o.items:[]).filter(it=>it&&typeof it.id==='string').slice(0,20).map(it=>({id:it.id.slice(0,100),amount:number(it.amount,.1,10000)}));
return {enabled:o.enabled!==false,title:String(o.title||fb.title).slice(0,60),meal:String(o.meal||fb.meal).slice(0,40),useWhey:o.useWhey!==false,defaultWhey:Math.max(0,Math.min(60,Number(o.defaultWhey)||0)),...(PROT_IDS.includes(o.prot)?{prot:o.prot}:{}),items};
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
function dayTrain(d){const o=state.days?.[d]?.dayType;return o?o!=='rest':isTrainDay(weekday(d));}
function dayFafOn(d){
const i=weekday(d),t=dayTrain(d);
if(t===isTrainDay(i))return dayFaf(i);
const j=profV().dayTypes.findIndex(x=>(x!=='rest')===t);
return j>=0?dayFaf(j):DAY_TYPES[t?'gym':'rest'].faf[isFemale()?'female':'male'];
}
function dayActivity(d){const i=weekday(d),t=dayTrain(d);return t===isTrainDay(i)?activityName(i):t?'Entreno':'Descanso';}
let trBusy=false,enDictPromise=null;
const trTree=r=>window._trTree?.(r);
const flushTr=r=>window._flushTr?.(r);
const trText=(s,a)=>window._trText?window._trText(s,a):null;
const trFood=s=>window._trFood?window._trFood(s):null;
function syncTrObserver(){window._syncTrObs?.();}
function loadEnDict(){
if(window._trTree)return Promise.resolve();
if(enDictPromise)return enDictPromise;
enDictPromise=new Promise(res=>{
const ok=()=>{syncTrObserver();res();};
let s=document.querySelector('script[src*="i18n-en.js"]');
if(s){if(window._trTree)return ok();s.addEventListener('load',ok);s.addEventListener('error',()=>res());setTimeout(ok,6000);}
else{s=document.createElement('script');s.src='assets/i18n-en.js?v='+APP_VERSION.slice(1);s.onload=ok;s.onerror=()=>res();document.head.appendChild(s);}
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
