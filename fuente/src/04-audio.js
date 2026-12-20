/* ---------- audio: cuerdas, trompetas y percusión sintetizadas en el navegador ---------- */
const Au=(()=>{
  let enPausa=false;
  let ctx=null,an=null,datosAn=null,salida,puerta,bus,sesion=null,ruido,pans={},cache={},cola=[],iCola=0,t0=0,reloj=null,lider='req',p0=0,grillos=null;
  const NIVEL={req:.5,gtr:.2,bajo:.62};
  const TIMBRE={req:{r:.0042,t60:3,seg:2,ciclo:.16,arm:14},gtr:{r:.0065,t60:3.6,seg:2.4,ciclo:.2,arm:10},bajo:{r:.0105,t60:3,seg:2,ciclo:.3,arm:7}};
  const hz=m=>440*Math.pow(2,(m-69)/12);
  function crear(){
    if(ctx)return true;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return false;
    try{ctx=new AC({latencyHint:'playback'});}catch(e){try{ctx=new AC();}catch(e2){ctx=null;return false;}}
    salida=ctx.createGain();salida.gain.value=.95;
    const comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-15;comp.knee.value=12;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.22;
    puerta=ctx.createBiquadFilter();puerta.type='lowpass';puerta.frequency.value=19000;puerta.Q.value=.4;
    bus=ctx.createGain();
    const rev=ctx.createConvolver(),moj=ctx.createGain();rev.buffer=impulso(2.4);moj.gain.value=.26;
    bus.connect(puerta);bus.connect(rev);rev.connect(moj);moj.connect(puerta);
    puerta.connect(comp);comp.connect(salida);salida.connect(ctx.destination);
    an=ctx.createAnalyser();an.fftSize=128;an.smoothingTimeConstant=.78;comp.connect(an);datosAn=new Uint8Array(an.frequencyBinCount);
    ruido=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    return true;
  }
  function pan(x){
    const k=x.toFixed(2);if(pans[k])return pans[k];
    let n=sesion;
    if(ctx.createStereoPanner){n=ctx.createStereoPanner();n.pan.value=x;n.connect(sesion);}
    return pans[k]=n;
  }
  function impulso(seg){
    const sr=ctx.sampleRate,n=Math.floor(sr*seg),b=ctx.createBuffer(2,n,sr);
    for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const x=(Math.random()*2-1)*Math.pow(1-i/n,2.8);lp+=.4*(x-lp);d[i]=lp*1.5;}}
    return b;
  }
  /* cuerda pulsada (Karplus-Strong): un pulso recorre un anillo y se va apagando con un pasa-bajos */
  function cuerda(tim,m){
    const k=tim+m;if(cache[k])return cache[k];
    const P=TIMBRE[tim],sr=ctx.sampleRate,f=hz(m),per=sr/f;
    const s2=Math.pow(P.r*per,2),a=s2<1e-5?1:(Math.sqrt(1+4*s2)-1)/(2*s2),b=1-a;
    const w0=2*Math.PI*f/sr,tau=Math.atan2(b*Math.sin(w0),1-b*Math.cos(w0))/w0;
    const L=Math.max(2,Math.round(per-tau)),g=Math.pow(10,-3/(f*P.t60));
    const n=Math.floor(sr*P.seg),buf=ctx.createBuffer(1,n,sr),o=buf.getChannelData(0),anillo=new Float32Array(L);
    const w=Math.max(1,Math.round(L*P.ciclo)),ae=1-Math.exp(-2*Math.PI*P.arm/L);
    for(let i=0;i<L;i++)anillo[i]=(i<w?1:0)+(Math.random()*2-1)*.3;
    let s=0,media=0,pico=0;
    for(let v=0;v<2;v++)for(let i=0;i<L;i++){s+=ae*(anillo[i]-s);anillo[i]=s;}
    for(let i=0;i<L;i++)media+=anillo[i];
    media/=L;
    for(let i=0;i<L;i++){anillo[i]-=media;pico=Math.max(pico,Math.abs(anillo[i]));}
    for(let i=0;i<L;i++)anillo[i]/=pico||1;
    s=0;let j=0;
    for(let i=0;i<n;i++){const x=anillo[j];s+=a*(x-s);anillo[j]=g*s;o[i]=x;if(++j===L)j=0;}
    const fi=Math.floor(sr*.002),fo=Math.floor(sr*.05);
    for(let i=0;i<fi;i++)o[i]*=i/fi;
    for(let i=0;i<fo;i++)o[n-1-i]*=i/fo;
    return cache[k]={buf,vel:f*(L+tau)/sr};
  }
  function pulsa(t,tim,m,v,d,px,cae){
    cae=cae||.09;
    const c=cuerda(tim,m),src=ctx.createBufferSource(),g=ctx.createGain(),niv=Math.max(.0002,v*NIVEL[tim]),fin=t+Math.max(.05,d);
    src.buffer=c.buf;src.playbackRate.value=c.vel;
    g.gain.setValueAtTime(niv,t);g.gain.setValueAtTime(niv,fin);g.gain.exponentialRampToValueAtTime(.0001,fin+cae);
    src.connect(g);g.connect(pan(px));src.start(t);src.stop(fin+cae+.02);
  }
  function trompeta(t,m,v,d,px){
    const f=hz(m),o=ctx.createOscillator(),fl=ctx.createBiquadFilter(),g=ctx.createGain(),fin=t+Math.max(.09,d*.9),niv=v*.2,a2=Math.min(fin,t+.14);
    o.type='sawtooth';o.frequency.value=f;o.detune.setValueAtTime(-40,t);o.detune.linearRampToValueAtTime(0,t+.045);
    fl.type='lowpass';fl.Q.value=1.2;fl.frequency.setValueAtTime(600,t);fl.frequency.linearRampToValueAtTime(Math.min(6500,f*4),t+.04);fl.frequency.setTargetAtTime(f*2.3,t+.05,.14);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(niv,t+.03);g.gain.linearRampToValueAtTime(niv*.8,a2);
    if(fin>a2)g.gain.setValueAtTime(niv*.8,fin);
    g.gain.linearRampToValueAtTime(0,fin+.07);
    if(d>.35){
      const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.6;
      lg.gain.setValueAtTime(0,t+.16);lg.gain.linearRampToValueAtTime(f*.008,t+.4);
      l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(fin+.1);
    }
    o.connect(fl);fl.connect(g);g.connect(pan(px));o.start(t);o.stop(fin+.1);
  }
  function soplo(t,frec,tipo,q,amp,sube,cae,px){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=ruido;f.type=tipo;f.frequency.value=frec;f.Q.value=q;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+sube);g.gain.exponentialRampToValueAtTime(.0001,t+cae);
    s.connect(f);f.connect(g);g.connect(pan(px));s.start(t,Math.random()*.8);s.stop(t+cae+.02);
  }
  function bongo(t,hi,v){
    const o=ctx.createOscillator(),g=ctx.createGain(),f=hi?410:265;
    o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.16,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+(hi?.13:.2));
    o.connect(g);g.connect(pan(-.5));o.start(t);o.stop(t+.25);
  }
  function grillar(){
    const sr=ctx.sampleRate,n=Math.floor(sr*2.6),b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0);
    const chirrido=(ini,f,amp)=>{for(let k=0;k<3;k++){const i0=Math.floor((ini+k*.062)*sr),len=Math.floor(.03*sr);for(let i=0;i<len;i++)d[i0+i]+=Math.sin(2*Math.PI*f*i/sr)*Math.pow(Math.sin(Math.PI*i/len),2)*amp;}};
    chirrido(.1,4300,1);chirrido(.95,4300,.9);chirrido(1.5,4850,.5);chirrido(1.9,4300,1);
    const s=ctx.createBufferSource();s.buffer=b;s.loop=true;
    grillos=ctx.createGain();grillos.gain.value=.05;s.connect(grillos);grillos.connect(bus);s.start();
  }
  function tocar(e,t){
    if(e.k==='mel'){
      if(lider==='tpt'){trompeta(t,e.m,e.v,e.d,-.42);if(e.h)trompeta(t+.008,e.h,e.v*.7,e.d,-.12);}
      else{
        pulsa(t,'req',e.m,e.v,e.d,-.35);if(e.h)pulsa(t+.006,'req',e.h,e.v*.55,e.d,-.1);
        if(e.d>1.05){let k=1;for(let x=t+.12;x<t+e.d-.1;x+=.118,k++)pulsa(x+(Math.random()-.5)*.012,'req',e.m,e.v*(.4+.1*(k%2)),.16,-.35);}
      }
    }else if(e.k==='ras'){
      const ns=e.dir==='u'?e.notas.slice(-4).reverse():e.notas;
      ns.forEach((m,i)=>pulsa(t+i*e.sep+Math.random()*.004,'gtr',m,e.v*(e.dir==='u'?.8:1)*(1-.04*i),e.d,.08,.06));
    }else if(e.k==='gtr')pulsa(t,'gtr',e.m,e.v*1.5,e.d,.08);
    else if(e.k==='bajo')pulsa(t,'bajo',e.m,e.v,e.d,.36,.12);
    else if(e.k==='mar')soplo(t,6500,'highpass',.7,e.v*.07,.006,.07,.55);
    else if(e.k==='bon')bongo(t,e.hi,e.v);
  }
  function programar(){
    if(!ctx)return;
    const hasta=ctx.currentTime+2.4;
    while(iCola<cola.length&&t0+cola[iCola].t<hasta){const e=cola[iCola++];tocar(e,Math.max(ctx.currentTime+.02,t0+e.t));}
  }
  function parar(){
    clearInterval(reloj);cola=[];iCola=0;
    if(ctx&&sesion){const s=sesion;s.gain.setTargetAtTime(0,ctx.currentTime,.06);setTimeout(()=>{try{s.disconnect();}catch(e){}},600);sesion=null;}
  }
  function empezar(arr,cancion,retraso,amortiguado){
    enPausa=false;crear();
    p0=performance.now()/1000+retraso;
    if(!ctx)return;
    if(ctx.resume)ctx.resume();
    parar();
    sesion=ctx.createGain();sesion.connect(bus);pans={};
    lider=cancion.lider;cola=arr.ev;iCola=0;
    for(const e of cola){
      if(e.k==='mel'&&lider==='req'){cuerda('req',e.m);if(e.h)cuerda('req',e.h);}
      else if(e.k==='ras')e.notas.forEach(m=>cuerda('gtr',m));
      else if(e.k==='gtr')cuerda('gtr',e.m);
      else if(e.k==='bajo')cuerda('bajo',e.m);
    }
    const ahora=ctx.currentTime,f=puerta.frequency;
    t0=ahora+retraso;
    f.cancelScheduledValues(ahora);
    if(amortiguado){f.setValueAtTime(320,ahora);f.setValueAtTime(320,ahora+.6);f.exponentialRampToValueAtTime(19000,ahora+3.6);}
    else f.setValueAtTime(19000,ahora);
    if(!grillos)grillar();
    grillos.gain.setTargetAtTime(.02,t0+1,1.5);
    programar();reloj=setInterval(programar,300);
  }
  return {
    empezar,parar,
    tiempo:()=>ctx?ctx.currentTime-t0-(ctx.outputLatency||ctx.baseLatency||0):performance.now()/1000-p0,
    pausar:b=>{enPausa=!!b;if(ctx&&ctx.state!=='closed'){if(b){if(ctx.suspend)ctx.suspend();}else if(ctx.resume)ctx.resume();}},
    get enPausa(){return enPausa;},
    silenciar:b=>{if(ctx)salida.gain.setTargetAtTime(b?0:.95,ctx.currentTime,.05);},
    aplaudir:()=>{if(!ctx||!sesion)return;const t=ctx.currentTime+.05;for(let i=0;i<110;i++){const x=Math.random();soplo(t+3.6*Math.pow(x,.8),900+Math.random()*900,'bandpass',1.1,(.03+.05*Math.random())*(1-x*.6),.002,.11,(Math.random()*2-1)*.8);}},
    preparar:()=>{if(crear()&&ctx.state!=='running'&&ctx.resume)ctx.resume();return !!ctx;},
    /* llena `fr` con el espectro (0..1) y devuelve el nivel de graves/medios */
    analizar:fr=>{
      if(!an)return 0;
      an.getByteFrequencyData(datosAn);
      let s=0;
      for(let i=0;i<fr.length;i++){fr[i]=datosAn[Math.min(datosAn.length-1,i)]/255;}
      for(let i=1;i<9;i++)s+=datosAn[i];
      return Math.min(1,s/8/190);
    },
    cohete:()=>{if(!ctx||!sesion)return;const t=ctx.currentTime+.02;soplo(t,1200,'bandpass',3,.05,.01,.55,0);soplo(t+.55,260,'lowpass',.8,.2,.003,.35,0);soplo(t+.55,5200,'highpass',.6,.05,.003,.6,.3);},
    despertar:()=>{if(!enPausa&&ctx&&ctx.state!=='running'&&ctx.resume)ctx.resume();},
    get ctx(){return ctx;},get salida(){return salida;}
  };
})();
