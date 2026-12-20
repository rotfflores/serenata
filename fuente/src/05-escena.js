/* ---------- escena: capas con paralaje, luces y partículas ---------- */
const $=s=>document.querySelector(s);
const REDUCE=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let semilla=7;
const azar=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
const mezcla=(a,b,t)=>a+(b-a)*t;
const acotar=(v,a,b)=>Math.min(b,Math.max(a,v));
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`;};

/* una paleta por ocasión: cielo, luz del farol, acento y colores del papel picado */
const PALETAS=[
 {c:['#0e0420','#35104f','#9c2b6c'],luz:'#ffb36a',ac:'#ff5c93',luna:'#ffe8c2',pic:['#ff5c93','#ffb869','#7ee0d0','#b48cff','#ff8f5c','#fff1d6'],fac:['#4b1d52','#2a2a63','#6b2b49'],sil:'#10051c'},
 {c:['#03142a','#0a3a5e','#1f8590'],luz:'#ffd36e',ac:'#ffc93d',luna:'#fff3cf',pic:['#ffc93d','#ff6f91','#4de0c4','#8fb8ff','#ff9a3d','#fff6d8'],fac:['#0f4a5e','#5a3a1e','#17406b'],sil:'#04131f'},
 {c:['#0d0730','#2f1860','#a9508f'],luz:'#ffc58e',ac:'#c9a0ff',luna:'#fff0d8',pic:['#c9a0ff','#ffc58e','#ff7eb6','#7ee0d0','#ffe27a','#fff1f6'],fac:['#3a2169','#5f2a5a','#27285f'],sil:'#0c0626'},
 {c:['#040a1e','#0e2349','#4a6a9e'],luz:'#ffdba6',ac:'#8fc8ff',luna:'#eef4ff',pic:['#8fc8ff','#ffdba6','#b9a6ff','#7ee0d0','#ff9ab0','#f4f8ff'],fac:['#1d3358','#2a2f4f','#3a4a6f'],sil:'#050a1c'},
 {c:['#1b0a20','#4c1a47','#d4647a'],luz:'#ffc088',ac:'#ff9fb4',luna:'#fff0e0',pic:['#ff9fb4','#ffc088','#ffe27a','#c9a0ff','#7ee0d0','#fff1e6'],fac:['#6a2a45','#4a2a5a','#7a3a3a'],sil:'#1a0a1e'},
 {c:['#041a14','#0a3d33','#c7803c'],luz:'#ffb44d',ac:'#7be68f',luna:'#fff2d0',pic:['#7be68f','#ffb44d','#ff6f91','#8fb8ff','#ffe27a','#fff6d8'],fac:['#0f4a3d','#5a3a1c','#1d5a4a'],sil:'#04140f'}
];
let pal=PALETAS[0];

/* geometría compartida: la escena mide 1200×800 y se ajusta "cubriendo" la pantalla */
const Geo={W:800,H:800,k:1,ox:0,oy:0,amp:40,ampY:8};
const Cam={x:0,y:0};
function medirGeo(r){
  Geo.W=r.width;Geo.H=r.height;Geo.k=Math.max(Geo.W/1200,Geo.H/800);
  Geo.ox=(Geo.W-1200*Geo.k)/2;Geo.oy=(Geo.H-800*Geo.k)/2;
  const visible=Geo.W/Geo.k;
  Geo.amp=acotar((1200-visible)/2*.8,34,250);Geo.ampY=acotar(Geo.amp*.14,6,28);
}
const proyX=(x,f)=>Geo.ox+(x+200)*Geo.k-Cam.x*Geo.amp*f*Geo.k;
const proyY=(y,f)=>Geo.oy+y*Geo.k-Cam.y*Geo.ampY*f*Geo.k;

function brazo(d,claro,oscuro){return `<path d="${d}" fill="none" stroke="${oscuro}" stroke-width="14.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${claro}" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round"/>`;}
function guitarra(x,y,rot,k){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="26" y="-4.5" width="56" height="9" fill="#3a2212"/><path d="M82,-7 h15 q4,7 0,14 h-15z" fill="#1c120a"/><ellipse cx="-14" cy="0" rx="27" ry="24" fill="#d9964a" stroke="#7a3f14" stroke-width="3"/><ellipse cx="15" cy="0" rx="20" ry="18" fill="#d9964a" stroke="#7a3f14" stroke-width="3"/><ellipse cx="2" cy="0" rx="16" ry="14" fill="#d9964a"/><ellipse cx="-10" cy="-9" rx="15" ry="6" fill="#fff" opacity=".16"/><circle cx="5" cy="0" r="8" fill="#2a1608" stroke="#e3a422" stroke-width="1.6"/><circle cx="5" cy="0" r="11" fill="none" stroke="#7a3f14" stroke-width="1"/><rect x="-14" y="-6" width="4" height="12" rx="1" fill="#1c120a"/><path d="M36,-4.5 v9 M46,-4.5 v9 M55,-4.5 v9 M63,-4.5 v9 M70,-4.5 v9 M76,-4.5 v9" stroke="#c9b48a" stroke-width=".8" opacity=".7"/><circle cx="86" cy="-7" r="1.5" fill="#efe6cc"/><circle cx="93" cy="-7" r="1.5" fill="#efe6cc"/><circle cx="86" cy="7" r="1.5" fill="#efe6cc"/><circle cx="93" cy="7" r="1.5" fill="#efe6cc"/><rect x="-31" y="-7" width="4" height="14" rx="1" fill="#2a1608"/><path d="M-29,-3 H94 M-29,0 H94 M-29,3 H94" stroke="#fff6dd" stroke-width=".7" opacity=".75"/></g>`;}
function guitarron(){return `<g transform="translate(-4 -96) rotate(-38)"><rect x="34" y="-5.5" width="50" height="11" fill="#3a2212"/><path d="M84,-9 h19 q5,9 0,18 h-19z" fill="#1c120a"/><ellipse cx="-10" cy="0" rx="40" ry="37" fill="#c98238" stroke="#6e3711" stroke-width="3"/><ellipse cx="26" cy="0" rx="25" ry="24" fill="#c98238" stroke="#6e3711" stroke-width="3"/><ellipse cx="10" cy="0" rx="22" ry="20" fill="#c98238"/><circle cx="8" cy="0" r="11" fill="#2a1608" stroke="#e3a422" stroke-width="1.8"/><path d="M-42,-4 H100 M-42,0 H100 M-42,4 H100" stroke="#fff6dd" stroke-width=".9" opacity=".75"/></g>`;}
function trompeta(){return `<path d="M3,-161 L46,-194" stroke="#e9b53a" stroke-width="5.5" stroke-linecap="round"/><path d="M5,-158 L44,-188" stroke="#fff3c4" stroke-width="1.4" opacity=".55" stroke-linecap="round"/><path d="M40,-190 L66,-222 L72,-196Z" fill="#f2c64e" stroke="#b7811b" stroke-width="1.5"/><path d="M48,-196 L66,-216" stroke="#fff6cf" stroke-width="2" opacity=".6" stroke-linecap="round"/><path d="M16,-176 l5,7 M23,-181 l5,7 M30,-186 l5,7" stroke="#b7811b" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="-177" r="1.8" fill="#fff3c4"/><circle cx="23" cy="-182" r="1.8" fill="#fff3c4"/><circle cx="30" cy="-187" r="1.8" fill="#fff3c4"/>`;}
const TRAJES={
  crema:{T:'#f1e2c4',S:'#cdb68a',D:'#a88f5e',L:'#fff6df'},
  negro:{T:'#2e2733',S:'#17121c',D:'#0b0810',L:'#4a4054'},
  vino:{T:'#7c2036',S:'#541325',D:'#2f0a14',L:'#a03550'}
};
const mixc=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
function musico(o){
  const TR=TRAJES[o.traje||'crema'],T=TR.T,TS=TR.S,TD=TR.D,TL=TR.L,ORO='#e3a422',ORO2='#ffd873',PELO='#1d120c';
  const PIEL=o.piel||'#b9764a',PS=mixc(PIEL,'#2a1208',.35),PL=mixc(PIEL,'#ffe2c0',.3),id=o.id;
  const mano=(x,y)=>`<g><circle cx="${x}" cy="${y}" r="6.5" fill="${PIEL}"/><path d="M${x-4},${y+3} q4,3 8,0" fill="none" stroke="${PS}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/><ellipse cx="${x-1.6}" cy="${y-2.6}" rx="2.8" ry="1.7" fill="${PL}" opacity=".55"/></g>`;
  const brazoT=(d,c,s)=>brazo(d,c,s)+(()=>{const n=d.match(/-?\d+\.?\d*/g).map(Number),l=n.length,ax=n[l-4],ay=n[l-3],bx=n[l-2],by=n[l-1];if(isNaN(ax))return '';const p=u=>`${(ax+(bx-ax)*u).toFixed(1)},${(ay+(by-ay)*u).toFixed(1)}`;
    return `<path d="M${p(.62)} L${p(.8)}" stroke="${ORO}" stroke-width="15" stroke-linecap="butt" fill="none"/><path d="M${p(.66)} L${p(.76)}" stroke="${ORO2}" stroke-width="15.4" stroke-linecap="butt" fill="none" opacity=".55"/>`;})()
    +`<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o.traje==='negro'?.12:.3}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(-2.4 -2.6)"/>`;
  const B=brazoT;
  let inst='';
  if(o.inst==='guitarra')inst=guitarra(-2,-104,-20,1)+B('M31,-143 L50,-117 L56,-125',T,TS)+mano(56,-126)+B('M-31,-143 L-45,-114',T,TS)+`<g class="brazo" data-eje="-45 -114">${B('M-45,-114 L-12,-103',T,TS)}${mano(-9,-102)}</g>`;
  else if(o.inst==='guitarron')inst=guitarron()+B('M31,-143 L49,-120 L46,-134',T,TS)+mano(46,-136)+B('M-31,-143 L-46,-112',T,TS)+`<g class="brazo" data-eje="-46 -112">${B('M-46,-112 L-9,-99',T,TS)}${mano(-6,-98)}</g>`;
  else if(o.inst==='trompeta')inst=trompeta()+B('M-31,-143 L-38,-122 L13,-165',T,TS)+mano(15,-167)+B('M31,-143 L45,-124 L28,-175',T,TS)+mano(28,-177);
  else if(o.inst==='tuba')inst=`<path d="M4,-160 q14,4 14,22" fill="none" stroke="#c99a2e" stroke-width="4" stroke-linecap="round"/>`
    +`<path d="M-16,-128 L-44,-214 L-78,-252 L-8,-262 L-22,-222 L4,-130Z" fill="#e9b53a" stroke="#a8741a" stroke-width="2"/><path d="M-30,-196 L-14,-140" stroke="#fff3c4" stroke-width="3" opacity=".55" stroke-linecap="round"/><path d="M-60,-244 L-26,-176" stroke="#8a5a10" stroke-width="3" opacity=".3" stroke-linecap="round"/>`
    +`<ellipse cx="-43" cy="-257" rx="36" ry="10" fill="#f6cf58" stroke="#a8741a" stroke-width="2"/><ellipse cx="-43" cy="-257" rx="27" ry="6" fill="#6e470c"/>`
    +`<ellipse cx="0" cy="-112" rx="30" ry="34" fill="#e9b53a" stroke="#a8741a" stroke-width="2.4"/><ellipse cx="0" cy="-112" rx="18" ry="22" fill="none" stroke="#a8741a" stroke-width="3"/><ellipse cx="-8" cy="-122" rx="7" ry="10" fill="#fff3c4" opacity=".45"/>`
    +`<path d="M14,-138 v-12 M21,-136 v-12 M28,-133 v-12" stroke="#a8741a" stroke-width="4" stroke-linecap="round"/><circle cx="14" cy="-151" r="2.6" fill="#fff3c4"/><circle cx="21" cy="-149" r="2.6" fill="#fff3c4"/><circle cx="28" cy="-146" r="2.6" fill="#fff3c4"/>`
    +B('M-31,-143 L-40,-108 L-14,-100',T,TS)+mano(-12,-100)+B('M31,-143 L40,-124 L24,-144',T,TS)+mano(22,-146);
  else if(o.inst==='violin')inst=`<g transform="translate(6 -152) rotate(-14)"><rect x="18" y="-3" width="44" height="6" fill="#2a1608"/><path d="M60,-5 h12 q3,5 0,10 h-12z" fill="#1c120a"/><ellipse cx="-4" cy="0" rx="15" ry="13" fill="#a8461a" stroke="#5a2208" stroke-width="2"/><ellipse cx="14" cy="0" rx="11" ry="10" fill="#a8461a" stroke="#5a2208" stroke-width="2"/><ellipse cx="5" cy="0" rx="9" ry="8" fill="#a8461a"/><path d="M-2,-6 q3,6 0,12 M10,-6 q-3,6 0,12" stroke="#2a1608" stroke-width="1.4" fill="none"/></g>`
    +B('M31,-143 L62,-134 L68,-150',T,TS)+mano(68,-152)+B('M-31,-143 L-46,-118',T,TS)
    +`<g class="brazo" data-eje="-46 -118">${B('M-46,-118 L-14,-138',T,TS)}${mano(-12,-139)}<path d="M-38,-108 L44,-176" stroke="#3a2212" stroke-width="2.6" stroke-linecap="round"/><path d="M-36,-110 L42,-174" stroke="#f3ead2" stroke-width="1" opacity=".8"/></g>`;
  else inst=`<g class="i-req">${guitarra(-2,-106,-24,.84)}${B('M31,-143 L46,-120 L46,-128',T,TS)}${mano(46,-130)}${B('M-31,-143 L-44,-116',T,TS)}<g class="brazo" data-eje="-44 -116">${B('M-44,-116 L-13,-106',T,TS)}${mano(-10,-105)}</g></g>`
    +`<g class="i-tromp">${trompeta()}${B('M-31,-143 L-38,-122 L13,-165',T,TS)}${mano(15,-167)}${B('M31,-143 L45,-124 L28,-175',T,TS)}${mano(28,-177)}</g>`;
  const bg=o.bigote||0;
  const BIG=[
    `<path d="M-14,-165 Q-7,-171 0,-167 Q7,-171 14,-165 Q16,-162 12,-163 Q6,-165 0,-164 Q-6,-165 -12,-163 Q-16,-162 -14,-165Z" fill="${PELO}"/>`,
    `<path d="M-11,-166 Q-5,-170 0,-167 Q5,-170 11,-166 Q5,-164.5 0,-165.5 Q-5,-164.5 -11,-166Z" fill="${PELO}"/>`,
    `<path d="M-13,-166 Q-6,-171 0,-167 Q6,-171 13,-166 Q17,-168 19,-172 Q18,-163 12,-163 Q6,-165 0,-164.5 Q-6,-165 -12,-163 Q-18,-163 -19,-172 Q-17,-168 -13,-166Z" fill="${PELO}"/>`,
    `<path d="M-15,-166 Q-7,-172 0,-168 Q7,-172 15,-166 Q9,-163 0,-164 Q-9,-163 -15,-166Z" fill="${PELO}"/><path d="M-8,-153.5 Q0,-149 8,-153.5 Q4,-151 0,-151 Q-4,-151 -8,-153.5Z" fill="${PELO}" opacity=".92"/>`
  ][bg];
  return `<g class="musico" id="${id}" data-piel="${PIEL}" data-t="${T}" data-ts="${TS}" transform="translate(${o.x} ${o.y}) scale(${o.s})"><defs>`
   +`<linearGradient id="${id}j" x1="0" x2="1"><stop offset="0" stop-color="${TL}"/><stop offset=".5" stop-color="${T}"/><stop offset="1" stop-color="${TS}"/></linearGradient>`
   +`<linearGradient id="${id}p" x1="0" x2="1"><stop offset="0" stop-color="${T}"/><stop offset="1" stop-color="${TS}"/></linearGradient>`
   +`<radialGradient id="${id}h" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="${TL}"/><stop offset=".6" stop-color="${T}"/><stop offset="1" stop-color="${TS}"/></radialGradient>`
   +`<radialGradient id="${id}f" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${PL}"/><stop offset=".55" stop-color="${PIEL}"/><stop offset="1" stop-color="${PS}"/></radialGradient>`
   +`</defs><ellipse cx="0" cy="4" rx="54" ry="9" fill="#05041a" opacity=".5"/><g class="cuerpo">`
   /* piernas con costura dorada y botonadura */
   +`<path d="M-23,-86 H-3 L-5,-8 H-20Z M3,-86 H23 L20,-8 H5Z" fill="url(#${id}p)"/><path d="M-3,-86 L-5,-8 M3,-86 L5,-8" stroke="${TD}" stroke-width="1.6" opacity=".5"/>`
   +`<path d="M-21,-80 L-18,-12 M21,-80 L18,-12" stroke="${ORO}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/><path d="M-21,-80 L-18,-12 M21,-80 L18,-12" stroke="${ORO2}" stroke-width="3.2" stroke-dasharray="1 7" stroke-linecap="round"/>`
   /* botas */
   +`<g class="pie"><path d="M-25,-10 h21 v8 q1,6 -3,6 h-24 q-3,-1 -1,-5 q5,-1 7,-9z" fill="#2a1a12"/><path d="M-24,-1 q8,-3 21,-2" stroke="#6b4a36" stroke-width="1.4" fill="none" opacity=".7"/><rect x="-14" y="2" width="9" height="3" fill="#120a06"/>`
   +`<path d="M4,-10 h21 q6,3 5,9 q-1,3 -4,3 h-23 q-1,-4 1,-6z" fill="#2a1a12"/><path d="M5,-1 q8,-3 21,-2" stroke="#6b4a36" stroke-width="1.4" fill="none" opacity=".7"/><rect x="4" y="2" width="9" height="3" fill="#120a06"/></g>`
   /* torso: saco corto charro */
   +`<g class="torso"><path d="M-37,-150 Q0,-161 37,-150 L29,-84 Q0,-78 -29,-84Z" fill="url(#${id}j)"/>`
   +`<path d="M-37,-150 Q-31,-142 -30,-124 M37,-150 Q31,-142 30,-124" fill="none" stroke="${ORO}" stroke-width="2" stroke-dasharray="1 4.5" stroke-linecap="round"/>`
   +`<path d="M-10,-155 L10,-155 L0,-116Z" fill="#fffaf0"/>`
   +`<path d="M-11,-157 L-27,-148 L-15,-110 L-1,-117Z M11,-157 L27,-148 L15,-110 L1,-117Z" fill="${TS}" stroke="${ORO}" stroke-width="1.3" stroke-linejoin="round"/>`
   +`<path d="M-29,-84 Q0,-78 29,-84 L30,-93 Q0,-87 -30,-93Z" class="${o.cls}"/><path d="M-30,-93 Q0,-87 30,-93 M-29,-84 Q0,-78 29,-84" fill="none" stroke="${ORO}" stroke-width="1.6"/>`
   +`<rect x="-7" y="-95" width="14" height="11" rx="2.5" fill="${ORO}" stroke="#7a4f08" stroke-width="1.2"/><rect x="-4" y="-92" width="8" height="5" rx="1.5" fill="${ORO2}"/>`
   +`<circle cx="-12" cy="-106" r="2.3" fill="${ORO2}" stroke="#9a6a10" stroke-width=".8"/><circle cx="12" cy="-106" r="2.3" fill="${ORO2}" stroke="#9a6a10" stroke-width=".8"/><circle cx="-14" cy="-118" r="2.2" fill="${ORO2}" stroke="#9a6a10" stroke-width=".8"/><circle cx="14" cy="-118" r="2.2" fill="${ORO2}" stroke="#9a6a10" stroke-width=".8"/>`
   +`</g>`
   +`<rect x="-7" y="-160" width="14" height="13" fill="${PS}"/>`
   /* cabeza: la cabeza gira un poco con el ritmo (giro), el sombrero es el mismo que antes pero con más volumen */
   +`<g class="giro"><g class="cabeza">`
   +`<ellipse cx="0" cy="-181" rx="57" ry="43" fill="url(#${id}h)" stroke="${ORO}" stroke-width="2.5"/>`
   +`<path d="M-53,-168 Q0,-134 53,-168" fill="none" stroke="#fff" stroke-width="2" opacity=".22" stroke-linecap="round"/>`
   +`<ellipse cx="0" cy="-181" rx="46" ry="33" fill="none" stroke="${ORO}" stroke-width="2.6" stroke-dasharray="2 6" stroke-linecap="round"/>`
   +`<ellipse cx="0" cy="-181" rx="51" ry="38" fill="none" stroke="${TD}" stroke-width="1.2" opacity=".35"/>`
   +`<ellipse cx="0" cy="-199" rx="19" ry="15" fill="url(#${id}h)" stroke="${ORO}" stroke-width="1.6"/><path d="M-19,-196 Q0,-183 19,-196 L19,-200 Q0,-188 -19,-200Z" class="${o.cls}"/><ellipse cx="-5" cy="-206" rx="9" ry="4" fill="#fff" opacity=".22"/>`
   +`<circle cx="-20" cy="-173" r="4.3" fill="${PS}"/><circle cx="20" cy="-173" r="4.3" fill="${PS}"/>`
   +`<circle cx="0" cy="-173" r="20.5" fill="url(#${id}f)"/>`
   +`<ellipse cx="-12" cy="-165" rx="4.6" ry="3" fill="#e0707a" opacity=".3"/><ellipse cx="12" cy="-165" rx="4.6" ry="3" fill="#e0707a" opacity=".3"/>`
   +`<path d="M-19,-177 q-1,6 1,10 M19,-177 q1,6 -1,10" stroke="${PELO}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/>`
   +`<g class="ojos"><ellipse cx="-7.2" cy="-176" rx="3.5" ry="2.7" fill="#fbf4ea"/><ellipse cx="7.2" cy="-176" rx="3.5" ry="2.7" fill="#fbf4ea"/><circle cx="-6.6" cy="-175.6" r="2.1" fill="#3a2010"/><circle cx="7.8" cy="-175.6" r="2.1" fill="#3a2010"/><circle cx="-6.6" cy="-175.6" r="1" fill="#0a0504"/><circle cx="7.8" cy="-175.6" r="1" fill="#0a0504"/><circle cx="-5.8" cy="-176.5" r=".7" fill="#fff"/><circle cx="8.6" cy="-176.5" r=".7" fill="#fff"/><path d="M-11,-177.5 q3.8,-3 7.6,0 M3.6,-177.5 q3.8,-3 7.6,0" stroke="${PELO}" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`
   +`<g class="cejas"><path d="M-12.5,-182 q4.5,-3.6 9,-1.2 M3.5,-183.2 q4.5,-2.4 9,1.2" stroke="${PELO}" stroke-width="2.3" fill="none" stroke-linecap="round"/></g>`
   +`<path d="M.5,-176 q-3.5,6 -2,9.5 q2.5,1.4 5,0" fill="none" stroke="${PS}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><circle cx="-1.5" cy="-171.5" r="1.4" fill="${PL}" opacity=".6"/>`
   +BIG
   +`<ellipse class="boca" cx="0" cy="-159.5" rx="5.5" ry="1.3" fill="#4a0f1c"/>`
   +`<path d="M-17,-168 Q-13,-148 0,-146.5 Q13,-148 17,-168" fill="none" stroke="${ORO}" stroke-width="1.5" opacity=".85" stroke-linecap="round"/>`
   +`</g></g>`
   +`<path d="M0,-149 l-15,-8 v16Z M0,-149 l15,-8 v16Z" class="${o.cls}"/><path d="M-15,-157 L0,-149 L-15,-141 M15,-157 L0,-149 L15,-141" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1"/><circle cx="0" cy="-149" r="3.8" class="${o.cls}" stroke="#0d0b2b" stroke-opacity=".35"/>`
   +inst+`</g></g>`;
}

