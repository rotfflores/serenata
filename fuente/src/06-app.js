/* ---------- la función: dedicatoria, letra tipo karaoke, cámara, puertas y estudio ---------- */
const OCASIONES=[
 {nombre:'Amor',cancion:0,tema:'Una noche de amor bajo tu balcón',copla:['Vine a pararme en tu calle','con la luna de testigo,','a decirte con guitarras','lo que callo si te miro.'],
  ideas:['Eres mi lugar favorito del mundo. Gracias por quedarte conmigo.','Si me dieran a escoger otra vez, te escogería otra vez.','Cada canción me recuerda a ti, por eso vine a cantártelas todas.']},
 {nombre:'Cumpleaños',cancion:2,tema:'Hoy se canta por tu cumpleaños',copla:['Hoy la noche se hizo fiesta','porque tú cumples un año,','y aquí estamos en tu puerta','con canciones de regalo.'],
  ideas:['Que este año te devuelva todo lo bonito que das. ¡Feliz cumpleaños!','Que no te falten risas, abrazos ni gente que te quiera de verdad.','Un año más de ti es un regalo para todos. ¡A festejar!']},
 {nombre:'Aniversario',cancion:1,tema:'Por todos los años juntos',copla:['Otro año de tu mano','y aún me tiembla la guitarra','como la primera noche','que canté bajo tu casa.'],
  ideas:['Gracias por cada año, por cada risa y por quedarte en los días difíciles.','Contigo el tiempo se pasa volando, pero cada día vale una serenata.','Otro año a tu lado y sigo eligiéndote todos los días.']},
 {nombre:'Perdón',cancion:0,tema:'Vengo a pedirte perdón cantando',copla:['Traigo el orgullo guardado','y una canción por bandera;','si me abres esa ventana','te pido perdón de veras.'],
  ideas:['Me equivoqué y lo sé. Déjame arreglarlo con hechos y con música.','Perdóname por los días en que no supe decirlo. Aquí estoy, con el corazón en la mano.','Nada vale tanto como tú. Perdón de todo corazón.']},
 {nombre:'Mamá',cancion:1,tema:'Para la mejor mamá del mundo',copla:['Madrecita, a tu ventana','llega mi voz esta noche','a darte en una canción','lo que no cabe en mil flores.'],
  ideas:['Gracias por cuidarme siempre, incluso cuando no lo noto. Te quiero más de lo que digo.','Todo lo bueno que soy empezó contigo. Gracias, mamá.','Hoy te toca a ti que te cuiden y te canten. Te quiero mucho.']},
 {nombre:'Amistad',cancion:2,tema:'Porque los amigos también cantan',copla:['No hace falta estar de novios','pa’ traerte serenata:','los amigos de a deveras','también cantan en tu cuadra.'],
  ideas:['Los amigos como tú son pocos. Gracias por estar en las buenas y en las malas.','Gracias por aguantarme y por reírte conmigo. ¡Eres de los míos!','No hacía falta ocasión, pero aquí estamos: porque eres un gran amigo.']}
];
const CIERRE=['Y si ya se van las notas','calle abajo, despacito,','que se quede en tu balcón','este cariño bonito.'];
const EJEMPLO='Aquí va tu mensaje,\ncon tus propias palabras,\npara quien más quieres.';

