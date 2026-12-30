import {beamWindow} from './flash-cutaway.js';
import {REMI,axes,event,track,wires,recovered,coincidences,display,normal} from './flash-remi.js';
import {add,mul,sub,mix,unit,lerp,clamp,fraction,smooth} from './flash-time.js';
const pi=Math.PI,tau=2*pi,radian=pi/180,ss=Math.sin,cc=Math.cos;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),wrap=t=>t-Math.floor(t);
const navy=0x1e405f,blue=0x136dcc,cyan=0x09989b,ice=0x9fdce3,teal=0x078378,steel=0x65869f,silver=0xb8cfdc,brass=0xce8233,red=0xe34c37,
 violet=0x894bd8,amber=0xf3a222,ink=0x0a2033,green=0x21a267,cream=0xffda81,cloud=0x7ee3ed;
const zero=[0,0,0],hz=[0,0,1],up=[0,1,0],along=[1,0,0];
const sides=[-1,1],electron=event[0],ion=event[2],entrance=axes.points[0],split=axes.points[1],focus=axes.points[2];
const rgb=[blue,cyan,red];
const fade=opacity=>({opacity,transparent:true,depthWrite:false});
export function buildREMI(kit,root,mark=()=>{}){
 const T=kit.THREE,vec=p=>new T.Vector3(...p);
 function orient(g,n,axis=hz){g.quaternion.setFromUnitVectors(vec(axis),vec(n).normalize());}
 function group(parent,name,id,p=zero,n){
  const g=new T.Group();g.position.fromArray(p);g.userData.chapter=id;g.name='FL26 · '+name;
  if(n)orient(g,n);parent.add(g);return g;
 }
 const box=(g,p,a,c,m)=>kit.box(...p,...a,c,g,m),rod=(g,p,r,L,c,axis='y',m)=>kit.cylinder(...p,r,L,c,g,axis,m);
 const metal=(color,a)=>new T.MeshStandardMaterial({color,roughness:.36,metalness:.52,...a});
 const basic=(color,a)=>new T.MeshBasicMaterial({color,...a});
 function mesh(g,p,geom,mat){const m=new T.Mesh(geom,mat);m.position.fromArray(p);g.add(m);return m;}
 function ring(g,p,r,w,c,n=hz,half=false){
  const geo=new T.TorusGeometry(r,w,8,64,half?pi:tau);
  if(half)geo.rotateZ(-pi/2);
  const o=mesh(g,p,geo,metal(c));orient(o,n);return o;
 }
 function hollow(g,p,r,L,c,n=hz,cut=false,opacity=1,b=r){
  const geo=new T.CylinderGeometry(b,r,L,48,1,true,0,cut?pi:tau);
  const o=mesh(g,p,geo,metal(c,{side:T.DoubleSide,...opacity<1?fade(opacity):{}}));
  orient(o,n,up);return o;
 }
 function annulus(g,p,r,R,c,n=hz,half=false){
  const geom=new T.RingGeometry(r,R,64,1,half?-pi/2:0,half?pi:tau);
  const a=mesh(g,p,geom,metal(c,{side:T.DoubleSide}));orient(a,n);return a;
 }
 function line(g,points,c,a=.72,w=false){
  const m=kit.line(points,c,g,a);
  if(w){m.renderOrder=4;Object.assign(m.material,{depthTest:false,depthWrite:false});}
  return m;
 }
 const channels=[];
 function dots(g,n,c,r,over=true){
  const a=kit.particles(n,r,c,g);channels.push(a);a.count=0;
  if(over){Object.assign(a.material,fade(.98),{depthTest:false});a.renderOrder=9;}
  return a;
 }
 function write(g,ps){g.visible=ps.length>0;if(g.visible)kit.setParticles(g,ps);else g.count=0;}
 function segment(g,a,b,r,c){
  const v=sub(b,a),m=rod(g,mix(a,b,.5),r,Math.hypot(...v),c);orient(m,v,up);return m;
 }
 function post(g,p,w,y,c=navy){
  const [x,h,z]=p;box(g,p,[w,.013,w*.85],steel);
  rod(g,[x,h-y/2,z],w*.095,y,silver);
  rod(g,[x,h-.72*y,z],w*.16,.5*y,c);
  box(g,[x,h-y,z],[1.14*w,.018,w],c);
  for(const a of sides)for(const b of sides)rod(g,[x+a*.42*w,h-y+.012,z+b*.32*w],w*.039,.009,silver);
 }
 const active=group(root,'registered particles','extractField');
 const opt=group(root,'differential stages','vacuum'),chamber=group(root,'grazing optics','splitMirror');
 const downstream=group(root,'target and dump','jet'),jet=group(root,'supersonic beam','jet');
 const plates=group(root,'ring electrodes','extractField'),coils=group(root,'Helmholtz coils','cyclotron');
 const sidewalls=group(root,'vacuum housing','extractField');
 for(let j=0;j<5;j++){
  const start=j*.873,p=axes.at(start+.44),g=group(opt,'Pumping section '+(j+1),'vacuum',p);
  hollow(g,zero,.045,.862,steel,hz,false,.14);
  for(const j of [-.405,-.252,.252,.405])ring(g,[0,0,j],.046,.0058,j===-.405?navy:steel);
  const a=.189+.022*j;
  hollow(g,[0,0,-.105],.013,a,brass,hz,false,.25);
  for(const s of sides){
   annulus(g,[0,0,-.105+s*a/2],.009,.022,brass);
   ring(g,[0,0,-.105+s*a/2],.021,.0023,brass);
  }
  for(let j=0;j<12;j++)ring(g,[0,0,.27+j*.009],.046,.0036,j%2?steel:silver);
  post(g,[0,-.053,-.135],.125,.21);
  rod(g,[0,-.102,.136],.035,.119,navy);
  rod(g,[0,-.176,.136],.063,.031,teal);
  rod(g,[0,-.23,.136],.053,.07,steel);
  if(j===1||j===3){
   const r=group(g,'Aperture rail','vacuum',[0,0,.032]);
   for(let k=-3;k<=3;k++)annulus(r,[.027*k,0,0],(.007+k*.001)/2,.013,teal);
   for(const k of sides)box(r,[0,k*.016,0],[.212,.007,.008],navy);
  }
 }
 hollow(opt,axes.at(4.445),.043,.176,steel,hz,false,.15);
 const opticalNormal=[cc(8*radian),0,-ss(8*radian)];
 const splitSet=group(chamber,'Two half mirrors','splitMirror',split,mul(opticalNormal,-1));
 const half=[];
 for(const j of sides){
  const g=group(splitSet,j===1?'Moving half':'Fixed half','splitMirror',[0,j*.0054,0]);half.push(g);
  box(g,[0,0,.004],[.12,.0105,.0078],0x35567a);
  box(g,[0,0,.000105],[.119,.0105,.00012],0x86d5db);
  box(g,[0,0,.010],[.13,.015,.005],navy);
  for(const k of sides)rod(g,[k*.048,0,.02],.003,.016,brass,'z');
 }
 const base=group(chamber,'Ellipsoid','ellipsoid',focus,opticalNormal);
 const geo=new T.BoxGeometry(.18,.02,.015,84,6,1),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,pos.getZ(i)+.00755-.035*x*x-1.77*y*y);
 }
 geo.computeVertexNormals();mesh(base,zero,geo,metal(0x628fae));
 box(base,[0,0,.021],[.19,.036,.01],navy);
 for(const g of [base,splitSet]){
  const d=g===base?.038:.036;
  for(let j=0;j<3;j++)for(const k of sides){
   const a=tau*j/3+k*.1, b=tau*j/3+k*.49;
   const p=[.029*cc(a),.012*ss(a),d-.008],r=[.049*cc(b),.037*ss(b),d+.076];
   segment(g,p,r,.003,steel);segment(g,mix(p,r,.53),r,.005,brass);
  }
  rod(g,[0,0,d+.081],.071,.008,navy,'z');rod(g,[0,0,d+.093],.057,.019,steel,'z');
 }
 for(const [s,w]of [[4.4,.02],[4.98,.025],[6.06,.02]]){
  const p=axes.at(s),g=group(chamber,'Retracted Ce:YAG','ellipsoid',p);
  rod(g,[0,.092,0],.004,.086,steel);box(g,[0,.042,0],[w+.005,w+.005,.003],navy);
  box(g,[0,.042,-.002],[w,w,.001],0x62c6a4);
 }
 for(const [s,r]of [[5.56,.007],[5.75,.006],[6.01,.005]]){
  const p=axes.at(s);
  annulus(chamber,p,r,.032,0x294e77);ring(chamber,p,.032,.003,steel);
  post(chamber,add(p,[0,-.04,0]),.061,.19);
 }
 hollow(chamber,[0,0,-.645],.032,.277,steel,hz,false,.12);
 // Orthogonal, differentially pumped gas jet. Skimmer apertures and
 // nozzle are enlarged here. The readout uses the physical opening sizes.
 for(let j=0;j<6;j++){
  const x=.486-.062*j,g=group(jet,'Jet stage '+(j+1),'jet',[x,0,0]);
  hollow(g,zero,.029,.061,steel,along,false,.105);
  ring(g,[.029,0,0],.029,.0027,j<2?brass:steel,along);
  rod(g,[0,-.049,0],.013,.039,steel);
  rod(g,[0,-.076,0],.016,.016,navy);
  const r=.0013+j*.00023;
  if(j<2)hollow(g,[-.013,0,0],.014,.03,brass,along,false,1,r);
  else annulus(g,[-.026,0,0],.002,.024,steel,along);
 }
 hollow(jet,[.51,0,0],.001,.023,silver,along,false,1,.011);
 for(const x of [-.174,-.276]){
  hollow(jet,[x,0,0],.027,.102,steel,along,false,.14);
  for(const j of sides)ring(jet,[x+j*.043,0,0],.027,.003,navy,along);
 }
 // The copper dump is downstream of an independently pumped section.
 hollow(downstream,[0,0,.544],.026,.562,steel,hz,false,.12);
 for(const z of [.29,.46,.72,.827,1.12,1.36,2.28]){
  ring(downstream,[0,0,z],.029,.004,steel);annulus(downstream,[0,0,z],.013,.029,brass);
 }
 for(const z of [.96,1.23,1.86])hollow(downstream,[0,0,z],.024,z>1.5?1:.26,steel,hz,false,.2);
 rod(downstream,[0,0,2.36],.032,.012,brass,'z');
 for(const z of [1.08,2])post(downstream,[0,-.039,z],.14,.235);
 hollow(sidewalls,[0,-.041,0],.122,.345,steel,up,false,.1);
 for(const j of sides){
  const y=-.042+j*.179;
  ring(sidewalls,[0,y,0],.122,.005,steel,up);
  for(let k=0;k<14;k++)rod(sidewalls,[.122*cc(k*tau/14),y,.122*ss(k*tau/14)],.003,.016,navy);
  for(let k=0;k<5;k++)ring(coils,[0,-.042+j*.114+.006*(k-2),0],.228,.00294,k%2?0x9e5424:brass,up,true);
  ring(coils,[0,-.042+j*.114,0],.224,.008,navy,up,true);
 }
 for(let j=0;j<27;j++){
  const y=-.175+j*.01;
  annulus(plates,[0,y,0],.06,.1,j%4?steel:0x48799a,up,true);
  hollow(plates,[0,y,0],.06,.001,silver,up,true);
  hollow(plates,[0,y,0],.1,.001,navy,up,true);
  if(j<26)rod(plates,[.061,y+.005,.065],.0025,.008,j%2?0xe8ad58:0xece2be);
 }
 for(const j of sides)rod(plates,[.042,-.043,j*.082],.0017,.308,navy);
 // MCPs, backing rings and anode meshes are separate layers. Place the
 // active face exactly on the time-of-flight plane for the forward model.
 const anodes=[],platesMCP=[];
 for(const h of [electron,ion]){
  const r=h.ion?.06:.04,j=h.ion?1:-1,depth=h.ion?2:3,id=h.ion?'quadanode':'hexanode';
  const g=group(root,h.ion?'Chevron MCP':'Z stack',id,[0,h.d,0]);platesMCP.push(g);
  for(let l=0;l<depth;l++){
   rod(g,[0,j*(.001+l*.0022),0],r,.00193,l%2?0x537382:0x274a64);
   ring(g,[0,j*(.001+l*.0022),0],r+.002,.0012,l%2?brass:silver,up);
  }
  for(const k of sides)for(const l of sides)rod(g,[k*r*.87,j*.013,l*r*.87],.0025,.026,brass);
  const anode=group(root,h.ion?'Two-axis ion readout':'Three-axis electron readout',id,[0,h.d,0]);
  const layers=[];
  for(const [l,w]of wires(h).entries()){
   const y=j*(.009+l*.003);
   const a=group(anode,'Anode '+w.deg+'°',id,[0,y,0]);a.rotation.y=-w.deg*radian;
   const col=[0x187ac7,0xd08e30,0x079b88][l];
   const route=[];
   for(let k=0;k<33;k++){
    const x=lerp(-w.half,w.half,k/32),z=w.half*(k%2?.92:-.92);
    route.push([x,0,z],[x,0,-z]);
   }
   line(a,route,col,.55);for(const k of sides)box(a,[k*(w.half+.001),0,0],[.002,.00189,w.half*1.94],col);
   // Each hit starts its own pair of signals on this wire. The two
   // transverse coordinates are independent of the arrival order.
   const traces=(h.ion?[ion]:[event[1],electron]).map(hit=>{
    const row=wires(hit)[l],end=group(a,'Signal '+event.indexOf(hit)+' / '+l,id);
    const c=rgb[event.indexOf(hit)],signal=dots(end,40,c,.00105);
    const g=[row.b,0,-row.v*hit.hit[0]+row.u*hit.hit[2]];
    for(const k of sides)line(end,[g,[k*row.half,0,g[2]]],c,.88,true);
    return {signal,end,g,w:row,hit};
   });
   layers.push(...traces);
  }
  anodes.push({anode,layers});
 }
 // Multiply a single electron inside a magnified Z channel. The rest of
 // the plates become transparent to expose each reversal of the channel.
 const micro=group(active,'Avalanche cutaway','avalanche');
 const pore=seq(4,i=>add(electron.hit,[i%2?.0013:0,-i*.0022,0]));
 for(let i=0;i<3;i++){
  const a=pore[i],b=pore[i+1];
  hollow(micro,mix(a,b,.5),.0008,Math.hypot(...sub(a,b)),0x098d98,unit(sub(b,a)),false,.32);
  ring(micro,a,.00083,.00012,brass,up);
 }
 const avalanche=dots(micro,120,amber,.000145);
 const fields=group(active,'Extractor field','extractField');
 for(const k of sides)for(const j of sides){
  const x=.034*k,z=j*.032;
  line(fields,[[x,-.155,z],[x,.08,z]],teal,.34);
  for(let l=0;l<4;l++){
   const y=-.139+l*.063;
   mesh(fields,[x,y,z],new T.ConeGeometry(.0028,.009,8),basic(teal,fade(.6)));
  }
 }
 const screen=group(root,'Coincidence monitor','triples',display,normal);
 box(screen,[0,0,-.013],[.217,.154,.021],navy);
 box(screen,[0,0,-.001],[.198,.136,.002],ink);
 box(screen,[0,-.099,-.012],[.036,.053,.012],steel);
 box(screen,[0,-.13,-.006],[.136,.011,.069],navy);
 for(let i=0;i<=8;i++){
  const x=-.09+i*.0225,y=-.055+i*.01375;
  line(screen,[[x,-.055,.00012],[x,.055,.00012]],0x6f95ab,.26);
  line(screen,[[-.09,y,.00012],[.09,y,.00012]],0x6f95ab,.26);
 }
 const points=dots(screen,coincidences.length,cloud,.00152,false);
 const bad=dots(screen,coincidences.length,red,.00141,false);
 const dotPosition=r=>[lerp(-.09,.09,fraction(r.ion,REMI.xlo,REMI.xhi)),lerp(-.055,.055,fraction(r.sum,REMI.ylo,REMI.yhi)),.0006];
 const positions=coincidences.map(dotPosition);
 const atom=group(active,'Ionization','neon'),ejected=[dots(atom,28,blue,.00023),dots(atom,28,cyan,.00023)];
 const nucleus=mesh(atom,zero,new T.SphereGeometry(.00097,36,18),basic(brass));
 const atomShells=[.00152,.00223].map(r=>mesh(atom,zero,new T.SphereGeometry(r,36,18),basic(blue,fade(.15))));
 const shellElectron=[[-.0018,.0006,-.00081],[.0015,-.0006,.00023]];
 const beams=group(active,'FEL pulse','vacuum');
 const pulse=dots(beams,384,violet,.0007),scattered=dots(beams,76,amber,.00064),jetDots=dots(active,310,green,.00064);
 const rim=seq(2,i=>line(beams,axes.points.map((p,j)=>add(p,[0,j===3?0:i?.0018:-.0018,0])),i?violet:0xbd7aea,.74,true));
 const emit=dots(atom,58,violet,.00021);
 const tracks=event.map((h,j)=>{
  const g=group(active,'Trajectory '+j,'unwind'),n=212;
  const ps=seq(n+1,i=>track(h,h.t*i/n));
  // Include only the path the particle has already travelled. Interpolate
  // in flight time, since equal lengths would bias the accelerating tails.
  const curve=new T.CatmullRomCurve3(ps.map(vec),false,'catmullrom',.5);
  curve.getUtoTmapping=u=>u;
  const l=mesh(g,zero,new T.TubeGeometry(curve,n,h.ion?.00093:.00078,6,false),
   basic(rgb[j],{...fade(.91),depthTest:false}));
  l.renderOrder=5;
  const b=dots(g,30,rgb[j],h.ion?.0031:.00265);
  const tag=ring(g,h.hit,h.ion?.004:.003,.00053,rgb[j],up);
  const core=dots(g,1,rgb[j],.0017);
  return {h,g,l,b,core,tag,n};
 });
 const arrows=group(active,'Initial momenta','kinetics'),vectors=[];
 mesh(arrows,zero,new T.SphereGeometry(.0031,16,12),basic(brass));
 for(const axis of [along,up,hz])line(arrows,[mul(axis,-.062),mul(axis,.062)],steel,.6,true);
 for(const radius of [.022,.043,.064]){
  const circle=seq(97,j=>[radius*cc(tau*j/96),0,radius*ss(tau*j/96)]);
  line(arrows,circle,steel,.4,true);
 }
 for(let j=0;j<3;j++){
  const v=mul(recovered[j].p,.043/REMI.pau),len=Math.hypot(...v);
  const obj=new T.ArrowHelper(vec(unit(v)),vec(zero),len,rgb[j],.009,.0046);
  obj.line.material.depthTest=false;obj.cone.material.depthTest=false;
  obj.line.material.transparent=obj.cone.material.transparent=true;obj.renderOrder=7;
  const shaft=rod(arrows,zero,.00084,1,rgb[j]);
  orient(shaft,v,up);
  const end=mesh(arrows,zero,new T.SphereGeometry(.0013,16,12),basic(rgb[j]));
  arrows.add(obj);vectors.push({v,obj,len,shaft,end});
 }
 function rotateSignals(h,i,s){
  const {layers}=anodes[h.ion?1:0];
  for(const {signal,end,g,w,hit}of layers){
   end.visible=i===(h.ion?11:9)&&s.wireTime>=hit.t;
   if(!end.visible)continue;
   const time=s.wireTime-hit.t;
   const all=[];
   for(const j of sides){
    const limit=j===1?w.t1:w.t2;
    for(let k=0;k<16;k++){
     const t=clamp((time-k*.27)/limit);
     all.push([lerp(g[0],w.half*j,t),g[1],g[2]]);
    }
   }
   write(signal,all);
  }
 }
 function light(s){
  const {i,d,f,travel}=s;
  const h=.001*travel,shift=h/ss(8*radian);
  half[1].position.z=h;
  const a=add(split,[0,.0018,shift]),b=add(add(focus,[0,.0018,shift]),mul(unit(sub(focus,split)),shift));
  const p=add(split,[0,-.0018,0]),q=add(focus,[0,-.0018,0]);
  const paths=[[add(entrance,[0,-.0018,0]),p,q,zero],[add(entrance,[0,.0018,0]),a,b,zero]];
  for(let j=0;j<2;j++){
   const pos=rim[j].geometry.attributes.position;
   paths[j].forEach((p,i)=>pos.setXYZ(i,...p));pos.needsUpdate=true;
  }
  const ps=[],stray=[];
  for(let k=0;k<296;k++){
   const j=k%2,w=k*.14123,r=wrap(k*.618033+f*1.3);
   if(i===1){
    const v=wrap(k*.216+f*5);
    const [start,A,B]=paths[j];
    const X=v<.47?mix(start,A,.976+.024*v/.47):mix(A,B,(v-.47)*.34);
    ps.push(add(X,[.0009*ss(w),.00069*cc(w),0]));continue;
   }
   const a=Math.max(0,d-r*Math.min(.37,s.distance*.28));
   const p=axes.at(a),R=.00279*clamp(6.3-a,.03,1)*Math.sqrt(wrap(k*.3141));
   ps.push(add(p,[R*cc(w),R*ss(w),0]));
   if(i===0&&k%5===0){
    const cell=Math.min(4,Math.max(0,Math.floor((d-.09)/.873)));
    const stop=.873*cell+.335-(.189+.022*cell)/2;
    if(Math.abs(stop-d)<.35)stray.push(add(axes.at(stop),[.014*cc(k),.014*ss(k),0]));
   }
  }
  write(pulse,ps);write(scattered,stray);
 }
 function record(s){
  const {i,ns,f}=s;
  for(const {h,g,b,l,n,core,tag}of tracks){
   const u=clamp(ns/h.t),hit=u>=1-1e-8;
   g.visible=i===6||i===7||i===12||i===10||i===11&&h.ion||i===9&&!h.ion&&s.wireTime>=h.t;
   if(!g.visible)continue;
   l.visible=i!==11&&i!==9;
   l.geometry.setDrawRange(0,36*Math.floor(n*u));tag.visible=core.visible=hit;
   if(hit)write(core,[h.hit]);
   b.visible=!hit;
   if(!hit){
    const decay=h.ion?50:1.34;
    write(b,seq(16,j=>track(h,Math.max(0,ns-decay*j/16))));
   }
  }
  micro.visible=i===8;
  if(micro.visible){
   const ps=[],phase=s.mcp*3;
   for(let j=0;j<3;j++){
    const v=clamp(phase-j);
    if(v===0&&j)continue;
    for(let k=0;k<4**(j+1);k++){
     const a=mix(pore[j],pore[j+1],clamp(v-wrap(k*.387)*.25)),r=.00059*Math.sqrt(wrap(k*.348));
     ps.push(add(a,[r*cc(k*2.4),0,r*ss(k*2.4)]));
    }
   }
   write(avalanche,ps);
  }
  arrows.visible=i===13||i===14;
  if(arrows.visible){
   let base=zero;
   for(const [j,{v,obj,len,shaft,end}]of vectors.entries()){
    const u=i===13?smooth(fraction(f,j*.23,.38+j*.23)):1;
    obj.visible=shaft.visible=end.visible=u>.01;
    const begin=mul(base,i===13?0:s.progress);
    obj.position.fromArray(begin);shaft.position.fromArray(add(begin,mul(v,u*.5)));
    shaft.scale.y=Math.max(.0001,u*len);end.position.fromArray(add(begin,mul(v,u)));
    obj.setLength(Math.max(u*len,.0001),Math.min(.007,.28*u*len),.0046);
    base=add(base,v);
   }
  }
 }
 const window=beamWindow(T,root,[half[1]],[active,screen]);
 function update(id,f,s){
  for(const m of channels){m.count=0;m.visible=false;}
  const i=s?.i??-1;
  const close=i>=4&&i<=5,cut=close||i>=13&&i<=14;
  active.visible=!!s;
  plates.visible=!cut&&![3,8,9,11].includes(i);
  sidewalls.visible=i<0||i<3;coils.visible=!cut&&![3,8,9,11].includes(i);
  jet.visible=!cut;
  for(const [j,h]of [electron,ion].entries()){
   const a=platesMCP[j];
   const opening=j?i===11:i===8||i===9;
   a.visible=!opening;
   anodes[j].anode.visible=!(i===8||i===9||i===11)||opening;
   if(s)rotateSignals(h,i,s);
  }
  points.visible=bad.visible=i>=15;
  if(!s){half[1].position.z=0;window(null);return;}
  fields.visible=i===6||i===7||i===10;
  beams.visible=i<=3;
  if(beams.visible)light(s);else half[1].position.z=0;
  jetDots.visible=i===3;
  if(i===3){
   const x=.49-.817*smooth(fraction(f,.28,.99));
   const p=seq(265,k=>{
    const z=lerp(x,.497,k/265),r=(z>.46?.005:.0012)*Math.sqrt(wrap(k*.4218));
    return [z,r*ss(2.4*k),r*cc(2.4*k)];
   });write(jetDots,p);
  }
  atom.visible=close;
  if(close){
   nucleus.material.color.set([brass,amber,red][s.charge]);
   for(let j=0;j<2;j++){
    atomShells[j].visible=j===0?s.charge<2:s.charge<1;
    const u=j===0?i===4?smooth(fraction(f,.57,1)):1:i===5?smooth(fraction(f,.5,.9)):0;
    const extent=(j?.0048:.0062)*u;
    const start=shellElectron[j],ray=unit(event[j].v);
    write(ejected[j],seq(23,k=>add(mul(start,1-u),mul(ray,extent*(1-k*.0085)))));
   }
   const d=.011*(1-s.arrival);
   write(emit,s.arrival>=1?[]:seq(49,k=>[.00038*ss(k*.32),.00017*cc(k*.32),-d-k*.000037]));
  }
  window(i>=0&&i<=3?s:null);
  record(s);
  if(i>=15){
   const good=[],drop=[];
   for(let j=0;j<s.count;j++){
    const r=coincidences[j];
    if(j<s.cut&&!r.accept)continue;
    (i===16&&!r.accept?drop:good).push(positions[j]);
   }
   write(points,good);write(bad,drop);
  }
 }
 const labels=[
  ['18 mm','铜光阑 18 mm',axes.at(.24),'vacuum'],
  ['2','差分段 2',axes.at(1.18),'vacuum'],
  ['3','差分段 3',axes.at(2.04),'vacuum'],
  ['4','差分段 4',axes.at(2.92),'vacuum'],
  ['5 · UHV','第 5 级真空',axes.at(3.78),'vacuum'],
  ['8° · XUV','掠入射 8°',split,'splitMirror'],
  ['f = 1 m','焦距 1 m',focus,'ellipsoid'],
  ['Si · 12 mm','硅光阑 12 mm',axes.at(5.75),'ellipsoid'],
  ['180 μm','第一锥孔 180 μm',[.463,0,0],'jet'],
  ['Ne','氖气靶',zero,'jet'],
  ['Ne → Ne⁺','第一次电离',zero,'neon'],
  ['Ne⁺ → Ne²⁺','第二次电离',zero,'secondPhoton'],
  ['E ↑','电场向上',[.034,.03,.032],'extractField'],
  ['B ↑','磁场向上',[.048,-.03,-.031],'cyclotron'],
  ['e⁻ × 2','两个电子',[0,-.178,0],'cyclotron'],
  ['MCP × 3','三级微通道板',pore[2],'avalanche'],
  ['0° · 60° · 120°','三层延迟线',[.022,-.192,-.021],'hexanode'],
  ['Ne²⁺','反冲离子',[0,.076,0],'recoil'],
  ['MCP × 2','两级微通道板',ion.hit,'quadanode'],
  ['t → 0','反推至发射时刻',zero,'unwind'],
  ['22.44 eV','电子 1 · 22.44 eV',vectors[0].v,'kinetics'],
  ['3.04 eV','电子 2 · 3.04 eV',vectors[1].v,'kinetics'],
  ['Σp','动量之和',zero,'balance'],
  ['PePePiCo','三重符合图',add(display,[0,.056,0]),'triples'],
  ['Δp','动量残差',add(display,[0,.056,0]),'background']
 ];
 for(const args of labels)mark(...args);
 update('overview',0,null);
 return {update,active,points,platesMCP,channels,anodes};
}
