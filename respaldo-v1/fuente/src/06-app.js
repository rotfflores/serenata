/* ---------- la función: versos, dedicatoria, estados y enlace ---------- */
const OCASIONES=[
 {nombre:'Amor',cancion:0,copla:['Vine a pararme en tu calle','con la luna de testigo,','a decirte con guitarras','lo que callo si te miro.']},
 {nombre:'Cumpleaños',cancion:2,copla:['Hoy la noche se hizo fiesta','porque tú cumples un año,','y aquí estamos en tu puerta','con canciones de regalo.']},
 {nombre:'Aniversario',cancion:1,copla:['Otro año de tu mano','y aún me tiembla la guitarra','como la primera noche','que canté bajo tu casa.']},
 {nombre:'Perdón',cancion:0,copla:['Traigo el orgullo guardado','y una canción por bandera;','si me abres esa ventana','te pido perdón de veras.']},
 {nombre:'Mamá',cancion:1,copla:['Madrecita, a tu ventana','llega mi voz esta noche','a darte en una canción','lo que no cabe en mil flores.']},
 {nombre:'Amistad',cancion:2,copla:['No hace falta estar de novios','pa’ traerte serenata:','los amigos de a deveras','también cantan en tu cuadra.']}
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
function limpiar(d){return {para:(d.para||'').replace(/\s+/g,' ').trim().slice(0,30),de:(d.de||'').replace(/\s+/g,' ').trim().slice(0,30),msg:(d.msg||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim().slice(0,220).trim(),o:acota(d.o,OCASIONES.length-1),c:acota(d.c,CANCIONES.length-1)};}
const aCodigo=d=>'s-'+d.c+d.o+'F'+cod(d.para)+'F'+cod(d.de)+'F'+cod(d.msg);
function deCodigo(h){const m=/^s-(\d)(\d)F([^F]*)F([^F]*)F([^F]*)$/.exec(h||'');return m?limpiar({c:+m[1],o:+m[2],para:dec(m[3]),de:dec(m[4]),msg:dec(m[5])}):null;}

const app=$('#app'),elE=$('#estrofa'),svg=$('#svg');
let datos=limpiar({}),demo=true,arr=null,cancion=null,corriendo=false,terminado=false,abierto=false,plan=[],iPlan=0,iVis=0,flores=0,hashPropio='',vuelta='invita',eligioCancion=false;

function estado(e){app.dataset.estado=e;document.querySelectorAll('.vista').forEach(v=>{v.hidden=v.dataset.vista!==e;});$('#panel').scrollTop=0;}
function pintarInvita(){$('#invTitulo').textContent=datos.para?datos.para+', te trajeron serenata':'Te trajeron serenata';}
function ceja(t){$('#cantaCeja').textContent=t;}
function estrofa(o){
  o=o||{};elE.textContent='';elE.classList.toggle('larga',!!o.larga);
  const pon=(cls,t)=>{const p=document.createElement('p');p.className=cls;p.textContent=t;elE.appendChild(p);};
  if(o.titulo)pon('rotulo',o.titulo);
  if(o.firma)pon('firma',o.firma);
}
function verso(ls){
  elE.querySelectorAll('.viva').forEach(x=>x.classList.remove('viva'));
  ls.forEach(l=>{const p=document.createElement('p');p.className='viva';p.textContent=l;elE.appendChild(p);});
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
  const canto=()=>{ceja('♪ '+cancion.nombre);estrofa();};
  p.push({t:-9,f:()=>{ceja('Esta canción va');estrofa({titulo:datos.para?'Para '+datos.para:'Para ti'});}});
  oc.copla.forEach((l,i)=>p.push({t:r[i],f:()=>{if(!i)canto();verso([l]);}}));
  grupos.forEach((gp,i)=>p.push({t:r[4+i],f:()=>{if(!i){ceja(!datos.msg?'Mensaje de ejemplo':datos.de?datos.de+' te manda decir':'Te mandan decir');estrofa({larga:lineas.length>4});}verso(gp);}}));
  CIERRE.forEach((l,i)=>p.push({t:r[8+i],f:()=>{if(!i)canto();verso([l]);}}));
  p.push({t:arr.marcas.fin,f:()=>{ceja('Con todo el cariño de');estrofa({firma:datos.de||'quien te quiere'});}});
  p.push({t:r[2],f:()=>Esc.ventana(2,true)},{t:r[4],f:()=>{Fx.fugaz();Esc.ventana(4,true);}},{t:r[7],f:()=>Esc.ventana(1,true)},{t:r[9],f:()=>Esc.ventana(3,true)});
  plan=p.sort((a,b)=>a.t-b.t);iPlan=0;
}
function comenzar(){
  const conPuertas=!abierto;
  cancion=CANCIONES[datos.c];arr=arreglar(cancion);armarPlan();
  iVis=0;terminado=false;corriendo=true;
  svg.setAttribute('data-lider',cancion.lider);
  [1,2,3,4].forEach(i=>Esc.ventana(i,false));Esc.globo(false);
  $('#avance').style.width='0';
  estado('canta');
  Au.empezar(arr,cancion,conPuertas?1.5:.8,conPuertas);
  $('#puertas').classList.add('abierto');abierto=true;
  $('#btnSonido').hidden=!Au.ctx;
  if(!flores)setTimeout(()=>{if(!flores)$('#pista').classList.remove('fuera');},conPuertas?4500:1500);
}
function terminar(){
  terminado=true;corriendo=false;
  Au.aplaudir();Fx.petalos(54);Esc.globo(true);
  [0,1,2].forEach((k,i)=>setTimeout(()=>Esc.saludar(k),300+i*220));
  [1,2,3,4].forEach(i=>Esc.ventana(i,true));
  $('#finFirma').textContent='Con cariño, '+(datos.de||'quien te quiere');
  const n=$('#finNota');n.textContent=datos.msg;n.hidden=!datos.msg;
  setTimeout(()=>{if(terminado&&app.dataset.estado==='canta')estado('fin');},2800);
}
function flor(x){
  if(!abierto)return;
  $('#pista').classList.add('fuera');flores++;
  Fx.rosa(x==null?200+Math.random()*400:x,()=>{const n=+$('#conteo').dataset.n+1||1;$('#conteo').dataset.n=n;$('#conteo').textContent=n===1?'1 flor en la calle':n+' flores en la calle';Esc.saludar(1);});
}

let previo=performance.now()/1000;
function cuadro(){
  const ahora=performance.now()/1000,dt=Math.min(.1,ahora-previo);previo=ahora;
  let t=-1;
  if(corriendo){
    t=Au.tiempo();
    while(iPlan<plan.length&&plan[iPlan].t<=t)plan[iPlan++].f();
    const tpt=cancion.lider==='tpt';
    while(iVis<arr.vis.length&&arr.vis[iVis].t<=t){
      const e=arr.vis[iVis++];
      if(e.k==='ras')Esc.impulso(1,e.dir==='u'?-8:10);
      else if(e.k==='bajo')Esc.impulso(2,9);
      else if(t-e.t<1){
        if(!tpt)Esc.punteo();
        Fx.nota(tpt?352:318,tpt?436:536);
        if(e.parte==='A')Esc.cantar([1],e.d);else if(e.parte==='B')Esc.cantar(tpt?[1,2]:[0,1],e.d);else if(e.parte==='A2')Esc.cantar(tpt?[1,2]:[0,1,2],e.d);
      }
    }
    $('#avance').style.width=Math.max(0,Math.min(100,t/arr.fin*100)).toFixed(1)+'%';
    if(t>=arr.dur)terminar();
  }
  Esc.animar(Math.max(0,t),dt,arr?arr.compasSeg:2.5,corriendo&&t>0&&t<arr.fin+.4,!!cancion&&cancion.id==='son');
  Fx.dibujar(ahora,dt);
  requestAnimationFrame(cuadro);
}

/* ----- formulario para armar una serenata ----- */
const chips=(el,nombre,items)=>{el.innerHTML=items.map((it,i)=>`<label><input type="radio" name="${nombre}" value="${i}" id="${nombre}${i}"${i?'':' checked'}><span>${it.nombre}${it.aire?`<small>${it.aire}</small>`:''}</span></label>`).join('');};
chips($('#fOcasion'),'oc',OCASIONES);chips($('#fCancion'),'ca',CANCIONES);
const marcado=n=>+(document.querySelector(`input[name="${n}"]:checked`)||{value:0}).value;
const marcar=(n,i)=>{const r=document.getElementById(n+i);if(r)r.checked=true;};
const leerForma=()=>limpiar({para:$('#fPara').value,de:$('#fDe').value,msg:$('#fMsg').value,o:marcado('oc'),c:marcado('ca')});
const cuenta=()=>{$('#fCuenta').textContent=$('#fMsg').value.length+'/220';};
$('#fOcasion').addEventListener('change',()=>{if(!eligioCancion)marcar('ca',OCASIONES[marcado('oc')].cancion);});
$('#fCancion').addEventListener('change',()=>{eligioCancion=true;});
$('#fMsg').addEventListener('input',cuenta);
function abrirForma(){
  vuelta=app.dataset.estado==='crear'?vuelta:app.dataset.estado;
  if(!demo){$('#fPara').value=datos.para;$('#fDe').value=datos.de;$('#fMsg').value=datos.msg;marcar('oc',datos.o);marcar('ca',datos.c);eligioCancion=true;}
  cuenta();$('#resultado').hidden=true;estado('crear');
}
const enMarco=(()=>{try{return window.self!==window.top;}catch(e){return true;}})();
const copiar=txt=>navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(txt).then(()=>true,()=>false):Promise.resolve(false);
$('#forma').addEventListener('submit',e=>{
  e.preventDefault();
  datos=leerForma();demo=false;pintarInvita();
  const codigo=aCodigo(datos),campo=$('#fEnlace'),aviso=$('#fAviso');
  hashPropio=codigo;
  try{location.hash=codigo;}catch(err){}
  $('#resultado').hidden=false;
  if(enMarco){campo.value='#'+codigo;aviso.textContent='Listo: esta página ya quedó con tu serenata. Usa «Compartir» y copia el enlace para mandarlo.';}
  else{
    const url=location.href.split('#')[0]+'#'+codigo;campo.value=url;aviso.textContent='Copia el enlace y mándalo por WhatsApp o por donde quieras.';
    copiar(url).then(ok=>{if(ok)aviso.textContent='Enlace copiado. Pégalo en WhatsApp o por donde quieras mandarlo.';});
  }
  campo.focus();campo.select();
});
$('#btnProbar').addEventListener('click',()=>{datos=leerForma();demo=false;pintarInvita();comenzar();});
$('#btnVolver').addEventListener('click',()=>estado(vuelta==='canta'?'fin':vuelta));
document.querySelectorAll('[data-ir="crear"]').forEach(b=>b.addEventListener('click',abrirForma));

/* ----- controles ----- */
$('#btnAbrir').addEventListener('click',comenzar);
$('#btnOtra').addEventListener('click',comenzar);
$('#btnFlor').addEventListener('click',()=>flor());
$('#escena').addEventListener('click',e=>{
  if(e.target.closest('button'))return;
  const st=app.dataset.estado;
  if(st==='invita')comenzar();
  else if(st==='canta'||st==='fin')flor(Math.max(60,Math.min(740,Fx.aEscena(e.clientX,e.clientY).x)));
});
$('#btnSonido').addEventListener('click',e=>{
  const b=e.currentTarget,mudo=b.getAttribute('aria-pressed')!=='true';
  b.setAttribute('aria-pressed',mudo);b.setAttribute('aria-label',mudo?'Activar la música':'Silenciar la música');Au.silenciar(mudo);
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)Au.despertar();});
window.addEventListener('hashchange',()=>{
  const h=location.hash.slice(1);
  if(h===hashPropio)return;
  const d=deCodigo(h);
  if(d){datos=d;demo=false;pintarInvita();if(!corriendo)estado('invita');}
});
if(window.ResizeObserver)new ResizeObserver(Fx.medir).observe($('#escena'));
window.addEventListener('resize',Fx.medir);

const inicial=deCodigo(location.hash.slice(1));
if(inicial){datos=inicial;demo=false;}
pintarInvita();Fx.medir();requestAnimationFrame(cuadro);
