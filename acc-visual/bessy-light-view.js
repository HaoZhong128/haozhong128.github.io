import {UE,Z,phaseSetting,orbit,axis,dot,cross,fan,selected,stations,ray,through,exitFrame} from './bessy-light.js';
import {add,sub,mul,mix,unit,clamp,smooth,fraction,lerp} from './bessy-time.js';
const navy=0x153855,steel=0x899faf,metal=0xb7ccdb,dark=0x285677,teal=0x00877e,copper=0xca804a;
const blue=0x126cc2,violet=0x7943be,amber=0xf39303,red=0xc9344f;
const tau=2*Math.PI,up=[0,1,0],z0=[0,0,1],sides=[-1,1];
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const worldRight=z=>unit(cross(up,unit(sub(axis(z+.001),axis(z-.001)))));
const atSlit=axis(Z.slit),axis2=stations[3].out;
export function buildLight(kit,root,mark,stored){
 const T=kit.THREE,vec=p=>new T.Vector3(...p);
 const cube=(g,x,y,z,w,h,d,c,opt)=>kit.box(x,y,z,w,h,d,c,g,opt);
 const rod=(g,x,y,z,r,h,c,a='y',opt)=>kit.cylinder(x,y,z,r,h,c,g,a,opt);
 const matte=(color,options)=>new T.MeshStandardMaterial({color,roughness:.34,metalness:.45,...options});
 const glass=opacity=>({transparent:true,opacity,depthWrite:false});
 function part(name,id,p=[0,0,0],d=z0,x=unit(cross(up,d)),parent=root){
  const g=new T.Group();g.name=name;g.userData.chapter=id;g.position.fromArray(p);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(x),vec(cross(d,x)),vec(d)));
  parent.add(g);return g;
 }
 function rim(g,z,r,w,c){
  const m=new T.Mesh(new T.TorusGeometry(r,w,8,44),matte(c));m.position.z=z;g.add(m);return m;
 }
 function pipe(g,z,r,L,c,o){
  const m=new T.Mesh(new T.CylinderGeometry(r,r,L,28,1,true).rotateX(Math.PI/2),matte(c,{side:T.DoubleSide,...glass(o)}));
  m.position.z=z;g.add(m);return m;
 }
 function pedestal(g,width,length,h){
  cube(g,0,-h,0,width,.064*h,length,navy);
  for(const i of sides){
   cube(g,i*width*.369,-h*.643,0,width*.196,h*.695,length*.65,dark);
   cube(g,i*width*.369,-h*.75,0,width*.217,h*.115,length*.688,teal);
   for(const j of sides)rod(g,i*.33*width,-h*.242,j*length*.333,.06*width,h*.187,copper);
  }
  cube(g,0,-h*.323,0,width,.07*h,length*.89,steel);
  cube(g,0,-h*.156,0,width*.93,.047*h,length*.84,navy);
 }
 const housing=part('L08 · UE49','apple'),cassettes=[],bridges=[];
 const stage=part('UE49 · active fields','apple'),inside=part('Orbit detail','ellipse',[0,0,0],z0,undefined,stage);
 const marks=[blue,metal,red,dark];
 for(const y of sides)for(const x of sides){
  const j=cassettes.length,rail=part('Magnet carriage','apple',[.017*x,.026*y,0],z0,undefined,housing);
  const blocks=new T.InstancedMesh(new T.BoxGeometry(.031,.027,.0119),matte(0xffffff),256);
  blocks.name='UE49 · '+(j+1);
  for(let i=0;i<256;i++){
   blocks.setMatrixAt(i,new T.Matrix4().makeTranslation(0,0,(i-127.5)*.01225));
   blocks.setColorAt(i,new T.Color(marks[(i+(y>0?2:0))%4]));
  }
  rail.add(blocks);
  cube(rail,0,y*.0174,0,.032,.007,3.188,copper);
  cube(rail,0,y*.027,0,.034,.013,3.191,navy);
  rod(rail,0,y*.037,0,.005,3.222,steel,'z');
  for(const q of sides)cube(rail,x*.012,y*.032,q*1.556,.007,.026,.074,teal);
  cassettes.push({x,y,rail,blocks,move:x===y});
 }
 for(const z of [-1.278,-.426,.426,1.278]){
  const g=part('UE49 · gap drive','apple',axis(z));bridges.push(g);
  cube(g,.16,0,0,.048,.643,.063,navy);
  for(const y of sides){
   cube(g,0,y*.268,0,.353,.051,.071,dark);
   cube(g,.035,y*.118,0,.172,.073,.089,steel);
   rod(g,0,y*.20,0,.029,.128,teal);rod(g,0,y*.202,0,.016,.24,steel);
   for(let n=0;n<5;n++)rod(g,0,y*(.165+.015*n),0,.032,.006,metal);
   rod(g,0,y*.332,0,.042,.066,navy);
  }
  cube(g,0,-.4,0,.34,.064,.192,navy);
 }
 for(const y of sides){
  const g=part('UE49 · end transitions','apple',axis(y*1.701));bridges.push(g);
  for(let j=-4;j<=4;j++)rim(g,j*.018,.057,.006,j%2?steel:metal);
  pipe(g,0,.05,.222,dark,.29);rim(g,-y*.09,.071,.009,navy);
 }
 cube(housing,0,-.397,0,.35,.071,3.31,steel);
 mark('L08 · UE49','L08 · UE49',axis(0),'apple','overview hybrid');
 mark('APPLE II','APPLE II',axis(-1.272),'apple');
 mark('λᵤ · 49 mm','磁周期 49 mm',axis(-1.396),'ellipse');
 mark('h = 3','第三谐波',axis(.45),'harmonic');
 mark('PGMa','PGMa 支路',axis(7.42),'tangent');
 const tangent=part('Tangent split','tangent',[0,0,0],z0,undefined,stage);
 kit.line(seq(120,u=>stored(1.568+u*9.7)),blue,tangent,.82);kit.line([axis(1.568),axis(Z.m1)],amber,tangent,.86);
 const orbitLine=kit.line(seq(3073,u=>orbit(lerp(-1.568,1.568,u))),blue,inside,.88);
 orbitLine.frustumCulled=false;
 const ellipse=kit.line(seq(101,()=>[0,0,0]),violet,inside,.62);ellipse.frustumCulled=false;
 const electron=kit.particles(88,.001,blue,stage),wave=kit.particles(384,.001,amber,stage);
 const detuned=kit.particles(360,.001,violet,stage),spinning=kit.particles(80,.001,violet,stage);
 const rot=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),.014,violet,.004,.002);
 inside.add(rot);
 // Vacuum enclosures and flanges leave the reflecting surfaces accessible.
 const pipes=[];
 for(const [a,b,id]of [[5.12,11.17,'tangent'],[11.79,18.53,'select'],[19.43,20.38,'disperse'],[20.98,26.48,'disperse'],[26.91,33.53,'refocus']]){
  const p=axis(a),q=axis(b),g=part('Photon vacuum',''+id,mix(p,q,.5),unit(sub(q,p)));pipes.push(g);
  const L=Math.hypot(...sub(q,p));
  pipe(g,0,.053,L,steel,.12);
  const n=Math.max(2,Math.ceil(L/2));
  for(const u of seq(n,t=>lerp(-L*.499,L*.499,t))){
   rim(g,u,.057,.012,dark);rim(g,u+.018,.057,.005,metal);
   cube(g,0,-.224,u,.092,.34,.077,steel);cube(g,0,-.411,u,.31,.051,.292,navy);
  }
 }
 const braces=[];
 const ids=['select','grating','grating','disperse','refocus'];
 for(const [i,o] of stations.entries()){
  const id=ids[i],isG=i===2,d=i===1||isG?.249:.421;
  const g=part(o.id,id,o.centre,o.along,o.normal);
  // x points through the optical face into its support. The ruling is
  // schematic. Its transverse direction is orthogonal to the dispersion.
  cube(g,.0175,0,0,.035,.082,d,isG?teal:dark);
  cube(g,.00025,0,0,.0005,.081,d*.997,isG?0x63c1b4:metal);
  if(isG){
   const lines=new T.InstancedMesh(new T.BoxGeometry(.00022,.079,.00075),matte(0x154c58),112);
   for(let j=0;j<112;j++)lines.setMatrixAt(j,new T.Matrix4().makeTranslation(.000115,0,(j-55.5)*.00217));
   lines.name='PGM · rulings';g.add(lines);
  }
  for(const sign of sides){
   rod(g,.035,.033*sign,0,.0054,d*.93,copper,'z');
   cube(g,.047,0,d*.36*sign,.022,.108,.025,navy);
   rod(g,.063,0,d*.36*sign,.018,.021,teal,'x');
   rod(g,.078,0,d*.36*sign,.010,.014,steel,'x');
   cube(g,.091,0,d*.36*sign,.009,.139,.037,dark);
  }
  const support=part(o.id+' · pitch axis',id,o.centre,o.incoming);
  if(isG){
   for(const x of sides){
    const bracket=cube(support,x*.093,.005,0,.012,.179,.025,navy);
    if(x<0)braces.push(bracket);
   }
  }
  pedestal(support,.258,d*.938,.496);
  mark(o.id+(isG?' · 1200/mm':''),['M1 · 分支','M2 · 预镜','G · 平面光栅','M3 · 聚焦','M4 · 再聚焦'][i],o.centre,id);
 }
 const slit=part('Exit slit','slit',atSlit,axis2),blades=[];
 for(const sign of sides){
  const blade=cube(slit,0,sign*.003015,0,.011,.006,.000060,sign>0?0x526f8b:0x526276);
  blade.name=sign>0?'Upper blade':'Lower blade';blades.push(blade);
  cube(slit,0,.012*sign,0,.024,.013,.012,navy);
  rod(slit,0,.021*sign,0,.006,.008,steel);
  rod(slit,0,.032*sign,0,.009,.014,teal);
  for(let j=0;j<4;j++)rod(slit,0,(.028+.002*j)*sign,0,.0093,.0007,copper);
 }
 for(const x of sides)cube(slit,x*.018,0,0,.008,.084,.022,dark);
 mark('Exit slit','出口狭缝',atSlit,'slit','disperse slit');
 mark('M1 → SPEEM','M1 → SPEEM',axis(12.32),'select','overview');
 const pathGroup=part('Rays','grating',[0,0,0],z0,undefined,stage);
 const groups=[amber,0xd23758,0x7964c9],light=groups.map(c=>kit.particles(340,.001,c,stage));
 const tail=kit.particles(100,.001,amber,stage),reject=kit.particles(190,.001,red,stage);
 const tone=p=>p.energy<706.999?1:p.energy>707.001?2:0;
 for(let j=0;j<3;j++){
  const points=[];
  for(const p of fan){
   if(tone(p)!==j||p.i!==0||j!==0&&Math.abs(p.energy-707)<5)continue;
   for(let i=0;i<(p.accepted?7:5);i++)points.push(vec(p.points[i]),vec(p.points[i+1]));
  }
  const mat=new T.LineBasicMaterial({color:groups[j],transparent:true,opacity:j===0?.5:.4,depthWrite:false});
  const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(points),mat);pathGroup.add(lines);
 }
 const pulse=(m,pts,r)=>{
  const s=r/.001;
  m.visible=pts.length>0;if(!m.visible)return;
  // A local origin keeps a micrometre aperture stable 34 metres from UE49.
  m.position.fromArray(pts[0]);m.scale.setScalar(s);
  kit.setParticles(m,pts.map(p=>mul(sub(p,pts[0]),1/s)));
 };
 function drawCurve(line,fn){
  const pos=line.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,...fn(i/(pos.count-1)));
  pos.needsUpdate=true;
 }
 const active=[electron,wave,detuned,spinning,tail,reject,...light];
 let previous='',prevH,curveH;
 function update(id,f,s){
  const apple=id==='apple',ell=id==='ellipse',res=id==='harmonic',cut=apple||ell||res;
  const branch=id==='tangent',narrow=id==='slit',positive=id!=='negative',refocus=id==='refocus';
  const h=s?s.h:positive?1:-1;
  if(previous!==id){
   previous=id;stage.visible=!!s;
   for(const m of bridges)m.visible=!cut;
   for(const p of pipes)p.visible=!narrow;
   for(const m of braces)m.visible=id!=='grating'&&id!=='disperse';
   inside.visible=cut;tangent.visible=branch;
   pathGroup.visible=['select','grating','disperse','refocus'].includes(id);
   blades.forEach((m,j)=>m.position.y=(j?1:-1)*(.003+(s?.gap??30)*.5e-6));
  }
  if(h!==prevH){
   for(const m of cassettes)m.rail.position.z=m.move?phaseSetting(h).shift:0;

   prevH=h;
  }
  if(cut&&curveH!==h){drawCurve(orbitLine,u=>orbit(lerp(-1.568,1.568,u),h));curveH=h;}
  for(const m of cassettes){
   const lift=ell||res?1:apple?smooth(fraction(f,.8,1)):0;
   m.rail.position.y=m.y*(.026+(m.y>0?.105:.014)*lift);
   m.rail.visible=lift<.999||m.y<0;
  }
  if(!s)return;
  for(const m of active)m.visible=false;
  const {z,distance}=s;
  if(cut){
   ellipse.visible=rot.visible=ell;
   const r=ell?.00095:res?.00209:.0018;
   pulse(electron,seq(61,(u,j)=>add(orbit(z-.011*u,h),[.00058*Math.cos(2.4*j),.00053*Math.sin(4.79*j),0])),r);
   if(ell){
    const p=orbit(z,h);drawCurve(ellipse,t=>{const [x,y]=orbit(t*.049,h);return [x,y,z];});
    rot.position.set(0,0,z);rot.setDirection(vec(unit([p[0],p[1],0])));rot.setLength(Math.max(.00005,Math.hypot(p[0],p[1])),.00165,.0011);
    pulse(spinning,seq(27,t=>[p[0]*t,p[1]*t,z]),.00039);
   }
   if(res){
    // Two vertically separated field traces on the same arbitrary amplitude scale.
    for(const [batch,a,y] of [[wave,s.resonant,.076],[detuned,s.comparison,.023]]){
     pulse(batch,seq(360,t=>{
      const phase=t*tau*6-34*f+a.phase;
      return [0,y+.026*a.amplitude*Math.cos(phase),z+.008+t*.355];
     }),.00241);
    }
    pulse(spinning,seq(68,t=>[.0015*Math.sin(t*33),0,z-.11*t]),.00154);
   }
   return;
  }
  if(branch)pulse(electron,seq(44,u=>stored(z-u*.53)),.0036*distance);
  const pts=[[],[],[]];
  if(narrow||refocus&&f<.32){
   const open=s.gap*.5e-6,loss=[];
   blades.forEach((m,j)=>m.position.y=(j?1:-1)*(.003+open));
   const width=clamp(distance*.72,.00058,.015);
   for(const [i,p]of fan.entries()){
    const hit=!through(p,s.gap);
    if(hit&&refocus)continue;
    for(let k=0;k<3;k++){
     const dz=width*(((.3981*i+f*3.21+k/3)%1)-.5);
     const a=add(p.points[5],mul(axis2,dz));
     if(hit&&dz>-.00003){
      if(dz<width*.13)loss.push(add(p.points[5],mul(axis2,-.000031)));continue;
     }
     pts[tone(p)].push(a);
    }
   }
   const r=clamp(distance*.00365,.0000023,.000038);
   pulse(reject,loss,r*1.2);
   for(let j=0;j<3;j++)pulse(light[j],pts[j],r);
   return;
  }
  for(const p of (refocus?selected:fan)){
   const a=ray(p,z,s.gap);if(a)pts[z<Z.g?0:tone(p)].push(a);
  }
  const radius=distance*(id==='disperse'?.00228:.0034);
  for(let j=0;j<3;j++)pulse(light[j],pts[j],radius);
  pulse(tail,seq(68,u=>axis(z-u*distance*.086)),radius*.78);
 }
 return {update};
}
