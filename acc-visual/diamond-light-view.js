import {flight,orbit,mono,ray,slitY,energies,inclinations,exitYaw,yaw,source,horizontalScale,tangentRay} from './diamond-light.js';
import {add,mul,sub,mix,lerp,clamp,smooth,fraction} from './diamond-time.js';
const navy=0x1f435e,iron=0x476581,steel=0x7794a9,silver=0xb7cdd9,brass=0xc98239,teal=0x037e81;
const blue=0x1273c5,ice=0x99e9fc,red=0xd64150,amber=0xff9b0a,purple=0x8145c3;
const glass=opacity=>({transparent:true,opacity,depthWrite:false}),both=[-1,1],frac=u=>u-Math.floor(u);
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const {m1,m2,up}=inclinations,mag=horizontalScale;
const wiggle=z=>[orbit(z).x*mag,0,z];
export function buildLight(kit,root,mark,stored){
 const T=kit.THREE,pi=Math.PI;
 function group(name,id,p=[0,0,0],base=root,a=0,b=0){
  const g=new T.Group();Object.assign(g,{name});g.userData.chapter=id;base.add(g);
  g.position.fromArray(p);g.rotation.set(-b,a,0,'YXZ');return g;
 }
 const box=(g,x,y,z,w,h,d,c,m)=>kit.box(x,y,z,w,h,d,c,g,m);
 const rod=(g,x,y,z,r,len,c,axis='y',m)=>kit.cylinder(x,y,z,r,len,c,g,axis,m);
 function mesh(g,geometry,color,extra={}){
  const o=new T.Mesh(geometry,new T.MeshStandardMaterial({color,metalness:.48,roughness:.32,...extra}));g.add(o);return o;
 }
 function ring(g,z,r,c,dr=.004){
  const o=mesh(g,new T.TorusGeometry(r,dr,8,40),c,glass(.77));o.position.z=z;return o;
 }
 function base(g,y,w,d){
  box(g,0,y,0,w,.029,d,iron);
  for(const x of both){
   box(g,x*w*.34,y-.139,0,.044,.26,d*.58,navy);
   for(const z of both)rod(g,x*w*.34,y-.139,z*.32*d,.014,.26,steel);
  }
  box(g,0,y-.27,0,w*1.15,.035,d,teal);
 }
 const unit=group('S21 · HU56','hu56'),banks=[];
 for(const sign of both){
  const bridge=group(sign===1?'Upper carriage':'Lower carriage','hu56',[0,0,0],unit);banks.push(bridge);
  box(bridge,0,.135*sign,0,.229,.058,4.78,navy);
  for(const x of both){
   const blocks=new T.InstancedMesh(new T.BoxGeometry(.047,.045,.0136),new T.MeshStandardMaterial({roughness:.43,metalness:.24}),338);
   blocks.name='HU56 array';bridge.add(blocks);
   for(let i=0;i<338;i++){
    const z=(i-168.5)*.014;
    blocks.setMatrixAt(i,new T.Matrix4().makeTranslation(x*.026,sign*.055,z));
    const phase=Math.round(z/.014+168.5)%4;
    blocks.setColorAt(i,new T.Color((phase%2? [blue,red]:[steel,silver])[((phase>>1)+(sign>0?0:1))%2]));
   }
   box(bridge,x*.026,.089*sign,0,.05,.023,4.738,iron);
   rod(bridge,x*.069,.096*sign,0,.011,4.797,brass,'z');
   for(let i=0;i<15;i++)box(bridge,x*.09,.094*sign,(i-7)*.319,.032,.033,.031,steel);
  }
 }
 const outer=group('HU56 frame','hu56',[0,0,0],unit);
 for(const z of [-2.12,-1.06,0,1.06,2.12]){
  const g=group('Gap actuator','hu56',[0,0,z],outer);
  base(g,-.196,.38,.195);box(g,.153,.033,0,.051,.44,.12,teal);
  box(g,0,.25,0,.355,.026,.16,iron);
  for(const j of both){rod(g,j*.08,.208,0,.018,.104,silver);rod(g,j*.08,.289,0,.027,.065,navy);}
 }
 const bore=mesh(unit,new T.CylinderGeometry(.023,.023,6,36,1,true).rotateX(pi/2),steel,{side:T.DoubleSide,...glass(.27)});
 for(const j of both)for(const z of [2.48,2.545,2.62,2.95])ring(unit,j*z,.038,z>2.9?teal:iron,.006);
 function tube(name,id,a,b,r){
  const g=group(name,id,flight((a+b)/2));g.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...sub(flight(b),flight(a))).normalize());
  mesh(g,new T.CylinderGeometry(r,r,b-a,36,1,true).rotateX(pi/2),steel,{side:T.DoubleSide,...glass(.19)});
  const n=Math.ceil((b-a)/3.7);
  for(let j=0;j<=n;j++){
   const z=(j/n-.5)*(b-a);ring(g,z,r,j===0||j===n?teal:navy,.075*r);
   if(j>0&&j<n){
    box(g,0,-r-.192,z,.052,.37,.08,iron);box(g,0,-r-.37,z,.18,.035,.21,steel);
    ring(g,z-.047,r,steel,.052*r);ring(g,z+.047,r,steel,.052*r);
   }
  }
 }
 for(const t of [['Front end','separate',11.45,25.61,.084],['M1 → M2','reject',26.4,40.06,.078],['M2 → M3','focusH',40.94,42.59,.066],['VPG → exit','vpg',43.69,70.78,.087],['Secondary source','image',71.2,79.78,.066]])tube(...t);
 const mirrors=[];
 function mirror(name,id,d,a,b,L,w,H,sign,vert=false,curvature=0){
  const g=group(name,id,flight(d),root,a,b);
  // u is the tangent-plane width, v the outward normal, w the long axis.
  const body=group(name+' substrate',id,[0,0,0],g);if(!vert)body.rotation.z=-pi/2;
  const plate=new T.BoxGeometry(w,H,L,1,1,48),pos=plate.attributes.position;
  for(let i=0;i<pos.count;i++){
   const z=pos.getZ(i);
   pos.setY(i,pos.getY(i)+sign*(H/2+.00086-curvature*z*z));
  }
  plate.computeVertexNormals();mesh(body,plate,steel);
  const skin=new T.PlaneGeometry(w,L,1,64).rotateX(-pi/2),p=skin.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,sign*(.00074-curvature*p.getZ(i)**2));
  skin.computeVertexNormals();mesh(body,skin,ice,{side:T.DoubleSide,metalness:.12,emissive:0x226872});
  for(const x of both){
   rod(body,x*w*.33,sign*(H+.009),0,.007,L*.91,brass,'z');
   box(body,x*w*.44,sign*(H+.018),0,.012,.018,.94*L,navy);
   for(const k of both)rod(body,x*w*.42,sign*(H+.034),k*.36*L,.006,.027,silver);
  }
  if(vert){
   box(body,0,sign*(H+.052),0,.134,.018,L*.88,iron);
   for(const z of both)rod(body,0,sign*(H+.077),.27*z*L,.014,.043,teal);
  }else{
   const h=name==='M4'?.112:.146;
   for(const z of both){
    box(g,sign*(H+.024),-h*.5,z*.33*L,.031,h,.043,iron);
    rod(g,sign*(H+.024),-.071,z*.33*L,.018,.027,teal);
   }
   base(g,-h,.283,L*.78);
  }
  mirrors.push(g);return {g,body};
 }
 mirror('M1','reject',26,m1/2,0,.45,.08,.06,-1);
 mirror('M2','focusH',40.5,(m1+m2)/2,0,.53,.08,.06,1,false,.003);
 mirror('M3','preMirror',43,m2,up/2,.45,.07,.048,-1,true);
 const vpg=mirror('VPG2','vpg',mono.s,m2,3*mono.beta,.16,.03,.043,1,true);
 const grooves=new T.InstancedMesh(new T.BoxGeometry(.029,.00063,.00057),new T.MeshStandardMaterial({color:navy}),97);
 for(let j=0;j<97;j++){
  const z=(j/96-.5);grooves.setMatrixAt(j,new T.Matrix4().makeTranslation(0,.00037,.154*(z+.094*(.25-z*z))));
 }
 grooves.name='VPG2 · enlarged grooves';vpg.body.add(grooves);
 const bench=group('PGM housing','preMirror',flight(43.2),root,m2);
 base(bench,-.197,.38,.92);
 for(const z of [-.31,.31]){
  box(bench,.136,.036,z,.039,.46,.064,teal);box(bench,.056,.244,z,.184,.031,.064,iron);
  for(const h of [-.131,.056,.211])rod(bench,.106,h,z,.012,.034,steel,'x');
 }
 box(bench,.018,.258,0,.114,.054,.742,navy);
 const slit=group('Exit slit','slit',flight(71),root,m2),jaws=[];
 base(slit,-.192,.263,.145);
 for(const x of both){
  // The foreground guide is shown cut away at the moving exit-slit view.
  const cut=x<0?glass(.27):undefined;
  box(slit,x*.081,0,0,.018,.352,.061,iron,cut);
  rod(slit,x*.061,0,0,.006,.318,silver,'y',cut);
 }
 for(const j of both){
  const blade=group('Slit drive','slit',[0,0,0],slit);jaws.push(blade);
  box(blade,0,j*.028,0,.112,.056,.019,brass).name='slit blade';
  box(blade,0,j*.064,0,.148,.021,.042,navy);rod(blade,0,j*.098,0,.011,.047,silver);
  for(const x of both)rod(blade,x*.04,j*.027,.012,.005,.008,steel,'z');
  box(slit,0,j*.16,0,.189,.028,.078,teal);rod(slit,0,j*.157,0,.025,.061,iron);
 }
 mirror('M4','image',80,(m2+exitYaw)/2,0,.13,.04,.05,-1,false,.29);
 const active=group('I21 light','hu56'),trace=(g,pts,c,opacity=.85,order=8)=>{
  const m=kit.line(pts,c,g,opacity);Object.assign(m.material,{depthWrite:false,depthTest:false});m.renderOrder=order;return m;
 };
 const clouds=[];
 function channel(n,c){
  const m=kit.particles(n,.001,c,active);
  Object.assign(m.material,{depthTest:false,depthWrite:false,transparent:true,opacity:.97});
  m.renderOrder=14;clouds.push(m);return m;
 }
 function pulse(m,pts,r){
  if(!pts.length)return;
  const a=r*1000;m.visible=true;m.position.fromArray(pts[0]);m.scale.setScalar(a);
  kit.setParticles(m,pts.map(p=>mul(sub(p,pts[0]),1/a)));
 }
 const eBeam=channel(220,0x0096ff),gold=channel(840,amber),cool=channel(390,purple),hot=channel(390,0x009b9a),lost=channel(230,0xe2502e);
 const detail=group('Electron trajectory','resonanceU',[0,0,0],active);
 const curve=new T.CatmullRomCurve3(seq(1290,t=>new T.Vector3(...wiggle(lerp(-.59,1.38,t)))));
 for(const [r,c,o]of [[.00146,0xffffff,8],[.00079,0x0754b8,9]]){
  const m=new T.Mesh(new T.TubeGeometry(curve,1480,r,6,false),new T.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false}));
  m.renderOrder=o;detail.add(m);
 }
 const forward=group('Wave train','coherence',[0,0,0],active);
 const links=seq(16,(_,i)=>{
  const z=source.period*i,x=wiggle(z)[0];
  return trace(forward,[[x,0,z],[x,0,1.34]],amber,.38);
 });
 const branch=group('S21 fan','separate',[0,0,0],active);
 trace(branch,seq(190,t=>stored(t*15.8)),blue,.81);trace(branch,[[0,0,.84],flight(26)],amber,.92);
 const incident=group('Power interception','reject',[0,0,0],active);
 trace(incident,[flight(25.5),flight(26),add(flight(26),[0,0,.04])],red,.81);
 const optical=group('Incident fan','focusH',[0,0,0],active);
 const monochrome=group('M4 ellipsoid','image',[0,0,0],active);
 for(const h of [-1,-.5,0,.5,1]){
  for(const v of [-1,1]){
   trace(optical,[11,26,40.5,43,mono.s,71].map(z=>ray(z,930,h,v)),amber,.45);
   trace(monochrome,[71,80,81].map(z=>ray(z,930,h,v)),amber,.66);
  }
 }
 const colors=[purple,amber,0x009b9a],rays=energies.map((e,i)=>{
  const line=trace(active,[flight(42.7),flight(43),flight(mono.s),ray(71,e),add(flight(71.38),[0,slitY(e),0])],colors[i],.94);
  return line;
 });
 const idLabels=[
  ['HU56 · 84½ periods','HU56 · 84.5 个周期',[0,.317,-1.1],'hu56','overview hu56'],
  ['56 mm','周期 56 mm',[.026,.029,-.19],'resonanceU','hu56 resonanceU'],
  ['Forward wave','前向波',[.024,.018,.63],'coherence'],
  ['S21 · e⁻','S21 · 电子',stored(11.6),'separate'],
  ['M1 · 26 m','M1 · 26 m',flight(26),'reject','overview reject'],
  ['M2 · 40.5 m','M2 · 40.5 m',flight(40.5),'focusH'],
  ['M3 · 43 m','M3 · 43 m',flight(43),'preMirror'],
  ['VPG2','变线距光栅 VPG2',flight(mono.s),'vpg','preMirror vpg'],
  ['Exit · 71 m','出口狭缝 · 71 m',add(flight(71),[.036,.139,0]),'slit','overview slit vpg'],
  ['M4 · 80 m','M4 · 80 m',flight(80),'image'],
  ['I21 · 81 m','I21 · 81 m',flight(81),'image','image']
 ];
 for(const p of idLabels)mark(...p);
 function update(id,f,s){
  const array=id==='hu56',wig=id==='resonanceU',wave=id==='coherence',opening=array||wig||wave,diverge=id==='separate';
  const lift=array?smooth(fraction(f,.09,.54)):wig||wave?1:diverge?1-smooth(fraction(f,.035,.29)):0;
  banks[1].visible=lift<.998;banks[1].position.y=lift*.44;
  bore.visible=lift<.64;outer.visible=lift<.34;
  for(let i=0;i<2;i++)jaws[i].position.y=both[i]*(s?.gap??10)*.001;
  active.visible=!!s;if(!s)return;
  for(const m of clouds)m.visible=false;
  const {z,distance:r,eZ}=s,range=(a,b)=>smooth(fraction(f,a,b));
  const dt=clamp(r*.003,.00052,.027);
  detail.visible=opening&&lift>.62;forward.visible=wave;branch.visible=diverge;
  optical.visible=['reject','focusH','preMirror','vpg'].includes(id);
  incident.visible=id==='reject';monochrome.visible=id==='image';
  const energy=id==='vpg'||id==='slit';
  for(let j=0;j<3;j++){
   rays[j].visible=energy;rays[j].geometry.setDrawRange(0,s.pass[j]?5:4);
  }
  if(opening){
   const path=a=>[wiggle(a)[0]*lift,0,a];
   pulse(eBeam,seq(96,(t,i)=>add(path(eZ-t*clamp(.047*r,.008,.091)),[.0008*Math.cos(i*4.7),.00052*Math.sin(i*2.4),0])),dt);
   if(wave){
    const points=[];
    for(let i=0;i<16;i++){
     links[i].visible=i<s.n;links[i].material.opacity=.29+.53*i/16;
     if(i>=s.n)continue;
     // Equivalent points emit one period apart. Their crests slip ahead
     // of the electron by one enlarged photon wavelength per period.
     const zz=eZ+.014*(eZ/source.period-i),x=wiggle(0)[0];
     for(let j=-9;j<=9;j++)points.push([x+.002*j,0,zz-.000114*j*j]);
    }
    pulse(gold,points,.0019+.00011*s.n);
   }else if(wig){
    // The brightest forward light comes from extrema of the horizontal
    // excursion. At other phases the tangent sweeps off the axis.
    const slope=s.electron.slope*mag,span=.068/Math.hypot(1,slope);
    pulse(gold,seq(91,t=>tangentRay(eZ,span*t)),dt*.76);
    const crest=source.period/2,pts=[];
    for(let j=0;j<6;j++){
     const z=(Math.floor(eZ/crest)-j)*crest,a=eZ-z;
     for(let k=0;k<24;k++)pts.push(tangentRay(z,a*(1.05+.16*k/23)));
    }
    pulse(hot,pts,dt*.525);
   }else if(Math.abs(eZ)<2.366){
    pulse(gold,seq(44,t=>tangentRay(eZ,.056*t,mag*lift)),dt*.58);
   }
   return;
  }
  if(diverge){
   const d=Math.min(26,z+.4+.034*(r-1.37));
   if(eZ<13.99)pulse(eBeam,seq(107,t=>stored(eZ-t*.063*r)),dt*1.43);
   pulse(gold,seq(168,(t,i)=>[Math.sin(i*2.6)*dt,Math.cos(i*4)*dt,d-t*.13*r]),dt*1.27);
   return;
  }
  if(energy){
   const hits=[];
   for(const [i,E] of energies.entries()){
    const pts=[],centre=id==='vpg'?lerp(Math.min(z,43.4),z,range(.35,.67)):71;
    const span=clamp(r*.44,.16,9);
    for(let j=0;j<112;j++){
     const d=centre+(frac(j*.618+f*4.6+i*.14)-.5)*span;
     if(d>=71&&!s.pass[i]){
      if(d<71.023)hits.push(add(ray(70.989,E),[.006*Math.sin(j*2),.004*Math.cos(j),0]));
      continue;
     }
     if(d<mono.s&&i!==1)continue;
     const p=d<=71?ray(d,E):add(flight(d),[0,slitY(E),0]);
     pts.push(p);
    }
    pulse([cool,gold,hot][i],pts,Math.min(.006,dt*1.07));
   }
   pulse(lost,hits,.0017);return;
  }
  const at=id==='reject'?26:id==='focusH'?40.5:id==='preMirror'?43:80;
  const centre=id==='image'||Math.abs(z-at)>.7?z:at;
  const pts=[],reflected=[];
  for(let i=0;i<280;i++){
   const h=2*frac(i*.6143)-1,v=2*frac(i*.1813)-1;
   const d=clamp(centre+(frac(i*.2159+f*4.4)-.5)*Math.min(11,.62*r),0,81);
   if(id==='reject'&&i%4===1){
    if(d<26)reflected.push(ray(d,930,h,v));
    else if(d<26.074)reflected.push(add(flight(26),[-.001*(1+i%5),.028*v,.18*h]));
   }else pts.push(ray(d,930,h,v));
  }
  pulse(gold,pts,Math.min(dt,.016));pulse(lost,reflected,dt*1.03);
 }
 return {update};
}
