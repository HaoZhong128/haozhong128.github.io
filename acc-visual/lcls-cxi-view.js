import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {TAU,add,mul,sub,mix,lerp,unit,clamp,ease} from './lcls-time.js';
import {CXI as G,cxiStages,cxiPath as path,cxiBranches,xppAt,detectorAt,detectorPixel,spherePair,rayWidth,planePixels,fitData} from './lcls-cxi.js';

const {slate,navy,steel,brass,teal,silver,blue}=colors;
const violet=0x754aca,light=0x6842ce,sky=0x009bbd,orange=0xf29718,red=0xc25043;
const up=(p,y)=>add(p,[0,y,0]),seq=(x,y,n,fn)=>series(n,u=>fn(lerp(x,y,u)));
const plus=(p,a,x,b,y)=>add(p,add(mul(a,x),mul(b,y)));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const {H,V,out,centre:IP,sensor,ip}=G;
const at=path.at;
// The vertex attribute is the physical detector coordinate in mm. The
// panel rectangles themselves define the hole and gaps, without a texture
// painted over the inactive areas. The pitch is sampled at pixel centres.
function makePanelMaterial(T){
 return new T.ShaderMaterial({
  side:T.DoubleSide,toneMapped:false,
  uniforms:{pair:{value:new T.Vector2()},strength:{value:0},pitch:{value:G.pitch},radius:{value:G.radius},factor:{value:TAU/(G.lambda*G.L*1000)}},
  vertexShader:`
   attribute vec2 cxiMM;
   varying vec2 pos;
   void main(){
    pos = cxiMM;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
   }`,
  fragmentShader:`
   varying vec2 pos;
   uniform vec2 pair;
   uniform float strength;
   uniform float pitch;
   uniform float radius;
   uniform float factor;
   void main(){
    vec2 pixel=(floor(pos/pitch)+vec2(0.5))*pitch;
    float u=length(pixel)*factor*radius;
    float F=3.0*(sin(u)-u*cos(u))/(u*u*u);
    float bands=max(0.0,0.5+0.5*cos(factor*dot(pixel,pair)));
    float I=max(0.0,F*F*bands);
    float signal=clamp(1.55*pow(I,0.24),0.0,1.0);
    vec3 low=vec3(0.044,0.085,0.171);
    vec3 mid=vec3(0.076,0.715,0.819);
    vec3 high=vec3(1.0,0.854,0.374);
    vec3 lit=mix(low,mid,smoothstep(0.01,0.46,signal));
    lit=mix(lit,high,smoothstep(0.44,0.93,signal));
    vec3 standby=vec3(0.20,0.34,0.45);
    gl_FragColor=vec4(mix(standby,lit,strength),1.0);
   }`
 });
}
export function buildCXI(kit,root,mark=()=>{}){
 const {T,group,box,rod,post,shell,flange,glass,trace,pulse,channel}=tools(kit,root);
 const covers=[],sections=[];
 const base=(name,i,p=[0,0,0],d=null,g=root)=>group('CXI · '+name,cxiStages[i],p,d,g);
 const part=(name,i,x)=>base(name,i,at(x),path.dir(x));
 const vec=p=>new T.Vector3(...p);
 function basis(g,x,y,z){g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(x),vec(y),vec(z)));return g;}
 function cover(g,i){
  const cap=base('Upper shell',i,[0,0,0],null,g);covers.push(cap);return cap;
 }
 function tube(a,b,r,c=steel,alpha=.24,name='Vacuum line',i=5){
  const g=base(name,i,mix(a,b,.5),unit(sub(b,a)));
  const L=Math.hypot(...sub(b,a));
  shell(g,r,L,c,alpha);
  for(const sign of sides)flange(g,sign*(L/2-.005),r*1.12,slate,Math.min(.006,r*.11));
  sections.push(g);return g;
 }
 function pump(i,x,r=.052){
  const g=part('Vacuum cross',i,x);
  shell(g,r,.19,steel,.32);
  for(const j of sides)flange(g,.095*j,r*1.11,steel,.006);
  rod(g,0,-.127,0,.036,.122,slate);
  rod(g,0,-.185,0,.048,.022,silver);post(g,.24,.17,.137,-.224);
  return g;
 }
 function housing(i,x,r=.113,L=.34){
  const g=part('Vacuum vessel',i,x),cap=cover(g,i);
  for(const j of sides){
   const parent=j>0?cap:g;
   box(parent,0,j*r*.85,0,r*1.55,r*.14,L*.89,steel);
   for(const k of sides)rod(parent,k*r*.672,j*r*.901,0,.008,L,silver,'z');
   flange(g,j*L*.5,r*.79,slate,.007);
  }
  shell(g,r*.88,L,silver,.17);post(g,.33,r*1.84,L*.5,-r*1.05);
  return g;
 }
 const stations=[65,69,75.96,76.24,77.9,78.3,82,87.6,91.87,92.4,92.93,96,101,103.17,103.7,104.23,110,120,131,135.2,139.8,142,153,169,180,197,215,228,245,264,280,298,315.83,317.81,318.1,318.67,319.71,320.36,330,340,350,364,369.82,370.14,371.11,371.3,371.5,371.7,371.91,374.4,376.8,379.24,379.63];
 for(let j=1;j<stations.length;j++){
  const a=stations[j-1],b=stations[j];
  if(b-a<.8)continue;
  const i=a<77?0:a<91?1:a<103?2:a<132?3:a<142?4:a<245?5:a<316?6:a<320?8:a<370?9:12;
  tube(at(a),at(b),a<142?.040:a<370?.059:.038,steel,.22,'Transport pipe',i);
  if(b-a>4){
   const g=part('Pipe support',i,(a+b)/2);
   flange(g,0,.068,steel,.012);post(g,.31,.17,.14,-.088);
  }
 }
 for(const x of [66.5,72.3,82.3,89.17,98.5,111.3,124.1,144.5,179.5,204.2,236.7,286.19,313.7,335.2,356.4,365.05,374.12])pump(x<92?0:x<125?3:x<315?5:9,x);
 function slit(i,x,r){
  const g=housing(i,x,.104,.194);
  for(const k of sides){
   box(g,k*(r+.032),0,-.033,.064,.083,.022,teal);
   box(g,0,k*(r+.032),.031,.077,.064,.019,brass);
   rod(g,k*.146,0,-.033,.014,.137,slate,'x');
   rod(g,0,k*.146,.031,.014,.137,slate,'y');
   box(g,k*.207,0,-.033,.042,.061,.063,navy);
   box(g,0,k*.21,.031,.064,.046,.067,navy);
  }
  return g;
 }
 slit(0,G.slit,.013);slit(9,G.guard,.009);
 const gas=housing(1,G.gas,.121,.362);
 for(const k of sides){
  rod(gas,.152*k,0,0,.054,.118,navy,'x');
  rod(gas,.092*k,0,0,.045,.012,sky,'x',glass(.49));
  rod(gas,.213*k,0,0,.058,.017,silver,'x');
 }
 // Retracted diagnostics stay clear of this transmitted pulse.
 for(const x of [84,93.45,102.37,365.88,376.8]){
  const g=housing(x<90?1:x<103?3:9,x,.075,.194);
  rod(g,0,.128,0,.039,.145,slate);box(g,0,.211,0,.131,.064,.078,blue);
  box(g,0,.047,0,.053,.03,.007,teal);
 }
 const reflectors=path.mirrors.map((m,j)=>{
  const i=[2,3,10,11][j],g=base(m.id,i,m.p);
  const t=m.t,n=m.n,W=j<2?.078:.046;
  basis(g,cross(n,t),n,t);
  const block=box(g,0,-.009,0,W,.01792,m.length,j<2?steel:slate);
  block.name=m.id+' substrate';
  const face=box(g,0,-.000025,0,W*.96,.00005,m.length,sky,glass(.88));
  face.name=m.id+' optical face';
  for(const k of sides){
   box(g,0,-.027,k*m.length*.37,W*1.32,.018,m.length*.11,brass);
   rod(g,0,-.054,k*m.length*.37,.012,.048,steel);
   box(g,0,-.079,k*m.length*.37,W*1.54,.012,m.length*.16,navy);
  }
  box(g,0,-.093,0,W*1.45,.014,m.length*.96,teal);
  const vac=part(m.id+' enclosure',i,m.x);
  shell(vac,.117,m.length+.045,silver,.091);
  for(const k of sides)flange(vac,k*(m.length/2+.014),.118,steel,.004);
  post(vac,.28,.234,m.length*.53,-.145);
  return {g,face,m};
 });
 // XPP takes its first-order branch through Si(111). The transmitted ray
 // remains on the unmonochromated axis of the main hard X-ray line.
 const grating=housing(4,G.grating,.106,.19);
 box(grating,0,0,0,.072,.076,.0012,teal,glass(.47));
 for(let i=-6;i<=6;i++)box(grating,i*.0048,0,0,.00083,.068,.0016,navy,glass(.68));
 const crystal=base('XPP · Si(111)',4,xppAt(G.crystal),[Math.cos(G.gratingAngle+G.bragg),0,Math.sin(G.gratingAngle+G.bragg)]);
 box(crystal,.00133,0,0,.00256,.094,.024,sky);
 box(crystal,0,-.069,0,.046,.029,.091,navy);
 const xp=base('XPP first-order branch',4,xppAt(141.12),unit(sub(xppAt(141.12),xppAt(141))));
 shell(xp,.06,.26,silver,.33);post(xp,.31,.24,.16,-.094);
 for(const k of sides)flange(xp,.13*k,.066,blue,.009);
 // The far hall branch shells provide scale. No fictitious pulse enters them.
 for(const branch of cxiBranches){
  const pts=branch.points;
  for(let j=1;j<pts.length;j++){
   const p=pts[j-1],q=pts[j],r=unit(sub(q,p));
   const a=j===1?add(p,mul(r,.148/Math.abs(r[2]))):p;
   const g=tube(a,q,.045,slate,.31,branch.id+' bypass',6);
   if(j===1){
    const mesh=kit.line([p,a],slate,root,.42);mesh.name=branch.id+' inactive reference';
   }
  }
  const end=pts.at(-1),dir=unit(sub(end,pts.at(-2))),g=base(branch.id+' hutch',6,end,dir);
  shell(g,.175,1.34,steel,.4);
  for(const sign of sides){
   flange(g,sign*.64,.19,slate,.022);
   box(g,.167*sign,0,0,.041,.268,1.18,teal);
  }
  post(g,.33,.484,.45,-.234);
 }
 const foils=G.foils.map(({x,inserted,um},j)=>{
  const g=part('Si · '+um+' µm',7,x),y=inserted?0:.094;
  box(g,0,y,0,.086,.075,.002+j*.00031,inserted?orange:steel,glass(inserted?.67:.48));
  for(const sign of sides)box(g,.046*sign,y,0,.009,.1,.016,navy);
  rod(g,0,.102+y/2,0,.011,.123-y,steel);
  box(g,0,.188,0,.068,.045,.062,inserted?brass:teal);
  return g;
 });
 const bank=part('Ten-filter rack',7,316.83);
 box(bank,0,-.105,0,.192,.036,1.388,slate);post(bank,.287,.28,1.05,-.143);
 shell(bank,.069,1.456,silver,.14);
 const picker=housing(8,G.picker,.126,.281);
 const gate=box(picker,0,.068,0,.124,.066,.028,teal);rod(picker,0,.151,0,.027,.097,navy);
 const lens=housing(8,G.lens,.127,.388);
 for(let j=0;j<8;j++)rod(lens,0,.061,.025*(j-3.5),.022,.014,brass,'z');

 // Cut away the sample chamber from above. The inlet stack narrows the
 // particle stream, leaving a free flight across the optical interaction.
 const chamber=base('SC1 · in-vacuum sample',13,IP,out);
 const roof=cover(chamber,13);
 shell(chamber,.177,.364,steel,.115);
 for(const k of sides){
  const g=k<0?chamber:roof;
  box(g,0,.163*k,0,.271,.031,.304,steel);
  rod(g,0,.183*k,0,.103,.03,navy);
  flange(chamber,.183*k,.173,steel,.014);
 }
 post(chamber,.306,.44,.269,-.197);
 const nozzle=base('Aerodynamic lens stack',13,IP);
 for(let j=0;j<5;j++){
  const r=.0035+j*.00074;
  rod(nozzle,0,.013+j*.0041,0,r,.0035,j%2?silver:teal);
  rod(nozzle,0,.014+j*.0041,0,r*1.13,.00054,brass);
 }
 const tip=base('Injector opening',13,up(IP,.0093),[0,1,0]);shell(tip,.0025,.0041,slate,.77);flange(tip,-.00205,.0025,steel,.00019);
 rod(nozzle,0,-.027,0,.008,.017,slate);
 for(const k of sides)rod(nozzle,0,.066,.018*k,.003,.086,steel);
 const sample=base('Two-particle target',13,IP),balls=[];
 for(const k of sides){
  const m=new T.Mesh(new T.SphereGeometry(.00050,28,20),new T.MeshStandardMaterial({color:k<0?0xe88725:0xf8b337,roughness:.37,metalness:.32}));
  sample.add(m);balls.push(m);
 }
 const jf=base('Jungfrau 4M',18,sensor);
 basis(jf,mul(H,-1),V,out);
 const material=makePanelMaterial(T);
 const panels=G.modules.map(m=>{
  const coords=[],pixels=[];
  for(const [u,v] of [[0,0],[m.W,0],[m.W,m.H],[0,m.H]]){
   const [x,y]=m.at(u,v);coords.push(-x*.001,y*.001,0);pixels.push(x,y);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('cxiMM',new T.Float32BufferAttribute(pixels,2));
  geo.setIndex([0,2,1,0,3,2]);
  const plate=new T.Mesh(geo,material);plate.name='JF · module '+(m.i+1);jf.add(plate);
  const [h,v]=m.at(m.W/2,m.H/2),g=base('JF · carrier',18,[-h*.001,v*.001,.007],null,jf);
  g.rotation.z=-(m.i>>1)*TAU/4;
  box(g,0,0,0,m.W*.001-.00042,m.H*.001-.00042,.012,slate);
  box(g,0,0,.009,.061,.022,.007,teal);
  return plate;
 });
 for(const k of sides){
  box(jf,0,.087*k,.01,.185,.006,.022,navy);
  box(jf,.088*k,0,.01,.006,.176,.022,steel);
  for(const h of sides)rod(jf,.088*k,.087*h,0,.0029,.009,brass,'z');
 }
 post(jf,.29,.204,.12,-.119);
 const spent=base('Transmitted beam outlet',18,at(380.808),out);
 shell(spent,.042,.448,silver,.17);flange(spent,.209,.046,navy,.006);
 const active=base('HXR photons',0),all=[],guides=[];
 function make(c,n,opacity=1,order=12){
  const m=channel(active,c,n,opacity,order);all.push(m);return m;
 }
 function guide(points,c,a=.65){const v=trace(active,points,c,a);guides.push(v);return v;}
 const beam=make(light,585,.99,16),axis=make(sky,567,.91,12),orangeDots=make(orange,569,.94,14),
  halo=make(violet,840,.35,11),gasLight=make(teal,332,.76,11),wake=make(blue,690,.78,11),
  white=make(0xeefdff,230,.98,17),damageDots=make(red,160,.91,14);
 const hGuide=guide([at(65),...path.mirrors.map(m=>m.p),IP,sensor],light,.49);
 const xpp=guide([xppAt(G.grating),xppAt(G.crystal),xppAt(141.12)],sky,.92);
 const straight=guide([at(91.76),[105.42,0,0]],slate,.62);
 const extensions=path.mirrors.map(m=>guide([m.p,add(m.p,mul(m.d,m.length*1.31))],slate,.64));
 const packets=[];
 // Stored as local detector mm so previous exposures remain deterministic.
 for(let j=0;j<520;j++){
  const a=j*2.39996323,r=4.55+Math.pow(frac(.272918*j),1.38)*11.6;
  const p=detectorPixel(r*Math.cos(a),r*Math.sin(a));
  if(!p)continue;
  const I=spherePair(p.h,p.v,50,G.firstAngle);
  if(Math.pow(I,.36)*2>frac(j*.731243))packets.push(p);
 }
 const anchor=(i,en,zh,p)=>mark(en,zh,p,cxiStages[i],cxiStages[i]);
 anchor(0,'FEE · entrance slits','FEE · 入口狭缝',at(G.slit));
 anchor(1,'Nitrogen fluorescence','氮气荧光',at(G.gas));
 for(const [i,m]of path.mirrors.entries())anchor([2,3,10,11][i],m.id+(i<2?' · offset':' · focus'),m.id+(i<2?' · 偏移镜':' · 聚焦镜'),m.p);
 anchor(4,'XPP · grating','XPP · 透射光栅',at(G.grating));
 anchor(4,'Si(111) · 1st order','Si(111) · 一级光',xppAt(G.crystal));
 anchor(5,'XRT · vacuum transport','XRT · 真空输运',at(201));
 anchor(6,'CXI · straight through','CXI · 主线直通',at(298));
 anchor(7,'Ten Si foils','十片硅衰减片',at(316.78));
 anchor(8,'Mechanical picker','机械选脉冲器',at(G.picker));
 anchor(8,'Be lenses · retracted','铍透镜 · 移出光路',at(G.lens));
 anchor(9,'Guard slits','防散射狭缝',at(G.guard));
 anchor(12,'KB1 focus','KB1 焦点',IP);
 anchor(13,'Particle injector','颗粒注入器',up(IP,.0082));
 anchor(14,'Incident pulse','入射脉冲',at(ip-.0033));
 anchor(15,'Coherent scattering','相干散射',IP);
 anchor(16,'Expanding fragments','碎片向外扩散',IP);
 anchor(17,'Forward scattering','前向散射',sensor);
 anchor(18,'Jungfrau · 4M','Jungfrau · 4M',detectorAt(51,59));
 anchor(19,'9 mm opening','9 mm 直通孔',sensor);
 anchor(20,'Fringe normal','条纹法线',detectorAt(8.4,9.1));
 anchor(21,'A new particle pair','更换一对颗粒',detectorAt(-8.6,-9));
 anchor(22,'Fit valid pixels','拟合有效像素',detectorAt(8.2,14));

 function transport(s){
  const {i,x,distance:D,f}=s;
  hGuide.visible=true;
  const r=clamp(D*.0038,.000084,.291),span=Math.min(.16*D,10.45);
  const head=seq(x-span,x,95,z=>at(Math.max(65,z)));
  pulse(beam,head,r);pulse(white,head.slice(-9),r*.41);
  if(i===0||i===9){
   const z=i===0?G.slit:G.guard,w=i===0?.013:.009,p=[];
   for(let j=0;j<36;j++){
    const a=j*2.3999632,jaw=w*(.6+1.18*frac(j*.7634)),h=jaw*Math.sin(a),v=jaw*Math.cos(a);
    const stop=Math.max(Math.abs(h),Math.abs(v))>w?Math.min(x,z):x;
    if(stop<x-span-.08)continue;
    for(let k=0;k<11;k++)p.push(add(at(stop-.014*k),[0,h,v]));
   }
   pulse(halo,p,clamp(D*.00167,.0013,.009));
  }
  if(i===1){
   const probes=[],ions=[];
   for(let j=0;j<78;j++){
    const t=frac(j*.618),x0=G.gas-.127+.254*t,az=TAU*frac(j*.357),a=clamp((x-x0)/.569);
    if(x<x0)continue;
    const start=add(at(x0),[0,.021*Math.cos(az),.021*Math.sin(az)]);
    ions.push(start);
    for(const k of sides)probes.push(mix(start,add(at(G.gas),[0,.029*Math.cos(az),.096*k]),a));
   }
   pulse(gasLight,probes,.0026);pulse(orangeDots,ions,.0022);
  }
  if(i===2||i===3){
   straight.visible=true;extensions[i-2].visible=true;
   const m=path.mirrors[i-2],p=[];
   for(let j=0;j<65;j++){
    const a=(j/64-.5)*.086;
    if(x>m.x+a)p.push(add(m.p,mul(m.t,a)));
   }
   pulse(orangeDots,p,.00175);
  }
  if(i===4){
   xpp.visible=true;
   if(x>=G.grating){
    const y=Math.min(x,141.12);
    pulse(axis,seq(Math.max(G.grating,y-.19),y,42,xppAt),clamp(r*.74,.00168,.018));
   }
  }
  if(i===5||i===6){
   pulse(axis,seq(Math.max(140,x-D*.67),x,76,at),r*.42);
  }
  if(i===7){
   const p=[],d=[];
   for(let j=0;j<260;j++){
    const z=x-.281*frac(j*.647),a=j*2.3999;
    if(z>316.26&&frac(j*.137)>(z<316.514?.7399:.2217))continue;
    p.push(add(at(z),[0,.012*Math.sin(a),.012*Math.cos(a)]));
   }
   for(const q of G.foils)if(q.inserted&&x>=q.x&&x-q.x<.48){
    for(let j=0;j<26;j++)d.push(up(at(q.x),.018*Math.sin(.82*j)));
   }
   pulse(gasLight,p,.0024);pulse(orangeDots,d,.0026);
  }
  if(i===8){
   const p=[];
   // Time slots are rendered side by side, not as additional live shots.
   for(let j=0;j<4;j++){
    const y=G.picker+.15*(j-1.5);
    if(j%2===0&&j*1000/G.rate<=s.pulseTime)for(let m=0;m<18;m++)p.push(up(at(y+m*.0017),.074));
   }
   pulse(gasLight,p,.0034);
  }
  if(i>=10){
   if(i<12)extensions[i-8].visible=true;
   const u=[],v=[];
   for(let k=0;k<135;k++){
    const z=lerp(Math.max(370.93,x-Math.max(.029,Math.min(8.93,D*.64))),Math.min(ip,x+Math.min(.17,D*.04)),k/134);
    for(const j of sides){
     u.push(add(at(z),mul(G.v1,j*rayWidth(z,0)*10)));
     v.push(add(at(z),mul(G.v2,j*rayWidth(z,1)*10)));
    }
   }
   pulse(axis,u,clamp(D*.0016,.000047,.0031));pulse(orangeDots,v,clamp(D*.0016,.000047,.0031));
  }
 }
 function scattering(s){
  const {i,edit,flight,damage,t}=s;
  const a=G.firstAngle,hs=G.H,vs=G.V;
  const o=add(IP,mul(vs,edit*.009));
  for(let j=0;j<2;j++){
   const f=j?1:-1,b=balls[j];
   b.position.fromArray(sub(plus(o,hs,f*.001565*Math.cos(a),vs,f*.001565*Math.sin(a)),IP));
   b.scale.setScalar(1-.98*damage);
  }
  if(i===13){
   pulse(gasLight,series(72,(v,j)=>plus(up(IP,.007-.020*frac(v+t)),hs,.001*Math.cos(j*2.4),out,.00046*Math.sin(j*2.4))),.000088);
  }
  if(i===13||i===14){
   const field=series(303,(v,j)=>{
    const az=j*2.399963,r=.00317*Math.sqrt(v);
    return plus(add(s.point,mul(out,.00068*Math.cos(j*3.134))),H,r*Math.cos(az),V,r*Math.sin(az));
   });
   pulse(halo,field,.00017);
   pulse(beam,seq(s.point[0]-.003,s.point[0],63,at),.000096);
  }
  if(i===15||i===16||i===17){
   const scatter=[],rays=[],direct=[];
   // Ease out the sample magnification continuously. A late seek gives
   // exactly the same sensor positions as a complete traversal.
   const blend=i===17?ease(s.f,0,.43):0;
   for(const [j,p]of packets.entries()){
    const speed=lerp(.91,1,frac(j*.371)),dist=flight*lerp(speed,1,blend);
    const relative=balls[j%2].position.toArray();
    const initial=add(IP,mul(relative,1-blend));
    const amp=dist/G.L+Math.min(flight,.024)*speed*(68-1/G.L)*(1-blend);
    scatter.push(plus(add(initial,mul(out,dist)),H,p.h*.001*amp,V,p.v*.001*amp));
   }
   const scale=lerp(.000105,clamp(s.distance*.0016,.00018,.0011),blend);
   const z=Math.max(0,flight*.95);
   for(let j=0;j<63;j++){
    const u=lerp(z,flight,j/62);
    direct.push(add(IP,mul(out,u)));
    if(i===17)rays.push(mix(IP,detectorAt(12,7),u/G.L));
   }
   pulse(axis,scatter,scale);pulse(beam,direct,scale*1.27);pulse(gasLight,rays,scale*.74);
  }
  if(i===16){
   const fragments=series(135,(v,j)=>{
    const az=j*2.399963,y=1-2*v,x=Math.sqrt(1-y*y),d=.00047+damage*.0048*(.4+.6*frac(j*.347));
    return add(add(IP,balls[j%2].position.toArray()),[d*x*Math.cos(az),d*y,d*x*Math.sin(az)]);
   });
   pulse(damageDots,fragments,.000089);
  }
 }
 function detector(s){
  const {i,phi,read,t}=s;
  if(i===18){
   const strikes=[];
   for(const [j,p]of packets.entries())if(frac(j*.387)>=read)strikes.push(detectorAt(p.h,p.v));
   pulse(orangeDots,strikes,.00048);
   const z=sensor[0]+t*.43;
   pulse(beam,seq(z-.045,z,41,at),.00061);
  }
  if(i===22){
   const front=.00013*(1-.65*ease(s.f,.20,.63));
   pulse(halo,planePixels.map(p=>detectorAt(p.h,p.v)),front);
   pulse(orangeDots,fitData.map(p=>detectorAt(p.h,p.v)),.000112);
  }
  if(i===19||i===20||i===21){
   // A dotted diameter lies along the normal to the fringes, in the hole.
   const p=series(17,u=>detectorAt(7*(u-.5)*Math.cos(phi),7*(u-.5)*Math.sin(phi)));
   pulse(orangeDots,p,.000113);
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;active.visible=!!s;
  for(const g of covers)g.visible=!s;
  sample.visible=i>=13&&i<=16;
  material.uniforms.strength.value=s?.read||0;
  gate.position.y=.068-(s?.gate||0)*.068;
  if(!s)return;
  material.uniforms.pair.value.set(s.d*Math.cos(s.phi),s.d*Math.sin(s.phi));
  all.forEach(m=>{m.count=0;m.visible=false;});guides.forEach(v=>{v.visible=false;});
  if(i<=12)transport(s);else if(i<18)scattering(s);else detector(s);
 }
 update('',0,null);
 return {update,active,covers,panels,foils,reflectors,sections,material};
}
