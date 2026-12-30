import {bucketAt,slot,pattern} from './hls-injection.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {ring,lattice,outside,C,half} from './hls-orbit.js';
import {TAU,add,mul,mix,lerp,ease,clamp} from './hls-time.js';
import {ringState,RF,arc,pair,sext,button,dispersive,stations,lenses,sectorD,orbitSample,sextStrength,cavityVoltage,rfComponents} from './hls-ring.js';
const {navy,steel,slate,silver,brass,teal,orange,violet,blue}=colors;
const scarlet=0xbd3734,copper=0xba672c,cream=0xebe7da,azure=0x2762b4,deep=0x223c50,magenta=0xb43966,gold=0xf0b34d;
const pi=Math.PI,up=[0,1,0];
const bendSites=lattice.B.map(q=>q.s);
export function buildRing(kit,root,mark=()=>{}){
 const {T,channel,pulse}=tools(kit,root),v=p=>new T.Vector3(...p);
 const active=new T.Group();active.name='HLS-II · storage-ring beam';root.add(active);
 // Equipment frame: local +x outwards, +y vertically up, +z along the beam.
 const frame=s=>new T.Matrix4().makeBasis(v(outside(s)),v(up),v(ring.dir(s))).setPosition(v(ring.at(s)));
 const placements={},batches=new Map(),obj=new T.Object3D();
 const hardware={B:[],Q:[],S:[],BPM:[]},cavities=[];
 const geo={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,10),ring:new T.TorusGeometry(1,.067,6,28)};
 // Inner sectors remain visible in the cutaway. Each chamber is open on-axis.
 function skin(name,profile){
  geo[name]=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),28,0,pi).rotateX(pi/2);
 }
 skin('body',[[-.5,.17],[-.42,.17],[-.36,.5],[-.3,.79],[-.19,.965],[0,1],[.19,.965],[.3,.79],[.36,.5],[.42,.17],[.5,.17]]);
 skin('nose',[[-.5,.56],[-.5,1],[.16,1],[.5,.72],[.5,.56],[-.5,.56]]);
 skin('wall',[[-.5,1],[.5,1]]);
 const placement=(s,id,type,index)=>{
  const p={s,id,type,index,transform:frame(s)};
  if(hardware[type])hardware[type].push(p);return p;
 };
 function piece(o,kind,pos,size,c,angle=0,cut=0,at=o.s){
  // Only the injection-side magnet covers can be opened by the adjacent tour.
  const injection=Math.abs(at-C)<5.635||Math.abs(at)<5.635;
  const extraction=o.type==='B'&&o.index===1;
  const key=o.id+'/'+kind+'/'+cut+'/'+(extraction?'BL03U':injection?'injection':'arc');
  if(!batches.has(key))batches.set(key,{id:o.id,kind,cut,injection,extraction,items:[]});
  obj.position.fromArray(pos);obj.rotation.set(0,0,angle);obj.scale.fromArray(size);obj.updateMatrix();
  const base=at===o.s?o.transform:frame(at);batches.get(key).items.push([obj.matrix.clone().premultiply(base),c]);
 }
 const box=(o,pos,size,c,cut=0,angle=0,s=o.s)=>piece(o,'box',pos,size,c,angle,cut,s);
 const pin=(o,pos,r,L,c,cut=0,angle=0,s=o.s)=>piece(o,'rod',pos,[r,L,r],c,angle,cut,s);
 // The chamber follows the actual curved orbit. A closed centripetal curve
 // avoids a duplicate seam and never inserts opaque caps in the ID straights.
 const centreline=new T.CatmullRomCurve3(Array.from({length:784},(_,i)=>v(ring.at(C*i/784))),true);
 const chamber=new T.Mesh(new T.TubeGeometry(centreline,872,.025,12,true),new T.MeshStandardMaterial({color:silver,roughness:.32,metalness:.25,side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false}));
 // Illustrative asymmetric clearance for the injected beam. Leave the
 // machine side unchanged and taper back to the regular bore in the arc.
 const xyz=chamber.geometry.attributes.position;
 for(let j=0;j<=872;j++){
  const s=C*(j/872-Math.round(j/872)),width=.022*(1-ease(Math.abs(s),1.6,3.48));
  if(!width)continue;
  const n=v(outside(s)),origin=v(ring.at(s));
  for(let u=0;u<=12;u++){
   const i=j*13+u,p=new T.Vector3().fromBufferAttribute(xyz,i);
   const x=p.clone().sub(origin).dot(n);
   p.addScaledVector(n,width*clamp((x+.025)/.05));xyz.setXYZ(i,p.x,p.y,p.z);
  }
 }
 chamber.geometry.computeVertexNormals();
 chamber.name='HLS-II · closed vacuum chamber';chamber.userData.chapter='ringOrbit';root.add(chamber);
 function base(o,s,L,w,h,legs){
  box(o,[0,-h,0],[w,.045,L],steel,0,0,s);
  box(o,[0,-h-.067,0],[w*.81,.086,L],navy,0,0,s);
  if(!legs)return;
  for(const d of sides){
   box(o,[d*w*.32,-.5*(.8+h),0],[.058,.8-h-.055,.128],slate,0,0,s);
   pin(o,[d*w*.32,-h+.029,0],.018,.039,silver,0,0,s);
  }
  box(o,[0,-.824,0],[w*.92,.06,.248],navy,0,0,s);
 }
 for(const b of lattice.B){
  const o=placement(b.s,'ringDipole','B',b.i),segments=20;
  for(let i=0;i<segments;i++){
   const s=b.s+b.L*((i+.5)/segments-.5),L=b.L/segments;
   // C-shaped return yoke on the inner radius. Tangential photon exit is open.
   box(o,[-.239,0,0],[.093,.498,L*1.02],scarlet,1,0,s);
   for(const d of sides){
    const hide=d>0?1:0;
    box(o,[0,d*.211,0],[.458,.122,1.106*L],scarlet,hide,0,s);
    box(o,[0,d*.09,0],[.21,.078,1.05*L],slate,hide,0,s);
    for(const u of sides){
     box(o,[u*.153,d*.111,0],[.083,.071,L*(u===1?1.106:.943)],copper,hide,0,s);
     box(o,[u*.153,d*.108,0],[.087,.01,L*(u===1?1.106:.943)],gold,hide,0,s);
    }
   }
   if(i%4===2){
    base(o,s,L*4.12,.581,.329,i===2||i===18);
    for(const d of sides){
     box(o,[d*.176,.289,0],[.047,.042,.069],silver,1,0,s);
     pin(o,[d*.176,.321,0],.014,.036,slate,1,0,s);
    }
   }
  }
 }
 for(const type of ['Q','S']){
  const quad=type==='Q',n=quad?4:6;
  for(const p of lattice[type]){
   const {s,i,L}=p;
   const id=quad?(i%2===0?'ringQuad':'ringDoublet'):'ringSextupole';
   const o=placement(s,id,type,i),r=quad?.229:.183;
   const body=quad?(i%2===0?azure:scarlet):0x2467b4;
   for(let pole=0;pole<n;pole++){
    const angle=TAU*(pole+.5)/n,c=Math.cos(angle),h=Math.sin(angle);
    const cut=h>0||c<-.1?1:0;
    const block=(radius,w,y,len,col)=>box(o,[radius*c,radius*h,0],[w,y,len],col,cut,angle);
    // Radial laminated pole, pale coil pack, copper layer and polygonal yoke.
    block(r*.41,r*.472,r*(quad?.276:.212),L*.89,deep);
    block(r*.63,r*.39,r*(quad?.58:.43),L*.78,cream);
    block(r*.637,r*.095,r*(quad?.61:.456),L*.811,copper);
    block(r*.912,.048,2*r*.92*Math.tan(pi/n),L*.91,body);
    if(!quad){
     block(r*.78,.016,.079,L*.92,teal);
     block(r*.84,.012,.088,L*.8,gold);
    }
    pin(o,[r*.92*c,r*.92*h,L*.37],.008,.062,silver,cut,angle-pi/2);
   }
   base(o,s,L*.89,quad?.409:.36,quad?.279:.227,quad);
  }
 }
 for(const p of lattice.BPM){
  const o=placement(p.s,'ringButtons','BPM',p.i);
  for(const d of sides)piece(o,'ring',[0,0,d*.019],[.039,.039,.038],steel,0,1);
  for(let j=0;j<4;j++){
   const angle=TAU*(j+.5)/4,c=Math.cos(angle),h=Math.sin(angle),cut=h>0||c<0?1:0;
   for(const [r,w,len,col]of [[.036,.009,.015,brass],[.053,.012,.022,navy],[.074,.007,.02,steel]])pin(o,[r*c,r*h,0],w,len,col,cut,angle-pi/2);
  }
  box(o,[0,-.101,0],[.122,.027,.04],slate);
 }
 for(const [i,s]of [RF.main,RF.passive].entries()){
  const o=placement(s,i?'ringHarmonic':'ringMainRF','RF',i);cavities.push(o);
  const r=i?.211:.325,L=i?.46:.78;
  // Both axes are tangent to the same short straight. Nose cones face one
  // another across the gap. The passive cavity has a tuner but no power feed.
  for(const cut of [0,1]){
   const rot=cut?pi*.845:-.155*pi;
   piece(o,'body',[0,0,0],[r,r,L],i?0xbf7138:0xd18a44,rot,cut);
   for(const d of sides){
    piece(o,'nose',[0,0,d*.204*L],[r*.24,r*.24,L*.234],gold,rot,cut);
    piece(o,'wall',[0,0,d*.401*L],[r*.187,r*.187,L*.27],slate,rot,cut);
   }
  }
  for(const d of sides){
   piece(o,'ring',[0,0,d*.476*L],[r*.193,r*.193,.049],silver,0,1);
   piece(o,'ring',[0,0,d*.13*L],[r*.984,r*.984,.125],copper,0,1);
  }
  pin(o,[r+.058,0,0],.045,.194,steel,0,-pi/2);
  box(o,[r+.155,0,0],[.116,.12,.105],i?teal:navy,0);
  if(!i){
   box(o,[r+.203,.197,0],[.087,.404,.116],brass);
   box(o,[r+.315,.425,0],[.313,.073,.113],navy);
  }else{
   pin(o,[.075,-.246,0],.044,.12,slate);pin(o,[.075,-.295,0],.052,.047,teal);
  }
  base(o,s,L*.85,r*1.72,r+.082,true);
 }
 const movable=[];
 for(const [name,{id,kind,cut,injection,extraction,items}] of batches){
  const mesh=new T.InstancedMesh(geo[kind],new T.MeshStandardMaterial({metalness:.31,roughness:.42,side:T.DoubleSide}),items.length);
  mesh.name='HLS-II · '+name;mesh.userData.chapter=id;
  items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c));});
  if(cut)movable.push({mesh,injection,extraction});root.add(mesh);
 }
 batches.clear();
 let injected=false,showing=false,split=false;
 function visibility(){for(const {mesh,injection,extraction} of movable)mesh.visible=!(showing||injected&&injection||split&&extraction);}
 function cutInjection(on,openExit=false){injected=!!on;split=openExit;visibility();}
 const streams=[];
 function stream(name,color,n,z){
  const m=channel(active,color,n,.98,z);m.name='HLS-II · '+name;streams.push(m);return m;
 }
 const longTrain=stream('35-bunch train',0x1267bb,39,14),shortTrain=stream('second of pair',teal,3,15);
 const border=stream('electron outline',0xf9fdff,16,15);
 const packet=stream('stored electrons',0x075abb,188,17),tail=stream('orbital trace',0x42b0e1,404,9);
 const fan=stream('tangent photons',0xe68211,750,16),lower=stream('low momentum',0x008778,563,13),higher=stream('high momentum',0xd65830,563,13);
 const field=stream('restoring field',violet,622,14),opposite=stream('opposite phase',magenta,622,14);
 const dots=stream('pickup response',teal,312,14),correction=stream('corrector winding',gold,418,13);
 function stored(s){
  const f=s.f,d=s.distance,top=1-s.zoom;
  if(['ringOrbit','ringLoss','ringFeedback'].includes(s.stage)&&d>15){
   const main=[],isolated=[];
   for(let j=0;j<45;j++)if(pattern[j]&&j!==slot){
    (j<35?main:isolated).push(ring.at(bucketAt(j)+(s.s-.2)));
   }
   const r=.199*ease(d,15,35);
   pulse(longTrain,main,r);pulse(shortTrain,isolated,r*1.08);
  }
  const big=clamp(d*.0035,.0022,.105),wide=s.stage==='ringLength',width=wide?s.width*.0034:clamp(d*.054,.017,.424);
  const spread=s.stage==='ringQuad'||s.stage==='ringDoublet';
  const sigmaX=spread?.017*s.magnification[0]:big*1.165,sigmaY=spread?.017*s.magnification[1]:big*1.165;
  const shift=s.stage==='ringButtons'?.035*s.pickup*ease(f,.25,.59):0;
  const pts=[];
  for(let j=1;j<=140;j++){
   const g=2*frac(j*.618034)-1,angle=j*2.39996,r=Math.sqrt(1-g*g)*frac(j*.736);
   const u=wide?Math.sqrt(-2*Math.log(.01+.98*frac(j*.7311)))*Math.cos(j*2.03):g;
   pts.push(stations(s.s+width*u,shift+sigmaX*r*Math.sin(angle),sigmaY*r*Math.cos(angle)));
  }
  pulse(packet,pts,big);
  if(d>10)pulse(border,series(13,u=>stations(s.s+width*(2*u-1)*.9)),big*(2+ease(d,10,27)));
  if(!wide){
   const length=lerp(clamp(d*.48,.21,2.7),8.6,top);
   pulse(tail,series(232,u=>stations(s.s-(1-u)*length,shift*u)),clamp(d*.00128,.0017,.051));
  }
 }
 function light(s){
  const rays=[];
  if(s.stage==='ringLoss'){
   for(const m of lattice.B){
    const age=(s.s-m.s+C)%C;
    if(age>9)continue;
    for(let j=0;j<5;j++){
     const z=m.s+(j-2)*.268,d=((s.s-z+C)%C);
     if(d>9)continue;
     for(let k=0;k<36;k++)rays.push(add(ring.at(z),mul(ring.dir(z),d*(1.05+.24*k/35))));
    }
   }
  }else{
   for(let j=0;j<=12;j++){
    const z=arc.s-.74+j*.12,age=s.s-z;
    if(age<0||age>1.61)continue;
    const origin=ring.at(z),tangent=ring.dir(z);
    for(let k=0;k<39;k++){
     const l=(.15+age)*(.075+.925*frac(k/39+2*s.f));
     if(l<age+.045)rays.push(add(origin,mul(tangent,l)));
    }
   }
  }
  pulse(fan,rays,s.stage==='ringLoss'?.034:.0055);
 }
 function optics(s){
  const quad=s.stage==='ringQuad'||s.stage==='ringDoublet',sex=s.stage==='ringSextupole';
  for(const j of sides){
   const points=[];
   if(quad){
    for(const h of sides)for(let i=0;i<=149;i++){
     const p=lerp(pair[0]-.32,pair[1]+.69,i/149),radius=lenses(p)[j===1?0:1]*.021*h;
     if(p<=s.s+.025)points.push(stations(p,j===1?radius:0,j<0?radius:0));
    }
   }else{
    const a=sex?sext-.43:dispersive.s-.85;
    const b=sex?sext+.77:sext;
    for(const sign of sides)for(let i=0;i<=140;i++){
     const p=lerp(a,b,i/140);if(p>s.s+.024)continue;
     const orbit=j*.019*sectorD(Math.min(p,sext));
     // Magnify the chromatic slope error around each displaced reference.
     const residual=(sextStrength(.01*j,s.correction)-.78)*37;
     const r=sex?.009*sign*(1-(.78+residual)*Math.max(0,p-sext)):0;
     points.push(stations(p,orbit+r));
    }
    const x=j*.019*sectorD(clamp(s.s,dispersive.s-.85,sext));
    for(let i=0;i<54;i++)points.push(stations(s.s+.021*(i/54-.5),x+.003*Math.cos(i*2.4),.004*Math.sin(i*2.4)));
   }
   pulse(j===1?higher:lower,points,quad?.00286:clamp(s.distance*.002,.0029,.009));
  }
 }
 function orbitSignals(s){
  const sample=[],applied=[];
  if(s.stage==='ringButtons'){
   for(const j of sides)for(const m of sides){
    const amp=(1+j*s.pickup*1.55)*s.pass;
    for(let i=0;i<44*amp;i++)sample.push(stations(button,j*(.024+.001*i),m*(.024+.001*i)));
   }
  }else{
   // The horizontal error is magnified for the orbit schematic. The chart
   // keeps the original simulated millimetres.
   for(let j=0;j<287;j++){
    const p=C*j/287;sample.push(stations(p,orbitSample(p,s.feedback)*1.51));
   }
   for(let i=0;i<32;i++){
    const b=lattice.BPM[i],a=lattice.S[i],h=1.51*s.orbit[i];
    for(let k=0;k<8;k++)applied.push(stations(b.s,k*h/7,.163));
    if(s.feedback>.01)for(let k=0;k<4;k++)applied.push(stations(a.s+.014*k,.1,.215+.05*Math.sin(10*s.f+i)));
   }
  }
  pulse(dots,sample,s.stage==='ringButtons'?.0029:.069);
  pulse(correction,applied,.059);
 }
 function resonance(s){
  const a=[],b=[],main=s.stage==='ringMainRF',length=main?.255:.156,center=main?RF.main:RF.passive;
  // The central ordinate and moving chart marker use the same arrival
  // phase and voltage convention. The two components have separate scales.
  const phi=s.phase;
  for(let k=0;k<=170;k++){
   const u=k/170,p=lerp(-pi,pi,u),[A,H]=rfComponents(p+phi,s.harmonic),v=main?A/RF.peak:H/RF.maxH;
   const z=center+(u-.5)*2*length,y=v*(main?.13:.084);
   (v>=0?a:b).push(stations(z,0,y));
  }
  if(!main)for(let j=0;j<93;j++){
   const phi=TAU*j/93,v=TAU*(j/93+s.f*2);
   a.push(stations(RF.passive+.007*Math.sin(v),.102*Math.cos(phi),.102*Math.sin(phi)));
  }
  const [A,H]=rfComponents(s.phase,s.harmonic);
  const y=main?.13*A/RF.peak:.084*H/RF.maxH;
  for(let j=0;j<38;j++)(y>=0?a:b).push(stations(center+.009*Math.cos(j*.5),.006,y+.009*Math.sin(j*.5)));
  pulse(field,a,main?.0051:.0038);pulse(opposite,b,main?.0051:.0038);
 }
 function tag(en,zh,s,id,where=id){mark(en,zh,ring.at(s),id,where);}
 tag('66.13 m','储存环 · 66.13 m',3*half,'ringOrbit','ringOrbit overview');
 tag('45° dipole','45° 弯转磁铁',arc.s-.26,'ringDipole');
 tag('Tangent','光子沿切线飞出',arc.s+.261,'ringFan');
 tag('Quadrupole','四极磁铁',pair[0],'ringQuad');
 tag('Alternating lenses','交替聚焦',pair[1],'ringDoublet');
 tag('Δp / p','动量偏差',dispersive.s,'ringDispersion');
 tag('Sextupole','六极磁铁',sext,'ringSextupole');
 tag('BPM 13','位置探头 13',button,'ringButtons');
 tag('32 BPMs','32 个位置探头',lattice.BPM[20].s,'ringFeedback');
 tag('8 dipoles','8 块弯铁',lattice.B[5].s,'ringLoss');
 tag('204 MHz','主腔 · 204 MHz',RF.main,'ringMainRF','overview ringMainRF');
 tag('816 MHz','被动腔 · 816 MHz',RF.passive,'ringHarmonic');
 tag('σz','纵向束长',RF.passive+.16,'ringLength');
 tag('BL03U','BL03U 波荡器',half,'ringToSource');
 function update(id,f,s){
  if(s===undefined)s=ringState(id,f);
  if(showing!==!!s){showing=!!s;visibility();}
  active.visible=!!s;if(!s)return;
  for(const m of streams){m.visible=false;m.count=0;}
  stored(s);
  if(id==='ringFan'||id==='ringLoss')light(s);
  if(['ringQuad','ringDoublet','ringDispersion','ringSextupole'].includes(id))optics(s);
  if(id==='ringButtons'||id==='ringFeedback')orbitSignals(s);
  if(id==='ringMainRF'||id==='ringHarmonic')resonance(s);
 }
 update('overview',0,null);
 return {update,active,hardware,cavities,chamber,cutInjection,longTrain,shortTrain};
}
