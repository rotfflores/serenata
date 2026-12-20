/* ---------- canción grabada: suena en lugar de la música sintetizada ---------- */
const PISTA_DUR=216.2;
const PISTA=(()=>{
  let enPausa=false,tPausa=0,el=null,fuente=null,filtro=null,anP=null,datosP=null,activo=false,off=0,p0=0,falla=false,arrP=null,lento=0,largo=0,ultimo=0,ultMel=0,lado=0,golpes=[],periodo=0,prox=0,nGolpe=0,ultBoom=0;
  const VUELO=.62;
  function elemento(){
    if(el)return el;
    const b=atob(PISTA_B64),u=new Uint8Array(b.length);
    for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    el=new Audio();el.preload='auto';el.setAttribute('playsinline','');
    el.src=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}));
    return el;
  }
  function conectar(){
    const ctx=Au.ctx;if(!ctx||fuente)return;
    try{fuente=ctx.createMediaElementSource(el);}catch(e){return;}
    filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=19000;filtro.Q.value=.4;
    anP=ctx.createAnalyser();anP.fftSize=128;anP.smoothingTimeConstant=.78;datosP=new Uint8Array(anP.frequencyBinCount);
    fuente.connect(filtro);filtro.connect(Au.salida);filtro.connect(anP);
  }
  function empezar(arr,retraso,amortiguado){
    elemento();conectar();
    arrP=arr;activo=true;falla=false;lento=0;largo=0;ultimo=0;ultMel=0;golpes=[];periodo=0;prox=0;nGolpe=0;ultBoom=0;
    /* la muestra del estudio (retraso corto) arranca ya entrada la canción */
    off=retraso<.5?Math.min(30,PISTA_DUR*.15):0;
    p0=performance.now()/1000;
    const ir=()=>{try{el.currentTime=off;}catch(e){}};
    if(el.readyState>=1)ir();else el.addEventListener('loadedmetadata',ir,{once:true});
    if(filtro){
      const ctx=Au.ctx,f=filtro.frequency,ahora=ctx.currentTime;f.cancelScheduledValues(ahora);
      if(amortiguado){f.setValueAtTime(320,ahora);f.setValueAtTime(320,ahora+.6);f.exponentialRampToValueAtTime(19000,ahora+3.6);}
      else f.setValueAtTime(19000,ahora);
    }
    /* se llama dentro del toque del usuario, así el navegador deja sonar el audio */
    const pr=el.play();
    if(pr&&pr.catch)pr.catch(()=>{falla=true;});
  }
  function pausar(b){enPausa=b;if(b){tPausa=tiempo();if(el){try{el.pause();}catch(e){}}}else if(el&&activo){p0=performance.now()/1000-tPausa;const pr=el.play();if(pr&&pr.catch)pr.catch(()=>{});}}
  function parar(){enPausa=false;activo=false;arrP=null;if(el){try{el.pause();}catch(e){}}}
  function tiempo(){
    if(enPausa)return tPausa;
    if(!falla&&el&&el.readyState>=1&&!el.paused)return el.currentTime-off;
    if(!falla&&el&&el.ended)return PISTA_DUR;
    return performance.now()/1000-p0;
  }
  /* espectro para la escena y golpes del ritmo para que el trío se mueva con la canción */
  function analizar(fr){
    if(!anP)return 0;
    anP.getByteFrequencyData(datosP);
    let s=0,m=0;
    for(let i=0;i<fr.length;i++)fr[i]=datosP[Math.min(datosP.length-1,i)]/255;
    for(let i=1;i<9;i++)s+=datosP[i];
    for(let i=10;i<24;i++)m+=datosP[i];
    const lv=Math.min(1,s/8/190),med=m/14/255,t=tiempo();
    if(arrP&&t>0){
      if(lv>lento*1.12+.04&&t-ultimo>.24){ultimo=t;lado++;arrP.vis.push(lado%3===0?{t,k:'bajo'}:{t,k:'ras',dir:lado%2?'u':'d'});golpe(t);}
      if(med>.32&&t-ultMel>.7){ultMel=t;arrP.vis.push({t,k:'mel',d:.6,parte:med>.45?'A2':'B'});}
      if(off===0)fuegos(t,lv);
    }
    lento+=(lv-lento)*.04;largo+=(lv-largo)*(t<12?.05:.004);
    return lv;
  }
  /* pulso de la canción: mediana de los intervalos entre golpes, llevada a 0.36–0.9 s */
  function golpe(t){
    golpes.push(t);while(golpes.length&&t-golpes[0]>10)golpes.shift();
    if(golpes.length<6)return;
    const iv=[];
    for(let i=1;i<golpes.length;i++){let d=golpes[i]-golpes[i-1];if(d<.15)continue;while(d>.9)d/=2;while(d<.36)d*=2;iv.push(d);}
    if(iv.length<4)return;
    iv.sort((a,b)=>a-b);
    const p=iv[iv.length>>1];
    periodo=periodo?periodo*.7+p*.3:p;
    /* se reancla al último golpe para no irse de fase */
    if(!prox){prox=t+periodo;return;}
    let e=t-prox;while(e<-periodo/2)e+=periodo;while(e>periodo/2)e-=periodo;
    if(Math.abs(e)<periodo*.3)prox+=e*.5;
  }
  /* cohetes que salen antes para estallar justo en el golpe; más seguido cuando la canción sube */
  function fuegos(t,lv){
    if(t<4||!arrP||t>arrP.dur-1)return;
    if(lv>lento*1.45+.12&&lv>.5&&t-ultBoom>1.6){ultBoom=t;Fx.estalla();}
    if(!periodo)return;
    while(prox&&prox<t)prox+=periodo;
    if(prox-t>VUELO)return;
    nGolpe++;
    const r=largo>0?lento/largo:1,cada=r>1.12?1:r>.98?2:r>.8?4:8;
    if(nGolpe%cada===0){
      const n=cada===1&&nGolpe%4===0?2:1;
      for(let i=0;i<n;i++)Fx.cohete(null,null,null,prox-t);
    }
    prox+=periodo;
  }
  return {empezar,parar,pausar,tiempo,analizar,get periodo(){return periodo;},get activo(){return activo;}};
})();
CANCIONES.push({id:'pista',pista:true,nombre:'Canción especial',aire:'La que elegiste para esta serenata',compas:4,lider:'req'});
{
  const _emp=Au.empezar,_par=Au.parar,_tie=Au.tiempo,_ana=Au.analizar;
  Au.empezar=(a,c,r,am)=>{
    PISTA.parar();
    if(!c.pista)return _emp(a,c,r,am);
    /* sesión vacía: deja grillos, aplausos y cohetes, sin notas sintetizadas */
    _emp({ev:[]},{lider:'req'},0,false);
    PISTA.empezar(a,r,am);
  };
  Au.parar=()=>{PISTA.parar();_par();};
  const _pau=Au.pausar;
  Au.pausar=b=>{_pau(b);PISTA.pausar(!!b);};
  Au.tiempo=()=>PISTA.activo?PISTA.tiempo():_tie();
  Au.analizar=fr=>PISTA.activo?PISTA.analizar(fr):_ana(fr);
  const _arr=arreglar;
  arreglar=c=>{
    if(!c.pista)return _arr(c);
    const D=PISTA_DUR,ranuras=[];
    for(let i=0;i<12;i++)ranuras.push(D*(.05+.8*i/11));
    return {ev:[],vis:[],ranuras,marcas:{fin:D-12},fin:D-8,dur:D-.2,compasSeg:2.4};
  };
}