/* la dedicatoria viaja en el # del enlace, solo con letras, números y guiones */
const MAPA={'á':'A','é':'E','í':'I','ó':'O','ú':'U','ñ':'N',',':'C','.':'P','\n':'L','¿':'Q','?':'W','¡':'X','!':'Y',':':'D',';':'T','-':'H','"':'M',"'":'J','…':'K','(':'B',')':'G','ü':'R','♥':'V'};
const INV={};for(const k in MAPA)INV[MAPA[k]]=k;
function cod(s){
  let o='';
  for(const ch of s.normalize('NFC')){
    if(/^[a-z0-9]$/.test(ch))o+=ch;else if(ch===' ')o+='-';else if(MAPA[ch])o+=MAPA[ch];
    else{const lo=ch.toLowerCase();if(lo!==ch&&(/^[a-z]$/.test(lo)||MAPA[lo]))o+='S'+(MAPA[lo]||lo);else o+='Z'+ch.codePointAt(0).toString(36)+'Z';}
  }
  return o;
}
function dec(s){
  let o='',i=0,may=false;
  while(i<s.length){
    const c=s[i++];let ch='';
    if(c==='S'){may=true;continue;}
    if(c==='Z'){const j=s.indexOf('Z',i);if(j<0)break;try{ch=String.fromCodePoint(parseInt(s.slice(i,j),36));}catch(e){}i=j+1;}
    else if(c==='-')ch=' ';else if(INV[c])ch=INV[c];else if(/[a-z0-9]/.test(c))ch=c;
    o+=may?ch.toUpperCase():ch;may=false;
  }
  return o.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,'');
}
const acota=(n,max)=>Math.min(max,Math.max(0,n|0));
function limpiar(d){return {para:(d.para||'').replace(/\s+/g,' ').trim().slice(0,30),de:(d.de||'').replace(/\s+/g,' ').trim().slice(0,30),msg:(d.msg||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim().slice(0,220).trim(),o:acota(d.o,OCASIONES.length-1),c:acota(d.c,CANCIONES.length-1),carta:(d.carta||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,600).trim()};}
/* la carta del final va en un sexto tramo opcional: los enlaces sin carta siguen igual */
const aCodigo=d=>'s-'+d.c+d.o+'F'+cod(d.para)+'F'+cod(d.de)+'F'+cod(d.msg)+(d.carta?'F'+cod(d.carta):'');
function deCodigo(h){const m=/^s-(\d)(\d)F([^F]*)F([^F]*)F([^F]*)(?:F([^F]*))?$/.exec(h||'');return m?limpiar({c:+m[1],o:+m[2],para:dec(m[3]),de:dec(m[4]),msg:dec(m[5]),carta:dec(m[6]||'')}):null;}

const app=$('#app'),elL=$('#letra'),svgEl=$('#svg'),mundo=$('#mundo'),puertas=$('#puertas');
let datos=limpiar({}),demo=true,arr=null,cancion=null,corriendo=false,terminado=false,abierto=false,modo=null,plan=[],iPlan=0,iVis=0,flores=0,hashPropio='',vuelta='invita',eligioCancion=false,kar=null,reloj=0,niv=0,zoom=1,muestraId=-1,tMuestra=0,ultimoToque=-99;
const fr=new Float32Array(32);

function estado(e){
  app.dataset.estado=e;
  const abre=e==='canta'||e==='fin'||e==='crear'||e==='listo';
  Pu.meta=abre?1:0;
  if(!abre){puertas.classList.remove('suelta');}
  $('#btnSonido').hidden=!(Au.ctx&&abre);
  document.querySelectorAll('.cuerpo').forEach(c=>{c.scrollTop=0;});
}
function pintarInvita(){
  const n=datos.para,t=$('#invTitulo');t.textContent='';
  if(n){const em=document.createElement('em');em.textContent=n;t.append(em,', te trajeron serenata');}
  else{t.append('Te trajeron ');const em=document.createElement('em');em.textContent='serenata';t.append(em);}
  $('#invCeja').textContent=OCASIONES[datos.o].tema;
  const de=$('#invDe');de.textContent=datos.de?'De parte de '+datos.de:'';de.hidden=!datos.de;
  Esc.paleta(datos.o);Esc.nombre(datos.para);
}
function ceja(t){$('#cantaCeja').textContent=t;}

/* ----- letra tipo karaoke ----- */
function limpiaLetra(larga){elL.textContent='';elL.classList.toggle('larga',!!larga);kar=null;}
function aTexto(cls,t){const p=document.createElement('p');p.className='lin '+cls;p.textContent=t;elL.appendChild(p);}
function cantaVerso(lineas,t0,t1,larga){
  limpiaLetra(larga);
  const palabras=[];let total=0;
  lineas.forEach(l=>{const p=document.createElement('p');p.className='lin';
    l.split(/\s+/).filter(Boolean).forEach((w,i,a)=>{const s=document.createElement('span');s.className='pal';s.textContent=w;p.appendChild(s);if(i<a.length-1)p.appendChild(document.createTextNode(' '));palabras.push({el:s,peso:w.length+2});total+=w.length+2;});
    elL.appendChild(p);});
  const ini=t0+.35,dur=Math.max(1,t1-t0-1);let acum=0;
  palabras.forEach(w=>{w.a=ini+acum/total*dur;acum+=w.peso;w.b=ini+acum/total*dur;});
  kar={p:palabras,i:0};
}
function partir(msg){
  const out=[];
  for(let ln of msg.split('\n')){
    ln=ln.trim();
    while(ln.length>46){
      let c=-1;
      for(let i=46;i>=18;i--)if(ln[i]===' '){if(c<0)c=i;if(/[,.;:!?…]/.test(ln[i-1])){c=i;break;}}
      if(c<0)c=46;
      out.push(ln.slice(0,c).trim());ln=ln.slice(c).trim();
    }
    if(ln)out.push(ln);
  }
  return out;
}
function armarPlan(){
  const r=arr.ranuras,oc=OCASIONES[datos.o],lineas=partir(datos.msg||EJEMPLO),por=Math.max(1,Math.ceil(lineas.length/4)),grupos=[],p=[];
  for(let i=0;i<lineas.length;i+=por)grupos.push(lineas.slice(i,i+por));
  const fin=i=>i+1<r.length?r[i+1]:arr.marcas.fin;
  p.push({t:-9,f:()=>{ceja(cancion.nombre);limpiaLetra();aTexto('rotulo',datos.para?'Para '+datos.para:'Para ti');}});
  oc.copla.forEach((l,i)=>p.push({t:r[i],f:()=>{ceja(cancion.nombre);cantaVerso([l],r[i],fin(i));}}));
  grupos.forEach((gp,i)=>p.push({t:r[4+i],f:()=>{ceja(!datos.msg?'Mensaje de ejemplo':datos.de?datos.de+' te manda decir':'Te mandan decir');cantaVerso(gp,r[4+i],fin(4+i),lineas.length>4);}}));
  CIERRE.forEach((l,i)=>p.push({t:r[8+i],f:()=>{ceja(cancion.nombre);cantaVerso([l],r[8+i],fin(8+i));}}));
  p.push({t:arr.marcas.fin,f:()=>{ceja('Con todo el cariño de');limpiaLetra();aTexto('firma',datos.de||'quien te quiere');}});
  const vt=[[1,0],[3,1],[5,2],[7,3],[9,4],[11,5]];
  vt.forEach(([s,v])=>p.push({t:r[s],f:()=>Esc.ventana(v,true)}));
  p.push({t:r[4],f:()=>{Fx.fugaz();Fuego(2);}},{t:r[8],f:()=>Fuego(3)},{t:r[6],f:()=>Fuego(1)},{t:r[10],f:()=>Fuego(2)});
  plan=p.sort((a,b)=>a.t-b.t);iPlan=0;
}
/* ----- carta del final: un sobre que se abre ----- */
const CARTA_EJEMPLO='Aquí va tu carta: unas palabras con calma para el final de la serenata. Cuéntale lo que significa para ti, un recuerdo bonito o lo que deseas para lo que viene.';
function llenarCarta(){
  $('#cartaPara').textContent=datos.para?'Para '+datos.para+':':'Para ti:';
  const caja=$('#cartaTexto');caja.textContent='';
  (datos.carta||datos.msg||CARTA_EJEMPLO).split('\n').forEach(l=>{const p=document.createElement('p');p.textContent=l||'\u00a0';caja.appendChild(p);});
  $('#finFirma').textContent='Con cariño, '+(datos.de||'quien te quiere');
  const s=$('#sobre');s.hidden=false;s.classList.remove('abierto');$('#hojaCarta').hidden=true;
}
/* la carta llega cerrada, se abre sola y la hoja sale del sobre */
let tAbre=0;
function abrirCapa(){
  llenarCarta();$('#capaCarta').hidden=false;clearTimeout(tAbre);
  tAbre=setTimeout(()=>{$('#sobre').classList.add('abierto');tAbre=setTimeout(()=>{$('#sobre').hidden=true;$('#hojaCarta').hidden=false;$('#btnCerrarCarta').focus({preventScroll:true});},REDUCE?0:650);},REDUCE?0:350);
}
function cerrarCapa(){clearTimeout(tAbre);$('#capaCarta').hidden=true;}
let entregada=false,entregando=false;
function entregarCarta(){
  if(entregando||!$('#capaCarta').hidden)return;
  entregando=true;$('#pista').classList.add('fuera');
  const ok=Esc.entregar(rc=>{
    entregando=false;entregada=true;
    const v=document.createElement('div');v.className='sobre-vuela';v.setAttribute('aria-hidden','true');
    Object.assign(v.style,{left:rc.left+'px',top:rc.top+'px',width:rc.width+'px',height:rc.height+'px'});
    app.appendChild(v);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{v.classList.add('va');Object.assign(v.style,{left:'',top:'',width:'',height:''});}));
    setTimeout(()=>{v.remove();abrirCapa();Fx.petalos(20);},REDUCE?0:620);
  },'m2','sobre');
  if(!ok){entregando=false;setTimeout(entregarCarta,900);}
}
/* a las 10 flores en la calle, el del requinto entrega un ramo a la cámara */
let ramoDado=false;
function entregarRamo(){
  if(Esc.ocupado){setTimeout(entregarRamo,900);return;}
  Esc.entregar(rc=>{
    const v=document.createElement('div');v.className='ramo-vuela';v.setAttribute('role','img');v.setAttribute('aria-label','Un ramo de rosas para ti');
    v.innerHTML=`<svg viewBox="-24 -24 48 72">${Esc.RAMO}</svg>`;
    Object.assign(v.style,{left:rc.left+'px',top:rc.top+'px',width:rc.width+'px',height:rc.height+'px'});
    app.appendChild(v);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{v.classList.add('va');Object.assign(v.style,{left:'',top:'',width:'',height:''});}));
    setTimeout(()=>{Fx.petalos(40);[0,1,2,3,4].forEach((k,i)=>setTimeout(()=>Esc.saludar(k),i*150));},REDUCE?0:650);
    const quita=()=>{v.classList.add('sale');setTimeout(()=>v.remove(),700);};
    const t=setTimeout(quita,4200);v.addEventListener('click',()=>{clearTimeout(t);quita();});
  },'m1','ramo');
}
$('#btnCarta').addEventListener('click',entregarCarta);
$('#btnLeer').addEventListener('click',abrirCapa);
$('#btnCerrarCarta').addEventListener('click',cerrarCapa);
let ultFuego=0;
function Fuego(n){
  const ahora=performance.now();if(ahora-ultFuego<500&&n===1)return;ultFuego=ahora;
  for(let i=0;i<n;i++)setTimeout(()=>{Fx.cohete();Au.cohete();},i*380);
}

