import {beamWindow} from './flash-cutaway.js';
import {FL20 as cfg,fl20Path as path,fl20Angle,axes,gasT} from './flash-fl20.js';
import {add,mix,mul,sub,lerp,clamp} from './flash-time.js';
const navy=0x193953,iron=0x365976,slate=0x537891,steel=0x819eb1,silver=0xbdd5e1,teal=0x01847e,brass=0xc97831,
 violet=0x894bd8,blue=0x136dcc,green=0x00a087,orange=0xee693a,gold=0xe9ac41;
const signs=[-1,1],pi=Math.PI,twopi=pi*2,at=path.at,frac=u=>u-Math.floor(u);
const glass=opacity=>({transparent:true,opacity,depthWrite:false});
export function buildFL20(kit,root,mark=()=>{}){
 const T=kit.THREE,v=p=>new T.Vector3(...p);
 const group=(name,id,p=[0,0,0],a=0,parent=root)=>{
  const g=new T.Group();g.name='FL20 · '+name;g.userData.chapter=id;g.position.fromArray(p);g.rotation.y=-a;parent.add(g);return g;
 };
 const box=(g,x,y,z,w,h,d,c,m)=>kit.box(x,y,z,w,h,d,c,g,m);
 const rod=(g,x,y,z,r,l,c,a='y',m)=>kit.cylinder(x,y,z,r,l,c,g,a,m);
 const mesh=(g,geom,c,m)=>{
  const b=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,roughness:.4,metalness:.38,...m}));g.add(b);return b;
 };
 function tube(g,x,l,r,c=steel,opacity=.21){
  const m=mesh(g,new T.CylinderGeometry(r,r,l,26,1,true).rotateZ(pi/2),c,{side:T.DoubleSide,...glass(opacity)});m.position.x=x;return m;
 }
 function ring(g,x,r,c=iron,t=.0035,m){
  const o=mesh(g,new T.TorusGeometry(r,t,7,36).rotateY(pi/2),c,m);o.position.x=x;return o;
 }
 function stand(g,w,d,y=-.13){
  box(g,0,y,0,w,.025,d,navy);
  for(const k of signs){
   box(g,k*w*.32,y-.099,0,.03,.181,d*.74,slate);
   for(const j of signs)rod(g,k*w*.32,y-.099,d*.32*j,.009,.189,silver);
  }
  box(g,0,y-.19,0,w*1.045,.022,d*1.13,iron);
 }
 function conduit(a,b,id,r=.042,ray=at){
  const p=ray(a),q=ray(b),d=sub(q,p),L=Math.hypot(...d),g=group('Vacuum',id,mix(p,q,.5),Math.atan2(d[2],d[0]));
  tube(g,0,L,r);
  const n=Math.ceil(L/1.83);
  for(let j=0;j<=n;j++)ring(g,L*(j/n-.5),r,j%2?steel:navy,.003);
  for(let j=1;j<n;j+=2){
   const x=L*(j/n-.5);box(g,x,-r-.024,0,.104,.038,.117,teal);
   rod(g,x,-r-.16,0,.026,.24,steel);box(g,x,-r-.28,0,.21,.04,.16,navy);
  }
 }
 const {aperture:ap,gmd,opis,M1,M2,gasStart:ga,gasLength:gl,hall,shutter,divert}=cfg;
 const selector=group('Circular aperture','flAperture',at(ap));
 const disk=mesh(selector,new T.RingGeometry(.016,.053,64).rotateY(pi/2),brass,{side:T.DoubleSide});
 disk.name='FL20 · aperture plate';
 ring(selector,0,.016,navy,.00068);ring(selector,0,.053,iron,.004);
 for(const j of signs)box(selector,0,j*.065,0,.022,.029,.082,teal);
 rod(selector,0,.12,0,.012,.093,steel);rod(selector,0,.152,0,.027,.046,iron);
 stand(selector,.20,.17,-.1);
 function screen(s,id){
  const g=group('Retracted Ce:YAG',id,at(s));
  for(const k of signs)box(g,0,.082,.032*k,.026,.08,.008,iron);
  box(g,0,.08,0,.004,.061,.059,0x5cb27e,glass(.76));
  box(g,0,.12,0,.032,.012,.075,brass);rod(g,0,.164,0,.009,.092,steel);rod(g,0,.22,0,.022,.066,navy);
 }
 screen(1.29,'flAperture');screen(8.05,'offsetPair');screen(11.5,'offsetPair');screen(34.05,'userMonitor');
 function monitor(s,id){
  const g=group('Gas monitor',id,at(s));stand(g,.47,.23,-.135);
  tube(g,0,.41,.092,teal,.078);
  for(const j of signs){
   ring(g,j*.204,.091,slate,.008);
   box(g,0,j*.07,0,.196,.01,.106,brass);
   for(const k of signs){
    box(g,0,j*.063,k*.023,.146,.004,.044,j>0?green:blue);
    rod(g,.119*k,j*.056,0,.006,.086,silver);
   }
   box(g,0,j*.083,0,.238,.015,.108,iron);
   rod(g,0,j*.099,0,.02,.022,silver);
  }
  return g;
 }
 monitor(gmd,'gmd');monitor(hall,'userMonitor');
 function pumping(s,n,step,id){
  for(let i=0;i<n;i++){
   const g=group('Differential pump '+(i+1),id,at(s+i*step));
   tube(g,0,.15,.066,slate,.28);
   for(const k of signs)ring(g,k*.072,.067,steel,.006);
   rod(g,0,-.081,0,.026,.07,silver);rod(g,0,-.135,0,.052,.061,navy);
   for(const y of [-.11,-.135,-.16])rod(g,0,y,0,.055,.008,teal);
  }
 }
 pumping(4.49,4,.367,'opis');pumping(14.69,5,.494,'gasCell');pumping(29.87,5,.65,'gasCell');
 const O=group('OPIS','opis',at(opis));
 tube(O,0,.7,.087,teal,.099);stand(O,.42,.25,-.294);
 const endCaps=[];
 for(const k of signs)endCaps.push(ring(O,k*.35,.086,teal,.009));
 // Four opposed transverse drift tubes. Their front apertures lie 28 mm
 // from the interaction point and the first MCP face lies 309 mm away.
 const mcp=[];
 for(const [j,dir]of axes.entries()){
  const g=group('eTOF '+(j+1),'flightTime',[0,0,0],0,O);
  g.quaternion.setFromUnitVectors(v([1,0,0]),v(dir));
  tube(g,.165,.274,.019,teal,.19);
  ring(g,.028,.004,brass,.001);ring(g,.069,.022,slate,.003);
  for(const d of [.094,.197,.278,.303])ring(g,d,.021,iron,.002);
  const plate=rod(g,.311,0,0,.0165,.004,brass,'x');mcp.push(plate);
  rod(g,.324,0,0,.031,.017,navy,'x');rod(g,.345,0,0,.017,.025,silver,'x');
  for(const k of signs)rod(g,.339,.021*k,0,.003,.014,teal,'x');
 }
 const iTOF=group('Ion time of flight','opis',[.196,0,0],0,O);iTOF.rotation.z=pi/2;
 tube(iTOF,.085,.1,.022,steel);ring(iTOF,.046,.025,navy,.003);
 for(const k of signs)rod(iTOF,k*.0125,0,0,.027,.002,brass,'x');
 rod(iTOF,.15,0,0,.029,.034,navy,'x');
 function mirror(s,theta,side,id,name){
  const g=group(name,id,at(s),theta),W=.46;
  stand(g,W+.08,.25,-.117);
  box(g,0,0,-side*.0131,W,.084,.026,0x52759a);
  box(g,0,0,-side*.00135,W,.078,.0025,0xa0d2ec);
  box(g,0,0,-side*.045,W*.94,.094,.029,navy);
  for(const k of signs){
   rod(g,k*W*.32,-.078,-side*.041,.018,.068,steel);
   for(const j of signs)rod(g,k*W*.36,j*.03,-side*.064,.008,.018,brass,'z');
  }
 }
 mirror(M1,pi/180,1,'offsetPair','M1');mirror(M2,pi/180,-1,'offsetPair','M2');
 mirror(divert,fl20Angle/2,Math.sign(fl20Angle),'divert26','FL26 switch');
 const cell=group('Gas attenuator','gasCell',at(ga+gl/2));
 tube(cell,0,gl,.094,teal,.18);
 for(let j=0;j<=12;j++){
  const x=j-gl/2;ring(cell,x,.094,j%2?slate:teal,.0058);
  if(j%2===1){
   box(cell,x,-.116,0,.29,.041,.25,navy);rod(cell,x,-.231,0,.047,.19,steel);
   box(cell,x,-.34,0,.29,.043,.29,iron);
  }
 }
 for(const x of [-4,0,4]){
  rod(cell,x,.14,0,.016,.098,steel);rod(cell,x,.202,0,.033,.039,brass);
 }
 for(const [i,x]of [36.22,36.76].entries()){
  const g=group('Foil filter wheel '+(i+1),'userMonitor',at(x));
  // The uncoated opening stays on axis. Other foils are parked off-axis.
  const r=.137,n=8;
  ring(g,0,r+.052,iron,.008).position.y=r;
  rod(g,0,r,0,.044,.04,teal,'x');
  for(let j=0;j<n;j++){
   const t=twopi*j/n,y=r*(1-Math.cos(t)),z=r*Math.sin(t);
   ring(g,0,.041,steel,.004).position.set(0,y,z);
   if(j)rod(g,0,y,z,.038,.004,j%2?brass:navy,'x',glass(.72));
  }
 }
 const shutterBase=group('Fast shutter','userMonitor',at(shutter));
 const blade=box(shutterBase,0,0,0,.014,.083,.117,0xbd552e);blade.name='FL20 · shutter blade';
 for(const k of signs){
  box(shutterBase,0,.048,.076*k,.044,.224,.022,slate);
  ring(shutterBase,.081*k,.061,teal,.005);
 }
 rod(shutterBase,0,.198,0,.028,.084,navy);
 stand(shutterBase,.234,.22,-.102);
 for(const [a,b,id]of [[0,.81,'flAperture'],[1,3.58,'gmd'],[4.02,6.23,'opis'],[6.98,9.31,'offsetPair'],
  [9.9,13.3,'offsetPair'],[13.9,ga,'gasCell'],[ga+gl,hall-.218,'userMonitor'],[hall+.218,shutter-.105,'userMonitor'],
  [shutter+.105,divert-.35,'divert26'],[divert+1.24,path.C,'divert26']])conduit(a,b,id);
 const bypass=d=>add(at(divert),[d,0,0]);
 conduit(1.24,7.85,'divert26',.039,bypass);
 const dynamic=group('Pulses and detections','flAperture');
 const beam=kit.particles(524,.001,violet,dynamic),e=kit.particles(292,.001,blue,dynamic),ion=kit.particles(160,.001,green,dynamic),hits=kit.particles(352,.001,orange,dynamic),atoms=kit.particles(380,.001,gold,dynamic);
 function render(m,pts,size){
  m.visible=!!pts.length;if(!pts.length){m.count=0;return;}
  m.position.fromArray(pts[0]);m.scale.setScalar(size*1000);
  kit.setParticles(m,pts.map(p=>mul(sub(p,pts[0]),.001/size)));
 }
 const centreline=kit.line(path.points,violet,dynamic,.47);
 const alternate=kit.line([bypass(0),bypass(7.85)],steel,dynamic,.84);
 const tickLines=axes.map(a=>kit.line([at(opis),add(at(opis),mul(a,cfg.flight))],blue,dynamic,.48));
 const channels=[beam,e,ion,hits,atoms];
 const window=beamWindow(T,root,[blade],[dynamic]);
 function update(stage,f,s){
  for(const m of channels){m.visible=false;m.count=0;}
  for(const p of [centreline,alternate,...tickLines])p.visible=false;
  dynamic.visible=!!s;blade.position.y=s?.selected&&!s.frame.pass?0:.113;
  const tof=stage==='opis'||stage==='flightTime';
  for(const m of endCaps)m.visible=!tof;
  for(const m of mcp)m.material.color.set(brass);
  window(s);
  if(!s)return;
  const {d,distance}=s,aperture=stage==='flAperture',gas=stage==='gasCell',atGMD=stage==='gmd'||stage==='userMonitor'&&!s.selected;
  const photons=[],electrons=[],ions=[],red=[],amber=[];
  const shut=s.selected&&!s.frame.pass;
  centreline.visible=!shut&&!aperture;alternate.visible=stage==='divert26';
  for(const t of tickLines)t.visible=tof;
  const radius=clamp(.0031*distance,.00118,.025);
  const shift=stage==='flightTime'?2.4*s.horizontal:0;
  const large=stage==='divert26'||stage==='offsetPair';
  const power=atGMD?.08+s.transmitted/166:s.selected&&s.frame.pass?.16+.8*s.frame.energy/(125*gasT(gl)):1;
  const lo=Math.max(0,d-distance*(large?.49:.345)),hi=Math.min(path.C,d+distance*(large?.45:.275));
  // A stream of scaled phase markers follows the optical axis. In the gas
  // each marker has a seeded optical-depth threshold and disappears there.
  for(let j=0;j<498;j++){
   const u=frac(f*(gas?2.5:3.25)+j*.61803398875),w=lerp(lo,hi,u);
   const ray=at(w),angle=j*2.3999632297,seed=frac(.12847+Math.sin((j+4)*4.9743)*14569.94);
   const r=aperture?.004*2.15*Math.sqrt(-2*Math.log(.001+.999*seed)):Math.min(.016,radius*1.55)*Math.sqrt(seed);
   if(aperture&&w>=ap&&r>.016){
    if(w-ap<.019)red.push(add(at(ap-.001),[0,r*Math.sin(angle),r*Math.cos(angle)]));
    continue;
   }
   if(shut&&w>=shutter-.008){
    if(w-shutter<.029)red.push(add(at(shutter-.008),[0,.021*Math.sin(angle),.021*Math.cos(angle)]));
    continue;
   }
   if(gas&&seed>gasT(w-ga)){
    const hit=ga-Math.log(seed)/cfg.mu;
    if(w-hit<.094&&hit<ga+gl)red.push(add(at(hit),[0,.019*Math.sin(angle),.019*Math.cos(angle)]));
    continue;
   }
   if(frac(j*.738)>power)continue;
   photons.push(add(ray,[0,r*Math.sin(angle),r*Math.cos(angle)+shift]));
  }
  if(atGMD){
   const station=stage==='gmd'?gmd:hall;
   if(Math.abs(d-station)<.22){
    const n=Math.ceil(s.transmitted*.76),speed=stage==='gmd'?18:7;
    for(let j=0;j<n;j++){
     const u=frac(f*speed+j*.754),x=.063*Math.sin(j*3.05),z=.017*Math.cos(j*2.644);
     electrons.push(add(at(station),[x,-.06*u*u,z]));
     ions.push(add(at(station),[x,.061*frac(u*.62+f*2)**2,z]));
    }
   }
  }
  if(tof&&Math.abs(d-opis)<.17){
   for(const [j,axis] of axes.entries()){
    const dt=s.arrivals[j],origin=add(at(opis),[0,0,shift]),end=add(at(opis),mul(axis,cfg.flight));
    // Ordered endpoint crossings remain resolvable when the two times
    // differ by only a fraction of a nanosecond. Expand motion about t₀.
    const head=stage==='opis'?s.ns/dt:1.23*frac(f*3.3)/(1+22*(dt-s.mean)/s.mean);
    for(let i=0;i<57;i++){
     const u=clamp(head-.15*i/57);
     const p=mix(origin,end,u);
     electrons.push(add(p,[.0026*Math.sin(i*2.3),.0015*Math.cos(i*1.6),.0015*Math.sin(i*.3)]));
    }
    if(head>=1-1e-9)mcp[j].material.color.set(0x00c6ae);
   }
  }
  if(gas){
   for(let j=0;j<365;j++){
    const x=ga+gl*frac(j*.618+.001*Math.sin(j+13*f)),r=.034+.05*frac(j*.712);
    amber.push(add(at(x),[0,r*Math.sin(j*2.66),r*Math.cos(j*2.66)]));
   }
  }
  render(beam,photons,radius);render(e,electrons,tof?.00342:.00265);render(ion,ions,.0034);render(hits,red,radius*1.03);render(atoms,amber,.0086);
 }
 const label=(en,zh,d,id,stages=id)=>mark(en,zh,at(d),id,stages);
 label('Ø 8 mm','孔径 8 mm',ap,'flAperture');
 label('GMD','气体监测器',gmd,'gmd');
 label('OPIS','在线光电离谱仪',opis,'opis','overview opis');
 label('eTOF · 309 mm','电子飞行距离 309 mm',opis,'flightTime');
 label('M1','偏置镜 M1',M1,'offsetPair');label('M2','偏置镜 M2',M2,'offsetPair');
 label('PETRA III · 12 m','PETRA III · 12 米',ga+gl/2,'gasCell');
 label('GMD · hall','实验厅气体监测器',hall,'userMonitor');
 label('Shutter','快门',shutter,'userMonitor');
 label('FL26 · 8°','FL26 · 偏转 8°',divert,'divert26','overview divert26');
 mark('FL24','FL24 直行方向',bypass(3.8),'divert26','divert26');
 update('overview',0,null);return {dynamic,update,channels};
}
