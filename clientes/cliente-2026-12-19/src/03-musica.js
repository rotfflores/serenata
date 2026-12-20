/* ---------- música: tres piezas originales, escritas nota por nota ---------- */
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return 12*(+m[3]+1)+PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const ACORDES={Am:[45,52,57,60,64],Dm:[50,57,62,65],E7:[40,47,50,56,59,64],A7:[45,52,55,61,64],G7:[43,47,50,55,59,65],C:[48,52,55,60,64],F:[41,48,53,57,60,65],G:[43,47,50,55,59,67],D7:[50,57,60,66],D:[50,57,62,66],B7:[47,51,57,59,66],Em:[40,47,52,55,59,64]};
const BAJOS={Am:[45,40],Dm:[38,45],E7:[40,47],A7:[45,40],G7:[43,38],C:[48,43],F:[41,48],G:[43,38],D7:[38,45],D:[38,45],B7:[47,42],Em:[40,47]};
const BOL_A='E5:1.5 F5:.5 E5:.5 D5:.5 C5:.5 B4:.5 | A4:2.5 r:.5 D5:.5 F5:.5 | A5:1.5 Bb5:.5 A5:.5 G5:.5 F5:.5 E5:.5 | D5:2.5 r:.5 B4:.5 D5:.5 | E5:1 F5:1 E5:1 D5:.5 B4:.5 | ';
const VALS_A='B5:2 A5:1 | G5:2 E5:1 | F#5:2 E5:1 | D5:3 | E5:2 D5:1 | C5:2 A4:1 | B4:2 A4:1 | G4:2 r:1 | G4:1 B4:1 D5:1 | F5:2 D5:1 | E5:2 G5:1 | C6:2 B5:.5 A5:.5 | A5:2 F#5:1 | D5:1 E5:1 F#5:1 | G5:3 | ';
const SON_A={ac:'D D A7 A7 A7 A7 D D D D7 G G A7 A7 D D',acomp:'son',mel:'F#5:2 A5:1 D6:2 A5:1 | F#5:3 r:1 F#5:1 G5:1 | A5:2 G5:1 E5:2 C#5:1 | E5:3 r:3 | E5:2 G5:1 B5:2 A5:1 | G5:3 r:1 E5:1 F#5:1 | A5:2 F#5:1 E5:2 D5:1 | F#5:3 r:3 | F#5:2 A5:1 D6:2 A5:1 | C6:3 r:1 A5:1 C6:1 | B5:2 G5:1 B5:2 D6:1 | B5:3 r:3 | A5:2 G5:2 E5:2 | C#5:2 E5:2 G5:2 | F#5:2 A5:1 D6:3 | D6:2 r:4'};
const CANCIONES=[
{id:'bolero',nombre:'Bolero de la luna',aire:'Romántica y lenta',u:60/96,compas:4,lider:'req',
 esc:[9,11,0,2,4,5,7],escAc:{E7:[9,11,0,2,4,5,8],A7:[2,4,5,7,9,10,1],Dm:[2,4,5,7,9,10,0]},
 forma:['intro','A','B','A2','fin'],
 partes:{
  intro:{ac:'E7 E7',acomp:'quieto',solo:1,mel:'E4:.5 G#4:.5 B4:.5 D5:.5 E5:.5 G#5:.5 B5:1 | A5:.5 G#5:.5 F5:.5 E5:.5 D5:.5 B4:.5 A4:.5 C5:.5'},
  A:{ac:'Am Am Dm Dm E7 E7 Am E7',acomp:'arp',mel:BOL_A+'G#4:1.5 B4:.5 D5:1 E5:.5 D5:.5 | C5:1.5 B4:.5 A4:2 | r:1 E4:.5 G#4:.5 B4:.5 D5:.5 C#5:.5 E5:.5'},
  B:{ac:'A7 Dm G7 C F Dm E7 E7',acomp:'ras',mel:'G5:1.5 F5:.5 E5:1 C#5:.5 E5:.5 | F5:2 E5:.5 D5:.5 A4:1 | F5:1.5 E5:.5 D5:1 B4:.5 D5:.5 | E5:2 D5:.5 C5:.5 G4:1 | A4:.5 C5:.5 F5:1.5 E5:.5 D5:.5 C5:.5 | D5:1 F5:1 A5:1.5 G5:.5 | G#5:2 F5:.5 E5:.5 D5:.5 B4:.5 | E5:2.5 r:.5 A4:.5 C5:.5'},
  A2:{ac:'Am Am Dm Dm E7 E7 Am Am',acomp:'arp',mel:BOL_A+'G#4:1 B4:1 E5:1 D5:.5 B4:.5 | C5:1 B4:.5 A4:2.5 | E4:.5 A4:.5 C5:.5 E5:.5 A5:2'},
  fin:{ac:'Dm,E7 Am',acomp:'fin',rit:1.22,mel:'F5:1 D5:1 E5:1 G#5:1 | A5:4'}
 }},
{id:'vals',nombre:'Vals del balcón',aire:'Tierna, a ritmo de vals',u:60/132,compas:3,lider:'req',
 esc:[7,9,11,0,2,4,6],escAc:{G7:[7,9,11,0,2,4,5],E7:[9,11,0,2,4,5,8]},
 forma:['intro','A','B','A2','fin'],
 partes:{
  intro:{ac:'D7 D7 G G',acomp:'vals',solo:1,mel:'D5:1 F#5:1 A5:1 | C6:2 A5:1 | B5:1 G5:1 D5:1 | G5:2 r:1'},
  A:{ac:'G G D7 D7 D7 D7 G G G G7 C C D7 D7 G G',acomp:'vals',mel:VALS_A+'r:1 D5:1 D#5:1'},
  B:{ac:'C C G G D7 D7 G G7 C C G E7 Am D7 G G',acomp:'vals',mel:'E5:1 G5:1 C6:1 | C6:2 A5:1 | B5:2 G5:1 | D5:3 | F#5:1 A5:1 C6:1 | C6:2 A5:1 | B5:2 G5:1 | F5:2 D5:1 | E5:1 G5:1 C6:1 | E6:2 C6:1 | D6:2 B5:1 | G#5:2 B5:1 | C6:2 A5:1 | F#5:1 A5:1 C6:1 | B5:2 A5:.5 G5:.5 | G5:2 r:1'},
  A2:{ac:'G G D7 D7 D7 D7 G G G G7 C C D7 D7 G G',acomp:'vals',mel:VALS_A+'r:3'},
  fin:{ac:'C D7 G G',acomp:'vals',ultimo:'fin',rit:1.12,mel:'E5:1 G5:1 C6:1 | A5:1 F#5:1 D5:1 | G5:3 | G5:3'}
 }},
{id:'son',nombre:'Son de fiesta',aire:'Alegre, con trompetas',u:60/288,compas:6,lider:'tpt',
 esc:[2,4,6,7,9,11,1],escAc:{D7:[2,4,6,7,9,11,0],B7:[4,6,7,9,11,0,3]},
 forma:['intro','A','B','A2','fin'],
 partes:{
  intro:{ac:'D A7 A7 D',acomp:'son',mel:'D5:1 F#5:1 A5:1 D6:3 | C#6:1 A5:1 G5:1 E5:3 | E5:1 G5:1 A5:1 C#6:2 A5:1 | D6:2 r:4'},
  A:SON_A,
  B:{ac:'G G D D A7 A7 D D7 G G D B7 Em A7 D D',acomp:'son',mel:'D6:3 B5:3 | G5:2 A5:1 B5:2 G5:1 | A5:3 F#5:3 | D5:2 E5:1 F#5:2 D5:1 | E5:2 E5:1 G5:2 E5:1 | A5:3 G5:3 | F#5:2 G5:1 A5:2 F#5:1 | A5:3 C6:3 | D6:3 B5:3 | G5:2 A5:1 B5:2 D6:1 | D6:3 A5:3 | B5:2 A5:2 F#5:2 | G5:2 E5:1 G5:2 B5:1 | A5:2 G5:2 E5:2 | F#5:2 E5:1 D5:3 | D5:2 r:4'},
  A2:SON_A,
  fin:{ac:'G A7 D A7,D',acomp:'son',ultimo:'fin',mel:'B5:2 G5:1 B5:2 D6:1 | C#6:2 A5:2 E5:2 | D6:3 r:3 | A5:1 r:1 C#6:1 D6:3'}
 }}
];