/* ----- puertas: se arrastran o se abren con el botón ----- */
const Pu={p:0,meta:0,arr:false,x0:0,mov:0};
puertas.addEventListener('pointerdown',e=>{
  if(app.dataset.estado!=='invita'||e.target.closest('button'))return;
  Pu.arr=true;Pu.x0=e.clientX;Pu.mov=0;puertas.classList.add('arrastra');
  try{puertas.setPointerCapture(e.pointerId);}catch(err){}
  Au.preparar();
});
puertas.addEventListener('pointermove',e=>{
  if(!Pu.arr)return;
  Pu.mov=Math.abs(e.clientX-Pu.x0);
  Pu.p=acotar(Pu.mov/(Geo.W*.34),0,1);Pu.meta=Pu.p;
});
const sueltaPuertas=()=>{
  if(!Pu.arr)return;
  Pu.arr=false;puertas.classList.remove('arrastra');
  if(Pu.p>.26)comenzar();
  else{Pu.meta=0;if(Pu.mov<6){Pu.p=.07;}}
};
puertas.addEventListener('pointerup',sueltaPuertas);
puertas.addEventListener('pointercancel',sueltaPuertas);

/* ----- cámara: arrastrar, ratón o giro del teléfono ----- */
const Ci={tx:0,ty:0,drag:false,x0:0,y0:0,cx0:0,cy0:0,mov:0,gx:null};
mundo.addEventListener('pointerdown',e=>{
  Ci.drag=true;Ci.x0=e.clientX;Ci.y0=e.clientY;Ci.cx0=Ci.tx;Ci.cy0=Ci.ty;Ci.mov=0;ultimoToque=reloj;
  try{mundo.setPointerCapture(e.pointerId);}catch(err){}
});
mundo.addEventListener('pointermove',e=>{
  ultimoToque=reloj;
  if(Ci.drag){
    const dx=e.clientX-Ci.x0,dy=e.clientY-Ci.y0;Ci.mov=Math.max(Ci.mov,Math.hypot(dx,dy));
    if(Ci.mov>7)mundo.classList.add('arrastra');
    Ci.tx=acotar(Ci.cx0-dx/Geo.W*2.6,-1,1);Ci.ty=acotar(Ci.cy0-dy/Geo.H*1.6,-1,1);
  }else if(e.pointerType==='mouse'){Ci.tx=(e.clientX/Geo.W-.5)*1.7;Ci.ty=(e.clientY/Geo.H-.5)*1.4;}
});
const sueltaMundo=e=>{
  if(!Ci.drag)return;Ci.drag=false;mundo.classList.remove('arrastra');
  if(Ci.mov<7&&e.type==='pointerup')toque(e);
};
mundo.addEventListener('pointerup',sueltaMundo);
mundo.addEventListener('pointercancel',sueltaMundo);
window.addEventListener('deviceorientation',e=>{if(e.gamma!=null){Ci.gx=acotar(e.gamma/26,-1,1);}});
function pedirGiro(){try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{});}catch(e){}}
function toque(e){
  const st=app.dataset.estado;
  if(st==='canta'||st==='fin')flor(acotar(Fx.aEscena(e.clientX,e.clientY).x,240,590));
  else if(st==='crear'||st==='listo'){const p=Fx.aEscena(e.clientX,e.clientY,.12);Fx.cohete(acotar(p.x,-60,860),acotar(p.y,50,260));Au.cohete();}
}

