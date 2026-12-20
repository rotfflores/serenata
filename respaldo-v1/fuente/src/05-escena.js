/* ---------- escena: lo que se dibuja con código ---------- */
const $=s=>document.querySelector(s);
const REDUCE=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORES=['#ff3f8e','#ffb62e','#22c9b7','#9a6bff','#7bdc58','#fff1d6'];
let semilla=7;
const azar=()=>(semilla=(semilla*16807)%2147483647)/2147483647;

function brazo(d,claro,oscuro){return `<path d="${d}" fill="none" stroke="${oscuro}" stroke-width="14.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${claro}" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round"/>`;}
function guitarra(x,y,rot,k){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="26" y="-4.5" width="56" height="9" fill="#3a2212"/><path d="M82,-7 h15 q4,7 0,14 h-15z" fill="#1c120a"/><ellipse cx="-14" cy="0" rx="27" ry="24" fill="#d9964a" stroke="#7a3f14" stroke-width="3"/><ellipse cx="15" cy="0" rx="20" ry="18" fill="#d9964a" stroke="#7a3f14" stroke-width="3"/><ellipse cx="2" cy="0" rx="16" ry="14" fill="#d9964a"/><circle cx="5" cy="0" r="8" fill="#2a1608" stroke="#e3a422" stroke-width="1.6"/><rect x="-31" y="-7" width="4" height="14" rx="1" fill="#2a1608"/><path d="M-29,-3 H94 M-29,0 H94 M-29,3 H94" stroke="#fff6dd" stroke-width=".7" opacity=".75"/></g>`;}
function guitarron(){return `<g transform="translate(-4 -96) rotate(-38)"><rect x="34" y="-5.5" width="50" height="11" fill="#3a2212"/><path d="M84,-9 h19 q5,9 0,18 h-19z" fill="#1c120a"/><ellipse cx="-10" cy="0" rx="40" ry="37" fill="#c98238" stroke="#6e3711" stroke-width="3"/><ellipse cx="26" cy="0" rx="25" ry="24" fill="#c98238" stroke="#6e3711" stroke-width="3"/><ellipse cx="10" cy="0" rx="22" ry="20" fill="#c98238"/><circle cx="8" cy="0" r="11" fill="#2a1608" stroke="#e3a422" stroke-width="1.8"/><path d="M-42,-4 H100 M-42,0 H100 M-42,4 H100" stroke="#fff6dd" stroke-width=".9" opacity=".75"/></g>`;}
function musico(o){
  const T='#f1e2c4',TS='#cdb68a',ORO='#e3a422',PIEL='#b9764a',PELO='#1d120c';
  const mano=(x,y)=>`<circle cx="${x}" cy="${y}" r="6.5" fill="${PIEL}"/>`;
  let inst='';
  if(o.inst==='guitarra')inst=guitarra(-2,-104,-20,1)+brazo('M31,-143 L50,-117 L56,-125',T,TS)+mano(56,-126)+brazo('M-31,-143 L-45,-114',T,TS)+`<g class="brazo" data-eje="-45 -114">${brazo('M-45,-114 L-12,-103',T,TS)}${mano(-9,-102)}</g>`;
  else if(o.inst==='guitarron')inst=guitarron()+brazo('M31,-143 L49,-120 L46,-134',T,TS)+mano(46,-136)+brazo('M-31,-143 L-46,-112',T,TS)+`<g class="brazo" data-eje="-46 -112">${brazo('M-46,-112 L-9,-99',T,TS)}${mano(-6,-98)}</g>`;
  else inst=`<g class="i-req">${guitarra(-2,-106,-24,.84)}${brazo('M31,-143 L46,-120 L46,-128',T,TS)}${mano(46,-130)}${brazo('M-31,-143 L-44,-116',T,TS)}<g class="brazo" data-eje="-44 -116">${brazo('M-44,-116 L-13,-106',T,TS)}${mano(-10,-105)}</g></g>`
    +`<g class="i-tromp"><path d="M3,-161 L46,-194" stroke="#e9b53a" stroke-width="5.5" stroke-linecap="round"/><path d="M40,-190 L66,-222 L72,-196Z" fill="#f2c64e" stroke="#b7811b" stroke-width="1.5"/><path d="M16,-176 l5,7 M23,-181 l5,7 M30,-186 l5,7" stroke="#b7811b" stroke-width="4" stroke-linecap="round"/>${brazo('M-31,-143 L-38,-122 L13,-165',T,TS)}${mano(15,-167)}${brazo('M31,-143 L45,-124 L28,-175',T,TS)}${mano(28,-177)}</g>`;
  return `<g class="musico" id="${o.id}" transform="translate(${o.x} ${o.y}) scale(${o.s})"><ellipse cx="0" cy="4" rx="54" ry="9" fill="#05041a" opacity=".5"/><g class="cuerpo">`
   +`<path d="M-23,-86 H-3 L-5,-8 H-20Z M3,-86 H23 L20,-8 H5Z" fill="${T}"/><path d="M-21,-80 L-18,-12 M21,-80 L18,-12" stroke="${ORO}" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>`
   +`<path d="M-24,-9 h20 v9 h-25 q-1,-6 5,-9z M4,-9 h20 q6,3 5,9 h-25z" fill="#2a1a12"/>`
   +`<path d="M-37,-150 Q0,-161 37,-150 L29,-84 Q0,-78 -29,-84Z" fill="${T}"/><path d="M-29,-84 Q0,-78 29,-84 L30,-93 Q0,-87 -30,-93Z" fill="${o.color}"/>`
   +`<path d="M-10,-155 L10,-155 L0,-116Z" fill="#fffaf0"/><path d="M-10,-155 L0,-116 L10,-155" fill="none" stroke="${ORO}" stroke-width="2"/>`
   +`<g class="cabeza"><ellipse cx="0" cy="-181" rx="57" ry="43" fill="${T}" stroke="${ORO}" stroke-width="2.5"/><ellipse cx="0" cy="-181" rx="46" ry="33" fill="none" stroke="${ORO}" stroke-width="2.6" stroke-dasharray="2 6" stroke-linecap="round"/>`
   +`<ellipse cx="0" cy="-199" rx="19" ry="15" fill="${TS}" stroke="${ORO}" stroke-width="1.6"/><rect x="-7" y="-158" width="14" height="10" fill="#9a5c38"/><circle cx="0" cy="-173" r="20.5" fill="${PIEL}"/>`
   +`<path d="M-12,-177 q4,-5 8,0 M4,-177 q4,-5 8,0" stroke="${PELO}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-13,-166 Q-6,-171 0,-167 Q6,-171 13,-166 Q6,-162 0,-164 Q-6,-162 -13,-166Z" fill="${PELO}"/><ellipse class="boca" cx="0" cy="-159.5" rx="5.5" ry="1.3" fill="#4a0f1c"/></g>`
   +`<path d="M0,-149 l-15,-8 v16Z M0,-149 l15,-8 v16Z" fill="${o.color}"/><circle cx="0" cy="-149" r="3.8" fill="${o.color}" stroke="#0d0b2b" stroke-opacity=".35"/>`
   +inst+`</g></g>`;
}

const Esc=(()=>{
  // estrellas
  let h='';
  for(let i=0;i<85;i++){const x=azar()*800,y=azar()*255,r=.5+azar()*1.3;if(Math.hypot(x-585,y-118)<70)continue;h+=`<circle class="estrella" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" style="animation-delay:-${(azar()*4).toFixed(2)}s;animation-duration:${(2.4+azar()*3).toFixed(2)}s"/>`;}
  $('#estrellas').innerHTML=h;
  // ventanas de enfrente
  h='';
  [[146,316,'#2b1436'],[292,300,'#0f2233'],[454,300,'#0f2233'],[612,328,'#3a1826']].forEach(([x,y,m],i)=>{
    h+=`<g class="vent" id="v${i+1}"><rect x="${x}" y="${y}" width="64" height="86" rx="3" fill="${m}"/><rect class="luz" x="${x+6}" y="${y+6}" width="52" height="74"/><g class="vecino"><circle cx="${x+32}" cy="${y+52}" r="11"/><path d="M${x+14},${y+80} q18,-22 36,0z"/></g><path d="M${x+32},${y+6} V${y+80} M${x+6},${y+42} H${x+58}" stroke="${m}" stroke-width="3"/><rect x="${x-5}" y="${y+84}" width="74" height="6" fill="${m}"/></g>`;
  });
  $('#ventanas').innerHTML=h;
  // papel picado colgado de lado a lado de la calle
  h='';
  [[[-10,290],[400,372],[810,280],13],[[-10,316],[330,352],[640,292],9]].forEach(([a,b,c,n],s)=>{
    h+=`<path d="M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}" fill="none" stroke="#d9c7a3" stroke-width="1" opacity=".7"/>`;
    for(let i=0;i<n;i++){
      const t=.05+.9*i/(n-1),u=1-t,x=u*u*a[0]+2*u*t*b[0]+t*t*c[0],y=u*u*a[1]+2*u*t*b[1]+t*t*c[1];
      const ang=Math.atan2(2*u*(b[1]-a[1])+2*t*(c[1]-b[1]),2*u*(b[0]-a[0])+2*t*(c[0]-b[0]))*180/Math.PI;
      h+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><path class="bandera" fill-rule="evenodd" fill="${COLORES[(i+s*2)%6]}" opacity=".92" style="animation-delay:-${(azar()*3.6).toFixed(2)}s" d="M-11,0 H11 V15 l-3.6,4.5 l-3.7,-4.5 l-3.7,4.5 l-3.7,-4.5 l-3.7,4.5 l-3.6,-4.5Z M0,4.5 l3.6,3.6 l-3.6,3.6 l-3.6,-3.6Z"/></g>`;
    }
  });
  $('#tendedero').innerHTML=h;
  // empedrado
  h='<g fill="#b8a6ff" opacity=".055">';
  for(let y=500,f=0;y<800;f++){const rx=11+(y-500)*.05,ry=rx*.36,paso=rx*2.4;for(let x=-(f%2)*paso/2;x<800+rx;x+=paso)h+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>`;y+=ry*2.8;}
  $('#empedrado').innerHTML=h+'</g>';
  // músicos
  $('#musicos').innerHTML=musico({id:'m1',x:292,y:642,s:1,color:'#ff3f8e',inst:'requinto'})+musico({id:'m3',x:528,y:642,s:1,color:'#ffb62e',inst:'guitarron'})+musico({id:'m2',x:408,y:657,s:1.08,color:'#22c9b7',inst:'guitarra'});
  // barandal de herrería
  h='';
  for(let x=10;x<=800;x+=39){
    const c=x+19.5;
    h+=`<rect x="${x-2.5}" y="683" width="5" height="120" fill="#07061c"/><path d="M${x-2.5},683 V800" stroke="#3b347e" stroke-width="1"/>`
      +`<path d="M${c},698 c-14,6 -14,27 0,31 c14,4 14,25 0,31 M${c},698 c14,6 14,27 0,31 c-14,4 -14,25 0,31" fill="none" stroke="#07061c" stroke-width="3.4"/><circle cx="${c}" cy="729" r="3.6" fill="#07061c"/>`;
  }
  $('#barandal').innerHTML=h+'<rect x="-10" y="668" width="820" height="15" rx="4" fill="#07061c"/><path d="M-10,669.5 H810" stroke="#4a4390" stroke-width="2"/><rect x="-10" y="764" width="820" height="7" fill="#07061c"/>';

  const ms=['m1','m2','m3'].map(id=>{const g=document.getElementById(id);return {cuerpo:g.querySelector('.cuerpo'),brazos:[...g.querySelectorAll('.brazo')],boca:g.querySelector('.boca'),cabeza:g.querySelector('.cabeza'),arm:0,canto:0,ab:0};});
  let golpe=1;
  return {
    ms,
    /* k: 0 requinto/trompeta, 1 guitarra, 2 guitarrón */
    impulso(k,v){ms[k].arm=v;},
    cantar(quienes,seg){quienes.forEach(k=>{ms[k].canto=Math.max(ms[k].canto,seg);});},
    saludar(k){const c=ms[k].cabeza;c.classList.remove('saluda');void c.getBoundingClientRect();c.classList.add('saluda');},
    punteo(){golpe=-golpe;ms[0].arm=5*golpe;},
    animar(t,dt,compas,tocando,brinco){
      ms.forEach((m,i)=>{
        let ang=0,dy=0;
        if(tocando&&!REDUCE){ang=2.1*Math.sin(Math.PI*2*t/(compas*2)+i*.9);if(brinco)dy=-2.6*Math.abs(Math.sin(Math.PI*t/(compas/2)+i*.5));}
        m.cuerpo.setAttribute('transform',`translate(0 ${dy.toFixed(2)}) rotate(${ang.toFixed(2)})`);
        m.arm*=Math.exp(-dt*9);
        m.brazos.forEach(b=>b.setAttribute('transform',`rotate(${m.arm.toFixed(2)} ${b.dataset.eje})`));
        m.canto=Math.max(0,m.canto-dt);
        const meta=m.canto>0?.65+.35*Math.sin(t*17+i):0;
        m.ab+=(meta-m.ab)*Math.min(1,dt*16);
        m.boca.setAttribute('ry',(1.3+m.ab*5.2).toFixed(2));
        m.boca.setAttribute('rx',(5.5-m.ab*1.2).toFixed(2));
      });
    },
    ventana(i,on){const v=document.getElementById('v'+i);if(v)v.classList.toggle('encendida',on);},
    globo(on){$('#globo').classList.toggle('visible',on);}
  };
})();

/* ---------- partículas: notas que suben, flores que caen ---------- */
const Fx=(()=>{
  const cv=$('#fx'),g=cv.getContext('2d');
  let W=0,H=0,k=1,ox=0,oy=0,dpr=1,fugaz=null;
  const notas=[],petalos=[],rosas=[],suelo=[],chispas=[];
  const bichos=[[540,300],[575,350],[205,350],[120,560],[660,560],[470,520],[330,500],[700,430],[90,430]].map(([x,y])=>({x,y,a:20+azar()*30,b:14+azar()*20,fx:.2+azar()*.3,fy:.25+azar()*.3,fa:.6+azar()*.9,p:azar()*6}));
  function medir(){
    const r=cv.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;
    cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
    k=Math.max(W/800,H/800);ox=(W-800*k)/2;oy=(H-800*k)/2;
  }
  function figNota(n,al){
    g.save();g.translate(n.x,n.y);g.rotate(n.rot);g.scale(n.s,n.s);g.globalAlpha=al;g.fillStyle=g.strokeStyle=n.color;g.lineWidth=1.7;g.lineCap='round';
    g.beginPath();g.ellipse(0,0,5,3.6,-.4,0,7);g.fill();g.beginPath();g.moveTo(4.4,-1);g.lineTo(4.4,-17);g.stroke();
    if(n.tipo){g.beginPath();g.ellipse(13,-2,5,3.6,-.4,0,7);g.fill();g.beginPath();g.moveTo(17.4,-3);g.lineTo(17.4,-19);g.stroke();g.lineWidth=3.2;g.beginPath();g.moveTo(4.4,-17);g.lineTo(17.4,-19);g.stroke();}
    else{g.beginPath();g.moveTo(4.4,-17);g.quadraticCurveTo(12,-13,9,-6);g.stroke();}
    g.restore();
  }
  function figRosa(x,y,s,rot,al){
    g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.globalAlpha=al;g.lineCap='round';
    g.strokeStyle='#2f9a5a';g.lineWidth=2;g.beginPath();g.moveTo(0,4);g.lineTo(0,20);g.stroke();
    g.fillStyle='#2f9a5a';g.beginPath();g.ellipse(4,13,4.5,2,.5,0,7);g.fill();
    g.fillStyle='#f02763';g.beginPath();g.arc(0,0,6.5,0,7);g.fill();
    g.strokeStyle='#9c0f3d';g.lineWidth=1.3;g.beginPath();g.arc(0,0,3.6,.4,4.6);g.stroke();g.beginPath();g.arc(.6,.3,1.5,2.6,7.2);g.stroke();
    g.restore();
  }
  function dibujar(t,dt){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(k*dpr,0,0,k*dpr,ox*dpr,oy*dpr);
    for(const b of bichos){
      const al=Math.max(0,Math.sin(t*b.fa+b.p)),x=b.x+b.a*Math.sin(t*b.fx+b.p),y=b.y+b.b*Math.sin(t*b.fy+b.p*2);
      if(al<.05)continue;
      g.globalAlpha=al*.18;g.fillStyle='#d9ff7a';g.beginPath();g.arc(x,y,6,0,7);g.fill();g.globalAlpha=al;g.beginPath();g.arc(x,y,1.5,0,7);g.fill();
    }
    g.globalAlpha=1;
    for(const r of suelo)figRosa(r.x,r.y,.62,r.rot,1);
    for(let i=notas.length-1;i>=0;i--){
      const n=notas[i];n.e+=dt;if(n.e>n.vida){notas.splice(i,1);continue;}
      const p=n.e/n.vida;n.x+=(n.vx+Math.sin(n.e*2.2+n.f)*14)*dt;n.y+=n.vy*dt;n.s=.9+p*1.5;n.rot=Math.sin(n.e*1.6+n.f)*.25;
      figNota(n,Math.min(1,p*6)*Math.min(1,(1-p)*2.5));
    }
    for(let i=petalos.length-1;i>=0;i--){
      const q=petalos[i];q.e+=dt;if(q.e<0)continue;q.y+=q.vy*dt;q.x+=Math.sin(q.e*1.8+q.f)*26*dt;q.rot+=q.vr*dt;
      if(q.y>700){petalos.splice(i,1);continue;}
      g.save();g.translate(q.x,q.y);g.rotate(q.rot);g.globalAlpha=Math.min(1,(700-q.y)/60);g.fillStyle=q.color;g.beginPath();g.ellipse(0,0,6,3.2*Math.abs(Math.cos(q.e*3+q.f))+.6,0,0,7);g.fill();g.restore();
    }
    for(let i=rosas.length-1;i>=0;i--){
      const r=rosas[i];r.p+=dt/1.15;
      if(r.p>=1){rosas.splice(i,1);suelo.push({x:r.xl,y:r.yl,rot:r.giro});if(suelo.length>16)suelo.shift();for(let j=0;j<7;j++)chispas.push({x:r.xl,y:r.yl,a:j*.9,e:0});r.fin&&r.fin();continue;}
      const p=r.p,x=r.x0+(r.xl-r.x0)*p,y=790+(r.yl-790)*p-150*Math.sin(Math.PI*p)*(1-.35*p);
      figRosa(x,y,2.6-1.98*p,r.giro+(1-p)*7,1);
    }
    for(let i=chispas.length-1;i>=0;i--){
      const c=chispas[i];c.e+=dt;if(c.e>.45){chispas.splice(i,1);continue;}
      const d=6+c.e*40;g.globalAlpha=1-c.e/.45;g.strokeStyle='#ffb62e';g.lineWidth=1.6;g.beginPath();g.moveTo(c.x+Math.cos(c.a)*d,c.y+Math.sin(c.a)*d*.5);g.lineTo(c.x+Math.cos(c.a)*(d+6),c.y+Math.sin(c.a)*(d+6)*.5);g.stroke();
    }
    if(fugaz){
      fugaz.p+=dt/.9;
      if(fugaz.p>=1)fugaz=null;
      else{const p=fugaz.p,x=290+190*p,y=34+96*p,gr=g.createLinearGradient(x-70,y-35,x,y);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.95)');g.globalAlpha=Math.sin(Math.PI*p);g.strokeStyle=gr;g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(x-70,y-35);g.lineTo(x,y);g.stroke();}
    }
    g.globalAlpha=1;
  }
  let iNota=0;
  return {
    medir,dibujar,
    aEscena(cx,cy){const r=cv.getBoundingClientRect();return {x:(cx-r.left-ox)/k,y:(cy-r.top-oy)/k};},
    nota(x,y){if(notas.length>28)return;notas.push({x,y,vx:(azar()-.5)*26,vy:-(34+azar()*22),e:0,vida:REDUCE?2.2:4.2+azar()*1.5,s:1,rot:0,f:azar()*6,tipo:iNota%3===0?1:0,color:COLORES[iNota++%6]});},
    petalos(n){if(REDUCE)n=Math.round(n/4);for(let i=0;i<n;i++)petalos.push({x:90+azar()*620,y:-20-azar()*60,vy:70+azar()*60,vr:(azar()-.5)*5,rot:azar()*6,f:azar()*6,e:-azar()*2.5,color:COLORES[i%6]});},
    rosa(x0,fin){rosas.push({x0,xl:290+azar()*240,yl:646+azar()*18,p:0,giro:(azar()-.5)*2.4,fin});},
    fugaz(){if(!REDUCE)fugaz={p:0};}
  };
})();
