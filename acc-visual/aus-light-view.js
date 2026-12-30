import {IVU,Z,axis,orbit,optics,paths,selection,ray,fieldAt} from './aus-light.js';
import {add,mix,mul,unit,sub,lerp,smooth,clamp,fraction} from './aus-time.js';
const navy=0x193c5c,blue=0x126cc2,iron=0x41789b,steel=0xb2cbdc,silver=0xe7eff4,copper=0xc97840,teal=0x008879,magenta=0xb53f5d,violet=0x804abc,gold=0xf59100;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const d0=[0,0,1],up=[0,1,0],out=optics[0].out;
const transparent=opacity=>({transparent:true,opacity,depthWrite:false});
export function buildLight(kit,root,mark,stored){
 const T=kit.THREE,vec=p=>new T.Vector3(...p),cube=(g,x,y,z,w,h,d,c,opt)=>kit.box(x,y,z,w,h,d,c,g,opt),rod=(g,x,y,z,r,d,c,a='y',opt)=>kit.cylinder(x,y,z,r,d,c,g,a,opt);
 function part(name,id,p=[0,0,0],forward=d0,side=unit(cross(up,forward)),parent=root){
  const g=new T.Group();g.name=name;g.userData.chapter=id;
  g.position.fromArray(p);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(side),vec(cross(forward,side)),vec(forward)));
  parent.add(g);return g;
 }
 function rim(g,z,r,w,col){
  const m=new T.Mesh(new T.TorusGeometry(r,w,7,32),new T.MeshStandardMaterial({color:col,metalness:.5,roughness:.36}));
  m.position.z=z;g.add(m);return m;
 }
 function table(g,w,d,h){
  for(const side of [-1,1]){
   cube(g,side*w*.319,-h*.64,0,w*.14,h*.68,d*.81,iron);
   cube(g,side*w*.319,-h*.56,0,w*.163,h*.105,d*.88,teal);
  }
  cube(g,0,-h*.32,0,w,h*.079,d,steel);cube(g,0,-h,0,w*1.1,h*.082,d*1.05,navy);
 }
 const line=(g,a,b,r,col,op=.15)=>{
  const p=part('Vacuum flight','front',mix(a,b,.5),unit(sub(b,a)),undefined,g);
  rod(p,0,0,0,r,Math.hypot(...sub(b,a)),col,'z',transparent(op));
  return p;
 };
 const frames=[],cover=[];
 const id=part('S05 · IVU22','ivu');
 for(const side of [-1,1]){
  const a=part('IVU cassette','ivu',[0,0,0],d0,undefined,id);if(side>0)cover.push(a);
  const bank=new T.InstancedMesh(new T.BoxGeometry(.054,.013,.0098),new T.MeshStandardMaterial({metalness:.29,roughness:.37}),180);
  bank.name=side===1?'IVU upper':'IVU lower';
  const tips=new T.InstancedMesh(new T.BoxGeometry(.026,.0025,.006),new T.MeshStandardMaterial({color:silver}),180);
  for(let i=0;i<180;i++){
   const z=(i-89.5)*.011;
   bank.setMatrixAt(i,new T.Matrix4().makeTranslation(0,.017*side,z));tips.setMatrixAt(i,new T.Matrix4().makeTranslation(0,.0095*side,z));
   bank.setColorAt(i,new T.Color((i%2===0)===(side>0)?blue:magenta));
  }
  a.add(bank,tips);
  cube(a,0,side*.0267,0,.069,.0065,1.983,copper);cube(a,0,.039*side,0,.079,.019,1.998,navy);
  for(const x of [-.033,.033])rod(a,x,side*.045,0,.006,1.996,steel,'z');
  const wall=new T.Mesh(new T.CylinderGeometry(.092,.092,2.04,36,1,true,side>0?Math.PI/2:-Math.PI/2,Math.PI).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:steel,side:T.DoubleSide,metalness:.56,roughness:.34}));
  a.add(wall);
  for(const z of [-.88,-.47,0,.47,.88]){
   rod(a,0,.124*side,z,.023,.147,iron);
   for(let k=0;k<5;k++)rod(a,0,(.104+.011*k)*side,z,.034,.006,steel);
   cube(a,0,.197*side,z,.197,.027,.056,teal);
  }
 }
 for(const z of [-1.1,1.1]){
  const g=part('IVU bellows','ivu',axis(z));cover.push(g);for(const t of seq(6,u=>.108*(u-.5)))rim(g,t,.057,.007,steel);
  rod(g,0,0,0,.042,.14,iron,'z',transparent(.26));rim(g,Math.sign(z)*-.075,.095,.012,navy);
 }
 for(const z of [-.74,0,.74]){
  const g=part('IVU adjuster','ivu',axis(z));frames.push(g);
  cube(g,.154,0,0,.053,.56,.046,navy);
  for(const side of [-1,1]){cube(g,.025,side*.243,0,.314,.033,.062,iron);rod(g,-.06,.286*side,0,.031,.066,teal);}
 }
 cube(id,0,-.355,0,.43,.084,2.16,navy);
 mark('S05 · XFM','S05 · 荧光显微',axis(0),'ivu','overview stored');
 mark('IVU22','真空波荡器',axis(-.813),'ivu');
 mark('90 × 22 mm','90 × 22 毫米',axis(.22),'phasing');
 const stage=part('XFM radiation','ivu'),core=part('IVU beam','ivu',[0,0,0],d0,undefined,stage);
 kit.line(seq(2161,t=>{const z=lerp(-1.14,1.14,t);return [orbit(z).x,0,z];}),blue,core,.80);
 const electron=kit.particles(72,.00123,blue,stage),field=kit.particles(210,.0027,gold,core),off=kit.particles(202,.0015,0xfbb232,core);
 const branch=part('XFM tangent','front',[0,0,0],d0,undefined,stage);
 kit.line(seq(180,u=>stored(1+14*u)),blue,branch,.82);kit.line([axis(.99),axis(Z.hfm)],gold,branch,.72);
 for(const [a,b,r]of [[4.7,8.34,.047],[8.78,11.47,.058],[11.86,15.13,.057],[15.89,19.13,.053],[20.24,30.28,.053],[30.66,30.924,.022]])line(root,axis(a),axis(b),r,steel);
 for(const z of [6,8.13,9.57,11.28,13.35,15,16.7,19.07,20.38,22.5,25,27.5,29.92]){
  const g=part('Vacuum flange','front',axis(z),z<15.5?d0:out);rim(g,0,.071,.013,iron);table(g,.25,.18,.39);
 }
 function aperture(z,hw,hh,w,id,name){
  const g=part(name,id,axis(z),z<15.5?d0:out);
  for(const sign of [-1,1]){
   cube(g,sign*(w+hw)/2,0,0,w-hw,w*1.53,w*.38,iron);
   cube(g,sign*(hw+w*.083),0,0,w*.164,w*1.52,w*.43,copper);
   cube(g,0,sign*(.75*w+hh)/2,0,2*hw,.75*w-hh,w*.4,steel);
   rod(g,w*1.2*sign,0,0,.13*w,.52*w,teal,'x');
  }
  table(g,w*2.32,w*1.15,w*2.77);return g;
 }
 aperture(Z.mask,.00297,.00055,.222,'front','Cooled mask');aperture(Z.slits,.0028,.00046,.191,'front','HHL aperture');
 mark('Heat mask','热吸收器',axis(Z.mask),'front');mark('HHL','高热负荷狭缝',axis(Z.slits),'front');
 const names=['HFM','DCM1','DCM2','KB-V','KB-H'];
 for(const [i,o]of optics.entries()){
  const si=i===1||i===2,kb=i>2,stageId=si?'mono':kb?'kb':'hfm';
  const g=part(names[i],stageId,o.centre,o.along,o.normal);
  const L=[.69,.293,.293,.208,.172][i],w=kb?.018:si?.055:.062,H=kb?.055:.14;
  cube(g,w*.53,0,0,w,H,L,si?0x249da6:iron);cube(g,w*.015,0,0,w*.03,H,L,si?0x8be5ed:silver);
  if(!si)for(const sign of [-1,1])cube(g,.0003,sign*H*.349,0,.0007,.276*H,.997*L,sign===1?0xb99b82:0x7c94ae);
  for(const dir of [-1,1]){
   rod(g,w*1.14,H*.32*dir,0,w*.127,L*.91,copper,'z');
   cube(g,w*1.42,0,L*.343*dir,w*.47,H*1.27,L*.134,navy);
   rod(g,w*1.85,0,L*.343*dir,w*.34,w*.47,teal,'x');
  }
  const seat=part('Pitch adjuster',stageId,add(o.centre,mul(o.normal,w)),o.incoming);
  table(seat,H*1.61,L*.87,kb?.24:.57);
  rod(seat,0,kb?-.073:-.157,0,kb?.043:.096,kb?.012:.049,steel);
  mark(names[i],['水平聚焦镜','第一晶体','第二晶体','垂直聚焦镜','水平聚焦镜'][i],o.centre,stageId);
 }
 // A four-quadrant monitor reads secondary emission from a selected foil.
 const monitor=part('QBPM','readBPM',axis(Z.monitor),out),diode=[];
 // Diode addresses use the upstream observer's left and right. The
 // local +x axis points to that observer's left when looking along +z.
 for(const [x,y]of [[1,1],[-1,1],[1,-1],[-1,-1]]){
  const b=cube(monitor,x*.011,y*.011,.001,.018,.018,.004,teal);diode.push(b);
  cube(monitor,x*.012,y*.012,.006,.021,.021,.005,navy);
  rod(monitor,x*.021,y*.021,.003,.0015,.008,steel,'z');
 }
 for(const sign of [-1,1])rim(monitor,.008*sign,.036,.004,iron);
 table(monitor,.073,.084,.15);
 const foil=cube(monitor,0,0,-.009,.048,.048,.00031,0xf1bd6b,transparent(.17));
 const spot=rod(monitor,0,0,-.010,.0024,.00038,gold,'z');spot.name='Foil spot';spot.material.emissive.setHex(0xec7c02);
 mark('QBPM','四象限监测器',axis(Z.monitor),'readBPM','mono readBPM');
 const ssa=part('SSA','ssa',axis(31),out),jaws=[];
 for(const dir of [-1,1]){
  const rodX=rod(ssa,.00275*dir,0,0,.00175,.019,steel);rodX.name=dir===1?'Tungsten R':'Tungsten L';jaws.push(rodX);
  rod(ssa,0,.00425*dir,.005,.00175,.02,iron,'x');
  cube(ssa,dir*.012,0,0,.007,.025,.008,navy);rod(ssa,dir*.018,0,0,.0038,.008,teal,'x');
  cube(ssa,0,.0135*dir,.005,.023,.005,.009,iron);
 }
 table(ssa,.038,.021,.062);mark('SSA · 31 m','次级光源狭缝',axis(31),'ssa','ssa kb');
 const parked=part('Retracted milliprobe','kb',add(axis(32.5),[.33,0,0]),out);
 cube(parked,0,0,0,.18,.21,.23,iron);rod(parked,0,0,.146,.037,.09,steel,'z');table(parked,.225,.32,.55);
 const he=line(root,axis(32.57),axis(34.12),.051,teal,.24);he.userData.chapter='kb';
 for(const z of [-.76,0,.76])rim(he,z,.058,.013,iron);
 aperture(Z.cus,.003,.003,.039,'kb','Clean-up slits');
 const chamber=part('I₀','kb',axis(Z.ion),out);rod(chamber,0,0,0,.049,.184,steel,'z',transparent(.26));for(const z of [-.088,.088])rim(chamber,z,.05,.011,navy);
 for(const sign of [-1,1])cube(chamber,0,sign*.022,0,.052,.004,.14,copper);
 table(chamber,.143,.16,.23);
 mark('He','氦气飞行管',axis(33.22),'kb');mark('I₀','电离室 I₀',axis(34.4),'kb');
 // The accepted aperture and the active dots share the same ray sample.
 const traces=new T.Group();stage.add(traces);
 for(const c of [gold,violet,magenta]){
  const pts=[];
  for(const p of paths){
   if((p.energy===18.5?gold:p.energy<18?magenta:violet)!==c||p.stop<Z.hfm)continue;
   if(c===gold&&p.i!==0&&Math.abs(p.i)!==1)continue;
   const s=[2,p.s[1],p.s[2],p.s[3],31,p.s[5],p.s[6],35.5];
   for(let i=0;i<s.length-1;i++){
    const a=ray(p,s[i]),b=ray(p,s[i+1]);if(a&&b)pts.push(vec(a),vec(b));
   }
  }
  const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:c,transparent:true,opacity:c===gold?.16:.12,depthWrite:false}));traces.add(lines);
 }
 const head=[gold,magenta,violet].map(c=>kit.particles(420,.001,c,stage));
 const drift=kit.particles(78,.001,gold,stage),incoming=kit.particles(270,.00010,gold,stage),lost=kit.particles(128,.00013,magenta,stage);
 const fluorescence=kit.particles(66,.0004,0xffb533,stage);
 const pulse=(m,p,r)=>{m.scale.setScalar(r);kit.setParticles(m,p.map(v=>mul(v,1/r)));m.visible=p.length>0;};
 const packet=(m,pts,s)=>pulse(m,pts,s/.001);
 const fromFoil=p=>vec(p).applyMatrix4(monitor.matrix).toArray();
 let current='';
 function update(id,f,s){
  const active=!!s,cut=id==='ivu'||id==='phasing',isFront=id==='front',qb=id==='readBPM',gap=id==='ssa';
  if(current!==id){
   current=id;stage.visible=active;
   for(const m of [...cover,...frames])m.visible=!cut;
   core.visible=cut;branch.visible=isFront;
   traces.visible=['front','hfm','mono','kb'].includes(id);
   spot.visible=qb;foil.visible=qb;
   if(!qb)diode.forEach(m=>m.material.emissiveIntensity=0);
   if(!gap)jaws.forEach((m,j)=>m.position.x=(j?1:-1)*(.00175+(id==='kb'||!active?.0002:.001)));
  }
  if(!active)return;
  const z=s.z;
  for(const m of [electron,field,off,...head,drift,incoming,lost,fluorescence])m.visible=false;
  if(cut){
   const wave=id==='phasing';
   pulse(electron,seq(51,(t,j)=>{const u=z-.014*t;return [orbit(u).x+.00053*Math.cos(2.4*j),.00049*Math.sin(5.6*j),u];}),wave?2.8:1.1);
   const a=[],b=[];
   if(wave){
    for(let i=0;i<180;i++){
     const d=.012+i*.0024,phase=142*d-59.5*f;
     a.push([.054*fieldAt(s.fields[0],phase)/90,.002,z+d]);
     if(i%2===0)for(const side of [-1,1]){
      const value=fieldAt(s.fields[side>0?1:2],phase);
      b.push([side*(.016+.30*d)+.054*value/90,.002,z+d]);
     }
    }
   }else if(z>-.99)for(let i=0;i<6;i++)a.push([orbit(z).x*(1-i/6),0,z+.009*(i+1)]);
   pulse(field,a,wave?2.16:.58);pulse(off,b,1.38);return;
  }
  if(isFront){
   const k=clamp(s.distance/10);
   pulse(electron,seq(36,u=>stored(z-u*k*.69)),9+49*k);
  }
  if(qb){
   const {dx,dy,values}=s.qbpm;spot.position.x=-dx*.021;spot.position.y=dy*.021;
   diode.forEach((m,i)=>{m.material.emissive.setHex(0x14d4ac);m.material.emissiveIntensity=values[i]*1.8;});
   monitor.updateMatrix();
   pulse(fluorescence,seq(48,(_,i)=>mix(fromFoil(spot.position.toArray()),fromFoil(diode[i%4].position.toArray()),(3*f+i/48)%1)),1);return;
  }
  if(gap){
   jaws.forEach((m,j)=>m.position.x=(j?1:-1)*(.00175+.000025*s.width/2));
   const yes=[],no=[];
   for(const p of selection(80)){
    const u=(iHash(p)+f*4)%1,zz=z-.009+.018*u;
    if(zz>Z.ssa&&Math.abs(p.offset)>s.width/2){
     if(zz-Z.ssa<.0025)no.push(ray(p,31,80));continue;
    }
    const q=ray(p,zz,s.width);if(q)yes.push(q);
   }
   pulse(incoming,yes,.96);pulse(lost,no,.78);return;
  }
  const packetByColour=[[],[],[]];
  for(const p of paths){
   const q=ray(p,z);if(!q)continue;
   packetByColour[p.energy<18?1:p.energy>19?2:0].push(q);
  }
  const r=id==='kb'?Math.min(s.distance*.00245,.0004,.000025+.003*(35.5-z)):Math.max(.00027,s.distance*.0039);
  for(const [i,m]of head.entries())packet(m,packetByColour[i],r);
  const depth=id==='kb'?.043:Math.min(.4,s.distance*.088);
  const beam=seq(36,u=>axis(z-u*depth));
  packet(drift,beam,r*1.23);
 }
 function iHash(p){return ((p.i+6)*.432+(p.k+2)*.729+(p.j+4)*.318)%1;}
 return {update};
}