/* ----- flujo de la serenata ----- */
function detener(){Au.parar();corriendo=false;modo=null;muestraId=-1;document.querySelectorAll('.ver').forEach(b=>b.setAttribute('aria-pressed','false'));}
function comenzar(){
  const conPuertas=!abierto;
  entregada=false;ramoDado=false;cerrarCapa();document.querySelectorAll('.ramo-vuela').forEach(v=>v.remove());
  detener();pedirGiro();
  cancion=CANCIONES[datos.c];arr=arreglar(cancion);armarPlan();
  iVis=0;terminado=false;corriendo=true;modo='cancion';
  svgEl.setAttribute('data-lider',cancion.lider);
  for(let i=0;i<6;i++)Esc.ventana(i,false);
  app.dataset.pausa='0';$('#btnPausa').setAttribute('aria-pressed','false');$('#btnPausa').setAttribute('aria-label','Pausar la serenata');$('#rpNombre').textContent=cancion.nombre;$('#rpD').textContent=mmss(arr.fin);$('#rpT').textContent='0:00';
  $('#avance').style.width='0';$('#conteo').textContent='';$('#btnFlor').removeAttribute('aria-label');$('#conteo').dataset.n=0;flores=0;
  limpiaLetra();
  estado('canta');
  Au.empezar(arr,cancion,conPuertas?1.8:.9,conPuertas);
  abierto=true;$('#btnSonido').hidden=!Au.ctx;
  $('#pista').classList.add('fuera');
  setTimeout(()=>{if(corriendo&&modo==='cancion'&&!flores)$('#pista').classList.remove('fuera');},conPuertas?5200:2000);
  setTimeout(()=>$('#pista').classList.add('fuera'),conPuertas?12000:8000);
}
function terminar(){
  terminado=true;corriendo=false;modo=null;
  Au.aplaudir();Fx.petalos(70);
  for(let i=0;i<8;i++)setTimeout(()=>{Fx.cohete();Au.cohete();},i*430);
  [3,0,1,2,4].forEach((k,i)=>setTimeout(()=>Esc.saludar(k),300+i*220));
  Esc.todasVentanas(true);
  setTimeout(()=>{if(!entregada)entregarCarta();},500);
  setTimeout(()=>{if(terminado&&app.dataset.estado==='canta')estado('fin');},3200);
}
function flor(x){
  if(!abierto)return;
  $('#pista').classList.add('fuera');flores++;
  /* un ramito de tres rosas por toque */
  const x0=x==null?270+Math.random()*320:x;
  for(let i=0;i<3;i++)Fx.rosa(x0+(i-1)*40,()=>{const n=+$('#conteo').dataset.n+1||1;$('#conteo').dataset.n=n;$('#conteo').textContent=n;$('#btnFlor').setAttribute('aria-label','Flor: '+(n===1?'1 flor en la calle':n+' flores en la calle'));if(!i)Esc.saludar(1);if(n>=10&&!ramoDado){ramoDado=true;setTimeout(entregarRamo,500);}},i*.12);
}
function muestra(i){
  const igual=muestraId===i;
  detener();
  if(igual)return;
  const c=CANCIONES[i];cancion=c;arr=arreglar(c);iVis=0;plan=[];kar=null;
  svgEl.setAttribute('data-lider',c.lider);
  corriendo=true;modo='muestra';muestraId=i;tMuestra=0;
  Au.empezar(arr,c,.15,false);
  const b=document.querySelector(`.can[data-i="${i}"] .ver`);if(b)b.setAttribute('aria-pressed','true');
}