const Esc=(()=>{
  const svg=$('#svg'),COL=['k0','k1','k2','k3','k4','k5'];
  const f1=n=>n.toFixed(1);
  let h='';
  /* --- defs --- */
  h+=`<defs>
  <linearGradient id="gCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c1)"/><stop offset=".55" style="stop-color:var(--c2)"/><stop offset="1" style="stop-color:var(--c3)"/></linearGradient>
  <radialGradient id="gLuna"><stop offset="0" style="stop-color:var(--luna);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--luna);stop-opacity:0"/></radialGradient>
  <radialGradient id="gFarol"><stop offset="0" style="stop-color:var(--luz);stop-opacity:.85"/><stop offset=".35" style="stop-color:var(--luz);stop-opacity:.28"/><stop offset="1" style="stop-color:var(--luz);stop-opacity:0"/></radialGradient>
  <radialGradient id="gCharco"><stop offset="0" style="stop-color:var(--luz);stop-opacity:.6"/><stop offset=".55" style="stop-color:var(--luz);stop-opacity:.17"/><stop offset="1" style="stop-color:var(--luz);stop-opacity:0"/></radialGradient>
  <linearGradient id="gHaz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--luz);stop-opacity:.4"/><stop offset="1" style="stop-color:var(--luz);stop-opacity:0"/></linearGradient>
  <linearGradient id="gBruma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c3);stop-opacity:0"/><stop offset="1" style="stop-color:var(--c3);stop-opacity:.75"/></linearGradient>
  <linearGradient id="gSuelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c3);stop-opacity:.5"/><stop offset=".35" style="stop-color:var(--c2);stop-opacity:.25"/><stop offset="1" style="stop-color:var(--c1);stop-opacity:0"/></linearGradient>
  <radialGradient id="gAmb"><stop offset="0" style="stop-color:var(--luz);stop-opacity:.4"/><stop offset="1" style="stop-color:var(--luz);stop-opacity:0"/></radialGradient>
  </defs>`;
  /* --- cielo (f .04) --- */
  let est='';
  for(let i=0;i<150;i++){const x=-300+azar()*1500,y=-60+azar()*400,r=.4+azar()*1.3;if(Math.hypot(x-470,y-150)<80)continue;est+=`<circle class="estrella" cx="${f1(x)}" cy="${f1(y)}" r="${r.toFixed(2)}" fill="#fff" style="animation-delay:-${(azar()*4).toFixed(2)}s;animation-duration:${(2.4+azar()*3).toFixed(2)}s"/>`;}
  h+=`<g class="cap" data-f=".04"><rect x="-500" y="-300" width="2000" height="820" fill="url(#gCielo)"/>${est}
   <g class="nube" fill="var(--p3)" opacity=".13"><ellipse cx="90" cy="120" rx="120" ry="14"/><ellipse cx="170" cy="104" rx="76" ry="12"/></g>
   <g class="nube" fill="var(--p3)" opacity=".1" style="animation-duration:140s;animation-direction:alternate-reverse"><ellipse cx="760" cy="190" rx="140" ry="13"/></g></g>`;
  /* --- luna con aro ecualizador (f .08) --- */
  h+=`<g class="cap" data-f=".08"><circle cx="470" cy="150" r="190" fill="url(#gLuna)"/><circle cx="470" cy="150" r="50" style="fill:var(--luna)"/>
   <g fill="#000" opacity=".09"><circle cx="452" cy="136" r="9"/><circle cx="488" cy="168" r="13"/><circle cx="494" cy="128" r="5"/><circle cx="462" cy="172" r="4"/></g>
   <path id="ecual" d="" fill="none" stroke-width="3" stroke-linecap="round" style="stroke:var(--luna)" opacity=".75"/></g>`;
  /* --- horizonte lejano con catedral (f .14) --- */
  let lej='',x=-340;
  while(x<1160){const w=26+azar()*50,al=50+azar()*100;lej+=`<rect x="${f1(x)}" y="${f1(455-al)}" width="${f1(w+1)}" height="${f1(al)}"/>`;if(azar()<.3)lej+=`<path d="M${f1(x)},${f1(455-al)} l${f1(w/2)},-${f1(14+azar()*18)} l${f1(w/2)},${f1(14)}z"/>`;x+=w;}
  lej+=`<rect x="238" y="352" width="150" height="110"/><rect x="246" y="262" width="36" height="110"/><rect x="344" y="262" width="36" height="110"/><path d="M242,262 L264,214 L286,262z M340,262 L362,214 L384,262z"/><path d="M270,352 A43,43 0 0 1 356,352z"/><rect x="312" y="288" width="3" height="22"/><rect x="306" y="294" width="15" height="3"/><rect x="261" y="196" width="3" height="20"/><rect x="256" y="202" width="13" height="3"/><rect x="359" y="196" width="3" height="20"/><rect x="354" y="202" width="13" height="3"/>`;
  let lu='';for(let i=0;i<46;i++){lu+=`<rect x="${f1(-320+azar()*1450)}" y="${f1(360+azar()*85)}" width="3" height="5" opacity="${(.3+azar()*.5).toFixed(2)}"/>`;}
  h+=`<g class="cap" data-f=".14"><g class="sil">${lej}</g><g class="luz">${lu}</g><rect x="-400" y="330" width="1800" height="130" fill="url(#gBruma)"/></g>`;
  /* --- fachadas coloniales (f .3) --- */
  const vent=[];let casas='',gatoX=0,gatoY=0,buga='';
  x=-360;
  for(let i=0;x<1120;i++){
    const w=Math.round(190+azar()*70),top=Math.round(282+azar()*50),c=['f1','f2','f3'][i%3],n=Math.max(2,Math.floor(w/80));
    casas+=`<rect class="${c}" x="${x}" y="${top}" width="${w}" height="${455-top}"/><rect x="${x-3}" y="${top-8}" width="${w+6}" height="12" fill="#fff" opacity=".1"/><rect x="${x+w-8}" y="${top}" width="8" height="${455-top}" fill="#000" opacity=".28"/><rect x="${x}" y="418" width="${w}" height="37" fill="#000" opacity=".3"/>`;
    if(azar()<.5)casas+=`<rect class="f2" x="${x+w*.72}" y="${top-34}" width="16" height="30"/><rect x="${x+w*.72-3}" y="${top-38}" width="22" height="6" fill="#fff" opacity=".1"/>`;
    for(let j=0;j<n;j++){
      const wx=x+(w/n)*(j+.5)-23,wy=top+36,cx=wx+23;
      let g=`<g class="vent" id="@"><path d="M${f1(wx-5)},${f1(wy+76)} V${f1(wy+23)} a28,28 0 0 1 56,0 V${f1(wy+76)}z" fill="#07050f"/><path class="vid" d="M${f1(wx)},${f1(wy+72)} V${f1(wy+23)} a23,23 0 0 1 46,0 V${f1(wy+72)}z"/><g class="vecino"><circle cx="${f1(cx)}" cy="${f1(wy+46)}" r="10"/><path d="M${f1(cx-17)},${f1(wy+72)} q17,-26 34,0z"/></g><path d="M${f1(cx)},${f1(wy)} V${f1(wy+72)} M${f1(wx)},${f1(wy+36)} H${f1(wx+46)}" stroke="#07050f" stroke-width="3"/><rect x="${f1(wx-8)}" y="${f1(wy+74)}" width="62" height="6" fill="#07050f"/>`;
      if((i+j)%3===0)g+=`<path d="M${f1(wx-8)},${f1(wy+60)} H${f1(wx+54)} M${f1(wx-4)},${f1(wy+60)} v14 M${f1(wx+8)},${f1(wy+60)} v14 M${f1(wx+20)},${f1(wy+60)} v14 M${f1(wx+32)},${f1(wy+60)} v14 M${f1(wx+50)},${f1(wy+60)} v14" stroke="#07050f" stroke-width="2.4" fill="none"/>`;
      if((i+j)%2===0)g+=`<g><circle class="k${(i+j)%4}" cx="${f1(wx+8)}" cy="${f1(wy+70)}" r="6"/><circle class="k${(i+j+2)%4}" cx="${f1(wx+20)}" cy="${f1(wy+67)}" r="7"/><circle class="k${(i+j+1)%4}" cx="${f1(wx+34)}" cy="${f1(wy+70)}" r="6"/></g>`;
      g+='</g>';vent.push({d:Math.abs(cx-400),g});
    }
    casas+=`<path d="M${x+w/2-17},455 V422 a17,17 0 0 1 34,0 V455z" fill="#07050f" opacity=".7"/>`;
    if(azar()<.55)buga+=`<g><circle class="k0" cx="${x+w}" cy="${top+10}" r="22" opacity=".9"/><circle class="k3" cx="${x+w-16}" cy="${top+22}" r="16" opacity=".85"/><circle class="k0" cx="${x+w+6}" cy="${top+40}" r="17" opacity=".9"/><circle class="k4" cx="${x+w-4}" cy="${top+58}" r="12" opacity=".85"/><circle class="k3" cx="${x+w+2}" cy="${top+78}" r="9"/><circle class="k0" cx="${x+w-9}" cy="${top-1}" r="10"/></g>`;
    if(Math.abs(x+w*.4-480)<150&&!gatoX){gatoX=x+w*.4;gatoY=top-8;}
    x+=w;
  }
  vent.sort((a,b)=>a.d-b.d);
  casas+=vent.map((v,i)=>v.g.replace('id="@"',`id="v${i}"`)).join('');
  const gato=`<g transform="translate(${f1(gatoX)} ${f1(gatoY)})" fill="#050310"><ellipse cx="0" cy="-8" rx="15" ry="11"/><circle cx="-14" cy="-20" r="8"/><path d="M-20,-24 l2,-9 l6,6z M-12,-27 l5,-8 l3,9z"/><path class="cola" d="M13,-4 q16,2 14,-16" fill="none" stroke="#050310" stroke-width="4" stroke-linecap="round"/><circle cx="-16.5" cy="-20.5" r="1.3" fill="#ffd95e"/><circle cx="-11.5" cy="-20.5" r="1.3" fill="#ffd95e"/></g>`;
  h+=`<g class="cap" data-f=".3">${casas}${buga}${gato}<rect x="-400" y="300" width="1800" height="160" fill="url(#gBruma)" opacity=".28"/></g>`;
  /* --- papel picado y foquitos (f .5) --- */
  let pic='';
  const cuerda=(a,b,c,n,t0)=>{
    let s=`<path d="M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}" fill="none" stroke="#d9c7a3" stroke-width="1" opacity=".55"/>`;
    for(let i=0;i<n;i++){
      const t=.03+.94*i/(n-1),u=1-t,px=u*u*a[0]+2*u*t*b[0]+t*t*c[0],py=u*u*a[1]+2*u*t*b[1]+t*t*c[1];
      const ang=Math.atan2(2*u*(b[1]-a[1])+2*t*(c[1]-b[1]),2*u*(b[0]-a[0])+2*t*(c[0]-b[0]))*180/Math.PI;
      s+=`<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(ang)})"><path class="bandera ${COL[(i+t0)%6]}" fill-rule="evenodd" opacity=".93" style="animation-delay:-${(azar()*3.6).toFixed(2)}s" d="M-11,0 H11 V15 l-3.6,4.5 l-3.7,-4.5 l-3.7,4.5 l-3.7,-4.5 l-3.7,4.5 l-3.6,-4.5Z M0,4.5 l3.6,3.6 l-3.6,3.6 l-3.6,-3.6Z"/></g>`;
    }
    return s;
  };
  pic+=`<g id="picado">${cuerda([-300,205],[400,395],[1100,215],30,0)}${cuerda([-300,240],[360,420],[1100,236],30,3)}</g>`;
  let focos=`<path d="M-300,270 Q450,470 1100,262" fill="none" stroke="#0c0714" stroke-width="2"/><g id="focos">`;
  for(let i=0;i<34;i++){const t=.02+.96*i/33,u=1-t,px=u*u*-300+2*u*t*450+t*t*1100,py=u*u*270+2*u*t*470+t*t*262+4;focos+=`<g class="foco" style="animation-delay:-${(azar()*2.6).toFixed(2)}s"><circle cx="${f1(px)}" cy="${f1(py)}" r="14" fill="url(#gFarol)"/><circle cx="${f1(px)}" cy="${f1(py)}" r="3.4" fill="#fff4d2"/></g>`;}
  const manta=`<g id="manta" style="display:none"><path id="mCuerda" d="" stroke="#d9c7a3" stroke-width="1.4" fill="none" opacity=".8"/><path id="mTela" d="" fill="#fff1d6" stroke="#e3a422" stroke-width="3"/><path id="mBorde" d="" fill="none" stroke="#e3a422" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/><text id="mPara" x="414" y="262" text-anchor="middle" font-family="Instrument Sans,system-ui,sans-serif" font-weight="600" font-size="15" letter-spacing="3" fill="#9c2b6c">PARA</text><text id="mNombre" x="414" y="304" text-anchor="middle" font-family="Gloock,Fraunces,Georgia,serif" font-size="42" fill="#5a1438"></text><g id="mFocos"></g></g>`;
  h+=`<g class="cap" data-f=".5">${pic}${focos}${manta}</g></g>`;
  /* --- calle y farol (f .62) --- */
  let emp='<g fill="#cdb8ff" opacity=".05">';
  for(let y=470,f=0;y<830;f++){const rx=12+(y-470)*.055,ry=rx*.36,paso=rx*2.4;for(let xx=-420-(f%2)*paso/2;xx<1240;xx+=paso)emp+=`<ellipse cx="${f1(xx)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}"/>`;y+=ry*2.8;}
  emp+='</g>';
  h+=`<g class="cap" data-f=".62"><rect x="-500" y="455" width="2000" height="600" class="sil"/><rect x="-500" y="455" width="2000" height="600" fill="url(#gSuelo)"/><rect x="-500" y="455" width="2000" height="12" fill="#fff" opacity=".07"/>${emp}
   <ellipse cx="260" cy="590" rx="360" ry="92" fill="url(#gCharco)"/>
   
   <g class="sil"><rect x="223" y="300" width="9" height="196"/><path d="M214,496 h27 l-4,-16 h-19z M212,300 h31 l-5,-9 h-21z"/><path d="M227,330 q-26,0 -34,-26" fill="none" stroke="#07050f" stroke-width="3"/><path d="M190,296 h14 v10 h-14z"/></g>
   <path d="M213,292 L217,258 H238 L242,292Z" class="luz" stroke="#07050f" stroke-width="3"/><path d="M211,258 H244 L227.5,238Z" class="sil"/><path d="M227.5,258 V292" stroke="#07050f" stroke-width="2"/>
   <circle class="farol-luz" cx="228" cy="275" r="230" fill="url(#gFarol)" style="mix-blend-mode:screen"/></g>`;
  /* --- músicos (f .85) --- */
  h+=`<g class="cap" data-f=".85"><ellipse cx="410" cy="520" rx="260" ry="140" fill="url(#gAmb)" opacity=".5" style="mix-blend-mode:screen"/><g id="musicos"></g></g>`;
  /* --- balcón (f 1.35) --- */
  let bar='';
  for(let xx=-420;xx<=1240;xx+=41){const c=xx+20.5;bar+=`<rect x="${xx-2.5}" y="652" width="5" height="170" fill="#05030c"/><path d="M${xx-2.5},652 V820" stroke="#3b347e" stroke-width="1" opacity=".7"/><path d="M${c},668 c-14,6 -14,27 0,31 c14,4 14,25 0,31 M${c},668 c14,6 14,27 0,31 c-14,4 -14,25 0,31" fill="none" stroke="#05030c" stroke-width="3.4"/><circle cx="${c}" cy="699" r="3.6" fill="#05030c"/><path d="M${xx-2.5},646 l2.5,-9 l2.5,9z" fill="#05030c"/>`;}
  const maceta=(x,cl)=>`<g transform="translate(${x} 652)"><g class="sil"><circle cx="-18" cy="-62" r="14"/><circle cx="6" cy="-72" r="17"/><circle cx="26" cy="-58" r="13"/><circle cx="-2" cy="-54" r="14"/></g><g class="${cl}"><circle cx="-20" cy="-80" r="8"/><circle cx="8" cy="-92" r="9"/><circle cx="28" cy="-74" r="7"/><circle cx="-6" cy="-66" r="6"/></g><path d="M-28,-40 H28 L22,0 H-22Z" fill="#7a3418"/><rect x="-32" y="-46" width="64" height="9" rx="3" fill="#a24a22"/><path d="M-24,-22 H24" stroke="#f1d9a8" stroke-width="5" stroke-dasharray="6 4" opacity=".8"/></g>`;
  h+=`<g class="cap" data-f="1.35"><rect x="-440" y="640" width="1900" height="14" rx="4" fill="#05030c"/><path d="M-440,641.5 H1460" stroke="#6a5fc0" stroke-width="2" opacity=".55"/>${bar}<rect x="-440" y="772" width="1900" height="8" fill="#05030c"/>${maceta(236,'k0')}${maceta(600,'k1')}</g>`;
  svg.innerHTML=h;

  /* --- hojas desenfocadas en primer plano (fuera del mundo del SVG) --- */
  const hojasHTML=`<svg viewBox="0 0 200 200" aria-hidden="true"><g class="sil" opacity=".95"><ellipse cx="40" cy="30" rx="80" ry="20" transform="rotate(38 40 30)"/><ellipse cx="86" cy="22" rx="70" ry="16" transform="rotate(62 86 22)"/><ellipse cx="20" cy="86" rx="72" ry="17" transform="rotate(14 20 86)"/><ellipse cx="118" cy="48" rx="50" ry="13" transform="rotate(78 118 48)"/></g><g><circle class="k0" cx="88" cy="96" r="13"/><circle class="k3" cx="70" cy="116" r="10"/><circle class="k0" cx="112" cy="116" r="8"/><circle class="k4" cx="52" cy="140" r="7"/></g></svg>`;
  const hojas=[['h-izq',1],['h-der',-1]].map(([c,s])=>{const d=document.createElement('div');d.className='hojas '+c;d.innerHTML=hojasHTML;$('#mundo').insertBefore(d,$('#fx'));return {d,s};});

  const capas=[...svg.querySelectorAll('.cap')].map(g=>({g,f:+g.dataset.f}));
  /* músicos */
  $('#musicos').innerHTML=musico({id:'m4',x:192,y:590,s:1.04,cls:'k3',inst:'trompeta',piel:'#c98a5c',bigote:2,traje:'vino'})+musico({id:'m5',x:640,y:590,s:1.04,cls:'k4',inst:'tuba',piel:'#a2643c',bigote:3,traje:'crema'})+musico({id:'m1',x:300,y:604,s:1.12,cls:'k0',inst:'requinto',piel:'#d19a6e',bigote:1,traje:'crema'})+musico({id:'m3',x:528,y:604,s:1.12,cls:'k1',inst:'guitarron',piel:'#b06f45',bigote:0,traje:'vino'})+musico({id:'m2',x:414,y:620,s:1.22,cls:'k2',inst:'guitarra',piel:'#b9764a',bigote:2,traje:'negro'});
  /* entregas a la cámara: un músico camina al frente, extiende el brazo y ofrece un objeto (sobre o ramo) */
  const RAMO=`<path d="M-3,10 L3,10 L2,40 L-2,40Z" fill="#2f7a3f"/><path d="M-17,6 L0,44 L17,6Z" fill="#fbe9c9" stroke="#d6b27a" stroke-width="1.4"/><path d="M-8,26 q8,-4 16,0 l-3,5 q-5,-3 -10,0z" fill="#ff5c93"/>`
    +[[-11,-3,'#2f9a5a',-.6],[11,-3,'#2f9a5a',.6],[0,-16,'#3aa866',0]].map(([x,y,c,r])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="${c}" transform="rotate(${f1(r*57)} ${x} ${y})"/>`).join('')
    +[[-9,-6,'#f02763'],[9,-6,'#ff5c93'],[0,-11,'#e31b58'],[-4,1,'#ff7aa8'],[5,1,'#f02763'],[0,-3,'#ffc0d4']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="6.5" fill="${c}"/><path d="M${x-3},${y} a3,3 0 1 1 3,3" fill="none" stroke="#9c0f3d" stroke-width="1.2"/>`).join('');
  const OBJ={sobre:`<g transform="translate(-20 -14)"><rect width="40" height="28" rx="3" fill="#fff4e0" stroke="#c9a46a" stroke-width="1.5"/><path d="M1,2 L20,16 L39,2" fill="none" stroke="#c9a46a" stroke-width="1.5"/><circle cx="20" cy="16" r="5" fill="#c81d4f"/></g>`,ramo:`<g transform="translate(0 -6)">${RAMO}</g>`};
  const IDS=['m1','m2','m3','m4','m5'],entP={};
  function prepEnt(id){
    if(entP[id])return entP[id];
    const m=document.getElementById(id),T=m.getAttribute('transform'),n=/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/.exec(T);
    m.insertAdjacentHTML('beforeend',`<g class="entrega" style="display:none"><path class="bE1" fill="none" stroke="${m.dataset.ts||'#cdb68a'}" stroke-linecap="round"/><path class="bE2" fill="none" stroke="${m.dataset.t||'#f1e2c4'}" stroke-linecap="round"/><g class="obj"></g><circle class="manoE" fill="${m.dataset.piel||'#b9764a'}"/></g>`);
    const g=m.lastElementChild;
    return entP[id]={m,T,x0:+n[1],y0:+n[2],s0:+n[3],sig:m.nextSibling,g,obj:g.querySelector('.obj'),b1:g.querySelector('.bE1'),b2:g.querySelector('.bE2'),mano:g.querySelector('.manoE')};
  }
  let ent=null;
  const suave=x=>x*x*(3-2*x);
  const ms=['m1','m2','m3','m4','m5'].map(id=>{const g=document.getElementById(id);return {giro:g.querySelector('.giro'),ojos:g.querySelector('.ojos'),cejas:g.querySelector('.cejas'),torso:g.querySelector('.torso'),pie:g.querySelector('.pie'),parp:1+Math.random()*3,parpT:-9,cuerpo:g.querySelector('.cuerpo'),brazos:[...g.querySelectorAll('.brazo')],boca:g.querySelector('.boca'),cabeza:g.querySelector('.cabeza'),arm:0,canto:0,ab:0};});
  const gPic=$('#picado'),gFocos=$('#focos'),ecual=$('#ecual'),elApp=$('#app');
  let golpe=1,tVent=[],qAnt=0;
  for(let i=0;i<40;i++){const v=document.getElementById('v'+i);if(!v)break;tVent.push(v);if(i>=4&&i%3===1)v.classList.add('tenue');}
  return {
    ms,
    paleta(i){
      pal=PALETAS[i%PALETAS.length];
      const s=elApp.style;
      s.setProperty('--c1',pal.c[0]);s.setProperty('--c2',pal.c[1]);s.setProperty('--c3',pal.c[2]);s.setProperty('--luz',pal.luz);s.setProperty('--ac',pal.ac);s.setProperty('--luna',pal.luna);s.setProperty('--sil',pal.sil);
      pal.pic.forEach((c,j)=>s.setProperty('--p'+j,c));pal.fac.forEach((c,j)=>s.setProperty('--f'+(j+1),c));
    },
    camara(){
      const q=acotar(Geo.W/Geo.k/600,.6,1);
      if(q!==qAnt){qAnt=q;$('#musicos').setAttribute('transform',`translate(414 640) scale(${q.toFixed(3)}) translate(-414 -640)`);}
      for(const c of capas)c.g.setAttribute('transform',`translate(${f1(-Cam.x*Geo.amp*c.f)} ${f1(-Cam.y*Geo.ampY*c.f)})`);
      for(const o of hojas)o.d.style.translate=`${f1(-Cam.x*Geo.amp*Geo.k*2.2*o.s)}px ${f1(-Cam.y*Geo.ampY*Geo.k*2)}px`;
    },
    impulso(k,v){ms[k].arm=v;},
    cantar(quienes,seg){quienes.forEach(k=>{ms[k].canto=Math.max(ms[k].canto,seg);});},
    RAMO,
    nombre(txt){
      const g=$('#manta');
      if(!txt){g.style.display='none';return;}
      g.style.display='';
      const t=$('#mNombre');t.textContent=txt;t.setAttribute('font-size','42');
      let w=0;try{w=t.getComputedTextLength();}catch(e){}
      if(!w)w=txt.length*22;
      if(w>430){t.setAttribute('font-size',(42*430/w).toFixed(1));w=430;}
      const a=Math.max(150,w+70)/2,x0=414-a,x1=414+a,y0=236,y1=322;
      let d=`M${f1(x0)},${y0} H${f1(x1)} V${y1}`;
      const n=Math.max(4,Math.round(a/14));
      for(let i=0;i<n;i++){const xa=x1-(i+.5)*2*a/n,xb=x1-(i+1)*2*a/n;d+=` L${f1(xa)},${y1+12} L${f1(xb)},${y1}`;}
      $('#mTela').setAttribute('d',d+'Z');
      $('#mBorde').setAttribute('d',`M${f1(x0+8)},${y0+8} H${f1(x1-8)} V${y1-6} H${f1(x0+8)}Z`);
      $('#mCuerda').setAttribute('d',`M${f1(x0+6)},${y0} L${f1(x0-60)},${y0-34} M${f1(x1-6)},${y0} L${f1(x1+60)},${y0-34}`);
      let fo='';const m=Math.max(5,Math.round(a/24));
      for(let i=0;i<=m;i++){const x=x0+i*2*a/m;fo+=`<g class="foco" style="animation-delay:-${(i*.37%2.6).toFixed(2)}s"><circle cx="${f1(x)}" cy="${y0-2}" r="11" fill="url(#gFarol)"/><circle cx="${f1(x)}" cy="${y0-2}" r="3" fill="#fff4d2"/></g>`;}
      $('#mFocos').innerHTML=fo;
    },
    saludar(k){const c=ms[k].cabeza;c.classList.remove('saluda');void c.getBoundingClientRect();c.classList.add('saluda');},
    punteo(){golpe=-golpe;ms[0].arm=5*golpe;},
    /* nivel: energía de la música (0..1); fr: espectro */
    /* entrega: el músico camina a la cámara, ofrece el objeto y al final avisa con su posición en pantalla */
    get ocupado(){return !!ent;},
    entregar(listo,id,obj){
      if(ent)return false;
      id=id||'m2';const d=prepEnt(id);
      d.obj.innerHTML=OBJ[obj||'sobre'];d.obj.style.visibility='';d.g.style.display='';
      d.m.parentNode.appendChild(d.m);
      ent={e:0,listo,vuelta:-1,d,i:IDS.indexOf(id)};
      return true;
    },
    animar(t,dt,compas,tocando,brinco,nivel,fr,reloj){
      if(ent){
        ent.e+=dt*(REDUCE?3:1);
        const e=ent.e,D=ent.d;
        let w=suave(acotar(e/1.2,0,1)),fin=false;
        if(ent.vuelta>=0){const v=suave(acotar((e-ent.vuelta)/1.1,0,1));w*=1-v;fin=v>=1;}
        ent.paso=w;
        D.m.setAttribute('transform',`translate(${f1(mezcla(D.x0,414,w*.7))} ${f1(mezcla(D.y0,725,w))}) scale(${(mezcla(D.s0,2.05,w)).toFixed(3)})`);
        if(ent.vuelta<0){
          const h=suave(acotar((e-.55)/.6,0,1)),p=suave(acotar((e-1.15)/.6,0,1));
          const x=mezcla(mezcla(-6,8,h),12,p),y=mezcla(mezcla(-100,-132,h),-122,p),k=mezcla(.45,1.15,h)*mezcla(1,2.4,p);
          D.obj.setAttribute('transform',`translate(${f1(x)} ${f1(y)}) rotate(${f1(mezcla(-24,-4,h)+Math.sin(e*8)*2*(1-p))}) scale(${k.toFixed(3)})`);
          /* brazo extendido: más grueso cuanto más se acerca a la cámara */
          const hx=x+2,hy=y+12*k*.55,ex=mezcla(44,30,p),ey=mezcla(-118,-122,p),dd=`M31,-143 Q${f1(ex)},${f1(ey)} ${f1(hx)},${f1(hy)}`,g=1+p*1.6;
          D.b1.setAttribute('d',dd);D.b2.setAttribute('d',dd);D.b1.setAttribute('stroke-width',(14.5*g).toFixed(1));D.b2.setAttribute('stroke-width',(11.5*g).toFixed(1));
          D.mano.setAttribute('cx',f1(hx));D.mano.setAttribute('cy',f1(hy));D.mano.setAttribute('r',(6.5*g).toFixed(1));
          D.g.style.opacity=acotar(e/.4,0,1);
          if(e>=1.8){const rc=D.obj.getBoundingClientRect(),cb=ent.listo;ent.listo=null;ent.vuelta=e+.5;D.obj.style.visibility='hidden';cb&&cb(rc);}
        }else D.g.style.opacity=acotar(1-(e-ent.vuelta)/.4,0,1);
        if(fin){D.m.setAttribute('transform',D.T);D.g.style.display='none';D.m.parentNode.insertBefore(D.m,D.sig);ent=null;}
      }
      ms.forEach((m,i)=>{
        let ang=0,dy=0;
        if(!REDUCE){
          if(tocando){ang=2.1*Math.sin(Math.PI*2*t/(compas*2)+i*.9);if(brinco)dy=-2.6*Math.abs(Math.sin(Math.PI*t/(compas/2)+i*.5));dy-=nivel*1.6;}
          else{ang=.5*Math.sin(reloj*.9+i*1.3);dy=.8*Math.sin(reloj*1.4+i);}
        }
        if(i===4)dy-=Math.abs(m.arm)*.5;
        if(ent&&i===ent.i&&ent.paso>.02&&ent.paso<.98)dy-=4*Math.abs(Math.sin(ent.e*8));
        if(i===3)ang-=m.ab*5;
        m.cuerpo.setAttribute('transform',`translate(0 ${dy.toFixed(2)}) rotate(${ang.toFixed(2)})`);
        m.arm*=Math.exp(-dt*9);
        m.brazos.forEach(b=>b.setAttribute('transform',`rotate(${m.arm.toFixed(2)} ${b.dataset.eje})`));
        m.canto=Math.max(0,m.canto-dt);
        const meta=m.canto>0?.65+.35*Math.sin(t*17+i):0;
        m.ab+=(meta-m.ab)*Math.min(1,dt*16);
        m.boca.setAttribute('ry',(1.3+m.ab*5.2).toFixed(2));
        m.boca.setAttribute('rx',(5.5-m.ab*1.2).toFixed(2));
        if(m.giro){const gg=REDUCE?0:(tocando?2.6*Math.sin(Math.PI*2*t/(compas*2)+i*.9+.7)+m.ab*2.2:1.1*Math.sin(reloj*.7+i));m.giro.setAttribute('transform',`rotate(${gg.toFixed(2)} 0 -150)`);}
        if(m.ojos){
          if(reloj>m.parp){m.parpT=reloj;m.parp=reloj+2.2+Math.random()*3.8;}
          const q=reloj-m.parpT,sc=q<.15?1-.93*Math.sin(Math.PI*q/.15):1;
          m.ojos.setAttribute('transform',`translate(0 ${(-176*(1-sc)).toFixed(2)}) scale(1 ${sc.toFixed(3)})`);
          m.cejas.setAttribute('transform',`translate(0 ${(-m.ab*2.2-(tocando?.6:0)).toFixed(2)})`);
        }
        if(m.torso&&!REDUCE){const bb=1+.011*Math.sin(reloj*1.7+i*1.3)+nivel*.012;m.torso.setAttribute('transform',`translate(0 ${(-86*(1-bb)).toFixed(2)}) scale(1 ${bb.toFixed(4)})`);}
        if(m.pie&&!REDUCE)m.pie.setAttribute('transform',`translate(0 ${tocando?(-2.4*Math.max(0,Math.sin(Math.PI*t/(compas/2)+i*.8))).toFixed(2):0})`);
      });
      gPic.style.setProperty('--sw',(5+nivel*13).toFixed(1));
      gFocos.style.setProperty('--lv',nivel.toFixed(2));
      /* aro de la luna: espectro del audio */
      let d='';
      for(let i=0;i<72;i++){
        const b=i<36?i:71-i,v=fr?fr[Math.min(31,Math.floor(b*.85))]:0,a=i/72*6.2832-1.5708;
        const l=3+(REDUCE?0:1.6*Math.sin(reloj*2+i*.7))+v*34,r0=60,c=Math.cos(a),s=Math.sin(a);
        d+=`M${f1(470+c*r0)},${f1(150+s*r0)}L${f1(470+c*(r0+l))},${f1(150+s*(r0+l))}`;
      }
      ecual.setAttribute('d',d);
    },
    ventana(i,on){const v=tVent[i];if(v){v.classList.remove('tenue');v.classList.toggle('encendida',on);}},
    todasVentanas(on){tVent.slice(0,6).forEach((v,i)=>{v.classList.remove('tenue');setTimeout(()=>v.classList.toggle('encendida',on),i*260);});}
  };
})();

