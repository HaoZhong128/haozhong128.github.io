import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './sp8-time.js';
import {BP as G,NFS as F,endPort as at,endPath,endStages,mapPoint,binOf,pulseHeight,threshold,risingEdge,binTime,amplitude,intensity,phase,predicted} from './sp8-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xde3d72,ice=0x09bcdb,violet=0x7142c7,gold=0xffac21,red=0xde4550,green=0x069471;
const {X,Y,Z,D,H,V,P,A,R,mirrors,col,b1,b2,exit,glass:mirror,spot,face,C}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass}=tools(kit,root);
 const body=group('BL35XU · NRS1',endStages[0]),active=group('BL35XU · delayed response',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('NRS1 · '+name,endStages[i],p,d,g);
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


 // Clear the final B1 aperture until the photon and electron channels separate.
 shell(part('B1 exit · reduced photon tube',0,10.825),.019,1.65,steel,.118);
 for(const q of [[11.65,15.82,0],[16.18,28.782,1],[29.156,35.592,2],[36.527,37.912,4],[40.55,41.444,11],[42.551,44.812,13,.036]])pipe(...q);
 const monitor=tank('pulse monitor',1,16,.362,.079);
 for(const j of sides){
  box(monitor,.047*j,0,0,.037,.086,.004,teal);
  box(monitor,0,.048*j,.051,.062,.037,.004,brass);
 }cut(monitor,0,2,.4);
 const slit=aperture('front-end slit',2,28.97,.00032,.00032,.376,.107);
 const tank1=part('cooled Si(111) pair',3,35.9999);
 shell(tank1,.149,.799,steel,.12);post(tank1,.48,.373,.44,-.187);
 for(const k of sides){
  flange(tank1,.441*k,.153,navy,.008);
  rod(tank1,-.093,.038*k,.044,.008,.524,ice,'z');
  rod(tank1,-.092,.038*k,-.196,.014,.11,teal,'z');
 }
 cut(tank1,2,4,.26);
 const base=part('six exchange positions',5,38.65);
 box(base,0,-.153,.42,1.02,.092,2.69,navy);
 box(base,0,-.093,.42,.977,.032,2.64,steel);
 for(const j of sides){
  box(base,.321*j,-.429,.408,.124,.465,2.36,slate);
  box(base,.311*j,-.663,.399,.236,.062,2.47,teal);
 }
 const park=[];
 for(let j=0;j<6;j++){
  const x=(j%2?-1:1)*.311,z=.55+(j-3)*.407;
  for(const k of sides)rod(base,0,-.056,z+k*.119,.007,.9,silver,'x');
  if(j===3)continue;
  const g=group('parked HRM',endStages[5],[x,-.041,z],null,base);
  box(g,0,0,0,.265,.027,.319,slate);
  for(const k of sides){
   const a=group('rotation stage',endStages[5],[0,.044,k*.073],null,g);
   rod(a,0,0,0,.057,.107,navy,'x');
   rod(a,.057,0,0,.042,.01,brass,'x');
   box(a,.081,.011,0,.029,.055,.097,teal);
   box(a,.101,.021,0,.011,.045,.089,ice);
  }park.push(g);
 }
 cut(base,4,11,.17);
 const exchange=part('selected 3.5 meV pair',6,col.s-.0001);
 box(exchange,0,-.073,.021,.247,.022,.296,slate);
 for(const j of sides){
  rod(exchange,.071*j,.007,.021,.069,.036,steel,'x');
  rod(exchange,.047*j,.007,.021,.059,.011,j<0?navy:teal,'x');
  box(exchange,.042*j,0,.021,.008,.128,.1,slate);
  for(let k=0;k<10;k++){
   const q=TAU*.1*k;
   rod(exchange,.094*j,.007+.044*Math.cos(q),.021+.044*Math.sin(q),.0039,.012,brass,'x');
  }
 }
 cut(exchange,4,12,.21);
 const optics=mirrors.map(({id,p,n,t},j)=>{
  const inside=j>=2&&j<=5,g=bases(obj(id,[3,4,7,8,9,10,12][j],p),t,n,cross(t,n));
  const len=j===6?.689:inside?.023:.073,thick=j===6?.019:inside?.0042:.013,w=inside?.039:.063;
  box(g,0,-thick*.55,0,len,thick,w,navy);
  box(g,0,-thick*.026,0,len,.052*thick,w,j===6?silver:j===3||j===4?pink:ice);
  if(!inside){
   box(g,0,-thick*1.72,0,len*1.16,thick*.42,w*1.14,slate);
   for(const k of sides){
    rod(g,k*len*.32,-thick*1.29,0,.0084,.6*thick,brass);
    rod(g,0,-thick*.68,k*.035,.0033,len,teal,'x');
   }
  }else{
   box(g,0,-.003,.027,.019,.009,.016,slate);
   box(g,0,-.002,-.026,.019,.008,.014,steel);
  }
  cut(g,Math.max(2,j-1),j===6?13:j+8,.61);return g;
 });
 const mirrorChamber=tank('Pt cylinder and bender',12,mirror.s,1.11,.14);
 for(const k of sides){
  box(mirrorChamber,0,.084,.281*k,.106,.031,.095,teal);
  rod(mirrorChamber,0,.052,.281*k,.011,.035,brass);
 }
 cut(mirrorChamber,11,14,.22);
 const tab=part('NRS1 upstream table',14,44.999);
 box(tab,0,-.175,.204,.766,.059,1.61,navy);
 for(const k of sides){
  box(tab,.261*k,-.408,.204,.108,.411,1.419,steel);
  box(tab,.261*k,-.621,.204,.168,.04,1.456,teal);
  rod(tab,.083*k,-.121,.258,.007,1.19,silver,'z');
 }
 cut(tab,13,25,.27);
 const station=part('thin 57Fe sample',14,spot);
 box(station,0,-.084,0,.173,.076,.156,slate);
 rod(station,0,-.038,0,.072,.019,teal);
 for(const j of sides){
  box(station,0,j*.012,0,.03,.01,.012,navy);
  box(station,j*.011,0,0,.008,.018,.012,steel);
  rod(station,j*.024,-.034,0,.004,.047,silver);
  flange(station,j*.006,.012,brass,.0016);
 }
 const specimen=box(station,0,0,0,.015,.015,1.2e-5,brass,glass(.62));cut(station,13,25,.31);
 const apd=part('time-resolved avalanche photodiode',25,face);
 box(apd,0,-.085,.034,.114,.061,.143,slate);
 rod(apd,0,-.048,.019,.044,.042,steel);
 shell(apd,.034,.136,navy,.139);
 for(const j of sides){
  flange(apd,j*.064,.038,teal,.003);
  box(apd,.021*j,0,.023,.003,.032,.089,steel);
 }
 const device=part('reverse-biased silicon chip',25,face);
 for(const [z,d,c]of [[0,.00004,steel],[.001,.0019,ice],[.00229,.00053,teal],[.00266,.00012,brass]]){
  box(device,0,0,z,.009,.009,d,c,glass(.24));
 }
 for(const j of sides){
  box(device,.005*j,0,.0013,.001,.012,.0036,navy);
  box(device,0,.005*j,.0013,.009,.001,.0036,navy);
  rod(device,0,.0027*j,.008,.00037,.012,brass,'z');
 }
 const amp=part('fast discriminator',27,C+.019);
 box(amp,0,-.006,0,.042,.002,.044,green);
 for(let j=-3;j<=3;j++){
  box(amp,.006*j,-.003,0,.0048,.0043,.016,navy);
  rod(amp,.006*j,0,.026,.00078,.031,silver,'z');
 }
 cut(amp,25,37,.22);cut(device,24,37,.26);cut(apd,24,37,.24);

 const detail=obj('57Fe · microscopic schematic',15,P,Z,active);
 detail.scale.setScalar(1e-6);
 const iron=[];
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
  const q=new TH.Mesh(new TH.SphereGeometry(1,12,8),new TH.MeshStandardMaterial({color:j===0&&k===0?gold:steel,roughness:.38}));
  q.position.set(j*8,k*8,-4*Math.cos(j+k));detail.add(q);iron.push(q);
 }
 const levels=obj('spin levels',16,P,Z,active);levels.scale.setScalar(1e-6);
 const level=[];
 for(const [y,c] of [[-19,navy],[10,ice],[24,pink]])level.push(box(levels,0,y,0,56,1.65,1.5,c));
 const phasors=obj('relative phase clock',21,P,Z,active);phasors.scale.setScalar(1e-6);
 flange(phasors,0,29,steel,.68);flange(phasors,0,14.5,slate,.28);
 for(let j=0;j<12;j++){
  const t=j*TAU/12;
  rod(phasors,29*Math.cos(t),29*Math.sin(t),0,.74,1.2,navy,'z');
 }
 
 const display=obj('time tags',28,R,Z,active);
 const panel=box(display,0,0,0,.043,.019,.0003,0xe5f1f8,glass(1));
 panel.material=new TH.MeshBasicMaterial({color:0x16354d,transparent:true,depthWrite:false,depthTest:false});
 panel.renderOrder=8;
 const hist=new TH.InstancedMesh(new TH.BoxGeometry(),new TH.MeshBasicMaterial(),F.n);
 display.add(hist);hist.frustumCulled=false;
 Object.assign(hist.material,{transparent:true,depthTest:false,depthWrite:false});hist.renderOrder=9;
 const matrix=new TH.Matrix4(),color=new TH.Color(),bins=new Uint16Array(F.n);
 const origin=(j,n)=>add(R,[-.0195+.039*(j+.5)/F.n,-.008+.016*n/460,.0009]);
 const beam=dots(1030,violet,.86),halo=dots(1440,ice,.61),loss=dots(730,orange,.89),head=dots(320,gold,.98,18);
 const up=dots(1150,pink,.96,14),down=dots(1250,blue,.96,14),fwd=dots(1380,green,.98,16),clock=dots(1190,gold,.99,17),residue=dots(520,navy,.84,18);
 function transport(s){
  const {i,t,distance:d,s:x}=s,lo=Math.max(4,x-.78*d),hi=Math.min(i===6&&t<.68||i===5?col.s-.064:spot,x+.84*d);
  const r=Math.min(.0031,d*.0039);
  pulse(beam,seq(lo,hi,500,at),r*.72);
  const rays=[];
  for(const k of sides){
   for(const v of [Z,V])rays.push(...seq(lo,hi,263,u=>{
    const margin=u<=42?.00123:lerp(.00123,v===Z?.000025:.0000125,(u-42)/3);
    return move(at(u),v,k*margin*Math.max(1,Math.min(60,d*21)));
   }));
  }
  pulse(halo,rays,r*.62);
  // Follow one pulse continuously through each kink, including the return in the HRM.
  const tip=clamp(x,lo,hi);
  pulse(head,seq(Math.max(lo,tip-.026*d),tip,23,at),r*1.76);
  if(i===1||i===0){
   const p=seq(.2,.52,82,u=>at(lerp(lo,hi,u)));
   pulse(down,p,r*1.04);pulse(clock,[at(lerp(lo,hi,.896))],r*2.03);
  }
  if(i>=3&&i<=10&&i!==5&&i!==6){
   const q=mirrors[[3,4,7,8,9,10].indexOf(i)];
   pulse(loss,seq(-.027,.006*t,167,z=>move(q.p,q.d,z)),r*.75);
  }
  if(i===6){
   const off=.306*(1-ease(t,0,.68));
   pulse(clock,seq(-.037,.037,93,y=>add(col.p,[.022,y,off])),r*.87);
  }
  if(i===12||i===13)pulse(fwd,seq(42,45,530,at),r*.43);
 }
 const micro=(x,y,z=0)=>add(P,[x*1e-6,y*1e-6,z*1e-6]);
 function atomic(s){
  const {i,t,q,time,distance:d}=s;
  if(i===15){
   const size=d*1e6;
   pulse(beam,seq(-size*.46,0,217,x=>micro(x,0)),d*.0039);
   pulse(halo,series(175,u=>micro(0,12.5*Math.cos(TAU*u),25*Math.sin(TAU*u))),d*.0032);
   pulse(head,[P],d*.011);
  }
  if(i>=16&&i<=18){
   const c=i===16?0:i===17?t:1;
   level[1].position.y=17-7*c;level[2].position.y=17+7*c;
   const v=i===18?t:.48;
   for(const j of sides){
    const y=17+7*j*c;
    pulse(j<0?down:up,seq(-19,y,119,q=>micro(j*13,q)),.35e-6);
    pulse(j<0?fwd:clock,[micro(j*13,lerp(-19,y,v))],1.85e-6);
   }
   if(i===18)pulse(beam,seq(-47,-11,146,x=>micro(x,3.2*Math.sin(x*.74-t*TAU*2))),.61e-6);
  }
  if(i===19||i===20){
   if(i===19){
    const x=-48+96*t;
    pulse(beam,seq(x-7,x,91,z=>micro(z,.62*Math.sin(7*z))),.81e-6);
    if(t>.5){
     const r=67*(t-.5);pulse(loss,series(139,u=>micro(r*Math.cos(u*TAU),r*Math.sin(u*TAU))),.42e-6);
    }
   }
   const r=i===19?8*ease(t,.25,.45):8*Math.sqrt(Math.exp(-time/F.tau));
   pulse(clock,series(137,u=>micro(r*Math.cos(TAU*u),r*Math.sin(TAU*u))),.88e-6);
   if(i===20)pulse(fwd,seq(0,44*t,125,x=>micro(x,0)),.72e-6);
  }
  if(i===21||i===22){
   const dirs=[];
   for(const k of sides){
    const [x,y]=amplitude(time,k),end=micro(x*41,y*41,1.61);
    dirs.push([x,y]);
    pulse(k<0?up:down,seq(0,1,136,u=>mix(P,end,u)),.75e-6);
   }
   const sum=dirs[0][0]+dirs[1][0];
   pulse(fwd,seq(0,1,186,u=>micro(sum*u*41,0,2.94)),.95e-6);
   pulse(clock,[micro(sum*41,0,2.94)],1.65e-6);
   const edges=[];
   for(const [x,y]of dirs)for(let j=0;j<70;j++){
    const u=j/69;if(j%10<6)edges.push(micro(41*lerp(x,sum,u),41*y*(1-u),1.61));
   }
   pulse(residue,edges,.32e-6);
  }
  if(i===23){
   const u=phase(time)*.5,env=Math.exp(-time/(2*F.tau));
   for(const k of sides)pulse(k<0?up:down,seq(-38,38,258,x=>micro(x,k*17+6*env*Math.sin(x*.39+k*u))),.52e-6);
   pulse(fwd,seq(-38,38,288,x=>micro(x,12*env*Math.sin(x*.39)*Math.cos(u))),.71e-6);
  }
 }
 function apdView(s){
  const {i,t,distance:d}=s;
  if(i>=23&&i<=25){
   const a=s.photonS,r=Math.min(.0035,d*.0052);
   // The same photon follows the optical path to the active layer, without a loop.
   if(a>spot)pulse(beam,seq(Math.max(spot,a-.46*d),a,245,at),r*.69);
   if(!s.absorbed&&a>spot)pulse(head,[at(a)],r*2.1);
  }
  if(i===25||i===26){
   const r=Math.min(.000085,d*.0044),gain=i===25?0:t;
   for(const k of sides){
    const pts=[];
    for(let j=0;j<s.carriers;j++){
     const y=.00275*Math.sin(8.135*j)*gain,b=.000121+j*.000051;
     const travel=.074+.926*gain;
     pts.push(...series(31,u=>mapPoint(A,0,y*u,.00094+(j===0?0:b*gain)+k*u*travel*(k<0?.00087:.00042))));
    }
    pulse(k<0?up:down,pts,r*.96);
   }
  }
  if(i===27){
   const pos=(x,y)=>add(R,[(x-2.5)*.005,.007*y,0]),atPulse=x=>pos(x,pulseHeight(x));
   pulse(down,seq(0,5,178,x=>pos(x,threshold)),.000086);
   pulse(clock,seq(0,t*5,218,atPulse),.000125);
   if(s.received)pulse(fwd,[atPulse(risingEdge)],.0004);
  }
 }
 let shown=0;
 function timing(s){
  const {i,t,fit,time,data,m}=s;
  const n=i<30?0:m;
  if(n<shown){bins.fill(0);shown=0;}
  for(;shown<n;shown++)bins[binOf(data.hits[shown].t)]++;
  const until=n>0?F.n:0;
  hist.visible=i>=30;hist.count=until;
  hist.material.opacity=i>=32?.54:.97;
  if(hist.visible){
   for(let j=0;j<until;j++){
    const h=Math.max(.00002,bins[j]*.016/460),p=origin(j,0);
    hist.setMatrixAt(j,matrix.makeScale(.039/F.n*.87,h,.00023).setPosition(p[0]-R[0],p[1]-R[1]+h*.5,.00054));
    hist.setColorAt(j,color.setHex(j===s.highlight?gold:0x42a9ec));
   }
   hist.instanceMatrix.needsUpdate=true;if(hist.instanceColor)hist.instanceColor.needsUpdate=true;
  }
  if(i===28||i===29){
   const sig=t=>2400*Math.exp(-t/2.65)+360*intensity(t);
   const loc=t=>add(R,[-.0195+t*.039/320,-.008+.00465*Math.log10(1+sig(t)),.0003]);
   pulse(loss,[...seq(0,s.gate,88,loc),...seq(s.upper,320,68,loc)],.000165);
   pulse(fwd,seq(s.gate,s.upper,430,loc),.000108);
   const marker=x=>seq(-.009,.009,117,y=>add(R,[-.0195+x*.039/320,y,.001]));
   pulse(clock,[...marker(s.gate),...marker(s.upper)],.000085);
   for(const accepted of [false,true]){
    const dots=s.samples.filter(q=>q.accept===accepted).map(q=>add(R,[-.0195+q.x*.039/320,-.006,.001]));
    pulse(accepted?down:up,dots,.000365);
   }
  }
  if(s.highlight>=0)pulse(clock,[origin(s.highlight,bins[s.highlight])],.00028);
  if(i>=32&&i<=37){
   const curve=z=>origin((z-F.open)/F.dt-.5,predicted(fit,z));
   pulse(clock,seq(F.open,F.close,613,curve),.000101);
   if(i===32||i===35)pulse(fwd,seq(0,F.n-1,196,j=>origin(j,F.background+fit.u*Math.exp(-binTime(j)/F.tau))),.000096);
   if(i===35||i===36)pulse(head,[curve(fit.period),curve(fit.period*2)],.00038);
  }
 }

 const labels=[
  ['H mode','H 模式',at(8)],['Isolated pulse','孤立脉冲',at(16)],['Front-end slit','前端光阑',at(28.97)],
  ['Si(111)','硅 (111)',G.h1.p],['Second reflection','第二次反射',G.h2.p],['HRM stages','单色器平台',at(38.63)],
  ['3.5 meV','3.5 meV',col.p],['Si(511)','硅 (511)',col.p],['Si(975)','硅 (975)',b1.p],['Inner channel','内层沟道',b2.p],
  ['Final reflection','末次反射',exit.p],['Selected band','选定带宽',at(40.015)],['Pt mirror','铂镜',mirror.p],['3 m focus','3 m 聚焦',at(44.66)],
  ['NRS1 · foil','NRS1 · 薄片',P],['⁵⁷Fe','铁-57',P],['I = 3/2','I = 3/2',P],['Quadrupole doublet','四极双线',P],
  ['Shared excitation','共同激发',P],['Prompt flash','瞬发闪光',P],['Delayed decay','延迟衰变',P],
  ['Phase difference','相位差',P],['Coherent sum','相干叠加',P],['Quantum beat','量子拍频',P],['Forward signal','前向信号',at(45.21)],
  ['Silicon APD','硅雪崩光电二极管',A],['Avalanche','雪崩倍增',at(face+.002)],['Event pulse','电脉冲',R],
  ['Time gate','时间门',R],['20–300 ns','20–300 ns',R],['Time tags','到达时刻',R],['2 ns bins','2 ns 分箱',R],
  ['Decay model','衰变模型',R],['Trial splitting','试探能级差',R],['Best fit','最优拟合',R],['Beat period','拍频周期',R],
  ['Energy interval','能级间隔',R],['BL35XU · NRS1','BL35XU · NRS1',R]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const o of streams){o.visible=false;o.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c]of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?(i>=23&&i<=25?.48*c:c):1;m.material.depthWrite=!open;
  }
  const off=i===5?.306:i===6?.306*(1-ease(s.t,0,.68)):0;
  exchange.position.z=off;
  for(let k=2;k<=5;k++)optics[k].position.z=off;
  detail.visible=i>=14&&i<=20&&s.distance<.002&&(i<16||i>=19);
  phasors.visible=i===21||i===22;
  levels.visible=i>=16&&i<=18;
  specimen.visible=!(detail.visible||phasors.visible||levels.visible||i===23);
  display.visible=i>=28;
  if(i<30){if(shown)bins.fill(0);shown=0;hist.count=0;hist.visible=false;}
  body.visible=i<15||i>=23&&i<27||i===37&&s.f>.58;
  if(!s)return;
  if(i<=14)transport(s);
  if(i>=14&&i<=23)atomic(s);
  if(i>=23&&i<=27)apdView(s);
  if(i>=28)timing(s);
 }
 update('',0,null);
 return {body,active,update,streams,head,up,down,beam,fwd,clock,residue,optics,assembly:exchange,park,station,device,display,hist,bins,levels,phasors,detail};
}