let previo=performance.now()/1000;
function cuadro(){
  const ahora=performance.now()/1000,dt=Math.min(.1,ahora-previo);previo=ahora;reloj=ahora;
  let t=-1;
  if(corriendo){
    t=Au.tiempo();
    if(modo==='cancion'){
      while(iPlan<plan.length&&plan[iPlan].t<=t)plan[iPlan++].f();
      if(kar){
        while(kar.i<kar.p.length&&t>=kar.p[kar.i].b){const w=kar.p[kar.i++];w.el.style.setProperty('--w',1);w.el.classList.add('ok');}
        const w=kar.p[kar.i];if(w&&t>=w.a)w.el.style.setProperty('--w',((t-w.a)/(w.b-w.a)).toFixed(3));
      }
      $('#avance').style.width=acotar(t/arr.fin*100,0,100).toFixed(1)+'%';$('#rpT').textContent=mmss(Math.min(t,arr.fin));
    }
    const tpt=cancion.lider==='tpt';
    while(iVis<arr.vis.length&&arr.vis[iVis].t<=t){
      const e=arr.vis[iVis++];
      if(e.k==='ras')Esc.impulso(1,e.dir==='u'?-8:10);
      else if(e.k==='bajo')Esc.impulso(2,9);
      else if(t-e.t<1){
        if(!tpt)Esc.punteo();
        Fx.nota(tpt?372:318,tpt?340:476);
        if(e.parte==='A')Esc.cantar([1],e.d);else if(e.parte==='B')Esc.cantar(tpt?[1,2]:[0,1,3],e.d);else if(e.parte==='A2')Esc.cantar(tpt?[1,2]:[0,1,2,3],e.d);
      }
    }
    if(modo==='cancion'&&t>=arr.dur)terminar();
    if(modo==='muestra'&&t>=16)detener();
  }
  const lv=Au.analizar(fr);niv+=(lv-niv)*Math.min(1,dt*9);
  /* cámara: sigue al usuario; en reposo respira sola */
  if(!Ci.drag&&reloj-ultimoToque>4){
    const base=Ci.gx!=null?Ci.gx:.13*Math.sin(reloj*.13);
    Ci.tx+=(base-Ci.tx)*Math.min(1,dt*.35);Ci.ty+=(.08*Math.sin(reloj*.17)-Ci.ty)*Math.min(1,dt*.35);
  }else if(Ci.gx!=null&&!Ci.drag&&reloj-ultimoToque>.6){Ci.tx+=(Ci.gx-Ci.tx)*Math.min(1,dt*3);}
  Cam.x+=(Ci.tx-Cam.x)*Math.min(1,dt*4.5);Cam.y+=(Ci.ty-Cam.y)*Math.min(1,dt*4.5);
  /* puertas */
  if(!Pu.arr){
    Pu.p+=(Pu.meta-Pu.p)*(1-Math.exp(-dt*(Pu.meta>.9?1.9:6)));
    if(Pu.meta===1&&Pu.p>.985)puertas.classList.add('suelta');
  }
  /* en la portada las puertas se empujan solas de vez en cuando, como si la música las moviera */
  const asomo=app.dataset.estado==='invita'&&!REDUCE&&!Pu.arr&&Pu.meta===0?.05*Math.pow(Math.max(0,Math.sin(reloj*1.15)),14)+.012*Math.pow(Math.max(0,Math.sin(reloj*1.15-.5)),20):0;
  puertas.style.setProperty('--p',(Pu.p+asomo).toFixed(3));
  /* acercamiento lento durante la serenata */
  const zMeta=corriendo&&modo==='cancion'&&arr?1+.07*acotar(t/arr.fin,0,1)+niv*.012:1;
  zoom+=(zMeta-zoom)*Math.min(1,dt*2);
  mundo.style.transform=`scale(${zoom.toFixed(4)})`;
  Esc.animar(Math.max(0,t),dt,arr?arr.compasSeg:2.5,corriendo&&t>0&&(modo==='muestra'||t<arr.fin+.4),!!cancion&&cancion.id==='son',niv,fr,reloj);
  Esc.camara();
  Fx.dibujar(ahora,dt,niv);
  requestAnimationFrame(cuadro);
}

