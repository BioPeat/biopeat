"use strict";
// BioPeat · Datos nutricionales y tablas de referencia estáticas (USDA/BEDCA, micros y zonas óptimas).
const MICRO=[["vitA","Vitamina A","µg RAE",3000,"LIPO"],["vitD","Vitamina D","µg",100,"LIPO"],["vitE","Vitamina E","mg",15,"LIPO"],["vitK","Vitamina K","µg",120,"LIPO"],["vitC","Vitamina C","mg",90,"HIDRO"],["b1","B1 · Tiamina","mg",1.2,"HIDRO"],["b2","B2 · Riboflavina","mg",1.3,"HIDRO"],["b3","B3 · Niacina","mg",16,"HIDRO"],["b5","B5 · Pantoténico","mg",5,"HIDRO"],["b6","B6","mg",1.7,"HIDRO"],["b7","Biotina","µg",30,"HIDRO"],["b9","Folato","µg",400,"HIDRO"],["b12","B12","µg",2.4,"HIDRO"],["colina","Colina","mg",550,"HIDRO"],["ca","Calcio","mg",2000,"MIN"],["phos","Fósforo","mg",1200,"MIN"],["mg","Magnesio","mg",400,"MIN"],["k","Potasio","mg",3500,"MIN"],["na","Sodio","mg",3000,"MIN"],["fe","Hierro","mg",14,"MIN"],["zn","Zinc","mg",11,"MIN"],["cu","Cobre","mg",1.5,"MIN"],["se","Selenio","µg",150,"MIN"],["i","Yodo","µg",150,"MIN"],["mn","Manganeso","mg",2.3,"MIN"]].map(([k,name,unit,target,group])=>({k,name,unit,target,group}));
const ZERO_MICRO=Object.fromEntries(MICRO.map(m=>[m.k,0]));
const AZUCAR_N={kcal:387,p:0,c:100,f:0,pufa:0,satFat:0,monoFat:0,...ZERO_MICRO};
const REF_COLS=["kcal","p","c","f","pufa","satFat","monoFat","fiber","sugars","vitA","retinol","vitD","vitE","vitK","vitC","b1","b2","b3","b5","b6","b7","b9","b12","colina","ca","phos","mg","k","na","fe","zn","cu","se","i","mn"];
const REF_W=[" de ","queso","pollo","cocido","leche","natural","aceite","ternera","cerdo","atún","atun","huevo","patata","arroz","fresco","blanco"];
const REF_META=`!4_entera|Leche entera|ml|250|~;!4;milk;whole milk;full fat milk;vaso!0!4;glass of milk;cafe con !4;capuchino;cortado;latte;cappuccino;flat white;coffee with milk
!4_semi|Leche semidesnatada|ml|250|~;^;semi skimmed milk
!4_desnatada|Leche desnatada|ml|250|~;skim milk
!4_cabra|Leche!0cabra|ml|250|^;~;goat milk
yogur_!5|Yogur !5 entero||125|~;yogur entero;yogurt;yogur;plain yogurt;plain yoghurt;yoghurt
yogur_griego|Yogur griego !5||125|~;griego;greek yogurt
kefir|Kéfir !5|ml|200|@;kéfir
skyr|Skyr / yogur proteico 0 %||150|@;yogur proteico;yogurt proteico
!1_!e|Queso !e / Burgos||100|~;!1!0burgos;burgos;quark;fresh cheese
re!1n|Requesón / ricotta||100|@;requesón;ricotta;cottage;cottage cheese;curd
!1_manchego|Queso curado / manchego||30|!1 curado;manchego;~;!1 semicurado;!1 oveja;!1;cheese;aged cheese
parmigiano|Parmigiano / parmesano||20|@;parmesano;grana padano;parmesan;parmesan cheese
mozzarella|Mozzarella||50|@;!1 mozzarella;mozzarella cheese
cheddar|Queso cheddar / emmental||30|@;emmental;gruyere;gouda;!1 lonchas;!1 en lonchas;cheddar cheese
!1_crema|Queso crema / untar||30|~;philadelphia;!1!0untar;cream cheese
nata|Nata líquida (35 % MG)|ml|30|@;crema!0!4;heavy cream;nata montada
helado_vainilla|Helado!0vainilla / lácteo||100|helado;~;ice cream
whey|Proteína whey (polvo)||30|@;proteina whey;suero!0!4;proteina en polvo;whey protein;whey powder
!7_magra|Carne magra!0!7||150|~;!7;solomillo;filete!0!7;vaca;bistec;carne picada magra;beef;lean beef;sirloin;steak;minced beef;ground beef
!7_grasa|Ternera corte graso / entrecot||200|entrecot;chuleton;costilla !7;carne picada;hamburguesa casera;ribeye;rib-eye;entrecote;beef ribs
!2_pechuga|Pechuga!0!2 cocinada||150|pechuga!0!2;pechuga !2;!2 plancha;!2 !3;chicken breast
!2_muslo|Muslo / contramuslo!0!2||140|muslo!0!2;contramuslo;!2 asado;!2;chicken;chicken thigh;hamburguesa!0!2;chicken burger
pavo_pechuga|Pechuga!0pavo cocinada||150|pechuga!0pavo;pavo;pavo plancha;turkey;turkey breast;hamburguesa!0pavo;turkey burger
!8_lomo|Lomo!0!8 cocinado||150|lomo!0!8;cinta!0lomo;solomillo!0!8;pork loin;pork steak
!8_graso|Cerdo corte graso (secreto/costilla)||150|secreto;presa;costilla!0!8;panceta;!8;pork;costillas!0!8;pork ribs
jamon_serrano|Jamón serrano / ibérico||30|~;jamon iberico;jamon curado;prosciutto
jamon_york|Jamón !3 / pechuga pavo fiambre||30|~;jamon !3;fiambre!0pavo;pechuga!0pavo fiambre;ham;cooked ham
bacon|Bacon / panceta curada||30|@;beicon;tocineta
chorizo|Chorizo / fuet / salchichón||30|@;fuet;salchichon;embutido
cordero|Cordero asado / chuleta||150|@;chuletas!0cordero;lamb
higado_!7|Hígado!0!7||100|*;~;higado;liver;beef liver
higado_!2|Hígado!0!2||100|*;higaditos;chicken liver
caldo_huesos|Caldo!0huesos / carne|ml|250|caldo!0huesos;caldo!0carne;caldo casero;bone broth
gelatina|Gelatina neutra en polvo||10|@;gelatina neutra;gelatin;colageno;collagen
hamburguesa_!7|Hamburguesa!0!7 (sin pan)||130|hamburguesa;burger;carne hamburguesa;cheeseburger;cheese burger;hamburger
salchicha_!8|Salchicha fresca / frankfurt||60|salchicha;frankfurt;hot dog
salmon|Salmón cocinado||150|@;salmón;salmon steak
!a_!e|Atún rojo / bonito cocinado||150|~;bonito;!a plancha;tuna;!a;tuna steak
!a_lata_agua|Atún claro al !5 (escurrido)||56|!a al !5;!a !5;!a en agua;!a lata;canned tuna;tuna in water
!a_lata_!6|Atún en !6 (escurrido)||56|!a en !6;!a !6 oliva;!a !6;!a en !6!0oliva;tuna in oil;tuna in olive oil
sardinas|Sardinas (frescas o en lata)||85|@;sardina;sardinas en lata;sardines;sardine;anchovies;anchovy
caballa|Caballa cocinada||150|@;verdel;mackerel
boquerones|Boquerones / anchoas !es||100|@;anchoas;boqueron
trucha|Trucha cocinada||150|@;trout
merluza|Merluza cocinada||150|@;pescadilla;hake
bacalao|Bacalao cocinado||150|@;cod
dorada|Dorada / lubina cocinada||150|@;lubina;besugo;rape;pescado !f;sea bream;sea bass;white fish
lubina|Lenguado / gallo cocinado||150|lenguado;gallo;halibut
gambas|Gambas / langostinos !3s||100|@;langostinos;camaron;shrimp;shrimps;prawns;prawn
mejillones|Mejillones !3s||100|@;mejillon;mussels;mussel
almejas|Almejas / berberechos !3s||100|@;berberechos;navajas;chirlas;clams;clam
ostras|Ostras (crudas o cocidas)||100|@;ostra;oysters;oyster
calamar|Calamar / sepia a la plancha||120|@;sepia;chipirones;poton;squid
pulpo|Pulpo !3||120|@;octopus
!b_entero|Huevo entero !3 / plancha||55|!b;!bs;!b !3;!b duro;!b a la plancha;tortilla francesa;egg;eggs;boiled egg;omelette;omelet;!bs revueltos;scrambled eggs
!b_frito|Huevo frito||55|~;!bs fritos;fried egg;fried eggs
clara_!b|Clara!0!b||35|^;claras;clara;egg white;egg whites
yema_!b|Yema!0!b||17|^;yema;yemas;egg yolk;egg yolks
zumo_naranja|Zumo!0naranja !5|ml|250|zumo!0naranja;~;jugo!0naranja;orange juice;fresh orange juice;oj
naranja|Naranja||180|@;naranjas;orange;oranges
mandarina|Mandarina / clementina||80|@;mandarinas;clementina;tangerine
platano|Plátano maduro||120|@;plátano;banana;bananas
manzana|Manzana||180|@;manzanas;apple;apples;macedonia;ensalada!0frutas;ensalada!0fruta;fruit salad
pera|Pera||170|@;peras;pear;pears
fresas|Fresas / fresones||150|@;fresa;freson;strawberries;strawberry
arandanos|Arándanos / frutos rojos||100|@;arándanos;frambuesas;moras;frutos rojos;blueberries;blueberry;berries;berry
uvas|Uvas||150|@;uva;grapes;grape
sandia|Sandía||250|@;^;watermelon
melon|Melón||200|@;^;cantaloupe
melocoton|Melocotón / nectarina / paraguayo||150|@;melocotón;nectarina;paraguayo;albaricoque;peach;melocotones;peaches;apricot;nectarine
kiwi|Kiwi||80|@;kiwis
pina|Piña !5||150|@;piña;pineapple
mango|Mango||200|@;mangos
cerezas|Cerezas||120|@;cereza;cherries;cherry
datiles|Dátiles (sin hueso)||25|@;dátiles;datil;dates;date
pasas|Uvas pasas / orejones||30|@;uvas pasas;orejones;raisins;raisin
higos|Higos !es / brevas||60|@;brevas;higo;figs;fig
aguacate|Aguacate||140|@;guacamole;avocado
aceitunas|Aceitunas / olivas||30|@;olivas;olives;olive
!c_cocida|Patata cocida (sin piel)||200|~;!c hervida;!c;!cs;pure!0!c;potato;potatoes;boiled potato;boiled potatoes;mashed potato;ensalada!0!c;ensaladilla;ensaladilla rusa;potato salad;mashed potatoes
!c_asada|Patata al horno / asada||200|~;!c al horno;baked potato;!cs asadas;!cs al horno;roast potato;roasted potato;roast potatoes;roasted potatoes;baked potatoes
!c_frita|Patatas fritas||150|^;~;french fries;fries;chips
boniato|Boniato / batata cocida||200|@;batata;camote;sweet potato
!d_!f|Arroz !f !3||180|~;!d !3;!d;white rice;rice;cooked rice;ensalada!0!d;rice salad
!d_integral|Arroz integral !3||180|~;brown rice
pasta_cocida|Pasta cocida (espagueti/macarrón)||200|pasta;espaguetis;macarrones;tallarines;fideos;~;spaghetti;ensalada!0pasta;pasta salad;noodles;macaroni
avena|Copos!0avena (en seco)||50|@;copos!0avena;porridge;oats;oat;oatmeal
pan_!f|Pan !f / barra / baguette||60|~;pan;barra!0pan;baguette;tostada;tostadas;bocadillo;bread;white bread;toast;sandwich
pan_integral|Pan integral||60|~;tostada integral;whole wheat bread
pan_molde|Pan!0molde / brioche||30|pan!0molde;~;bimbo;brioche
tortilla_trigo|Tortilla!0trigo (wrap / fajita)||45|tortilla!0trigo;wrap;fajita
tortilla_maiz|Tortilla!0maíz / nachos||30|tortilla!0maiz;tacos;tortita!0maiz;tortitas!0!d
quinoa|Quinoa cocida||160|@;quinua
cuscus|Cuscús !3||180|@;cuscús;couscous
lentejas_cocidas|Lentejas cocidas||200|lentejas;~;lentejas estofadas;lentils;lentil salad;lentil
garbanzos_!3s|Garbanzos !3s||200|garbanzos;~;!3;chickpeas;chickpea salad;chickpea
alubias_cocidas|Alubias / judías blancas cocidas||200|alubias;judias blancas;fabada;frijoles;beans;bean
guisantes|Guisantes !3s||120|@;peas;pea
judias_verdes|Judías verdes cocidas||150|~;judías verdes;green beans;green bean
hummus|Hummus||60|@;humus
tofu|Tofu firme||150|@
zanahoria|Zanahoria (cruda o ensalada)||100|@;ensalada zanahoria;zanahorias;carrot;carrots
tomate|Tomate !5||150|@;tomates;^;tomato;tomatoes
tomate_frito|Tomate frito / salsa!0tomate||60|~;salsa!0tomate;salsa tomate
gazpacho|Gazpacho / salmorejo|ml|250|@;salmorejo
lechuga|Lechuga / ensalada verde||80|@;ensalada;canonigos;rucula;escarola;lettuce;salad;canonigo;greens;arugula
espinacas|Espinacas cocidas / salteadas||150|@;espinaca;spinach
brocoli|Brócoli !3||150|@;brócoli;broccoli
coliflor|Coliflor cocida||150|@;cauliflower
calabacin|Calabacín !3 / plancha||150|@;calabacín;zucchini;calabacines;courgette
pimiento|Pimiento rojo / verde||100|@;pimiento rojo;pimiento verde;pimientos;bell pepper;peppers;red pepper;green pepper
cebolla|Cebolla (cruda o pochada)||80|@;onion;cebollas;onions
champinones|Champiñones / setas cocinados||100|@;champiñones;setas;hongos;mushrooms;mushroom
pepino|Pepino||120|@;cucumber
berenjena|Berenjena cocinada||150|@;eggplant;berenjenas;aubergine
esparragos|Espárragos !3s||120|@;espárragos;asparagus;esparrago
calabaza|Calabaza cocida||150|@;pumpkin
maiz_dulce|Maíz dulce !3||100|maiz;maíz;~;sweet corn
!6_oliva|Aceite!0oliva virgen extra|ml|10|!6!0oliva;aove;~;olive oil
!6_coco|Aceite!0coco||10|^;manteca!0coco;coconut oil
!6_girasol|Aceite!0girasol / semillas|ml|10|!6!0girasol;!6 vegetal;!6!0semillas;sunflower oil;vegetable oil;seed oil
mantequilla|Mantequilla||10|@;butter
ghee|Ghee / mantequilla clarificada||10|@;mantequilla clarificada
mayonesa|Mayonesa||15|@;mahonesa;mayo
alioli|Alioli||15|@;ajo!6
nueces|Nueces||30|@;nuez;walnuts;walnut
almendras|Almendras||30|@;almendra;almonds;almond
cacahuetes|Cacahuetes||30|@;mani;peanuts;peanut
crema_cacahuete|Crema!0cacahuete||20|^;mantequilla!0cacahuete;peanut butter
pistachos|Pistachos||30|@;pistacho;pistachios;pistachio
avellanas|Avellanas||30|@;avellana;hazelnuts;hazelnut
anacardos|Anacardos||30|@;cashews;cashew
azucar_!f|Azúcar !f||10|~;azucar;sugar;white sugar
miel|Miel||20|@;honey
chocolate_negro|Chocolate negro (>70 %)||25|~;chocolate puro;dark chocolate
chocolate_!4|Chocolate con !4||25|^;chocolate;milk chocolate
cacao_puro|Cacao puro en polvo (sin azúcar)||10|~;cacao en polvo;cacao valor;cocoa powder;cocoa
cacao_soluble|Cacao soluble / ColaCao / Nesquik||15|colacao;cola cao;nesquik;~
mermelada|Mermelada||20|@;confitura;jam
galletas|Galletas tipo María / desayuno||30|@;galleta maria;galletas maria;cookies;cookie
croissant|Croissant / bollería||60|@;cruasan;magdalena;bollo
gominolas|Gominolas / caramelos||30|@;haribo;caramelos;chuches;gummies
cafe_solo|Café solo / espresso / americano|ml|100|cafe;café;~;espresso;americano;coffee
cerveza|Cerveza|ml|330|@;caña;beer
vino|Vino tinto / !f|ml|150|@;vino tinto;vino !f;wine
tortilla_!c|Tortilla!0!cs casera||180|tortilla!0!c;tortilla!0!cs;tortilla espanola;spanish omelette;potato omelette
croquetas|Croquetas caseras||120|@;croqueta
paella_mixta|Paella mixta (!d, !2/marisco)||300|paella;!d con !2;!d con marisco
pizza_margarita|Pizza margarita / !1||250|pizza;~;pizza !1
salsa_soja|Salsa!0soja|ml|15|^;soja;soy sauce`;
const REF_B64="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";
const REF_EXP="01112221100121122222102100000222103";
// v143: leche y kéfir sin la vitamina D que se añade en EE. UU. (en España no la llevan). Ostras: USDA, «oyster, Pacific, raw», que es la que
// se cría aquí; antes mezclaba el zinc y el calcio de la especie americana con el resto de esta.
const REF_PT=[41,21,1.5,45,3,0.86,50,21,28.8,96,3,0.35,121,1,0.85,121,2,0.06,121,8,0.06,146,11,0.15,0,11,0.1,1,11,0.05,2,11,0,6,11,0.1,
51,5,0.51,51,6,0.36,51,9,81,51,10,81,51,11,0,51,14,8,51,15,0.07,51,16,0.23,51,19,0.05,51,24,8,51,28,106,51,30,16.6,51,34,0.64];
const REF_RAW=(()=>{const sc=[...REF_EXP].map(e=>10**+e),raw=atob(REF_B64),n=REF_COLS.length,rows=REF_META.replace(/!([0-9a-f])/g,(_,i)=>REF_W[parseInt(i,16)]).split("\n"),nf=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");let p=0;const out=rows.map(line=>{const [id,name,u,pc,al]=line.split("|"),idSp=id.replace(/_/g," "),nmL=name.toLowerCase(),nmN=nf(name),vals=new Array(n);for(let i=0;i<n;i++){let v=0,sh=0,b;do{b=raw.charCodeAt(p++);v|=(b&127)<<sh;sh+=7;}while(b&128);vals[i]=v/sc[i];}return[id,name,u||"g",+pc,al.split(";").map(a=>a==="@"?id:a==="~"?idSp:a==="^"?nmL:a==="*"?nmN:a),vals];});for(let i=0;i<REF_PT.length;i+=3)out[REF_PT[i]][5][REF_PT[i+1]]=REF_PT[i+2];return out;})();
const _RM=Object.fromEntries(REF_RAW.map(r=>[r[0],r[5]]));
const _pick=(vals,keys,patch)=>{const o={};for(const k of keys)o[k]=patch&&k in patch?patch[k]:vals[REF_COLS.indexOf(k)];return o;};
const _FK=["kcal","p","c","f","pufa","vitA","vitD","vitE","vitK","vitC","b1","b2","b3","b5","b6","b7","b9","b12","colina","ca","phos","mg","k","na","fe","zn","cu","se","i","mn","satFat","monoFat"];
const _SRC=["Base original aportada por el usuario; composición estimada sin etiqueta verificada.","Azúcar refinado: sin vitaminas ni minerales relevantes (USDA).","USDA FoodData Central, valores de referencia por 100 g. Revisa tu etiqueta."];
const USDA_N=Object.fromEntries([["miel","miel",0,[7,8,10,20,33]],["mantequilla_real","mantequilla",{"satFat":54.5,"monoFat":23.6},[7,8,10,20,33]],["aceite_coco","aceite_coco",{"satFat":89.5,"monoFat":7.9},[7,8,10,20,33]],["gelatina","gelatina",0,0,[0,1,2,3,4,9,11,12,13,14,15,16,17,19,21,22,23,24,25,26,27,28,29,30,31,32,34,5,6]],["higado","higado_ternera",{"na":280},0,[0,1,2,3,4,10,9,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,5,6]],["merluza","merluza",{"na":310},[7,8,10]],["gambas","gambas",{"na":380},[7,8,10]]].map(([id,rid,patch,omit,ks])=>[id,_pick(_RM[rid],ks?ks.map(i=>REF_COLS[i]):REF_COLS.filter((_,i)=>!omit.includes(i)),patch)]));
// Proteínas en polvo, por 100 g. Calorías, macros y sodio (sal / 2,5): etiqueta de HSN, leída el 2026-12-24. La marca no publica minerales: salen
// de análisis del mismo ingrediente, siempre calcio y fósforo de la misma tabla para no torcer su equilibrio. Lo que nadie da medido va estimado y dicho aquí abajo.
// whey: Milk Specialties WPC80 (PIN 104151) · whey_isolate: Milk Specialties WPI90 (PIN 104384) · casein: Idaho Milk IdaPro Micellar Casein ·
// milk_protein: USDEC, Reference Manual for U.S. Milk Powders, tabla 7 (MPI, media de 4 muestras); vitamina A y hierro, Idaho Milk IdaPro MPI-90.
// Zinc, cobre, manganeso, selenio, vitaminas A, B, C y E de las dos whey (y hierro del aislado): AFCD (FSANZ, Australia) F007493, análisis de
// 4 botes sin enriquecer. Yodo de las whey: Alpenpower (Austria), 24 µg; el australiano (240) no vale para leche europea.
// Zinc y yodo de la caseína: Alpenpower, caseína micelar.
// ESTIMADO (nadie lo publica medido), siempre desde datos medidos:
// - Selenio de la caseína: leche española, 15 µg/l; la mitad va en la caseína (26 g/l) → 28. Aislado de leche: 80 % caseína + 20 % suero → 36
//   (la tabla 7 da 95,2, pero con leche de EE. UU., que lleva el doble). La whey australiana vale: su leche tiene 14 µg/l.
// - B12 de la caseína: la mitad de la B12 de la leche va unida a ella (Fedosov 2019) → 6.
// - B1, B2, B5, B6, B7, B9 y colina: las del suero filtrado igual, más lo que arrastra la lactosa que queda. Vitaminas A, E y K, según la grasa.
// - Cobre y manganeso de la caseína: los de la leche en polvo por gramo de proteína. PUFA y monoinsaturada: reparto de la grasa láctea.
const LABEL_SRC_HSN="Por 100 g. Calorías, macros y sodio: etiqueta de HSN. Minerales y vitaminas: análisis del mismo ingrediente o, si no hay, estimación. Si usas otra, corrígelo en Mi despensa.";
const LABEL_N={
whey:{kcal:408,p:82,c:5.8,f:6.4,satFat:4.4,monoFat:1.5,pufa:.3,sugars:5.8,fiber:0,na:228,ca:412,phos:378,mg:73,k:485,fe:1,zn:.25,cu:.054,mn:.006,
se:67,i:24,b1:.13,b2:.3,b3:.08,b5:.36,b6:.14,b7:2,b9:123,b12:4.7,colina:19,vitA:26,retinol:20,vitC:0,vitD:.2,vitE:.1,vitK:.4},
whey_isolate:{kcal:385,p:93,c:1.2,f:1,satFat:.7,monoFat:.2,pufa:.1,sugars:1.2,fiber:0,na:180,ca:396,phos:257,mg:84,k:423,fe:.49,zn:.25,cu:.054,mn:.006,
se:67,i:24,b1:.1,b2:.17,b3:0,b5:.06,b6:.11,b7:.4,b9:123,b12:4.7,colina:4,vitA:4,retinol:3,vitC:0,vitD:.1,vitE:0,vitK:.1},
milk_protein:{kcal:381,p:90,c:1.5,f:1.5,satFat:1,monoFat:.35,pufa:.05,sugars:1.5,fiber:0,na:56,ca:2053,phos:1278,mg:97.8,k:272,fe:1,zn:10.7,cu:.08,mn:.03,
se:36,i:57,b1:.1,b2:.17,b3:0,b5:.06,b6:.11,b7:.5,b9:34,b12:9.57,colina:5,vitA:12,retinol:10,vitC:0,vitD:.25,vitE:0,vitK:.1},
casein:{kcal:381,p:90,c:1.5,f:1.5,satFat:1,monoFat:.35,pufa:.05,sugars:1.5,fiber:0,na:56,ca:2050,phos:1323,mg:85.8,k:179,fe:0,zn:7,cu:.09,mn:.04,
se:28,i:65,b1:.1,b2:.17,b3:0,b5:.06,b6:.11,b7:.5,b9:12,b12:6,colina:5,vitA:12,retinol:10,vitC:0,vitD:.55,vitE:0,vitK:.1}};
const FOODS=Object.fromEntries([["leche_entera","Leche entera (ml)","ml",["leche"],0,0,"R","leche_entera"],["platano","Plátano maduro (g)","",["platano","plátano"],0,0,"R","platano",{"fe":0.3,"satFat":0.15,"monoFat":0.08}],["zumo_naranja","Zumo naranja exprimido (ml)","ml",["zumo","naranja"],0,0,"R","zumo_naranja",{"vitE":0.1,"colina":6,"satFat":0.08,"monoFat":0.08}],["azucar","Azúcar blanco / Miel (g)","",["azucar","azúcar","miel"],0,1,"R","miel",{"kcal":387,"p":0,"c":100,"colina":2,"fe":0.4,"zn":0.2}],["whey","Whey Protein (g)","",["whey","proteina"],0,0,"L"],["huevos","Huevos camperos (g)","",["huevo","huevos"],0,0,"R","huevo_entero",{"vitK":31,"na":310,"satFat":4.1,"monoFat":5.2}],["ternera","Carne magra ternera (g)","",["ternera","carne","vaca"],0,0,"R","ternera_magra",{"na":300}],["parmigiano","Queso Parmigiano Reggiano (g)","",["queso","parmigiano"],0,0,"R","parmigiano"],["patata","Patata bien cocida (g)","",["patata","patatas"],0,0,"R","patata_cocida",{"colina":14,"na":240,"fe":0.3,"satFat":0.04,"monoFat":0.02}],["arroz","Arroz blanco cocido (g)","",["arroz"],0,0,"R","arroz_blanco",{"pufa":0.06,"vitE":0,"b9":8,"na":240,"zn":0.5,"mn":0.47,"satFat":0.12,"monoFat":0.12}],["pescado","Bacalao / Merluza / Gambas (g)","",["pescado","gambas","merluza","bacalao"],0,1,"V",[85,18.5,0,0.7,0.2,12,1.1,0.6,0.1,1,0.08,0.07,2.5,0.3,0.25,2,15,1.8,80,35,203,35,380,330,0.5,1.1,0.28,38,95,0.03,0.25,0.25]],["zanahoria","Ensalada zanahoria Ray Peat (g)","",["zanahoria"],0,0,"R","zanahoria",{"b3":1,"na":260,"zn":0.2,"mn":0.14,"satFat":0.06,"monoFat":0.04}],["mantequilla","Mantequilla / Aceite coco (g)","",["mantequilla","coco"],0,1,"V",[780,0.4,0,88,1.5,550,1.5,2,15,0,0,0.02,0,0,0,0,0,0.1,18,12,12,2,12,10,0,0.1,0,1,4,0,64.5,22]],["azucar_blanco","Azúcar blanco","",["azucar","azúcar"],1,0,"AZ"],["miel","Miel","",["miel"],2,0,"U"],["merluza","Merluza","",["merluza"],2,0,"U"],["gambas","Gambas","",["gambas"],2,0,"U"],["mantequilla_real","Mantequilla","",["mantequilla"],2,0,"U"],["aceite_coco","Aceite de coco","",["aceite de coco"],2,0,"U"],["gelatina","Gelatina","",["gelatina"],2,0,"U"],["higado","Hígado de ternera","",["hígado de ternera"],2,0,"U"]].map(([id,name,u,keywords,si,leg,t,a,b])=>[id,{id,name,unit:u||"g",basis:100,nutrients:t==="L"?LABEL_N[id]:t==="AZ"?AZUCAR_N:t==="U"?USDA_N[id]:t==="R"?_pick(_RM[a],_FK,b):Object.fromEntries(_FK.map((k,i)=>[k,a[i]])),keywords,source:t==="L"?LABEL_SRC_HSN:_SRC[si],legacy:!!leg}]));
const EXTRA=[["kcal","Energía","kcal"],["p","Proteína alimentaria","g"],["c","Carbohidratos","g"],["f","Grasa total","g"],["pufa","PUFA","g"],["retinol","Vitamina A preformada","µg RAE"],["fiber","Fibra","g"],["sugars","Azúcares","g"],["freeSugar","Azúcares libres","g"],["satFat","Grasa saturada","g"],["glycine","Glicina libre","g"],["creatine","Creatina","g"],["monoFat","Grasa monoinsaturada","g"]];
const KEYS=[...EXTRA.map(x=>x[0]),...MICRO.map(x=>x.k),"benfotiamine","carot"];
const SAT_W=0.5;
const DEPOSIT=new Set(["vitA","vitD","vitE","b12","b9","se","i","cu","fe"]);
const SRC_NAME={"peat":"Peat","din":"Peat/Dinkov","foro":"Foros","of":"Oficial","app":"Referencia","tuya":"Tu meta","eu":"UE (EFSA)","us":"EE. UU. (NIH)"};
const _OP=["Cuenta la media de 7 días.","La meta parte de la cifra oficial.","Peat y Dinkov ","Tu meta es editable.","leche, huevos e hígado","vitamina ","Peat: ","Oficial: "," al día","calcio","hígado","hierro"];
const _OPT_T=`vitA|band|goal|3800|peat||^6unas 5.000–10.000 UI^8 (1.500–3.000 µg), en forma de retinol: ^a, leche, mantequilla y huevos. El caroteno de la zanahoria y otras verduras no se cuenta: él lo evitaba porque frena la tiroides, y convertirlo depende de tener buena tiroides y B12. El tope de 3.800 µg es un margen de la app; él avisaba de que 20.000 UI pueden frenar la tiroides. Precaución en el embarazo. ^0
vitD||||din||^6lo bueno en sangre ronda 50 ng/ml. Si falta sol suelen hacer falta 2.000–5.000 UI^8 (50–125 µg), pero cambia mucho de una persona a otra: mejor medirla. El sol no se apunta aquí. ^0
vitE||||of||^6frena la oxidación del PUFA y se opone al estrógeno. Prefería tocoferoles mixtos naturales y no pasar por costumbre de unas 50 UI^8 (≈33 mg); algo más si comes mucho PUFA. Dinkov usa 400 UI o más, pero en un ensayo con casi 35.000 hombres esa dosis (sintética) dio más cáncer de próstata: aquí se sigue a Peat. ^1 ^0
vitK||||of||^6sirven tanto la K1 como la K2, y entre 500 µg y 1 mg^8 está bien; 1 mg si tomas una aspirina de 325 mg. Dinkov prefiere la K2 MK-4, la que usan los tejidos; el cuerpo fabrica parte a partir de la K1. En comida: ^a, queso, huevos y col rizada bien cocida. ^1
vitC||||of||Peat prefería la de la fruta madura y el zumo de naranja, y decía que la leche y la carne llevan más de lo que dicen las tablas. Las dosis altas sueltas aumentan la absorción de ^b. ^1
b1||||of||^2destacan la tiamina (B1) para quemar bien la glucosa y bajar el ácido láctico. En pastillas, Peat decía que 10 o 20 mg suelen bastar. ^1
b2||||of||^2señalan la riboflavina (B2) como pieza esencial de la energía de la célula. Fuentes: ^4. En pastillas, Peat avisaba de que puede dar migraña. ^1
b3||||of||^2valoraban la niacinamida (B3) por frenar el exceso de grasas libres en sangre y ayudar a quemar glucosa. ^1
b6||||of||^6ayuda a usar la proteína y a bajar la prolactina. En pastillas, 10 mg^8 ya le parecía una dosis grande. ^1
b7||||of||^2citan la biotina (B7) junto a B1 y B3 para usar la glucosa. En pastillas, Peat no pasaba de 1 mg^8. Los huevos cocidos la aportan; la clara cruda la bloquea. ^1
b12||||of||^72,4 µg^8. ^6la leche y los huevos son buenas fuentes, y la B12 ayuda a convertir el caroteno en ^5A. ^0
colina||||of||^7550 mg^8 (425 mg en mujer). Fuentes: yema de huevo, ^a y leche. Peat desaconsejaba tomarla en pastillas.
ca||||peat||^6unos 2.000 mg^8. A partir de 1.500 mg ya baja la PTH, la hormona que saca ^9 del hueso. Y al menos tanto ^9 como fósforo. Con leche y queso se llega fácil.
phos|ref|||peat|1|^6el problema es que sobre fósforo frente al ^9 (no más de 2 de fósforo por cada 1 de ^9). Por eso aquí no hay meta ni «te falta»: mira el equilibrio ^9 : fósforo.
mg||||din||Peat y Dinkov: unos 400 mg^8 desde comida (leche, fruta, café, carne, queso, huevos, marisco) si la tiroides va bien. Peat lo describía como el bloqueador natural del ^9 dentro de la célula, clave para mantener el ATP. ^3
k||||of||Sin cifra de Peat. Trabaja junto al sodio en la energía celular. Fuentes habituales: zumo de naranja (unos 450 mg por vaso), fruta madura, leche y patata. ^3
na||||app|1|^6sal al gusto; la usaba para bajar la adrenalina y la aldosterona y no la restringía. La meta es una referencia, no un mínimo obligatorio.
fe|max||goal|tuya||Peat y Dinkov: el ^b libre se acumula y actúa como pro-oxidante; con poco cobre el cuerpo lo retiene en los tejidos. Café, té y lácteos junto a la comida reducen su absorción; ^5C la sube. El tope es editable; mejor por debajo. ^0
zn||||of||^6mejor de la comida: ostras, carne, huevos y leche. En pastillas no veía seguro pasar de 10 mg^8 ni tomarlo mucho tiempo, porque puede oxidar otros nutrientes en el intestino. ^1
cu||||app||^6sin dosis fija; mejor desde marisco (ostras, gambas) e ^a. Es indispensable para la enzima que usa el oxígeno en la célula y para mover el ^b. ^70,9 mg y tope de 10 mg. La meta es una referencia de la app. ^0
se|band|100|200|app||^6mejor del marisco, una o dos veces por semana. El selenio y el azúcar ayudan a pasar T4 a T3 en el ^a. ^755 µg^8 y máximo 400 µg. La zona de 100-200 µg es una referencia de la app. ^0
i|band|goal|500|peat||^6con unos 100–200 µg^8 basta, y la leche y los huevos ya lo aportan. Más de 500 µg^8 durante años sube los problemas de tiroides: de ahí el tope. ^0
mn||||of||^72,3 mg^8 (1,8 mg en mujer). ^6el exceso en pastillas se acumula, y con la comida basta: marisco, arroz, té o fruta. La leche casi no lleva.
pufa|max||goal|peat||^6las grasas poliinsaturadas se oxidan con facilidad y frenan la tiroides y la respiración celular. Es un máximo, no una meta a llenar.`;
const OPT=Object.fromEntries(_OPT_T.split("\n").map(line=>{const [k,kd,lo,hi,src,ng,ref]=line.split("|"),o={kind:kd||"min"};if(lo!=="")o.lo=lo==="goal"?"goal":+lo;if(hi!=="")o.hi=hi==="goal"?"goal":+hi;o.src=src;if(ng)o.nogap=true;o.ref=ref.replace(/\^([0-9a-f])/g,(_,i)=>_OP[parseInt(i,16)]);return[k,o];}));
const LIMIT=new Set(Object.keys(OPT).filter(k=>OPT[k].kind==="max"));
const microKind=k=>LIMIT.has(k)?"limit":DEPOSIT.has(k)?"deposit":"daily";
const DAYS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"],ACTIVITIES=["Entreno","Descanso","Entreno","Descanso","Entreno","Descanso","Descanso"];
