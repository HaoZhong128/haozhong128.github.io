import {beamWindow} from './sx-cutaway.js';
import {SUD,SBP,sudDump,sbpDump,sudWorld,sbpWorld,modulators,delays as doglegs,switchEntry,detour,pathPoint,scale} from './sx-fel-orbit.js';
import {traceBins,screenBin,streak,echoMap,echoSource,loss as lossAt} from './sx-fel-physics.js';
import {felStages,felState} from './sx-fel.js';
import {add,sub,mul,unit,ease,lerp,mix,TAU,clamp} from './sx-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7348ab,copper=0xb76527,red=0xc64353,light=0xe69300,orange=0xe6671b,deep=0x055eaa,green=0x008871;
const range=(a,b,n,fn)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'sx-'+k,forward=[1,0,0];
export function buildFel(kit,root,mark=()=>{}){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SXFEL · SUD + SBP',null),active=group('Shot noise · bunching · diagnostics',null);
 const mount=(B,z,name,key)=>group(name,ch(key),B.axis(z),forward,body);

 const units=[],gaps=[],dumpLines=[],roofs=[],chicaneBends=[],monitors=[],blocks=[],screens=[],delays=[];
 const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({metalness:.375,roughness:.451});
 const paint=new T.Color(),part=new T.Object3D();
 function batch(g,list,geo=cube){
  const m=new T.InstancedMesh(geo,metal,list.length);
  list.forEach(([x,y,z,w,h,l,c,roll=0,heading=0],i)=>{
   part.position.set(x,y,z);part.scale.set(w,h,l);part.rotation.set(0,heading,roll,'YXZ');part.updateMatrix();
   m.setMatrixAt(i,part.matrix);m.setColorAt(i,paint.setHex(c));
  });
  g.add(m);return m;
 }
 function cover(m,B,x,d=.1){roofs.push({m,B,x,d});return m;}
 function tube(p,r,a=.16,c=steel){
  const m=kit.pipe(p,r,c,body);Object.assign(m.material,glass(a));return m;
 }
 function quad(g,bodyLength,colour){
  const list=[];
  for(let j=0;j<4;j++){
   const a=Math.PI*(.25+j*.5),p=Math.cos(a),q=Math.sin(a);
   for(const [r,u,v,c] of [[.059,.066,.046,colour],[.098,.033,.086,copper],[.139,.043,.18,slate]])
    list.push([p*r,q*r,0,u,v,bodyLength*.99,c,a]);
  }
  for(const n of sides){
   list.push([n*.154,0,0,.028,.313,bodyLength,steel],[0,n*.163,0,.321,.027,bodyLength,navy]);
  }
  batch(g,list);post(g,.276,.359,bodyLength*.966,-.192);
 }
 for(const B of [SUD,SBP]){
  const h=B.hard,name=B.name;
  for(const m of B.ids){
   const key=h?'inVac':m.active?'radiator':m.epu?'apple':'u235';
   const g=mount(B,m.c,name+' · '+(m.family+' ')+m.i,key);
   const hardware=[],banks=[],L=B.body;
   shell(g,.014,L,steel,.158).scale.y=h?.52:1;
   for(const n of sides){
    for(const side of m.epu?sides:[0]){
     const rows=[],w=m.period*.5;
     for(let j=0;j<2*m.periods;j++){
      const z=m.start-m.c+(j+.5)*w;
      const pole=((j%2===0)===(n>0))!==!!(m.epu&&side*n===1);
      rows.push([side*.029,n*(m.active?(h?.022:.029):.049),z,m.epu?.044:.081,h?.036:.044,w*.932,pole?red:blue]);
      rows.push([side*.029,n*(m.active?(h?.0047:.006):.026),z,m.epu?.041:.065,.00123,w*.435,j%2?silver:brass]);
     }
     if(h){
      rows.push([0,n*.058,0,.157,.028,L,slate],[0,n*.094,0,.184,.034,L,teal]);
      for(let j=0;j<16;j++)rows.push([0,n*.126,(j-7.5)*.25,.25,.027,.16,j%2?navy:steel]);
     }else{
      rows.push([side*.041,n*.084,0,m.epu?.076:.165,.03,L,steel],[side*.076,n*.091,0,.098,.035,L-.016,teal]);
      for(let j=0;j<8;j++)rows.push([side*.103,n*.148,(j-3.5)*.25,.117,.04,.086,j%2?navy:brass]);
     }
     const row=batch(g,rows);banks.push(row);if(n>0)cover(row,B,m.c,L/2);
    }
    hardware.push([n*.166,-.534,0,.079,.106,L-.041,slate]);
    flange(g,n*(L/2-.005),.019,slate,.003);
   }
   const posts=h?4:3;
   for(let j=0;j<posts;j++){
    const z=(L-.51)*(j/(posts-1)-.5);
    hardware.push([-.321,-.113,z,.137,.788,.224,h?red:m.epu?blue:brass],[-.112,-.255,z,.531,.102,.24,steel],
     [-.092,-.379,z,.468,.145,.154,teal],[0,-.66,z,.531,.079,.394,navy],
     [0,-.574,z,.127,.205,.227,silver]);
    const top=batch(g,[[-.107,.243,z,.509,.107,.253,h?red:m.epu?blue:brass],[0,.316,z,.187,.081,.141,h?0x2c70a9:0x138885],
     [0,.361,z,.156,.017,.155,brass],[-.203,.163,z,.063,.266,.104,slate]]);
    cover(top,B,m.c,L/2);
    for(const n of sides)cover(rod(g,-.176,n*.162,z+.11,.014,.205,brass),B,m.c,L/2);
   }
   if(h){
    const vessel=shell(g,.124,L-.013,steel,.117);vessel.scale.x=1.267;vessel.scale.y=.853;
   }
   cover(batch(g,hardware),B,m.c,L/2);units.push({B,m,g,banks});
  }
  for(const a of B.gaps){tube([B.axis(a),B.axis(a+B.gap)],.011);gaps.push({B,a});}
  for(const m of B.equipment){
   const {x,l,type}=m,key=type==='TDS'?'tds':type==='quad'?'quad':type==='ICT'?'charge':type==='BPM'?'pickup':'gap';
   const g=mount(B,x,B.name+' · '+type,h?key:'feedback');
   if(type==='quad')quad(g,l,teal);
   else if(type==='BPM'||type==='ICT'){
    shell(g,.041,l,brass,.497);
    for(const n of sides){
     flange(g,n*l*.422,.047,slate,.005);
     rod(g,n*.057,0,0,.009,.038,teal,'x');rod(g,0,n*.057,0,.009,.038,teal);
    }
    monitors.push(g);
   }else if(type==='compact'){
    const count=4;
    for(const n of sides){
     const rows=[];
     for(let j=0;j<count;j++){
      const z=l*((j+.5)/count-.5);
      rows.push([0,n*.042,z,.105,.052,l/count*.831,(j===0||j===count-1)===(n>0)?red:blue]);
     }
     rows.push([0,n*.083,0,.137,.026,l,steel]);
     const q=batch(g,rows);if(n>0)cover(q,B,x,l*.5);
    }
    delays.push({B,g,x});
   }else if(type==='TDS'){
    const rows=[];
    for(const k of sides){
     for(let j=0;j<52;j++)rows.push([0,k*.036,l*((j+.5)/52-.5),.127,.039,l/57,j%2?copper:brass]);
     flange(g,k*.56,.071,navy,.026);
     box(g,k*.139,0,k*.452,.147,.094,.105,steel);
    }
    batch(g,rows);post(g,.288,.215,.27,-.139);
   }
  }
 }
 // Two UV injection mirrors, two short U80 modulators and separate
 // dispersive sections. The laser enters from +Z on the free side.
 for(const [j,[a,b]] of modulators.entries()){
  const g=mount(SUD,(a+b)/2,'M'+(j+1),j?'second':'laser'),L=b-a;
  shell(g,.019,L,steel,.114);
  for(const n of sides){
   const rows=[];
   for(let k=0;k<18;k++)rows.push([0,.053*n,.04*(k-8.5),.103,.072,.036,(k%2===0)===(n>0)?blue:red]);
   rows.push([0,.102*n,0,.16,.035,L,steel],[.126,.083*n,0,.047,.171,.162,navy]);
   const bank=batch(g,rows);if(n>0)cover(bank,SUD,(a+b)/2,L*.5);
   flange(g,.367*n,.026,steel,.006);
  }
  post(g,.251,.289,.575,-.211);
  const injection=mount(SUD,a,'UV · M'+(j+1),j?'second':'laser');
  batch(injection,[[-.245,0,-.161,.112,.098,.022,teal,0,.581],[-.245,-.113,-.161,.04,.211,.048,slate]]);
  tube([SUD.axis(b),SUD.axis(doglegs[j].a)],.018);
 }
 for(const c of doglegs){
  const key=c.i===1?'ds1':'ds2';
  const base=mount(SUD,c.c,'DS'+c.i,key);
  for(const n of sides){
   box(base,n*.196,-.281,0,.117,.092,c.l,slate);
   for(let j=0;j<=c.l/2;j++)box(base,n*.187,-.513,c.l*((j+.28)/(Math.floor(c.l/2)+.56)-.5),.095,.394,.119,steel);
  }
  tube(range(c.a,c.b,143,x=>pathPoint(SUD,x)),.013,.194);
  tube([SUD.axis(c.b),SUD.axis(c.i===1?modulators[1][0]:SUD.start)],.016);
  for(const [i,m] of c.bends.entries()){
   const x=(m.a+m.b)*.5;
   const g=group('DS'+c.i+' · B'+(i+1),ch(key),pathPoint(SUD,x),unit([1,0,detour(x).slope]),body);
   for(const n of sides){
    const bank=batch(g,[[0,n*.056,0,.287,.066,c.w*.97,m.n>0?teal:blue],[0,n*.115,0,.332,.05,c.w*.853,brass],
     [0,n*.172,0,.396,.061,c.w*.97,slate],[.171,n*.089,0,.053,.178,c.w*.97,navy]]);
    if(n>0)cover(bank,SUD,x,c.w*.52);
   }
   chicaneBends.push(g);
  }
 }
 for(const dump of [sudDump,sbpDump]){
  const {B,a,L,end}=dump;
  const key=B.hard?'deflect':'split';
  const pipe=tube([B.exit,B.axis(B.length+(B.hard?10:14))],.016,.212);
  tube(range(a,end+.063,212,dump.at),.038,.22);
  const bend=mount(B,B.length+a+L*.5,B.name+' · D',key);
  // Two pole faces flank the vertical deflection plane.
  for(const n of sides){
   const rows=[];
   for(let j=0;j<42;j++){
    const v=a+L*(j+.5)/42,p=dump.local(v),z=p[0]-(a+L*.5),y=p[1];
    rows.push([n*.116,y,z,.126,.444,L/42,blue],[n*.214,y,z,.07,.476,L/42,brass],[n*.317,y,z,.142,.616,L/42,slate]);
   }
   const m=batch(bend,rows);if(n<0)cover(m,B,B.length+a+L*.5,L*.52);
  }
  const skin=group(B.name+' · shield',ch(B.hard?'shield':'copper'),dump.at(end-3.77),dump.dir(end),body);
  for(const n of sides){
   const panel=box(skin,n*.534,0,0,.281,1.184,9.084,slate);
   const plate=box(skin,0,n*.438,.455,.808,.439,8.117,n>0?steel:navy);
   if(n<0)cover(panel,B,B.length+end-3.77,4.63);
   if(n>0)cover(plate,B,B.length+end-3.77,4.63);
  }
  const block=group(B.name+' · Cu',ch(B.hard?'stop':'copper'),dump.at(end),dump.dir(end),body);
  const chunks=[];
  for(let j=0;j<15;j++)chunks.push([0,0,.0275+.059*j,.427,.376,.055,j%2?0xb35f3a:0xd58a4d]);
  const absorber=batch(block,chunks);blocks.push(absorber);
  box(block,0,0,1.052,1.251,1.231,.39,slate);
  dumpLines.push({dump,B,bend,block,absorber});
 }
 const screen=group('SBP · screen',ch('screen'),sbpDump.at(sbpDump.screen),sbpDump.dir(sbpDump.screen),body);
 shell(screen,.049,.128,steel,.143);
 for(const n of sides)flange(screen,.064*n,.056,steel,.006);
 rod(screen,0,.139,0,.018,.139,teal);
 const panel=box(screen,0,.073,0,.088,.071,.012,green);
 Object.assign(panel.material,glass(.24));screens.push(panel);
 const e=channel(active,deep,413,.949,15),xr=channel(active,light,746,.947,13),axis=channel(active,teal,219,.841,13),
   gain=channel(active,orange,297,.944,15),loss=channel(active,violet,297,.958,15),delta=channel(active,red,290,.904,16);
 const channels=[e,xr,axis,gain,loss,delta];
 const traces=[SUD,SBP].map(B=>{
  const dump=B.hard?sbpDump:sudDump;
  return {B,line:trace(active,B.hard?[B.entry,B.exit]:[B.entry,...range(1.18,17.76,227,x=>pathPoint(B,x)),B.exit],deep,.64),beam:trace(active,[B.exit,B.axis(B.length+(B.hard?10:14))],light,.783),
   electron:trace(active,range(0,dump.end,147,dump.at),deep,.874)};
 });
 const compare=trace(active,[SUD.axis(doglegs[0].a),SUD.axis(doglegs[1].b)],slate,.552);
 const scatter=series(174,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.028+.967*frac(j*.381966+.331))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=s=>clamp(.00409*s.distance,.000177,.145);
 function through(s){
  const {x,u,i,distance:d,seg,B,preview}=s,w=width(s),a=[],b=[],c=[],l=[],g=[],r=[];
  const h=clamp(.043*d,.0017,.241);
  const base=q=>pathPoint(B,q,scale(B));
  const magnified=[19,20,21,36,38,42,43,44,45].includes(i),near=preview||seg&&d<1.9;
  if(near)for(let j=0;j<=211;j++){
   const t=j/211,q=lerp(x-.354*d,x+.38*d,t);
   c.push(base(q));
  }
  if(preview){
   const span=clamp(d*.38,.016,.25),spread=clamp(d*.019,.002,.007);
   for(const [t,p0] of echoSource){
    const v=echoMap(s.strengths,t,p0);
    const q=x+span*(frac(v.theta/TAU)-.5);
    (v.p>0?g:l).push(add(base(q),[0,spread*v.p*.209,spread*.05*p0]));
   }
   const j=x>13.25?1:0,seed=modulators[j];
   if(x<seed[1]+.18){
    for(let k=0;k<=199;k++){
     const t=k/199,q=lerp(x-.351*d,x+.427*d,t),dz=.009*Math.sin(TAU*(t*2-u));
     r.push(add(B.axis(q),[0,0,dz+Math.max(0,seed[0]-q)*1.52]));
    }
   }else if(i===15||i===16){
    for(let k=0;k<187;k++){
     const t=k/186;
     b.push(add(B.axis(x+span*(t-.5)),[0,.014*Math.cos(46*TAU*t),0]));
    }
   }
  }else if(magnified){
   // Replicate one numerical radiation slice axially to show local
   // charge peaks. Colour is the sign of scaled energy offset.
   const span=Math.min(.086,.592*d);
   for(let j=0;j<s.gain.phase.length;j++){
    const v=s.gain.p[j],t=frac(s.gain.phase[j]/TAU);
    for(let k=0;k<2;k++){
     const q=x+span*((k+t)*.5-.5),p=base(q);
     (v>0?g:l).push(add(p,[0,.00087*v,.0013*Math.cos(j*.187)]));
    }
   }
  }else{
   for(const [a1,a2,a3]of scatter){
    const q=x+h*a3,p=base(q);
    a.push(add(p,[0,w*.306*a1,w*.469*a2]));
   }
  }
  if(i===40||i===52){
   for(const k of sides)for(let j=0;j<79;j++){
    const t=frac(u+j*.006);
    r.push(add(B.axis(x),[0,k*t*.063,.0017*Math.sin(t*TAU)]));
   }
  }
  if(!preview){
   const strength=clamp(.133+.71*Math.sqrt(s.gain.power));
   for(let j=0;j<214;j++){
    const t=j/213,z=x+d*(.413*t-.163);
    if(i===18||i===35){
     const slope=Math.sin(TAU*(x-(seg?.start||0))/B.period)*s.active.K/B.gamma;
     b.push(add(base(x),[d*.351*t,0,d*.351*t*slope*412]));
    }else{
     const y=clamp(.029*d,.0005,.014)*strength*Math.cos(TAU*(4.59*t-u)),v=B.hard&&i<47?Math.cos(41.22*t+.981*u):1;
     b.push(add(B.axis(z),[0,0,y*v]));b.push(B.axis(z));
    }
   }
  }
  pulse(e,a,w*.831);pulse(xr,b,w*.615);pulse(axis,c,w*.51);pulse(gain,g,w*.679);pulse(loss,l,w*.679);pulse(delta,r,w*.798);
 }
 function separate(s){
  const {dump,B,dx,i,u,distance:d}=s,w=width(s),a=[],p=[],b=[],r=[];
  const x=dump.local(dx)[0],stretched=i>=53&&i<=59;
  const view=i===57||i===58||i===59;
  if(view){
   const z=dump.screen,dir=dump.dir(z),normal=[-dir[1],dir[0],0];
   const settle=i===57?ease(u,.58,1):1;
   const pos=(row,y)=>add(add(dump.at(lerp(dx,z,settle)),mul(normal,y*6)),[0,0,row.x*6]);
   for(const bin of traceBins)for(const row of bin.rows){
    a.push(pos(row,row.on));
    if(i===58||i===59)r.push(pos(row,row.off));
   }
   // The highlighted column and the chart share one physical time bin.
   const q=screenBin(u);
   b.push(...series(45,(_,k)=>pos(q,lerp(-.0019,.0019,k/44))));
  }else for(const [a1,a2,a3] of scatter){
   const z=clamp(dx+.043*d*a3-.016*d,0,dump.end-.022);
   const t=a3*305,v=lossAt(t);
   const q=streak(t,.00033*a2-v/1350),f=stretched?6:0;
   const p0=dump.at(z),dir=dump.dir(z);
   const y=f*ease(dx,dump.a,dump.screen)*q.y;
   a.push(add(p0,[-dir[1]*y,.344*w*a1+dir[0]*y,.376*w*a2+q.x*f*ease(dx,1.65,2.65)]));
  }
  for(let j=0;j<174;j++){
   const off=lerp(-.331*d,.432*d,j/173);
   p.push(B.axis(B.length+x+off));
   if(i===53||i===54){
    const t=TAU*(j/173-u),z=.039*Math.sin(t);
    b.push(add(B.axis(B.length+dx+off),[0,0,z]));
   }
  }
  pulse(e,a,w*.817);if(dx<dump.screen-.2)pulse(xr,p,w*.574);
  pulse(axis,b,w*.54);pulse(delta,r,w*.64);
 }
 function diagnostic(s){
  const {B,u}=s,w=width(s),p=[];
  pulse(e,scatter.map(([r,t,q])=>add(s.dump.at(s.dump.end-.12),[q*w,w*t,w*r])),w*.717);
  for(let j=0;j<401;j++)p.push(B.axis(B.length+10*frac(u*.983+j/401)));
  pulse(xr,p,w*.685);
 }
 function back(s){
  const u=s.f,w=width(s);
  if(u<.63){
   const p=SUD.axis(SUD.length+13.388+.211*u);
   pulse(xr,scatter.map(([a,b,c])=>add(p,[c*.029,w*b,w*a])),w*.844);
   pulse(gain,scatter.map(([a,b,c])=>add(sudDump.at(sudDump.end-.117),[.03*c,w*b,w*a])),w*.616);
  }
  if(u>.351){
   const p=add(switchEntry.focus,[-.125*(1-ease(u,.46,1)),0,0]);
   pulse(e,scatter.map(([a,b,c])=>add(p,[.056*c,w*.67*b,w*.67*a])),w*.851);
  }
 }
 const reveal=beamWindow(T,body);
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,B,x,d} of roofs)m.visible=!s||s.B!==B||s.distance>13.1||Math.abs(s.x-x)>d+.86*s.distance;
  for(const c of channels){c.visible=false;c.count=0;}
  panel.position.y=s&&(s.i===58||s.i===57||s.i===59)?.073*(s.i===57?1-ease(s.u,.381,1):s.i===59?ease(s.u):0):.073;
  reveal(s);
  if(!s)return;
  for(const t of traces){
   const local=s.B===t.B&&!s.back;
   t.line.visible=local&&s.type==='und';
   t.beam.visible=local&&(s.type==='dump'||s.type==='out');
   t.electron.visible=local&&s.type==='dump';
  }
  compare.visible=s.preview;
  if(s.back)back(s);
  else if(s.type==='dump')separate(s);
  else if(s.type==='out')diagnostic(s);
  else through(s);
 }
 const names=['266 nm','M1','φ','ΔE₁','DS1','R₅₆','B₁','θ₁','DS1','p₁','M2','φ₂','ΔE₂','DS2','B₂','×46','b₄₆','U30','30 mm','5.78 nm','EEHG','ΔE','U30 × 4','U30 × 6','U235','U235 × 10','EPU','SUD','e⁻ / γ','Cu','K','SBP','IVU16','SmCo','16 mm','K / γ','δn','λ','SASE','Δs','BPM','Q','γ + e⁻','Δp','b','2.384 nm','IVU16 × 5','P','I(E)','ΔI','IVU16 × 9','520 eV','ICT','TDS','t → x','D','δ → y','YAG','ΔE(t)','I(t)','Fe','Cu','SBP → CSI'];
 felStages.forEach((id,i)=>{const s=felState(id,1);mark(names[i],names[i],add(s.focus,[0,clamp(s.distance*.086,.007,.14),0]),id,id);});
 update('',0,null);
 return {update,reveal,body,active,channels,units,gaps,dumpLines,monitors,chicaneBends,blocks,delays,screens};
}