/* ----- estudio: formulario con vista previa en vivo ----- */
const ICO_TRI='<svg class="tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg><svg class="cua" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
$('#fOcasion').innerHTML=OCASIONES.map((o,i)=>{const p=PALETAS[i];return `<label class="oc"><input type="radio" name="oc" value="${i}" id="oc${i}"${i?'':' checked'}><span><i style="background:linear-gradient(90deg,${p.c[0]},${p.c[1]},${p.c[2]} 70%,${p.ac})"></i>${o.nombre}</span></label>`;}).join('');
$('#fCancion').innerHTML=CANCIONES.map((c,i)=>`<label class="can" data-i="${i}"><input type="radio" name="ca" value="${i}" id="ca${i}"${i?'':' checked'}><span class="nom">${c.nombre}<small>${c.aire}</small></span><button type="button" class="ver" aria-pressed="false" aria-label="Escuchar un fragmento de ${c.nombre}">${ICO_TRI}</button></label>`).join('');
const marcado=n=>+(document.querySelector(`input[name="${n}"]:checked`)||{value:0}).value;
const marcar=(n,i)=>{const r=document.getElementById(n+i);if(r)r.checked=true;};
const leerForma=()=>limpiar({para:$('#fPara').value,de:$('#fDe').value,msg:$('#fMsg').value,carta:$('#fCarta').value,o:marcado('oc'),c:marcado('ca')});
const cuenta=()=>{$('#fCuenta').textContent=$('#fMsg').value.length+'/220';$('#fCuentaC').textContent=$('#fCarta').value.length+'/600';};
function ideas(){
  const o=OCASIONES[marcado('oc')];
  $('#ideas').innerHTML=o.ideas.map((t,i)=>`<button type="button" class="idea" data-i="${i}">${t}</button>`).join('');
  $('#fMsg').placeholder=o.ideas[0];
}
function postal(){
  const d=leerForma();
  $('#poKick').textContent=OCASIONES[d.o].nombre;
  $('#poNombre').textContent=d.para?'Para '+d.para:'Para alguien especial';
  $('#poDe').textContent=d.de?'De parte de '+d.de:'Tu nombre aparece aquí';
  Esc.paleta(d.o);Esc.nombre(d.para);
}
$('#fOcasion').addEventListener('change',()=>{if(!eligioCancion)marcar('ca',OCASIONES[marcado('oc')].cancion);ideas();postal();});
$('#fCancion').addEventListener('change',()=>{eligioCancion=true;});
$('#fCancion').addEventListener('click',e=>{const b=e.target.closest('.ver');if(b){e.preventDefault();Au.preparar();muestra(+b.closest('.can').dataset.i);}});
$('#ideas').addEventListener('click',e=>{const b=e.target.closest('.idea');if(!b)return;const m=$('#fMsg');m.value=OCASIONES[marcado('oc')].ideas[+b.dataset.i];m.dispatchEvent(new Event('input',{bubbles:true}));});
$('#fMsg').addEventListener('input',cuenta);
$('#fCarta').addEventListener('input',cuenta);
['#fPara','#fDe'].forEach(s=>$(s).addEventListener('input',postal));
function abrirForma(){
  if(app.dataset.estado!=='crear')vuelta=app.dataset.estado==='listo'?'invita':app.dataset.estado;
  if(!demo){$('#fPara').value=datos.para;$('#fDe').value=datos.de;$('#fMsg').value=datos.msg;$('#fCarta').value=datos.carta;marcar('oc',datos.o);marcar('ca',datos.c);eligioCancion=true;}
  detener();ideas();cuenta();postal();estado('crear');
}
const enMarco=(()=>{try{return window.self!==window.top;}catch(e){return true;}})();
const copiar=txt=>navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(txt).then(()=>true,()=>false):Promise.resolve(false);
let urlActual='';
$('#forma').addEventListener('submit',e=>{
  e.preventDefault();
  detener();
  datos=leerForma();demo=false;pintarInvita();
  const codigo=aCodigo(datos),campo=$('#fEnlace'),aviso=$('#fAviso');
  hashPropio=codigo;
  try{location.hash=codigo;}catch(err){}
  $('#fResumen').textContent=`${OCASIONES[datos.o].nombre}${datos.para?' para '+datos.para:''}${datos.de?', de parte de '+datos.de:''}. Canción: ${CANCIONES[datos.c].nombre}.`;
  const wa=$('#btnWa'),cp=$('#btnCopiar');
  if(enMarco){
    urlActual='#'+codigo;campo.value=urlActual;
    aviso.textContent='Esta página ya quedó con tu serenata. Usa «Compartir» arriba, copia el enlace y mándalo por WhatsApp.';
    wa.hidden=true;cp.hidden=true;
  }else{
    urlActual=location.href.split('#')[0]+'#'+codigo;campo.value=urlActual;
    aviso.textContent='Copia el enlace y mándalo por WhatsApp o por donde quieras.';
    cp.hidden=false;wa.hidden=false;
    wa.href='https://wa.me/?text='+encodeURIComponent((datos.para?datos.para+', t':'T')+'e mandé una serenata. Ábrela con el volumen alto: '+urlActual);
    copiar(urlActual).then(ok=>{if(ok)aviso.textContent='Enlace copiado. Pégalo en WhatsApp o por donde quieras mandarlo.';});
  }
  estado('listo');
  for(let i=0;i<3;i++)setTimeout(()=>{Fx.cohete();Au.preparar();},i*300);
});
$('#btnCopiar').addEventListener('click',()=>{copiar(urlActual).then(ok=>{$('#fAviso').textContent=ok?'Enlace copiado.':'No pude copiarlo solo. Selecciónalo y cópialo a mano.';if(!ok){$('#fEnlace').focus();$('#fEnlace').select();}});});
$('#btnProbar').addEventListener('click',()=>{datos=leerForma();demo=false;pintarInvita();comenzar();});
$('#btnVerLista').addEventListener('click',comenzar);
$('#btnEditar').addEventListener('click',abrirForma);
$('#btnVolver').addEventListener('click',()=>{detener();Esc.paleta(datos.o);estado(vuelta==='canta'?'fin':vuelta);});
document.querySelectorAll('[data-ir="crear"]').forEach(b=>b.addEventListener('click',abrirForma));

