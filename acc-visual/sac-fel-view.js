import {BL2,BL3,bl2Dump,bl3Dump,bl2World,bl3World,chicane,delay,switchEntry,detour,pathPoint,scale} from './sac-fel-orbit.js';
import {felStages,felState} from './sac-fel.js';
import {add,sub,mul,unit,ease,lerp,mix,TAU,clamp} from './sac-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7348ab,copper=0xb76527,red=0xc64353,light=0xe69300,orange=0xe6671b,deep=0x055eaa,green=0x008871;
const range=(a,b,n,fn)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'sf-'+k,forward=[1,0,0];
export function buildFel(kit,root,mark=()=>{}){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SACLA · BL2 and BL3',null),active=group('Shot noise · bunching · diagnostics',null);
 const mount=(B,z,name,key)=>group(name,ch(key),B.axis(z),forward,body);

 const units=[],gaps=[],dumpLines=[],roofs=[],chicaneBends=[],monitors=[];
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
 for(const B of [BL2,BL3]){
  const h=B.hard,name=B.name;
  for(const m of B.ids){
   const key=h?m.i<=8?'eighth':'sat3':'sat2';
   const g=mount(B,m.c,name+' · U'+m.i,key);
   const hardware=[],banks=[];
   shell(g,.015,5,steel,.18).scale.y=.61;
   for(const n of sides){
    const rows=[],w=B.period/2;
    for(let j=0;j<2*B.periods;j++){
     const z=m.start-m.c+(j+.5)*w;
     rows.push([0,n*.029,z,.094,.046,w*.937,(j%2===0)===(n>0)?0xbd4251:0x0877b2]);
     rows.push([0,n*.00568,z,.073,.00241,w*.409,j%2?silver:brass]);
    }
    rows.push([0,n*.069,0,.164,.03,4.996,teal],[0,n*.137,0,.249,.095,5,slate],
     [.103,n*.129,0,.056,.078,4.97,h?0x0e7199:0x078d8e]);
    for(let j=0;j<20;j++){
     const z=-2.375+j*.25;
     rows.push([0,n*.092,z,.211,.015,.187,j%2?navy:steel]);
    }
    const m0=batch(g,rows);banks.push(m0);if(n>0)cover(m0,B,m.c,2.5);
    hardware.push([n*.166,-.534,0,.079,.106,4.92,slate]);
   }
   for(let j=0;j<5;j++){
    const z=-2.156+1.078*j;
    hardware.push([-.321,-.113,z,.137,.788,.224,navy],[-.112,-.255,z,.531,.102,.24,steel],
     [-.092,-.379,z,.468,.145,.154,teal],[0,-.66,z,.531,.079,.394,navy],
     [0,-.574,z,.127,.205,.227,silver]);
    const top=batch(g,[[-.107,.243,z,.509,.107,.253,steel],[0,.316,z,.187,.081,.141,h?0x2c70a9:0x138885],
     [0,.361,z,.156,.017,.155,brass],[-.203,.163,z,.063,.266,.104,slate]]);
    cover(top,B,m.c,2.5);
    for(const n of sides)rod(g,-.176,n*.162,z+.11,.014,.205,brass);
   }
   const beam=shell(g,.105,4.971,steel,.117);beam.scale.x=1.267;beam.scale.y=.853;
   batch(g,hardware);
   for(const n of sides)flange(g,n*2.497,.019,slate,.003).scale.y=.66;
   units.push({B,m,g,banks});
  }
  for(const [j,a] of B.gaps.entries()){
   const q=mount(B,a+.206,name+' · Q'+(j+1),h?'position3':'quad');quad(q,.257,j%2?0x406ca0:0x00807b);
   const g=mount(B,a+.474,name+' · RF BPM',h?'position3':'pickup');shell(g,.044,.158,brass,.55);
   for(const n of sides){
    flange(g,n*.075,.048,slate,.005);flange(g,n*.042,.045,brass,.004);
    rod(g,n*.057,0,0,.009,.038,teal,'x');rod(g,0,n*.057,0,.009,.038,teal);
   }
   const p=mount(B,a+.902,name+' · phase',h?'position3':'match');
   for(const n of sides){
    const rows=[];
    for(let k=-1;k<=1;k++)rows.push([0,n*.052,.084*k,.117,.071,k?.059:.093,(k===0)===(n>0)?red:blue]);
    rows.push([0,n*.108,0,.151,.037,.235,steel]);
    const row=batch(p,rows);if(n>0)cover(row,B,a+.902,.136);
    flange(p,n*.153,.023,teal,.003);
   }
   const loss=mount(B,a+.669,name+' · corrector','correct');
   for(const n of sides){
    box(loss,n*.067,0,0,.043,.111,.107,navy);box(loss,n*.039,0,0,.014,.081,.071,brass);
   }
   post(loss,.352,.17,.11,-.061);tube([B.axis(a),B.axis(a+1.15)],.013);
   gaps.push({B,q,g,p});
  }
 }

 const base=mount(BL3,delay.c,'BL3 · delay section','bridge');
 for(const n of sides){
  box(base,n*.163,-.247,0,.117,.118,delay.l,slate);
  for(const k of sides)box(base,n*.16,-.466,k*1.769,.098,.361,.27,teal);
 }
 tube([BL3.axis(delay.a),BL3.axis(delay.b)],.026,.185);
 for(const [j,m] of chicane.entries()){
  const x=(m.a+m.b)*.5,g=mount(BL3,x,'BL3 · C'+(j+1),'preview');
  for(const n of sides){
   const bank=batch(g,[[0,n*.056,0,.301,.066,.293,m.n>0?teal:blue],[0,n*.112,0,.323,.047,.263,brass],
    [0,n*.164,0,.377,.059,.291,slate],[-.187,n*.093,0,.051,.186,.279,navy]]);
   if(n>0)cover(bank,BL3,x,.162);
  }
  chicaneBends.push(g);
 }
 const parked=mount(BL3,delay.c,'BL3 · retracted crystal','reset');
 box(parked,-.156,0,0,.033,.083,.181,0x5a92b2);
 for(const n of sides)box(parked,-.118,n*.033,0,.062,.017,.174,silver);
 box(parked,-.245,-.074,0,.15,.181,.212,navy);
 rod(parked,-.276,.057,0,.041,.071,teal);
 const graphite=[];
 for(const dump of [bl2Dump,bl3Dump]){
  const {B,a,L,end}=dump;
  const key=B.hard?'split3':'split2';
  const pipe=tube([B.exit,B.axis(B.length+(B.hard?10:28))],.016,.212);
  tube(range(.816,end+.063,141,dump.at),.038,.22);
  const bend=mount(B,B.length+a+L*.5,B.name+' · 20°',key);
  // Two pole faces flank the vertical deflection plane.
  for(const n of sides){
   const rows=[];
   for(let j=0;j<42;j++){
    const v=a+L*(j+.5)/42,p=dump.local(v),z=p[0]-(a+L*.5),y=p[1];
    rows.push([n*.116,y,z,.126,.444,L/42,blue],[n*.214,y,z,.07,.476,L/42,brass],[n*.317,y,z,.142,.616,L/42,slate]);
   }
   const m=batch(bend,rows);if(n<0)cover(m,B,B.length+a+L*.5,L*.52);
  }
  const sweep=mount(B,B.length+9.023,B.name+' · sweep',B.hard?'sweep':'turn2');
  for(const n of sides){
   const band=batch(sweep,[[0,n*.116,0,.414,.087,.615,teal],[0,n*.202,0,.465,.061,.682,brass],
    [0,n*.267,0,.508,.077,.758,slate],[n*.219,0,0,.069,.487,.771,navy]]);
   if(n>0)cover(band,B,B.length+9.023,.451);
  }
  const skin=group(B.name+' · shield',ch(B.hard?'shield':'graphite2'),dump.at(end-3.77),dump.dir(end),body);
  for(const n of sides){
   const panel=box(skin,n*.534,0,0,.281,1.184,9.084,slate);
   const plate=box(skin,0,n*.438,.455,.808,.439,8.117,n>0?steel:navy);
   if(n<0)cover(panel,B,B.length+end-3.77,4.63);
   if(n>0)cover(plate,B,B.length+end-3.77,4.63);
  }
  const block=group(B.name+' · graphite',ch(B.hard?'stop':'graphite2'),dump.at(end),dump.dir(end),body);
  const chunks=[];
  for(let j=0;j<15;j++)chunks.push([0,0,.0275+.059*j,.427,.376,.055,j%2?0x334354:0x495863]);
  const absorber=batch(block,chunks);graphite.push(absorber);
  box(block,0,0,1.052,1.251,1.231,.39,slate);
  dumpLines.push({dump,B,bend,block,absorber});
 }
 // BL2 diagnostic bay. Four equivalent detectors around a thin foil
 // sample off-axis scattered photons. The direct beam stays open.
 for(const [i,x] of [12.19,16.691,21.551].entries()){
  const g=mount(BL2,BL2.length+x,i===2?'BL2 · shutter':'BL2 · collimator','window');
  for(const n of sides){
   flange(g,n*.211,.071,teal,.009);
   const slab=box(g,0,n*.124,0,.249,.197,.367,i===2?slate:brass);
   if(n>0)cover(slab,BL2,BL2.length+x,.194);
  }
  post(g,.276,.245,.263,-.254);
 }
 const M=BL2.length+26.32,box2=mount(BL2,M,'BL2 · quadrant monitor','scatter');
 const grid=box(box2,0,0,0,.083,.083,.002,0x00b7a8);Object.assign(grid.material,glass(.383));
 shell(box2,.117,.251,silver,.113);
 for(const n of sides){
  flange(box2,n*.137,.119,steel,.0053);
  for(const j of [0,1]){
   const a=j?0:n*.072,b=j?n*.072:0;
   const panel=box(box2,a,b,.034,j?.057:.009,j?.009:.057,.046,navy);
   box(box2,a*.89,b*.89,.034,j?.051:.004,j?.004:.051,.04,teal);
   monitors.push(panel);
  }
 }
 post(box2,.283,.238,.252,-.142);
 const e=channel(active,deep,413,.949,15),xr=channel(active,light,746,.947,13),axis=channel(active,teal,219,.841,13),
   gain=channel(active,orange,297,.944,15),loss=channel(active,violet,297,.958,15),delta=channel(active,red,290,.904,16);
 const channels=[e,xr,axis,gain,loss,delta];
 const traces=[BL2,BL3].map(B=>{
  const dump=B.hard?bl3Dump:bl2Dump;
  return {B,line:trace(active,[B.entry,B.exit],deep,.64),beam:trace(active,[B.exit,B.axis(B.length+(B.hard?10:28))],light,.783),
   electron:trace(active,range(0,dump.end,147,dump.at),deep,.874)};
 });
 const compare=trace(active,range(delay.a,delay.b,213,x=>add(BL3.axis(x),[0,0,detour(x,40).z])),violet,.91);
 const scatter=series(174,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.028+.967*frac(j*.381966+.331))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=s=>clamp(.00409*s.distance,.000177,.145);
 function through(s){
  const {x,u,i,distance:d,seg,B,preview}=s,w=width(s),a=[],b=[],c=[],l=[],g=[],r=[];
  const h=clamp(.043*d,.0017,.241);
  const base=preview?x=>add(B.axis(x),[0,0,detour(x,40).z]):q=>pathPoint(B,q,scale(B));
  const magnified=[5,12,13,15,16,33,34,42,43].includes(i);
  const near=seg&&d<1.9;
  if(near)for(let j=0;j<=211;j++){
   const t=j/211,q=lerp(x-.354*d,x+.38*d,t);
   c.push(base(q));
  }
  if(magnified){
   // Replicate one numerical radiation slice axially to show local
   // charge peaks. Colour is the sign of scaled energy offset.
   const span=Math.min(.086,.592*d);
   for(let j=0;j<s.gain.phase.length;j++){
    const v=s.gain.p[j],t=frac(s.gain.phase[j]/TAU+.18*u);
    for(let k=0;k<2;k++){
     const q=x+span*((k+t)*.5-.5),p=base(q);
     (v>0?g:l).push(add(p,[0,.00072*v,.0012*scatter[j][1]]));
    }
   }
  }else if(s.pair){
   const {scale,chargeX,lightX}=s.pair;
   for(const [a1,a2,a3] of scatter){
    const q=x+chargeX+scale*18/2.35482*a3,y=x+lightX+scale*7/2.35482*a3;
    a.push(add(base(q),[0,w*.36*a1,w*.412*a2]));
    b.push(add(B.axis(y),[0,w*.256*a1,w*.332*a2]));
   }
  }else{
   for(const [a1,a2,a3]of scatter){
    const q=x+h*a3,p=base(q);
    a.push(add(p,[0,w*.306*a1,w*.469*a2]));
   }
  }
  if(i===8||i===32||i===9){
   for(const n of sides)for(let j=0;j<81;j++){
    const t=frac(u+j*.006),q=5.476;
    r.push(add(B.axis(q),[0,n*t*.063,.0017*Math.sin(t*TAU*4)]));
   }
  }
  if(i===7||i===10){
   for(let j=0;j<165;j++){
    const q=x-.129+j/165*.27,y=.011*Math.sin(j/165*TAU-u*TAU);
    r.push(add(B.axis(q),[0,y,0]));
   }
  }
  if(s.pair){
   for(let j=0;j<=84;j++)r.push(add(B.axis(x),[0,-.0012,-.005+.016*j/84]));
  }else if(preview){
   for(let j=0;j<185;j++){
    const z=x+(.576*j/184-.282)*d;
    b.push(B.axis(z));r.push(base(z));
   }
  }else if(i>=3&&i<19||i>=30){
   const strength=clamp(.245+.68*Math.sqrt(s.gain.power)),phase=TAU*u;
   for(let j=0;j<197;j++){
    const t=j/196,z=x+d*(.473*t-.083);
    if(i===3||i===30){
     const slope=Math.sin(TAU*(x-(seg?.start||0))/B.period)*B.K/B.gamma;
     b.push(add(base(x),[d*.379*t,0,d*.379*t*slope*573]));
    }else{
     b.push(B.axis(z));
     const y=clamp(.033*d,.00036,.012)*strength*Math.cos(4*TAU*t-phase);
     b.push(add(B.axis(z),[0,0,y]));
    }
   }
  }
  pulse(e,a,w*.831);pulse(xr,b,w*.615);pulse(axis,c,w*.51);pulse(gain,g,w*.679);pulse(loss,l,w*.679);pulse(delta,r,w*.798);
 }
 function separate(s){
  const {dump,B,dx,i,distance:d}=s,w=width(s),a=[],p=[];
  const x=dump.local(dx)[0],y=dump.local(dx)[1];
  for(const [a1,a2,a3] of scatter){
   const q=Math.min(dump.end-.032,dx+.092*d*a3-.027*d);
   a.push(add(dump.at(q),[0,.618*w*a1,.588*w*a2]));
  }
  for(let j=0;j<179;j++){
   const off=lerp(-.351*d,.446*d,j/178);
   p.push(B.axis(B.length+x+off));
  }
  pulse(e,a,w);if(dx<10.14)pulse(xr,p,w*.654);
  if(i===50){
   const a=[];
   for(let j=0;j<177;j++)a.push(add(B.axis(B.length+9.02),[0,.13*Math.sin(TAU*j/177),.21*Math.cos(TAU*j/177)]));
   pulse(delta,a,w*.716);
  }
 }
 function diagnostic(s){
  const {x,dx,u,B,i,q,distance:d}=s,w=width(s),a=[],b=[],p=[],c=[];
  if(i===22||i===53){
   // Move the camera only. The two illuminated paths stay fixed while
   // the user changes from the dump view to the transmitted ray.
   const at=s.dump.at(s.dump.end-.17);
   for(const [a1,a2,a3] of scatter)a.push(add(at,[w*a1,w*a2,w*a3]));
   pulse(e,a,w*.9);
   const limit=i===53?9.98:22.171;
   for(let j=0;j<366;j++)p.push(B.axis(B.length+limit*frac(u*.73+j/366)));
   pulse(xr,p,w*.571);return;
  }
  const pos=add(B.axis(M),[0,.023*s.monitor.y,.023*s.monitor.x]);
  for(let j=0;j<168;j++){
   const [r,t]=scatter[j];
   p.push(add(B.axis(x+.139*(frac(j/168+u)-.5)),[0,.023*s.monitor.y+r*w,.023*s.monitor.x+t*w]));
   for(const n of sides)for(const k of [0,1]){
    if(j>=49)continue;
    const v=add(B.axis(M+.034),[0,k?.067*n:0,k?0:.067*n]);
    const point=mix(pos,v,frac(j*.014+u*1.524));
    (n===1?a:b).push(point);
   }
  }
  pulse(xr,p,w*.964);pulse(gain,a,w*.673);pulse(axis,b,w*.687);
 }
 function back(s){
  // No particle follows the camera upstream. BL2 continues in +x.
  // The next pulse enters the switch in +x and never travels backward.
  const u=s.f,w=width(s);
  if(u<.61){
   const p=add(BL2.axis(M+.151),[u*.174,0,0]);
   pulse(xr,scatter.map(([a,b,c])=>add(p,[c*.029,w*b,w*a])),w*.844);
  }
  if(u>.386){
   const p=add(switchEntry.focus,[-.112*(1-ease(u,.46,1)),0,0]);
   pulse(e,scatter.map(([a,b,c])=>add(p,[.056*c,w*.67*b,w*.67*a])),w*.851);
  }
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,B,x,d} of roofs)m.visible=!s||s.B!==B||s.distance>13.1||Math.abs(s.x-x)>d+.86*s.distance;
  for(const c of channels){c.visible=false;c.count=0;}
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
 const names=['BL2','K = 2.6','18 mm','K / γ','λ','δn','SASE','Q','BPM','Δx','Δφ','U2','ΔE','b₁','BL2 · U8','λ','e⁻ → γ','|A|²','BL2 · U18',
  'BL2 · DV','20°','C','BL2','I₀','4 PD','Δ / Σ','5.09 keV','60 Hz','BL3','10.01 keV','18 mm','U1','BPM','U3','BL3 · U5','BL3 · U8',
  'BL3','D1 · D2',Math.round(felState('sf-lag',1).pair.lag)+' fs','D3 · D4','SASE','U9','ΔE','b₁','0.2 %','ΔI','7 fs','BL3 · U20','BL3 · U21','BL3 · DV','20°','Fe','C','EH5'];
 felStages.forEach((id,i)=>{const s=felState(id,1);mark(names[i],names[i],add(s.focus,[0,clamp(s.distance*.086,.007,.14),0]),id,id);});
 update('',0,null);
 return {update,body,active,channels,units,gaps,dumpLines,monitors,chicaneBends,graphite};
}
