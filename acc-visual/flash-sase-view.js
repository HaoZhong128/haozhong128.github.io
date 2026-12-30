import {beamWindow} from './flash-cutaway.js';
import {saseLine as line,compressor,modules,AB,tds,packet,extract,diagnostic,newRoute as dump,screen,foil,monitor,exit,slip} from './flash-sase.js';
import {TAU,unit,add,sub,mul,mix,rad,ease,clamp,lerp,fraction} from './flash-time.js';
import {tools,series,sides,colors,frac} from './facility-hardware.js';
const {blue,orange,brass,silver,steel,navy,teal,slate,cyan}=colors;
const XUV=0x894bd8,red=0xdf5453,deep=0x264f82,east=[1,0,0];
const along=(x,y=0,z=0)=>[x,y,z];
export function buildSASE(kit,root,mark){
 const {T,group,box,rod,shell,flange,trace,pulse,channel,glass,post}=tools(kit,root);
 const roof=[],arrays=[],rods=[],pieces=[],drive=[],arrows=[],cellPlates=[];
 const obj=new T.Object3D();
 function blocks(parent,name,n,fn,geo=new T.BoxGeometry()){
  const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({metalness:.25,roughness:.42}),n);
  parent.add(m);m.name=name;
  for(let i=0;i<n;i++){
   const [p,dim,c]=fn(i);obj.position.fromArray(p);obj.scale.fromArray(dim);obj.updateMatrix();
   m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(c));
  }
  return m;
 }
 function conduit(r,id,a,b,radius=.025){
  const pts=series(Math.max(4,Math.ceil((b-a)*13)),u=>r.at(lerp(a,b,u)));
  const pipe=kit.pipe(pts,radius,steel,group('Beam pipe',id));Object.assign(pipe.material,glass(.18));
 }
 conduit(line,'bcFinal',0,12.54);conduit(extract,'peel2',0,extract.C,.022);
 conduit(dump,'pit2',0,dump.C,.032);
 conduit(diagnostic,'streakMap',.68,5.49,.013);
 conduit({at:along},'toFL20',58.7,exit[0],.019);
 function yoke(id,name,p,t,L,w,col){
  const g=group(name,id,p,t);
  post(g,.29,w*.72,L*.78,-.234);
  for(const sign of sides){
   const h=group('Pole pack',id,[0,0,0],null,g);
   box(h,0,.171*sign,0,w,.09,L,col);
   box(h,0,.108*sign,0,w*.8,.04,L*.94,brass);
   box(h,0,.073*sign,0,w*.56,.024,L*.91,steel);
   for(const a of sides)rod(h,w*a*.36,.126*sign,0,.014,L*1.026,silver,'z');
   if(sign===1)roof.push(h);
  }
 }
 for(const [x,L]of compressor.bends)yoke('bcFinal','FL2BC',line.at(x),line.dir(x),L,.36,deep);
 for(const x of [3.26,6.4,7.66,10.43,11.26,12.02,54.12,57.78]){
  const g=group('Matching quadrupole',x<12?'bcFinal':'polariX',line.at(x),line.dir(x));
  for(const k of sides){
   box(g,k*.11,0,0,.054,.22,.225,teal);
   box(g,0,k*.116,0,.24,.045,.225,slate);
   for(const a of sides)box(g,.07*k,.07*a,0,.04,.047,.251,brass).rotation.z=Math.PI/4;
   flange(g,.158*k,.039,steel,.005);
  }
  post(g,.32,.16,.12,-.148);
 }
 function cassette({a,b,id,n,period},j){
  const mid=(a+b)/2,g=group('U32 · '+(j+1),id,[mid,0,0]);
  box(g,0,-.248,0,2.47,.085,.42,navy);box(g,0,-.217,0,2.41,.024,.46,slate);
  const tube=group('Gap chamber',id,[0,0,0],east,g);
  shell(tube,.013,2.52,silver,.16);
  for(const sign of sides){
   flange(tube,1.24*sign,.021,steel,.0035);
   for(const t of sides){
    rod(g,sign*.948,0,.244*t,.018,.52,steel);
    rod(g,sign*.948,.249,t*.244,.027,.068,teal);
    box(g,.946*sign,-.354,t*.137,.151,.184,.059,steel);
    box(g,sign*.948,-.461,t*.137,.211,.033,.162,navy);
   }
  }
  const set=[];
  for(const sign of sides){
   const q=group('Adjustable pole row',id,[0,0,0],null,g);
   set.push(q);
   blocks(q,'U32 · 77 periods',n*2,i=>[[(i-n+.5)*period/2,sign*.015,0],[period*.48,.03,.107],((i&1)===(sign>0?1:0))?red:0x2176ac]);
   blocks(q,'U32 · pole tips',n*2,i=>[[(i-n+.5)*period/2,sign*.0024,0],[period*.095,.0054,.087],i%2?0xb7cbdc:0xd4e3ee]);
   box(q,0,sign*.059,0,2.49,.054,.22,slate);
   for(const k of sides)box(q,0,sign*.053,k*.112,2.44,.021,.006,brass);
   blocks(q,'Pole clamps',18,i=>[[(i-8.5)*.135,.089*sign,0],[.022,.012,.204],silver]);
   for(const k of sides)box(q,.947*k,sign*.113,0,.185,.041,.537,deep);
  }
  if(j<11){
   const m=group('Phase shifter',id,[1.55,0,0],east,g);shell(m,.013,.605,silver,.15);
   for(const k of sides){
    box(m,0,k*.065,0,.132,.046,.204,teal);
    box(m,k*.069,0,0,.034,.132,.215,navy);
    flange(m,k*.181,.026,brass,.005);
   }
  }
  arrays.push(set);
 }
 modules.forEach(cassette);
 const ab=group('APPLE-III · 17.5 mm','helix');
 for(const q of sides)for(const k of sides){
  const g=group('APPLE-III · moving quadrant','helix',[(AB.a+AB.b)/2,0,0],null,ab);
  rods.push({q,k,g});
  // Full periods only in the interior. End packages are schematic.
  blocks(g,'Helical poles',4*138,i=>[[(i-275.5)*AB.period/4,0,0],[.00418,.043,.043],[red,0xb6cdda,0x1577b0,0x748da7][(i+(k===q?0:2))%4]]);
  box(g,0,.045*q,0,2.49,.038,.064,navy);
  for(const u of sides)box(g,u*1.219,.019*q,0,.021,.109,.058,brass);
 }
 for(const s of sides)box(ab,51.77,-.238,s*.099,2.51,.081,.118,slate);
 for(const [x,L]of [[50.11,.82],[54.13,2.22],[57.90,1.6]]){
  shell(group('Transition','withdraw',[x,0,0],east),.014,L,silver,.17);
 }
 for(const [j,x]of tds.entries()){
  const g=group('PolariX '+(j+1),'polariX',[x,0,0],east);
  post(g,.32,.147,.533,-.109);
  for(const k of sides){
   const hood=group('RF feed','polariX',[0,0,0],null,g);
   if(k<0)roof.push(hood);
   box(hood,k*.133,.062,0,.073,.066,.74,brass);
   for(const z of sides)box(hood,k*.085,.062,z*.31,.167,.066,.083,brass);
   flange(g,k*.398,.071,steel,.008);
   rod(g,k*.068,-.039,0,.009,.79,teal,'z');
  }
  const cells=blocks(g,'PolariX · RF cells',55,i=>[[0,0,(i-27)*.0142],[.064,.064,.0127],i%2?0xce782e:0xe09849],new T.CylinderGeometry(1,1,1,27,1,true,-Math.PI*.5,Math.PI).rotateX(Math.PI*.5));
  cellPlates.push(cells);
  shell(g,.063,.79,brass,.09);
  for(const k of sides)for(const t of sides)rod(g,k*.058,t*.049,0,.004,.8,steel,'z');
 }
 yoke('peel2','3.5° separator',extract.at(.45),extract.dir(.45),.9,.64,deep);
 const kicker=group('Single-bunch corrector','streakMap',dump.at(.68),dump.dir(.68));
 for(const k of sides)box(kicker,k*.045,0,0,.024,.086,.267,brass);
 const sample=group('PolariX · selected screen','streakMap',screen,dump.dir(5.5));
 box(sample,0,0,.007,.14,.104,.011,navy);
 for(const k of sides){
  box(sample,0,k*.053,.001,.161,.008,.021,steel);
  box(sample,.074*k,0,.001,.008,.116,.021,steel);
  for(const t of sides)rod(sample,.073*k,t*.049,-.012,.003,.005,brass,'z');
 }
 const after=group('Downward bend','pit2',dump.at(7.03),dump.dir(7.03));
 for(const k of sides){
  box(after,.19*k,0,0,.085,.44,1.16,deep);
  box(after,.12*k,0,0,.042,.355,1.13,brass);
  box(after,.086*k,0,0,.019,.315,1.08,steel);
 }
 const ring=group('Dump spot monitor','luminesce',foil,dump.dir(dump.C));
 flange(ring,0,.052,silver,.006);
 rod(ring,0,0,0,.05,.002,0x6fa0bf,'z',glass(.48));
 const absorber=group('Absorber','pit2',dump.at(dump.C),dump.dir(dump.C));
 for(let j=0;j<14;j++)rod(absorber,0,0,.05+j*.084,.104+j*.013,.074,j%2?navy:slate,'z');
 shell(absorber,.329,1.48,silver,.19).position.z=.556;
 const camera=group('Dump beam camera','luminesce',monitor,dump.dir(dump.C));
 flange(camera,0,.058,teal,.006);
 box(camera,.048,.003,0,.035,.058,.007,brass).rotation.y=-.78;
 rod(camera,.193,0,0,.03,.16,steel,'x');
 box(camera,.278,0,0,.081,.113,.092,navy);
 const active=group('FLASH2 · active shot','noise');
 const e=channel(active,blue,720),tail=channel(active,orange,315),field=channel(active,XUV,690),harm=channel(active,0x00a08b,566),dots=channel(active,0xe89025,423),image=channel(active,0x42dbcd,420);
 const live=[e,tail,field,harm,dots,image];
 const photonGuide=trace(active,[[55,0,0],exit],XUV,.6);
 const path=trace(active,[...series(32,u=>extract.at(.9*u)),...series(68,u=>dump.at(dump.C*u))],blue,.57);
 const screenGuide=trace(active,series(45,u=>diagnostic.at(5.5*u)),teal,.65);
 const markAt=(name,zh,p,id,stages)=>mark(name,zh,p,id,stages||id);
 markAt('FLASH2 · SASE','FLASH2 · 自放大',[5.6,0,0],'return2','return2 overview');
 markAt('FL2BC','末级压缩器',[6.9,0,-.128],'bcFinal');
 markAt('U32','可调间隙 U32',[12.83,0,0],'gapSASE');
 markAt('Shot noise','散粒噪声',[13.89,0,0],'noise');
 markAt('U32 · 9','第 9 段',[38.09,0,0],'micro');
 markAt('U32 × 12','12 段 U32',[43.2,0,0],'saseGain','saseGain overview');
 markAt('SASE','脉冲结构',[49.14,0,0],'stochastic');
 markAt('4.5 nm','4.5 纳米',[48.45,0,0],'shortWave');
 markAt('1.5 nm','三次谐波 1.5 nm',[52.35,0,0],'helix');
 markAt('APPLE-III','APPLE-III 后置级',[51.77,0,0],'withdraw','withdraw helix shortWave');
 for(const [i,x]of tds.entries())markAt('PolariX · '+(i+1),'偏转腔 '+(i+1),along(x),'polariX');
 markAt('ΔE / Δt','能量与时间',screen,'streakMap');
 markAt('3.5°','水平偏转 3.5°',extract.at(.45),'peel2','streakMap peel2');
 markAt('27°','向下偏转 27°',dump.at(7.03),'pit2');
 markAt('Screen','荧光屏',foil,'luminesce','luminesce pit2');
 markAt('XUV → FL20','极紫外光 → FL20',exit,'toFL20');
 function oscillate(x,k,d,phi){
  let y=0,z=0;
  if(x>=AB.a&&x<=AB.b&&k===8){
   const t=(x-AB.a)*TAU/AB.period,b=.0039*Math.min(1,(x-AB.a)*41,(AB.b-x)*41);
   y=b*Math.sin(t);z=b*Math.cos(t+phi);
  }else if(x<50){
   const m=modules.find(m=>m.a<x&&x<m.b);
   if(m){
    const t=(x-m.a-(2.5-m.n*m.period)/2)/m.period;
    if(t>0&&t<77)z=.0058*Math.sin(TAU*t);
   }
  }
  return [x,y,z];
 }
 function lasing(s){
  const {point,x,i,field:sim,f,rotation,helix,distance:d}=s;
  if(!point)return;
  const width=clamp(d*.167,.063,.81),r=clamp(d*.0028,.0006,.014),dots=[];
  for(let cycle=0;cycle<4;cycle++)for(const [j,theta]of sim.phase.entries()){
   const u=(cycle+frac(theta/TAU))/4,v=oscillate(x+width*(u-.5),i,d,rotation);
   const rho=r*(.6+1.58*Math.abs(Math.sin(j*1.47)));
   dots.push(add(v,[0,rho*Math.cos(j*2.1),rho*Math.sin(j*2.1)]));
  }
  pulse(e,dots,r);
  if(i<3||i===3&&sim.z===0)return;
  const a=i===6?.041:clamp(d*.041,.008,.073);
  const z=x+(i===8?.041:width*.67),L=width*(s.E===1350?2:1.9);
  // The displayed electric field follows the computed intensity envelope.
  // Its visible cycles and the electron oscillations use different scales.
  const wave=series(525,u=>{
   const j=u*23,k=Math.floor(j),amp=Math.sqrt(lerp(sim.intensity[k],sim.intensity[Math.min(23,k+1)],j-k));
   const h=a*Math.min(1.38,amp*(i===3?8:i===4?2:1));
   return [z-u*L,0,h*Math.sin(TAU*(u*(s.E===1350?8:5)+f*3))];
  });
  if(i!==8||helix<.1)pulse(field,wave,r*.79);
  if(i===8&&helix>0){
   const v=series(528,u=>{
    const t=TAU*(u*24+f*9),amplitude=Math.sqrt(helix)*a*.82;
    return [z-u*L,amplitude*Math.cos(t),amplitude*Math.sin(t+rotation)];
   });
   pulse(harm,v,r*.83);
  }
 }
 function compress(s){
  const {f,i,x,point,C,distance:d}=s;if(!point)return;
  const size=clamp(d*.0032,.0017,.016);
  const footprint=Math.min(.59/C,d*.225);
  for(const k of sides){
   const dots=series(253,(u,j)=>{
    const xx=Math.max(0,x+footprint*k*u),p=line.at(xx);
    // Tail has greater rigidity, so its excursion in the chicane is smaller.
    const z=p[2]*(1+.18*k*u);
    return [p[0],size*1.45*Math.sin(j*4.1),z+size*1.22*Math.cos(j*1.61)];
   });
   pulse(k>0?e:tail,dots,size);
  }
 }
 function diagnosticBunch(s){
  const {i,x,f,point}=s,t=i===10?ease(x,55.27,57.2):1;
  if(point){
   const pts=packet.map(({fs,uv},j)=>{
    const fac=i===11?ease(x,59.25,65.1):0;
    return add(point,[clamp(-fs*.0033,-.18,.18)*(1-fac),uv[1]*t*41+.0017*Math.cos(j*3.1),-uv[0]*fac*64+.0018*Math.sin(j*2.97)]);
   });
   pulse(e,pts,clamp(s.distance*.0022,.0016,.005));
  }
  if(i===10)for(const [j,c]of tds.entries()){
   const a=.049*Math.sin(f*TAU*2.5+j*.3);
   const vectors=[];
   for(const sign of sides)for(let m=0;m<9;m++){
    const x=c+(m-4)*.071;
    for(let k=0;k<16;k++)vectors.push([x,sign*.012+a*(k/16-.5),sign*.013]);
   }
   pulse(j?harm:field,vectors,.0026);
  }
  if(s.screenFraction>0){
   const pts=packet.slice(0,Math.round(s.screenFraction*packet.length)).map(({uv:[u,v]})=>add(screen,[-.0035,43*v,-u*64]));
   pulse(image,pts,.00115);
  }
 }
 function discharge(s){
  const {point,i,f,x,distance:d}=s;
  const r=clamp(d*.003,.0013,.022);
  if(point){
   const dir=i===12?east:dump.dir(s.dumpDistance);
   const bunch=series(211,(u,j)=>add(add(point,mul(dir,-r*17*u)),[0,r*Math.sin(j*1.61),r*Math.cos(j*2.12)]));
   pulse(e,bunch,r);
  }
  if((i===12&&point)||i===15){
   const p=i===12?Math.min(63,x+.18):x;
   pulse(field,series(182,(u,j)=>[p-u*Math.min(1,d*.19),.005*Math.sin(29*u),.003*Math.sin(j*2.44)]),r*.67);
  }
  if(i===14){
   pulse(dots,series(341,(u,j)=>{
    const a=j*2.399963,r=.022*Math.pow(u,1.85),v=.67+.33*Math.cos(j*7+f*8);
    return add(foil,[r*.51*Math.sin(a),r*Math.sin(a),r*v*Math.cos(a)]);
   }),.00103);
   if(f>.15){
    const light=series(140,(u,j)=>add(mix(foil,monitor,.03+.966*frac(u+f*3)),[0,.004*Math.cos(j),-.033]));
    pulse(harm,light,.00063);
   }
  }
 }
 const window=beamWindow(T,root,[...arrays.flat(),...rods.map(q=>q.g)],[active,sample]);
 function update(id,f,s){
  active.visible=!!s;const i=s?.i??-1;
  live.forEach(m=>{m.visible=false;m.count=0;});
  for(const g of roof)g.visible=!s;
  for(const set of arrays)for(const [j,q]of set.entries()){
   const sign=j?1:-1;q.position.y=sign*(s?.mm??11.55)*.00192;
   q.visible=sign<0||!s||i===2||i>8;
  }
  for(const {q,k,g}of rods){
   const open=i===8||i===7?0:i===9?ease(f,.18,.62):1;
   g.position.y=q*(.037+open*.063);g.position.z=k*(.037+open*.023);
   g.position.x=51.77+(q===k?1:-1)*(s?.rotation??0)/TAU*AB.period*.5;
   g.visible=!(i===8&&q===1&&k===1);
  }
  window(i>=1&&i<14?s:null);
  if(!s){photonGuide.visible=path.visible=screenGuide.visible=false;return;}
  photonGuide.visible=i===12&&!!s.point||i===15;
  path.visible=i===12&&!!s.point||i===13;screenGuide.visible=i===11;
  if(i===1)compress(s);
  else if(i>=2&&i<=9)lasing(s);
  else if(i===10||i===11)diagnosticBunch(s);
  else if(i>=12)discharge(s);
 }
 update('overview',0,null);return {update,arrays,image,active,channels:live};
}