/* ---------- partículas: brasas, luciérnagas, notas, flores, fuegos artificiales ---------- */
const Fx=(()=>{
  const cv=$('#fx'),g=cv.getContext('2d');
  let dpr=1,fugaz=null,destello=0,destelloC='#fff';
  const notas=[],petalos=[],rosas=[],suelo=[],chispas=[],brasas=[],cohetes=[],astillas=[],polvo=[];
  const bichos=[[540,330],[575,380],[205,400],[90,560],[690,560],[470,520],[330,500],[760,430],[20,430],[620,470],[150,500]].map(([x,y])=>({x,y,a:20+azar()*30,b:14+azar()*20,fx:.2+azar()*.3,fy:.25+azar()*.3,fa:.6+azar()*.9,p:azar()*6}));
  for(let i=0;i<9;i++)polvo.push({x:azar()*1200-200,y:azar()*800,r:10+azar()*26,a:.04+azar()*.07,vx:(azar()-.5)*8,vy:-(azar()*6)-2,c:i%3});
  const spr={};
  function sprite(c){
    if(spr[c])return spr[c];
    const s=document.createElement('canvas');s.width=s.height=64;const x=s.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,rgba(c,1));gr.addColorStop(.22,rgba(c,.5));gr.addColorStop(1,rgba(c,0));x.fillStyle=gr;x.fillRect(0,0,64,64);return spr[c]=s;
  }
  function medir(){
    const r=cv.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.75);
    cv.width=Math.max(1,Math.round(r.width*dpr));cv.height=Math.max(1,Math.round(r.height*dpr));medirGeo(r);
  }
  const luzf=(c,x,y,r,a)=>{g.globalAlpha=a;g.drawImage(sprite(c),x-r,y-r,r*2,r*2);};
  function figNota(n,X,Y,al){
    const K=Geo.k;
    luzf(n.color,X,Y,26*K*n.s,al*.55);
    g.globalAlpha=al;g.fillStyle=n.color;g.font=`${Math.round(26*K*n.s)}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';
    g.save();g.translate(X,Y);g.rotate(n.rot);g.fillText(n.tipo?'♫':'♪',0,0);g.restore();
  }
  function figRosa(X,Y,s,rot,al){
    g.save();g.translate(X,Y);g.rotate(rot);g.scale(s,s);g.globalAlpha=al;g.lineCap='round';
    g.strokeStyle='#2f9a5a';g.lineWidth=2;g.beginPath();g.moveTo(0,4);g.lineTo(0,20);g.stroke();
    g.fillStyle='#2f9a5a';g.beginPath();g.ellipse(4,13,4.5,2,.5,0,7);g.fill();
    g.fillStyle='#f02763';g.beginPath();g.arc(0,0,6.5,0,7);g.fill();
    g.strokeStyle='#9c0f3d';g.lineWidth=1.3;g.beginPath();g.arc(0,0,3.6,.4,4.6);g.stroke();g.beginPath();g.arc(.6,.3,1.5,2.6,7.2);g.stroke();
    g.restore();
  }
  function estallar(x,y,color,n){
    const cols=[color,pal.luz,pal.luna,pal.ac];
    for(let i=0;i<n;i++){
      const a=i/n*6.2832+azar()*.2,v=(i%2?.6:1)*(95+azar()*130);
      astillas.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,e:0,vida:1.6+azar()*1.2,c:cols[i%4],px:x,py:y});
    }
    destello=.6;destelloC=color;
  }
  function dibujar(t,dt,nivel){
    const K=Geo.k;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(dpr,0,0,dpr,0,0);
    g.globalCompositeOperation='lighter';
    if(destello>.01){g.globalAlpha=destello*.16;g.fillStyle=destelloC;g.fillRect(0,0,Geo.W,Geo.H);destello*=Math.exp(-dt*4);}
    /* fuegos artificiales (lejos: f .12) */
    for(let i=cohetes.length-1;i>=0;i--){
      const c=cohetes[i];c.p+=dt/c.dur;
      if(c.p>=1){estallar(c.x,c.y1,c.color,REDUCE?30:84);cohetes.splice(i,1);continue;}
      const y=mezcla(c.y0,c.y1,1-Math.pow(1-c.p,2)),X=proyX(c.x+Math.sin(c.p*9)*3,.12),Y=proyY(y,.12);
      luzf('#ffe9c0',X,Y,9*K,1);luzf(c.color,X,Y+14*K,16*K,.45);
    }
    for(let i=astillas.length-1;i>=0;i--){
      const s=astillas[i];s.e+=dt;if(s.e>s.vida){astillas.splice(i,1);continue;}
      s.px=s.x;s.py=s.y;s.vx*=Math.exp(-dt*1.6);s.vy=s.vy*Math.exp(-dt*1.6)+62*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
      const p=s.e/s.vida,al=Math.pow(1-p,1.4),X=proyX(s.x,.12),Y=proyY(s.y,.12);
      g.globalAlpha=al*.8;g.strokeStyle=s.c;g.lineWidth=2.6*K;g.lineCap='round';g.beginPath();g.moveTo(proyX(s.px,.12),proyY(s.py,.12));g.lineTo(X,Y);g.stroke();
      luzf(s.c,X,Y,11*K*(1-p*.5),al*.95);
    }
    /* brasas del farol (f .62) */
    if(!REDUCE&&brasas.length<16&&azar()<.12)brasas.push({x:228+(azar()-.5)*10,y:276,vx:(azar()-.5)*14,vy:-(14+azar()*22),e:0,vida:3+azar()*3,r:2+azar()*3});
    for(let i=brasas.length-1;i>=0;i--){
      const b=brasas[i];b.e+=dt;if(b.e>b.vida){brasas.splice(i,1);continue;}
      b.x+=(b.vx+Math.sin(b.e*2+i)*8)*dt;b.y+=b.vy*dt;
      luzf(pal.luz,proyX(b.x,.62),proyY(b.y,.62),b.r*K*3,Math.sin(Math.PI*b.e/b.vida)*.9);
    }
    /* luciérnagas (f .8) */
    for(const b of bichos){
      const al=Math.max(0,Math.sin(t*b.fa+b.p)),x=b.x+b.a*Math.sin(t*b.fx+b.p),y=b.y+b.b*Math.sin(t*b.fy+b.p*2);
      if(al<.05)continue;
      const X=proyX(x,.8),Y=proyY(y,.8);luzf('#d9ff7a',X,Y,10*K,al*.55);luzf('#f4ffc4',X,Y,3*K,al);
    }
    /* notas (f .85) */
    for(let i=notas.length-1;i>=0;i--){
      const n=notas[i];n.e+=dt;if(n.e>n.vida){notas.splice(i,1);continue;}
      const p=n.e/n.vida;n.x+=(n.vx+Math.sin(n.e*2.2+n.f)*16)*dt;n.y+=n.vy*dt;n.s=.8+p*1.3;n.rot=Math.sin(n.e*1.6+n.f)*.3;
      figNota(n,proyX(n.x,.85),proyY(n.y,.85),Math.min(1,p*6)*Math.min(1,(1-p)*2.2));
    }
    g.globalCompositeOperation='source-over';
    for(const r of suelo)figRosa(proyX(r.x,.85),proyY(r.y,.85),1.5*K,r.rot,1);
    for(let i=petalos.length-1;i>=0;i--){
      const q=petalos[i];q.e+=dt;if(q.e<0)continue;q.y+=q.vy*dt;q.x+=Math.sin(q.e*1.8+q.f)*26*dt;q.rot+=q.vr*dt;
      if(q.y>760){petalos.splice(i,1);continue;}
      g.save();g.translate(proyX(q.x,1),proyY(q.y,1));g.rotate(q.rot);g.globalAlpha=Math.min(1,(760-q.y)/60);g.fillStyle=q.color;g.beginPath();g.ellipse(0,0,7*K,(3.4*Math.abs(Math.cos(q.e*3+q.f))+.7)*K,0,0,7);g.fill();g.restore();
    }
    for(let i=rosas.length-1;i>=0;i--){
      const r=rosas[i];r.p+=dt/1.15;
      if(r.p<0)continue;
      if(r.p>=1){rosas.splice(i,1);suelo.push({x:r.xl,y:r.yl,rot:r.giro});if(suelo.length>30)suelo.shift();for(let j=0;j<10;j++)chispas.push({x:r.xl,y:r.yl,a:j*.9,e:0});r.fin&&r.fin();continue;}
      const p=r.p,x=r.x0+(r.xl-r.x0)*p,y=860+(r.yl-860)*p-210*Math.sin(Math.PI*p)*(1-.35*p);
      const X=proyX(x,.85),Y=proyY(y,.85);
      g.globalCompositeOperation='lighter';luzf('#ff5c93',X,Y,30*K,.5);g.globalCompositeOperation='source-over';
      figRosa(X,Y,(4.4-2.9*p)*K,r.giro+(1-p)*7,1);
    }
    g.globalCompositeOperation='lighter';
    for(let i=chispas.length-1;i>=0;i--){
      const c=chispas[i];c.e+=dt;if(c.e>.5){chispas.splice(i,1);continue;}
      const d=6+c.e*46,X=proyX(c.x,.85),Y=proyY(c.y,.85);
      g.globalAlpha=1-c.e/.5;g.strokeStyle=pal.luz;g.lineWidth=1.8*K;g.beginPath();g.moveTo(X+Math.cos(c.a)*d*K,Y+Math.sin(c.a)*d*K*.5);g.lineTo(X+Math.cos(c.a)*(d+7)*K,Y+Math.sin(c.a)*(d+7)*K*.5);g.stroke();
    }
    if(fugaz){
      fugaz.p+=dt/.9;
      if(fugaz.p>=1)fugaz=null;
      else{const p=fugaz.p,X=proyX(250+300*p,.1),Y=proyY(20+150*p,.1),gr=g.createLinearGradient(X-90*K,Y-50*K,X,Y);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.95)');g.globalAlpha=Math.sin(Math.PI*p);g.strokeStyle=gr;g.lineWidth=2.2*K;g.lineCap='round';g.beginPath();g.moveTo(X-90*K,Y-50*K);g.lineTo(X,Y);g.stroke();}
    }
    /* polvo y bokeh de primer plano (f 1.7) */
    for(const d of polvo){
      d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y<-40){d.y=840;d.x=azar()*1200-200;}
      luzf(d.c===0?pal.luz:d.c===1?pal.ac:pal.luna,proyX(d.x,1.7),proyY(d.y,1.7),d.r*K*(1+nivel*.4),d.a*(1+nivel*1.5));
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }
  let iNota=0;
  return {
    medir,dibujar,
    aEscena(cx,cy,f){const r=cv.getBoundingClientRect();return {x:(cx-r.left-Geo.ox+Cam.x*Geo.amp*(f||.85)*Geo.k)/Geo.k-200,y:(cy-r.top-Geo.oy)/Geo.k};},
    nota(x,y){if(notas.length>26)return;const cs=[pal.ac,pal.luz,pal.luna,pal.pic[2]];notas.push({x,y,vx:(azar()-.3)*30,vy:-(34+azar()*26),e:0,vida:REDUCE?2.2:4+azar()*1.5,s:1,rot:0,f:azar()*6,tipo:iNota%3===0?1:0,color:cs[iNota++%4]});},
    petalos(n){if(REDUCE)n=Math.round(n/4);const cs=pal.pic;for(let i=0;i<n;i++)petalos.push({x:-100+azar()*1000,y:-20-azar()*60,vy:70+azar()*60,vr:(azar()-.5)*5,rot:azar()*6,f:azar()*6,e:-azar()*2.5,color:cs[i%6]});},
    rosa(x0,fin,retraso){rosas.push({x0,xl:250+azar()*330,yl:600+azar()*26,p:-(retraso||0),giro:(azar()-.5)*2.4,fin});},
    estalla(x,y,color){estallar(x==null?60+azar()*680:x,y==null?60+azar()*170:y,color||[pal.ac,pal.luz,pal.pic[2],pal.pic[3],pal.luna][Math.floor(azar()*5)],REDUCE?30:96);},
    fugaz(){if(!REDUCE)fugaz={p:0};},
    cohete(x,y,color,dur){cohetes.push({x:x==null?60+azar()*680:x,y0:470,y1:y==null?70+azar()*150:y,p:0,dur:dur||.8+azar()*.3,color:color||[pal.ac,pal.luz,pal.pic[2],pal.pic[3],pal.luna][Math.floor(azar()*5)]});},
    get hay(){return cohetes.length+astillas.length;}
  };
})();