/* ----- controles ----- */
$('#btnAbrir').addEventListener('click',()=>{Au.preparar();comenzar();});
$('#btnOtra').addEventListener('click',comenzar);
$('#btnFlor').addEventListener('click',()=>flor());
const lanzarFuegos=()=>Fuego(3);
$('#btnFuegos').addEventListener('click',lanzarFuegos);
$('#btnFuegos2').addEventListener('click',lanzarFuegos);
$('#btnAplauso').addEventListener('click',()=>{Au.aplaudir();Fx.petalos(26);[0,1,2,3,4].forEach(k=>Esc.saludar(k));});
function sonido(mudo){
  ['#btnSonido','#btnSonido2'].forEach(q=>{const b=$(q);b.setAttribute('aria-pressed',mudo);b.setAttribute('aria-label',mudo?'Activar la música':'Silenciar la música');});
  Au.silenciar(mudo);
}
['#btnSonido','#btnSonido2'].forEach(q=>$(q).addEventListener('click',e=>sonido(e.currentTarget.getAttribute('aria-pressed')!=='true')));
function pausa(b){
  if(!corriendo||modo!=='cancion')return;
  const bt=$('#btnPausa');
  bt.setAttribute('aria-pressed',b);bt.setAttribute('aria-label',b?'Seguir con la serenata':'Pausar la serenata');
  app.dataset.pausa=b?'1':'0';Au.pausar(b);
}
$('#btnPausa').addEventListener('click',()=>pausa($('#btnPausa').getAttribute('aria-pressed')!=='true'));
document.addEventListener('keydown',e=>{
  if(e.code!=='Space'||app.dataset.estado!=='canta')return;
  const t=e.target;if(t&&/^(INPUT|TEXTAREA)$/.test(t.tagName))return;
  e.preventDefault();if(t&&t.tagName==='BUTTON'&&t.id!=='btnPausa')return;pausa($('#btnPausa').getAttribute('aria-pressed')!=='true');
});
const mmss=x=>{x=Math.max(0,Math.floor(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0');};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)Au.despertar();});
window.addEventListener('hashchange',()=>{
  const h=location.hash.slice(1);
  if(h===hashPropio)return;
  const d=deCodigo(h);
  if(d){datos=d;demo=false;pintarInvita();if(!corriendo)estado('invita');}
});
if(window.ResizeObserver)new ResizeObserver(Fx.medir).observe($('#mundo'));
window.addEventListener('resize',Fx.medir);

const inicial=deCodigo(location.hash.slice(1));
if(inicial){datos=inicial;demo=false;}
pintarInvita();Fx.medir();estado('invita');requestAnimationFrame(cuadro);
