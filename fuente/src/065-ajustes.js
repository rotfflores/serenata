/* ---------- ajustes finales: la canción especial va por defecto y se canta sin letra en pantalla ---------- */
{
  const IDX=CANCIONES.length-1;
  OCASIONES.forEach(o=>{o.cancion=IDX;});
  if(demo)datos.c=IDX;
  marcar('ca',IDX);
  /* la canción ya trae su letra: aquí solo se canta la dedicatoria, repartida en la canción */
  const _armar=armarPlan;
  armarPlan=function(){
    if(!cancion.pista)return _armar();
    const r=arr.ranuras,lineas=partir(datos.msg||EJEMPLO),por=Math.max(1,Math.ceil(lineas.length/4)),grupos=[],p=[];
    for(let i=0;i<lineas.length;i+=por)grupos.push(lineas.slice(i,i+por));
    /* sin letra en pantalla: el nombre va en la manta y el mensaje en la carta */
    p.push({t:-9,f:()=>{ceja(OCASIONES[datos.o].tema);limpiaLetra();}});
    [[1,0],[3,1],[5,2],[7,3],[9,4],[11,5]].forEach(([s,v])=>p.push({t:r[s],f:()=>Esc.ventana(v,true)}));
    /* los fuegos de esta versión van al pulso de la canción (ver 045-pista.js) */
    p.push({t:r[2],f:()=>Fx.fugaz()},{t:r[8],f:()=>Fx.fugaz()});
    plan=p.sort((a,b)=>a.t-b.t);iPlan=0;
  };
}
