import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,add,sub,unit,mul,mix,lerp,clamp,ease} from './soleil-time.js';
import {DS as G,ribs,endPort as at,endPath,endStages,sampling as S,arm,features,source,fringePitch,verticalSize,depth,transmission} from './soleil-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const ice=0x22bfdf,violet=0x734bc7,pink=0xd23875,gold=0xffa520,red=0xdf4744,green=0x079078;
const {X,Y,Z,D,H,V,P,mirrors,m1,m2,mtf,monitor,filter,aperture,cell,slit,roof,one,two,C,span,gap,axis,mobileBack,laserBase,sensor,levels}=G;
const seq=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j)),move=(p,d,s)=>add(p,mul(d,s));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass}=tools(kit,root);
 const body=group('DESIRS · FTS',endStages[0]),active=group('DESIRS · VUV interferometry',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('DESIRS · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function pipe(a,b,i,r=.051){
  const n=Math.ceil((b-a)/5.64);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n),len=hi-lo,g=part('transport channel',i,(lo+hi)/2);
   shell(g,r,len,steel,.118);
   for(const k of sides)flange(g,k*(len/2-.005),r+.009,slate,.005);
   if(len>.8){
    post(g,.45,.21,.192,-r-.028);
    if(j%2===0){
     rod(g,0,-.137,.24,.032,.16,steel);rod(g,0,-.224,.24,.059,.092,teal);
     for(let h=0;h<3;h++)rod(g,0,-.092-.02*h,.24,.041,.009,silver);
    }
   }cut(g,0,15,.24);
  }
 }


 function tank(name,i,s,len,r){
  const g=part(name,i,s);
  shell(g,r,len,steel,.118);post(g,.437,r*2.35,len*.688,-r-.031);
  for(const j of sides)flange(g,j*len*.5,r+.007,navy,.005);
  lids.push(box(g,0,r+.008,0,r*1.62,.016,len,slate));return g;
 }
 function iris(name,i,s,w,h,len,r){
  const g=tank(name,i,s,len,r);
  for(const j of sides){
   box(g,j*(.018+w),0,-.011,.036,.068,.009,brass);
   box(g,0,j*(.016+h),.011,.063,.032,.009,steel);
   rod(g,j*.064,0,-.011,.007,.061,silver,'x');rod(g,0,j*.069,.011,.006,.064,silver);
   box(g,j*.101,0,-.011,.024,.032,.042,teal);box(g,0,j*.103,.011,.041,.025,.04,teal);
  }
  cut(g,i-1,i+1,.37);return g;
 }


 for(const q of [[10,19.84,0],[20.705,26.59,3],[27.01,27.704,4],[29.29,33.2,5],[33.6,42.41,7],[42.974,43.198,8,.047]])pipe(...q);
 const primary=iris('13 mm copper aperture',1,19.95,.0065,.0065,.22,.092);
 const optical=part('first silicon pair',2,20.3);
 box(optical,.043,-.137,.039,.32,.037,.451,navy);post(optical,.38,.266,.369,-.163);
 for(const j of sides){
  box(optical,.044+j*.146,0,.037,.014,.235,.466,silver,glass(.18));
  rod(optical,.046+j*.118,-.094,.038,.011,.417,ice,'z');
 }
 lids.push(box(optical,.046,.135,.039,.323,.019,.492,slate));
 cut(optical,1,3,.24);
 const optics=mirrors.map(({id,s,p,t,n},j)=>{
  const g=bases(obj(id,j===2?8:j+2,p),t,n,cross(t,n));
  const L=j===2?.173:.098;
  box(g,0,-.013,0,L,.023,.056,navy);
  box(g,0,-.00075,0,L,.0015,.056,j===0?ice:teal);
  box(g,0,-.047,0,L*1.28,.012,.069,steel);
  for(const k of sides){
   rod(g,k*.306*L,-.032,0,.008,.017,brass);
   box(g,k*.31*L,-.058,0,.031,.012,.061,slate);
  }
  if(!j)for(let k=-1;k<=1;k++)rod(g,0,-.012,.03*k,.0045,L*1.13,ice,'x');
  cut(g,j===2?7:j+1,j===2?10:4,.58);return g;
 });
 const shield=part('axial bremsstrahlung stop',3,20.64);
 box(shield,-.08999,0,0,.056,.124,.177,slate);
 box(shield,-.09,-.092,0,.097,.047,.219,navy);cut(shield,2,4,.38);
 const diode=tank('retractable four-quadrant sensor',4,monitor,.421,.112);
 const head=part('four contacts',4,monitor);
 for(const k of sides)for(const j of sides){
  box(head,.013*k,.013*j,0,.024,.024,.002,k===j?teal:blue);
  box(head,.016*k,.016*j,.002,.026,.026,.001,navy);
 }
 rod(head,0,.072,.003,.007,.094,silver);rod(head,0,.124,.003,.027,.035,slate);
 cut(diode,3,5,.27);cut(head,3,5,.46);
 const gas=tank('harmonic filter',5,filter,1.584,.156);
 for(const j of [-3,-2,-1,1,2,3]){
  flange(gas,.191*j,.136,slate,.008);
  rod(gas,0,-.186,.191*j,.038,.153,steel);
  rod(gas,0,-.249,.191*j,.058,.052,navy);
 }
 shell(gas,.052,1.19,ice,.11);cut(gas,4,6,.29);
 const four=iris('four blades',6,aperture,.0016,.0015,.4,.102);
 const branch=part('MTF selector',8,mtf.s);
 box(branch,0,-.15,0,.489,.026,.486,navy);post(branch,.47,.382,.445,-.176);
 for(const j of sides){
  rod(branch,.013,-.109,.086*j,.015,.384,ice,'x');
  box(branch,0,-.091,j*.086,.123,.021,.055,slate);
 }
 const parked=obj('inactive monochromator path',8,move(mtf.p,X,.51),X);
 shell(parked,.055,.65,steel,.17);flange(parked,.32,.06,slate,.006);
 cut(branch,7,9,.34);cut(parked,7,9,.22);
 const lab=tank('sample chamber',9,cell,1.6,.199);
 
 for(const k of sides){
  rod(lab,.188*k,0,.34*k,.071,.19,steel,'x');
  rod(lab,.304*k,0,.34*k,.105,.08,navy,'x');
  for(let j=0;j<4;j++)rod(lab,.228*k+j*k*.022,0,.34*k,.089,.006,teal,'x');
  flange(lab,k*.532,.199,steel,.009);
 }
 cut(lab,8,15,.18);
 const tubes=[];
 for(const [i,[s,w,h]]of ribs.entries()){
  const g=part('capillary '+(i+1),10,s);
  for(const j of sides){
   box(g,j*(w/2+.002),0,0,.004,h+.008,.15,teal);
   box(g,0,j*(h/2+.002),0,w,.004,.15,slate);
   box(g,0,-.074,.044*j,.023,.124,.016,steel);
  }
  cut(g,9,14,.38);tubes.push(g);
 }
 const cellStage=part('windowless nitrogen sample',11,cell);
 shell(cellStage,.012,.09,ice,.139);
 for(const j of sides){
  flange(cellStage,j*.043,.012,navy,.0015);
  rod(cellStage,0,.043,.025*j,.0038,.059,steel);
  rod(cellStage,0,.074,.025*j,.0075,.008,teal);
  box(cellStage,0,-.074,j*.021,.026,.119,.013,navy);
 }
 cut(cellStage,10,14,.34);
 const slitAssembly=part('horizontal slit',14,slit);
 function makeSlit(g,w){
  for(const k of sides){
   box(g,0,k*(.005+w/2),0,.026,.01,.001,brass);
   rod(g,0,.017*k,0,.002,.014,silver);
   box(g,0,.028*k,0,.017,.007,.012,teal);
  }
 }
 makeSlit(slitAssembly,.0004);cut(slitAssembly,13,16,.32);
 const opticalTube=obj('incident and return paths',15,move(move(at(45.741),H,.015),V,0),D);
 shell(opticalTube,.098,1.268,steel,.084);
 for(const j of sides)flange(opticalTube,j*.62,.104,slate,.005);
 post(opticalTube,.45,.227,.153,-.126);cut(opticalTube,14,37,.28);
 const chamber=obj('wavefront division',16,axis,D);
 shell(chamber,.124,.41,steel,.088);
 for(const j of sides)flange(chamber,.201*j,.13,navy,.007);
 box(chamber,0,-.064,.026,.174,.019,.289,slate);post(chamber,.46,.24,.184,-.139);cut(chamber,15,23,.21);

 const assembly=[];
 for(const upper of [true,false]){
  const k=upper?1:-1,h=arm(upper),g=obj(upper?'upper fixed roof':'lower scanning roof',upper?17:18,[0,0,0]);
  const z=k*(gap/2+.007)-levels[upper?1:0],b=unit(cross(h.along,H));
  const u=move(h.first,b,z),v=move(h.last,b,z);
  [[u,h.n1,unit(add(h.along,H))],[v,mul(h.n2,-1),unit(sub(h.along,H))]].forEach(([a,n,t],j)=>{
   const f=bases(obj('SiC surface '+(j+1),upper?17:18,a,null,g),t,cross(n,t),n);
   box(f,0,0,-.00154,.04185,.014,.00296,slate);
   box(f,0,0,-.00003,.04184,.014,.00006,upper?ice:pink);
  });
  const back=obj('carriage',18,move(axis,V,.00742*k),D,g);
  box(back,0,0,.006,.054,.014,.007,navy);
  box(back,0,.0098*k,.008,.086,.005,.022,steel);
  for(const j of sides){
   rod(back,.032*j,.015*k,.011,.0037,.025,silver,'z');
   box(back,.032*j,.019*k,.006,.012,.007,.022,teal);
  }
  cut(g,15,23,.44);assembly.push(g);
 }
 const rear=obj('metrology face',20,mobileBack,D,assembly[1]);
 box(rear,0,0,-.0005,.025,.01,.001,red);
 cut(rear,18,21,.37);
 const laser=obj('He–Ne multi-pass',20,laserBase,D);
 box(laser,0,0,.0011,.024,.012,.0022,brass);
 box(laser,0,0,.004,.034,.018,.0035,slate);
 rod(laser,.041,0,-.031,.008,.055,navy,'x');
 rod(laser,.014,0,-.031,.005,.009,red,'x');
 box(laser,.011,0,-.031,.008,.008,.008,ice,glass(.23));
 for(const j of sides)rod(laser,.037*j,-.012,-.024,.0026,.113,silver,'z');
 cut(laser,18,23,.39);
 const readout=obj('AXUV and exit slit',23,sensor,D);
 makeSlit(readout,.00005);
 const pd=obj('VUV silicon photodiode',24,sensor,D);
 box(pd,0,0,-.00127,.012,.004,.00039,ice);
 box(pd,0,0,-.00231,.016,.006,.0016,navy);
 for(let j=-4;j<=4;j++)rod(pd,.00164*j,0,-.005,.00029,.004,brass,'z');
 cut(pd,22,37,.39);cut(readout,22,37,.26);
 const VUV=dots(1250,violet,.92),shadow=dots(1280,ice,.54),heat=dots(780,orange,.92),cursor=dots(465,gold,.99,19);
 const upper=dots(1390,ice,.97,15),lower=dots(1410,pink,.97,16),metrology=dots(1430,red,.94,17);
 const gasN=dots(520,blue,.87),gasB=dots(520,teal,.82),board=dots(870,green,.94,16);
 const board2=dots(880,violet,.98,16),guide=dots(770,navy,.83,13);
 const light=dots(790,0xffdc72,.95,18);
 function sourceToSlit(s){
  const {i,t,s:x,distance:d}=s,lo=Math.max(6,x-d*.64),hi=Math.min(i===4&&head.position.y<.025?monitor:slit,x+d*.65),r=Math.min(.006,d*.0034);
  if(hi<=lo)return;
  const path=seq(lo,hi,364,at);
  const width=y=>verticalSize(y)*.5;
  const rays=[];
  for(const a of sides){
   for(let k=0;k<2;k++)rays.push(...seq(lo,hi,196,y=>move(at(y),k?Y:cross(Y,endPath.dir(y)),a*width(y)*Math.min(4,Math.max(1,d*1.7)))));
  }
  pulse(VUV,path,r*.71);pulse(shadow,rays,r*.53);
  pulse(cursor,seq(0,.023,14,u=>at(clamp(x-u*d,lo,hi))),r*1.72);
  if(i===1||i===2){
   const b=i===1?19.94:20.3;
   pulse(heat,sides.flatMap(k=>seq(b-.39,b,130,x=>move(at(x),Y,k*.0082))),.00116);
  }
  if(i===3)pulse(heat,seq(20.3,20.553,168,x=>[x,0,0]),.00113);
  if(i===4&&head.position.y<.025)pulse(light,sides.flatMap(k=>sides.flatMap(j=>seq(-.013,.013,47,h=>add(at(monitor),[0,k*.012+head.position.y,h])))),.00132);
  if(i===5){
   const pts=[];
   for(let j=0;j<4;j++)pts.push(...seq(27.53,filter+.064*j,149,q=>move(at(q),V,(j-1.5)*.009)));
   pulse(heat,pts,r*.72);
  }
 }
 function molecules(s){
  const {i,t,k,distance:d}=s,pts=[],tails=[];
  for(let j=0;j<94;j++){
   const x=(frac(j*.5734+t*.076)-.5)*.069;
   const y=j===18?0:Math.sin(j*5.328+t*1.33)*.0066,z=j===18?0:Math.cos(j*3.117-t*.72)*.00547;
   const a=move(move(at(cell+x),V,y),H,z);
   const v=unit(add(mul(V,Math.sin(5*t+j)),mul(H,Math.cos(5*t+j))));
   pts.push(move(a,v,.00024));tails.push(move(a,v,-.00024));
  }
  pulse(gasN,pts,.000284);pulse(gasB,tails,.000284);
  if(i===12||i===13){
   const a=at(44),h=frac(t*3),r=(.0007+h*.0058);
   pulse(heat,series(95,u=>move(move(a,H,r*Math.cos(TAU*u)),V,r*Math.sin(TAU*u))),.000109);
   const b=[],c=[];
   for(let j=0;j<3;j++){
    const n=Math.floor(29*transmission(features[j]));
    for(let q=0;q<29;q++){
     const x=frac(q/29+t*1.9)*.058-.029;
     if(x>0&&(q*11)%29>=n)continue;
     (j===k?b:c).push(move(at(cell+x),V,(j-k)*.00217));
    }
   }
   pulse(light,b,Math.min(.00022,d*.006));pulse(board,c,Math.min(.000146,d*.0056));
  }
 }
 const redPath=moveBy=>Array.from({length:S.p*2+1},(_,k)=>move(k%2?move(mobileBack,D,moveBy):laserBase,H,(1-k/S.p)*.0104));
 function traceArm(s){
  const {i,t,distance:d}=s;
  const step=Math.min(.0024,d*.0031);
  for(const [which,m] of [[true,upper],[false,lower]]){
   const {start,first,last,end,out}=arm(which,s.move);
   const pts=[];
   if(i<=16)pts.push(...seq(0,1,320,x=>mix(start,first,x)));
   if(i===16){
    pts.push(...seq(0,.002,224,x=>move(first,D,-x)),...seq(0,.002,224,x=>move(first,H,x)));
   }else if(i<=21){
    const range=Math.min(.72*d,.079);
    pts.push(...seq(-range,0,205,x=>move(first,D,x)),...seq(0,1,228,x=>mix(first,last,x)),...seq(0,range,205,x=>move(last,out,x)));
   }else if(i>=22){
    pts.push(...seq(0,1,234,x=>mix(last,end,x)));
    if(i===23)pts.push(...seq(0,d*.86,212,x=>move(end,out,-x)));
   }
   const focus=(i===17&&!which)||(i===18&&which);
   pulse(m,pts,step*(focus?.338:.85));
   if(i===17&&which||i===18&&!which){
    const u=t,a=move(first,D,-.021),b=move(last,out,.021);
    const z=u<.3?mix(a,first,u/.3):u<.7?mix(first,last,(u-.3)/.4):mix(last,b,(u-.7)/.3);
    pulse(cursor,[z],step*1.84);
   }
  }
  if(i===15)pulse(cursor,[mix(at(slit),at(one),t)],step*1.82);
  if(i>=19&&i<=21){
   const p=redPath(s.move),pts=[];
   for(let j=1;j<p.length;j++)pts.push(...seq(0,1,61,u=>mix(p[j-1],p[j],u)));
   pulse(metrology,pts,step*.46);
   const q=t*(p.length-1),j=Math.min(p.length-2,Math.floor(q));
   pulse(cursor,[mix(p[j],p[j+1],q-j)],step*1.5);
   if(i===21){
    const ticks=[];
    for(let k=0;k<=s.j;k++)ticks.push(...seq(.012,.016,7,h=>move(move(mobileBack,H,h),D,.00136*k)));
    pulse(guide,ticks,step*.81);
   }
   pulse(light,seq(-.012,.012,113,x=>move(move(mobileBack,D,s.move),H,x)),step*.83);
  }
  if(i===22)for(const [k,m] of [[true,light],[false,cursor]]){
   const q=arm(k,s.move);pulse(m,[mix(q.last,q.end,t)],step*1.5);
  }
 }

 const display=obj('sampled interferogram',25,sensor,D,active);
 const screen=box(display,0,0,0,1,.57,.001,0xe4f3f9);
 screen.material=new TH.MeshBasicMaterial({color:0xe7f5f9,transparent:true,depthWrite:false,depthTest:false});
 screen.renderOrder=8;
 // Connect the true samples in display coordinates so a steep edge stays legible.
 function pen(color){
  const g=new TH.BufferGeometry();
  const a=new TH.BufferAttribute(new Float32Array(3*900),3);g.setAttribute('position',a);
  const line=new TH.Line(g,new TH.LineBasicMaterial({color,transparent:true,depthWrite:false,depthTest:false}));
  line.frustumCulled=false;line.renderOrder=11;active.add(line);
  return values=>{
   line.visible=values.length>0;g.setDrawRange(0,values.length);
   values.forEach((p,k)=>a.setXYZ(k,...p));a.needsUpdate=true;
  };
 }
 const signalPen=pen(0x00675b),referencePen=pen(0x612fb5);
 function current(s){
  const {i,j,t,opd,distance:d,data,bin}=s;
  if(i===24||i===25||i===26){
   const period=fringePitch(S.base),pts=[],dark=[];
   const step=.004*d;
   for(let k=-5;k<=5;k++){
    const y=period*(k-opd*S.base%1);
    if(Math.abs(y)<.36*d)pts.push(...seq(-d*.29,d*.29,66,x=>move(move(sensor,H,x),V,y)));
   }
   for(const k of sides)dark.push(...seq(-d*.34,d*.34,173,x=>move(move(sensor,H,x),V,k*.000025)));
   pulse(guide,dark,step*.52);pulse(light,pts,step*.65);
   pulse(cursor,seq(-.0004,.0004,121,x=>move(sensor,H,x)),step*(.1+.82*s.volts/.08));
   return;
  }
  display.visible=true;display.scale.setScalar(d*.788);
  const point=(x,y)=>move(move(move(sensor,H,d*(x-.5)*.718),V,d*(y-.5)*.381),D,.00009);
  pulse(guide,[...seq(0,1,258,u=>point(u,0)),...seq(0,1,199,u=>point(0,u))],d*.002);
  if(i===29||i===30){
   // Keep the central burst and the weaker delayed oscillations on a signed log scale.
   const n=S.n,full=i===30,m=full?323:641;
   const at=k=>Math.round(Math.pow(1+n,k/m)-1);
   const y=z=>.5+.47*Math.asinh(550*z)/Math.asinh(550);
   const px=k=>full?.5+k/(2*m):k/m;
   const values=key=>Array.from({length:full?2*m+1:m+1},(_,q)=>{
    const k=q-(full?m:0),index=at(Math.abs(k));
    return point(px(k),y(data[key].signal[index]/data.reference.dc));
   });
   const a=values('A'),b=values('B');
   const u=Math.log1p(j)/Math.log1p(n),k=Math.round(m*u);
   const pos=full?m+k:k;
   const from=full?k:0,to=full?2*m+1:k+1;
   const sample=a.slice(from,to),reference=b.slice(from,to);
   signalPen(sample);referencePen(reference);
   pulse(board,sample,d*.0023);pulse(board2,reference,d*.00194);
   pulse(cursor,full?[a[2*m-k],a[k]]:[a[pos]],d*.009);
   return;
  }
  if(i<=28){
   const range=i===27?180:i===28?142:206,first=i===28?166:0;
   const mult=i===28?940/data.tailLimit:.86;
   const axis=(z,m)=>point(z/range,.5+mult*.5*data[m].signal[first+z]/data.reference.dc);
   const sample=Array.from({length:range+1},(_,k)=>axis(k,'A'));
   signalPen(sample);pulse(board,sample,d*.0049);
   const b=Array.from({length:range+1},(_,k)=>axis(k,'B'));
   referencePen(b);pulse(board2,b,d*.0037);
   pulse(cursor,[sample[clamp(j-first,0,range)]],d*.0098);
  }else{
   const lo=i===31?90000:100500,hi=i===31?110000:102500;
   const x=q=>(q*S.ds-lo)/(hi-lo);
   const a=[],b=[];
   for(let k=Math.ceil(lo/S.ds);k<=Math.floor(hi/S.ds);k+=i===31?3:1){
    a.push(point(x(k),i===31?data.A.spectrum[k]:i===32?data.bands[k]:data.tau[k]));
    if(i===31||i===34)b.push(point(x(k),i===31?data.B.spectrum[k]:data.shortTau[k]));
   }
   signalPen(a);referencePen(b);pulse(board,a,d*.0041);pulse(board2,b,d*.0036);
   pulse(cursor,[point(x(bin),i===31?data.A.spectrum[bin]:i===32?data.bands[bin]:data.tau[bin])],d*.0091);
   if(i>=35)pulse(light,data.lines.flatMap(p=>seq(0,p.y,83,y=>point(x(p.index),y))),d*.0028);
  }
 }
 const labels=[
  ['HU640 · VUV','HU640 · 真空紫外光',at(8)],['Copper stop','铜光阑',at(19.95)],['M1 · Si','M1 · 硅',m1.p],
  ['M2 · Si','M2 · 硅',m2.p],['Beam monitor','位置监测',at(monitor)],['Gas filter','气体滤光器',at(filter)],['Four blades','四刃光阑',at(aperture)],
  ['Broadband path','宽带光路',at(37)],['MTF','切换镜 MTF',mtf.p],['Sample chamber','样品腔',at(43.65)],['Capillary','毛细通道',at(43.88)],
  ['N₂','氮分子',at(44)],['Absorption','吸收',at(44)],['Transmission','透射',at(44.02)],
  ['400 µm slit','400 µm 狭缝',at(slit)],['Illumination','照明',at(45.78)],['100 µm gap','100 µm 间隙',G.at],
  ['Fixed roof','固定屋脊镜',arm(true).first],['Moving roof','移动屋脊镜',arm(false).last],['Scan drive','扫描位移台',mobileBack],
  ['He–Ne','氦氖激光',laserBase],['Fringe clock','条纹触发',mobileBack],['Overlap','波前重合',at(47.19)],['50 µm slit','50 µm 狭缝',sensor],
  ['AXUV','硅光电二极管',sensor],['Fringe signal','干涉光强',sensor],['VUV oscillation','真空紫外振荡',sensor],
  ['Interferogram','干涉图',sensor],['Delayed signal','长光程差信号',sensor],['One-sided scan','单边扫描',sensor],['Even extension','偶延拓',sensor],
  ['Fourier transform','傅里叶变换',sensor],['Transmittance','透射率',sensor],['Optical depth','光学厚度',sensor],
  ['Finite scan','有限扫描',sensor],['N₂ · R(0)','氮分子 R(0)',sensor],['Intervals','谱线间隔',sensor],['Three features','三条吸收线',sensor]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,j>=27?move(move(p,H,.00396),V,.00286):p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;display.visible=false;signalPen([]);referencePen([]);
  readout.visible=i<27;pd.visible=i<27;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,h]of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.depthWrite=!open;m.material.opacity=open?(i>=16&&i<=18?.46*h:h):1;
  }
  head.position.y=i===4?.084*(1-ease(f,.12,.47)+ease(f,.68,.91)):.084;
  assembly[1].position.fromArray(mul(D,s?.move||0));
  if(!s)return;
  if(i<=15)sourceToSlit(s);
  if(i>=10&&i<=13)molecules(s);
  if(i>=15&&i<=23)traceArm(s);
  if(i>=24)current(s);
 }
 update('',0,null);
 return {body,active,update,streams,assembly,readout,cellStage,optics,tubes,display,head,pd,board,board2,cursor,guide,upper,lower,metrology};
}
