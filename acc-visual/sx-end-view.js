import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './sx-time.js';
import {SX as G,AU,transmission,kbRays,endPort as at,endPath,endStages,dot,cross,beam,amplitude,form,result} from './sx-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xde3d72,ice=0x09bcdb,violet=0x7142c7,gold=0xffac21,red=0xde4550,green=0x069471;
const {X,Y,Z,D,H,V,C,P,L,det,block,stop,reader,mirrors,pm1,pm2,pm7,v8,h9}=G;
const {step,points,pairs,reference}=AU;
const center=(p,h=0)=>beam(p[0]*.001,p[1]*.001,h);
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass,trace}=tools(kit,root);
 const body=group('SASE · CSI · transport',endStages[0]),active=group('SASE · CSI · interaction',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('SASE · CSI · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function pipe(a,b,i,r=.051){
  let segment;
  const n=Math.ceil((b-a)/5.64);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n),len=hi-lo,g=part('transport channel',i,(lo+hi)/2);
   segment=g;shell(g,r,len,steel,.118);
   for(const k of sides)flange(g,k*(len/2-.005),r+.009,slate,.005);
   if(len>.8){
    post(g,.45,.21,.192,-r-.028);
    if(j%2===0){
     rod(g,0,-.137,.24,.032,.16,steel);rod(g,0,-.224,.24,.059,.092,teal);
     for(let h=0;h<3;h++)rod(g,0,-.092-.02*h,.24,.041,.009,silver);
    }
   }cut(g,0,15,.24);
  }
  return segment;
 }


 function tank(name,i,s,len,r){
  const g=part(name,i,s);
  shell(g,r,len,steel,.118);post(g,.437,r*2.35,len*.688,-r-.031);
  for(const j of sides)flange(g,j*len*.5,r+.007,navy,.005);
  lids.push(box(g,0,r+.008,0,r*1.62,.016,len,slate));return g;
 }
 function aperture(name,i,s,w,h,len,r){
  const g=tank(name,i,s,len,r);
  for(const j of sides){
   box(g,j*(.018+w),0,-.011,.036,.068,.009,brass);
   box(g,0,j*(.016+h),.011,.063,.032,.009,steel);
   rod(g,j*.064,0,-.011,.007,.061,silver,'x');rod(g,0,j*.069,.011,.006,.064,silver);
   box(g,j*.101,0,-.011,.024,.032,.042,teal);box(g,0,j*.103,.011,.041,.025,.04,teal);
  }
  cut(g,i-1,i+1,.37);return g;
 }



 for(const q of [[10,15.58,0],[16.42,27.5,1],[33.5,45.58,2],[46.42,58.49,3],[59.51,64.49,4],[65.51,69.78,6],
 [70.22,72.28,7],[73.58,75.51,8],[76.49,117.11,9],[118.89,119.778,12,.036]])pipe(...q);
 for(const [x,i] of [[16,1],[46,3]]){
  const g=tank('gas pulse monitor',i,x,.84,.137);
  for(const k of sides){
   box(g,0,k*.057,0,.089,.007,.401,k>0?brass:teal);
   for(const j of sides)rod(g,j*.032,k*.11,j*.123,.008,.106,silver);
  }
  cut(g,i-1,i+1,.23);
 }
 const gas=part('differential pumping',2,30.5);
 shell(gas,.098,6,silver,.119);
 for(let j=-3;j<=3;j++){
  flange(gas,j*.989,.106,navy,.011);
  rod(gas,0,-.154,j*.921,.076,.129,steel);
  rod(gas,0,-.262,j*.921,.115,.088,teal);
  for(const k of sides)rod(gas,.071*k,-.334,j*.921,.017,.102,navy);
 }
 cut(gas,1,3,.37);
 for(const [x,i] of [[59,4],[65,5]])cut(tank('B₄C offset chamber',i,x,1.02,.146),i-1,i+2,.16);
 const catcher=obj('straight-ahead absorber',4,[64,0,0],X);
 rod(catcher,0,0,0,.068,.256,slate,'z');flange(catcher,-.13,.071,brass,.009);post(catcher,.36,.149,.192,-.1);
 cut(catcher,4,6,.34);
 const spec=obj('grating CCD',6,reader,unit(sub(reader,pm2.p)));
 box(spec,0,0,.039,.136,.106,.078,navy);
 box(spec,0,0,0,.099,.074,.002,teal);
 for(let j=0;j<11;j++)box(spec,.007*(j-5),0,-.002,.003,.067,.001,steel);
 cut(spec,5,7,.59);
 aperture('four-jaw slit',7,70,.0021,.0021,.44,.125);
 const pg=tank('retracted PGM',8,72.93,1.3,.189);
 const ecm=tank('ECM5 · parked',8,76,.98,.137);
 for(const [x,g] of [[72.7,pg],[73,pg],[76,ecm]]){
  const m=part('alternate branch',8,x);
  box(m,.086,0,0,.022,.061,x===72.7?.6:x===73?.19:.4,teal);
  box(m,.112,0,0,.023,.081,.294,slate);
  cut(g,7,9,.19);cut(m,7,9,.53);
 }
 cut(tank('common KB support',10,118,1.78,.143),9,13,.26);
 const optics=mirrors.map(({p,id,t,n,L},j)=>{
  const i=[4,5,10,11,12][j],g=bases(obj(id,i,p),t,n,cross(t,n));
  box(g,0,-.001,0,L,.002,.03,j===4?blue:teal);
  box(g,0,-.011,0,L,.018,.032,navy);
  box(g,0,-.045,0,L+.038,.018,.064,steel);
  for(const k of sides){
   rod(g,k*L*.358,-.027,0,.009,.019,brass);
   box(g,k*L*.371,-.059,0,.038,.021,.05,slate);
  }
  if(j===1)for(let k=0;k<23;k++)box(g,.0035*(k-11),-.00015,0,.0016,.0003,.005,gold);
  cut(g,i-1,i+2,.58);return g;
 });
 const chamber=part('vacuum sample vessel',13,C);
 shell(chamber,.153,.442,silver,.123);post(chamber,.239,.363,.387,-.195);
 for(let j=0;j<7;j++){
  const t=j*TAU/7,d=add(mul(H,Math.sin(t)),mul(V,Math.cos(t)));
  const g=obj('radial port',13,move(P,d,.186),d,chamber.parent);
  shell(g,.034,.09,slate,.29);flange(g,.044,.038,teal,.004);
  cut(g,12,37,.25);
 }
 for(const k of sides)flange(chamber,k*.221,.154,slate,.006);
 const slide=part('two-axis drive',13,C);
 box(slide,0,-.072,0,.082,.014,.075,teal);
 box(slide,0,-.09,0,.154,.016,.075,navy);
 for(const k of sides){
  rod(slide,k*.028,-.035,0,.003,.068,steel);
  box(slide,k*.019,-.033,0,.008,.066,.013,slate);
  rod(slide,0,-.083,k*.027,.004,.137,silver,'x');
 }
 rod(slide,.082,-.085,0,.016,.034,brass,'x');
 cut(chamber,12,37,.26);cut(slide,12,37,.31);
 const foil=part('50 nm Si₃N₄ membrane',14,C);
 for(const k of sides){
  box(foil,k*.011,0,0,.012,.026,.003,steel);
  box(foil,0,k*.009,0,.012,.008,.003,slate);
 }
 box(foil,0,0,.000045,.01,.01,.000075,ice,glass(.126));cut(foil,13,37,.32);
 const particles=points.map((q,j)=>{
  const a=new TH.Mesh(new TH.SphereGeometry(.0001,17,13),new TH.MeshStandardMaterial({color:brass,metalness:.57,roughness:.33}));
  a.name='Au '+(j+1);a.position.fromArray(center(q,-.000096));body.add(a);return a;
 });
 const gate=obj('detector gate',23,beam(0,0,.185),D);
 for(const k of sides)flange(gate,k*.023,.055,navy,.008);
 box(gate,0,.083,0,.104,.065,.034,steel);rod(gate,0,.136,0,.021,.061,teal);
 cut(gate,22,37,.34);
 const shield=obj('2 mm beamstop',23,block,D);
 rod(shield,0,0,0,.001,.0011,brass,'z');
 box(shield,0,.017,0,.00051,.033,.00048,teal);
 rod(shield,0,.043,0,.004,.019,steel);
 const detector=obj('PI-MTE3 4096B-2',24,det,D);
 box(detector,0,0,.038,.084,.084,.07,slate);
 box(detector,0,0,.0014,.06144,.06144,.0028,0x143956);
 for(const k of sides){
  box(detector,k*.035,0,.002,.008,.074,.007,navy);
  box(detector,0,k*.035,.002,.062,.008,.007,steel);
  box(detector,k*.041,0,.047,.005,.068,.033,teal);
 }
 for(let k=0;k<7;k++)box(detector,0,-.033+.011*k,.078,.071,.003,.017,steel);
 cut(detector,22,37,.59);cut(shield,23,37,.53);
 const ray=dots(224,ice),pinkRay=dots(252,pink),probe=dots(190,violet),target=dots(141,gold,.98,16);
 const paths=dots(580,teal,.57),leak=dots(118,orange),focus=dots(147,blue),guide=dots(231,teal),fit=dots(182,red);
 const colors=[0x183749,0x175579,0x367eb5,0x28b7be,0x76c6aa,0xffc24f,0xe4482e];

 const frame=result().frame;
 const scale=Math.log1p(Math.max(...frame.map(x=>x.n||0)));
 const pixelMarks=colors.map(()=>[]);
 for(const q of frame)if(q.ok)pixelMarks[Math.floor(6.999*Math.log1p(q.n)/scale)].push(q.p);
 // Allocate each color only the number of valid pixels it contains.
 const heat=colors.map((c,j)=>dots(Math.max(1,pixelMarks[j].length),c,.97,14));
 const selected=frame.filter(q=>q.ok&&q.r<=.0033);
 const stripes=pairs.map(({x,y})=>{
  const pos=[],neg=[];
  for(const pt of selected){
   const u=Math.cos(pt.qx*x+pt.qy*y);
   if(u>.92)pos.push(pt.p);else if(u<-.92)neg.push(pt.p);
  }
  return [pos,neg];
 });
 const maxima=dots(Math.max(...stripes.map(([v])=>v.length)),ice,.96,17);
 const minima=dots(Math.max(...stripes.map(([,v])=>v.length)),pink,.96,17);
 const fanH=dots(300,violet,.96,18),fanV=dots(300,teal,.96,18);
 const span=(a,b,n,t)=>series(n,(_,j)=>mix(a,b,frac(j/n+t)));
 function optical(s){
  const {i,f,distance:d}=s,x=s.s,a=Math.max(4,x-d),b=Math.min(120,x+d);
  const near=i>=10;
  const packet=[];
  for(let j=0;j<201;j++){
   const u=lerp(a,b,frac(j/201+f*.76));
   if(i<4&&frac(j*.61803399)>transmission(u))continue;
   packet.push(at(u));
  }
  pulse(ray,packet,near?Math.min(.00084,d*.0011):Math.min(.038,d*.0031));
  if(near){
   const h=Math.max(116.5,a);
   if(b>h)for(const [k,m]of [[0,fanH],[2,fanV]]){
    const pts=kbRays.slice(k,k+2).flatMap(q=>series(140,(_,j)=>q.at(lerp(h,b,frac(j/140+f*.65)))));
    pulse(m,pts,Math.min(.00114,d*.00152));
   }
  }
  if(i===1||i===3){
   const x=i===1?16:46;
   pulse(target,series(Math.round(92*transmission(x)),(_,j)=>move(at(x+.36*(frac(j*.312)-.5)),Y,.055*frac(f+j*.076)*(j%2?1:-1))),.0027);
  }
  if(i===2)pulse(leak,series(89,(_,j)=>{
   const a=frac(f+j*.391),x=27.5+6*Math.log(1-.64*frac(j*.841))/Math.log(.36);
   return [x,.076*a*Math.cos(1.78*j),.071*a*Math.sin(1.78*j)];
  }),.0036);
  if(i===4||i===5)pulse(pinkRay,span(pm1.p,[63.87,0,0],165,f),.0055);
  if(i===6){
   pulse(probe,span(pm2.p,reader,123,f),.0032);
   pulse(target,seq(-.036,.036,62,h=>move(reader,Y,h)),.0023);
  }
 }
 function sampleView(s){
  const {i,f,t,distance:d,m,data}=s;
  const r=clamp(d*.003,.000013,.000156);
  if(i===14)pulse(ray,span(beam(0,0,-.029),P,95,f),r);
  const ring=(g,q,R,c)=>pulse(g,seq(0,TAU,96,a=>center([q[0]+R*Math.cos(a),q[1]+R*Math.sin(a)],-.00019)),c);
  const profile=i>=30?data.fit:reference;
  if(i===15||i===16||i===30||i===36)ring(target,points[i===36?6:m],.165,.000019);
  const show=i===16||i===17||i>=30;
  if(show){
   const values=points.map((p,j)=>i>=30?data.amps[j]:amplitude(p));
   const arr=values.flatMap((a,j)=>seq(0,a,20,u=>center([points[j][0],points[j][1]+u*.41],-.000135)));
   pulse(guide,arr,.000026);
   for(const [j,a] of particles.entries())a.material.emissive.setRGB(values[j]*.76,values[j]*.262,.017);
  }
  if(i>=17&&i<=21){
   const visible=i===18?1:i===19||i===20?2:7;
   // Repeated rings stand for wavefronts. The amplified transverse
   // positions of the sites are used only for display, never for q.
   if(i===17){
    const cloud=[];
    for(const p of points)cloud.push(...seq(0,TAU,47,a=>center([p[0]+(.12+.5*t)*Math.cos(a),p[1]+(.12+.5*t)*Math.sin(a)],-.000185)));
    pulse(paths,cloud,.000019);
   }else if(i===18){
    ring(target,points[0],.13+.92*t,.000019);ring(guide,points[0],.13+.43*t,.000017);
   }else{
    const pos=[],neg=[];
    s.sum.rows.forEach(({q},j)=>{
     const p=points[j],to=Math.cos(q-s.sum.rows[0].q)>=0?pos:neg;
     const R=.13+.24*frac(q/TAU+f);
     to.push(...seq(0,TAU,36,a=>center([p[0]+R*Math.cos(a),p[1]+R*Math.sin(a)],-.000185)));
    });
    pulse(paths,pos,.000022);pulse(pinkRay,neg,.000022);
    if(visible===2)pulse(guide,span(center(points[0]),center(points[1]),41,f),.000014);
    const hit=mix(P,s.sample.p,.012);
    pulse(probe,points.slice(0,visible).flatMap((p,j)=>span(center(p),hit,26,f+s.sum.rows[j].q/TAU)),.000019);
    pulse(target,[hit],.000033+.000065*Math.min(1,Math.sqrt(s.sum.I)));
   }
  }
  if(i>=31&&i<=36||i===16){
   const {x0,y0,wx,wy}=profile,b=i===35?1+(Math.SQRT2-1)*Math.sin(Math.PI*t):1;
   const q=seq(0,TAU,180,a=>center([x0+.5*wx*b*Math.cos(a),y0+.5*wy*b*Math.sin(a)],-.000128));
   pulse(fit,q,.000017);
   if(i===32||i===33||i===35)pulse(ray,seq(-.5,.5,85,x=>center([x0+wx*x*b,y0],-.000142)),.000017);
   if(i===32||i===34||i===35)pulse(pinkRay,seq(-.5,.5,85,y=>center([x0,y0+wy*y*b],-.000142)),.000017);
  }
 }
 function scatter(s){
  const {i,f,t,distance:d}=s,r=clamp(d*.0033,.000052,.00069);
  pulse(ray,span(P,block,154,f),r*.79);
  const rays=seq(0,TAU,16,h=>beam(.011*Math.sin(h),.011*Math.cos(h),L));
  if(i===22){pulse(probe,span(P,s.sample.p,150,f),r*.68);pulse(fit,[s.sample.p],r*1.5);}
  pulse(paths,rays.flatMap((p,j)=>span(P,p,33,f+.03*j)),r*.56);
  pulse(target,[block],r*1.78);
 }
 function screen(s){
  const {i,phase,t,pair,sample}=s;
  for(let j=0;j<7;j++)pulse(heat[j],pixelMarks[j],.000054);
  if(i===26){
   pulse(target,seq(0,TAU,138,q=>beam(.001*L/stop*Math.cos(q),.001*L/stop*Math.sin(q),L)),.00003);
   pulse(guide,seq(0,TAU,216,q=>beam(.0033*Math.cos(q),.0033*Math.sin(q),L)),.00003);
  }
  if(i===27){
   const [pos,neg]=stripes[s.n];
   pulse(maxima,pos,.000056);pulse(minima,neg,.000056);
   const n=unit(add(mul(H,pair.x),mul(V,pair.y)));
   const pts=seq(-.003,.003,128,x=>move(det,n,x)).filter(p=>Math.hypot(...sub(p,det))>.00111);
   pulse(ray,pts,.000027);
  }
  if(i===28||i===29){
   const [pos,neg]=stripes[s.n];
   pulse(maxima,pos,.000042);pulse(minima,neg,.000042);
   pulse(target,[sample.p],.000098);
  }
 }

 const labels=[
  ['SASE · 520 eV','SASE · 520 eV',at(9)],['GMD 1','GMD 1',at(16)],['Gas attenuator','气体衰减器',at(30.5)],
  ['GMD 2','GMD 2',at(46)],['PM1 · 59 m','PM1 · 59 m',pm1.p],['PM2 · 65 m','PM2 · 65 m',pm2.p],
  ['VLS spectrum','变线距光栅光谱',reader],['Slit · 70 m','狭缝 · 70 m',at(70)],['ECM5 out','ECM5 移出',at(76)],
  ['CSI branch','CSI 支路',at(101)],['PM7','PM7',pm7.p],['ECM8','ECM8',v8.p],['ECM9','ECM9',h9.p],
  ['Scanning stage','扫描台',P],['Si₃N₄','氮化硅',P],['Au · 200 nm','金球 · 200 nm',P],
  ['Beam profile','照明轮廓',P],['Single pulse','单发脉冲',P],['One sphere','单个球体',P],['A pair','一对金球',P],
  ['Phase difference','相位差',P],['Complex sum','复振幅叠加',P],['Far field','远场',P],['2 mm stop','2 mm 挡光片',block],
  ['4096 × 4096','4096 × 4096',det],['Diffraction','衍射图',det],['Masked center','中央遮挡',det],
  ['Pair fringes','双球条纹',det],['21 products','21 个乘积',det],['Log amplitudes','振幅对数',det],
  ['Seven samples','七个采样点',P],['Gaussian fit','高斯拟合',P],['Beam center','光束中心',P],
  ['Horizontal width','水平宽度',P],['Vertical width','垂直宽度',P],['Intensity width','强度半高宽',P],
  ['Seventh sphere','第七颗金球',P],['CSI · SXFEL','CSI · SXFEL',P]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,j>=25&&j<=29?move(move(p,H,.00333),V,.003):j>=31&&j<=36?move(move(p,H,.00174),V,.00083):p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?c:1;m.material.depthWrite=!open;
  }
  particles.forEach((a,j)=>{
   a.material.emissive.setRGB(0,0,0);
   a.visible=i===18?j===0:i===19||i===20?j<=1:true;
  });
  const shift=i===13?1-ease(s.f,.48,.94):i>=0&&i<13?1:0;
  const offset=add(mul(H,.0038*shift),mul(V,-.0021*shift));
  for(const tg of [foil,slide])tg.position.fromArray(add(P,offset));
  particles.forEach((p,j)=>p.position.fromArray(add(center(points[j],-.000096),offset)));
  if(!s)return;
  if(i<=13)optical(s);
  if(i>=14&&i<=21||i>=30&&i<=36)sampleView(s);
  if(i>=22&&i<=24||i===37)scatter(s);
  if(i>=25&&i<=29)screen(s);
 }
 update('',0,null);
 return {body,active,update,streams,optics,foil,particles,fanH,fanV,maxima,minima,heat,pixelMarks,shield,detector};
}