/* segunda voz: tercera diatónica abajo; en notas largas se acomoda a una nota del acorde */
function tercera(c,ac,m,seg){
  const esc=(c.escAc&&c.escAc[ac])||c.esc,i=esc.indexOf(m%12),tonos=ACORDES[ac].map(x=>x%12);
  let h=null;
  if(i>=0){const pc=esc[(i+5)%7];h=m-3;while(h%12!==pc&&h>m-6)h--;if(h%12!==pc)h=null;}
  if(seg>=.5&&(h===null||!tonos.includes(h%12))&&tonos.includes(m%12)){h=m-3;while(!tonos.includes(h%12))h--;}
  return h;
}
function acompa(c,estilo,ev,vis,t,U,ac,lista,b,hemi,previo){
  const A=pos=>ACORDES[ac(pos)],B=pos=>BAJOS[ac(pos)];
  const ras=(pos,dir,v,d,sep,n)=>{const vz=A(pos);ev.push({t:t+pos*U,k:'ras',notas:n?vz.slice(-n):vz,dir,v,d:d*U,sep});vis.push({t:t+pos*U,k:'ras',dir});};
  const bajo=(pos,i,d,v)=>{ev.push({t:t+pos*U,k:'bajo',m:B(pos)[i],d:d*U,v:v||.9});vis.push({t:t+pos*U,k:'bajo'});};
  const punteo=(pos,i,v)=>{const vz=A(pos);ev.push({t:t+pos*U,k:'gtr',m:vz[vz.length-3+i],d:1.2*U,v});};
  const mar=(pos,v)=>ev.push({t:t+pos*U,k:'mar',v});
  const bon=(pos,hi,v)=>ev.push({t:t+pos*U,k:'bon',hi,v});
  if(estilo==='quieto'){ras(0,'d',.6,4,.045);bajo(0,0,4,.8);}
  else if(estilo==='fin'){const n=lista.length;lista.forEach((_,i)=>{const pos=i*c.compas/n,ult=i===n-1&&b>0;ras(pos,'d',.85,ult?9:c.compas/n,ult?.06:.03);bajo(pos,0,ult?9:c.compas/n,.95);});}
  else if(estilo==='arp'){
    bajo(0,0,1.5);bajo(1.5,1,.5,.7);bajo(2,0,1);bajo(3,1,1,.8);
    [[.5,0],[1,1],[1.5,2],[2.5,0],[3,1],[3.5,2]].forEach(([p,i])=>punteo(p,i,.5));
    for(let i=0;i<8;i++)mar(i/2,i%4===0?.8:.4);
  }else if(estilo==='ras'){
    bajo(0,0,1.5);bajo(1.5,1,.5,.7);bajo(2,0,1);bajo(3,1,1,.8);
    ras(1,'d',.7,.45,.014);ras(1.5,'u',.45,.4,.01);ras(3,'d',.7,.45,.014);ras(3.5,'u',.45,.4,.01);punteo(.5,0,.45);punteo(2.5,1,.45);
    for(let i=0;i<8;i++)mar(i/2,i%4===0?.9:.45);
    [[0,1,.9],[.5,1,.4],[1,1,.6],[1.5,1,.4],[2,1,.9],[2.5,1,.4],[3,0,.9],[3.5,0,.5]].forEach(([p,h,v])=>bon(p,h,v));
  }else if(estilo==='vals'){
    const mismo=previo&&previo[0]===lista[0];
    bajo(0,(mismo&&b%2)?1:0,1.6,.95);ras(1,'d',.55,.42,.012,4);ras(2,'d',.5,.42,.012,4);
  }else if(estilo==='son'){
    ras(0,'d',.85,.9,.012);ras(2,'d',.5,.5,.01);ras(3,'u',.6,.5,.008);ras(4,'d',.65,.16,.008);ras(5,'u',.45,.5,.008);
    if(hemi){bajo(0,0,2);bajo(2,1,2,.8);bajo(4,0,2,.85);}else{bajo(0,0,3);bajo(3,1,3,.8);}
  }
}
/* convierte una canción en eventos con su tiempo en segundos */
function arreglar(c){
  const ev=[],vis=[],ranuras=[],marcas={};
  let T=0;
  for(const nom of c.forma){
    const p=c.partes[nom],U=c.u*(p.rit||1),compases=p.ac.split(' ').map(x=>x.split(',')),nB=compases.length,t0=T;
    marcas[nom]=t0;
    const acordeEn=(b,pos)=>{const l=compases[b];return l[Math.min(l.length-1,Math.floor(pos/c.compas*l.length))];};
    const barras=p.mel.split('|').map(s=>s.trim().split(/\s+/));
    barras.forEach((toks,b)=>{
      let pos=0;
      for(const tk of toks){
        const [n,ds]=tk.split(':'),d=parseFloat(ds);
        if(n!=='r'){
          const m=midi(n),t=t0+(b*c.compas+pos)*U,e={t,k:'mel',m,d:d*U,v:.9};
          if(!p.solo)e.h=tercera(c,acordeEn(b,pos),m,d*U);
          ev.push(e);vis.push({t,k:'mel',d:d*U,parte:nom});
        }
        pos+=d;
      }
    });
    for(let b=0;b<nB;b++){
      const estilo=(b===nB-1&&p.ultimo)||p.acomp,hemi=barras[b].length===3&&barras[b].every(x=>x.endsWith(':2'));
      acompa(c,estilo,ev,vis,t0+b*c.compas*U,U,pos=>acordeEn(b,pos),compases[b],b,hemi,compases[b-1]);
    }
    if(nom==='A'||nom==='B'||nom==='A2')for(let i=0;i<4;i++)ranuras.push(t0+i*nB/4*c.compas*U);
    T=t0+nB*c.compas*U;
  }
  ev.sort((a,b)=>a.t-b.t);vis.sort((a,b)=>a.t-b.t);
  return {ev,vis,ranuras,marcas,fin:T,dur:T+2.4,compasSeg:c.compas*c.u};
}
