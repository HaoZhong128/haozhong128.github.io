import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './sirius-time.js';
import {SR as G,endStages,endPath,endPort as at,disperser,spot,reconstruct,rgb,site,truth,joint,apertureWidth,correctedStep,xRefs,oRefs} from './sirius-end.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x854fc9,ice=0x00b9d9,tb=0x11b858,eu=0xff722b,gold=0xffb626,red=0xd93663,blue=0x1f71c4;
const {X,Y,Z,D,H,V,P,C,a,b,slit,v,h,mirrors,crystals,sampleNormal:N,sampleAxis:T,optic,face,collector,grate,disp,sensor,axis}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('CARNAÚBA · TARUMÃ',endStages[0]),active=group('CARNAÚBA · XRF and visible light',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('TARUMÃ · '+name,endStages[i],p,d,g);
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
   }cut(g,0,15,.26);
  }
 }

 for(const q of [[10,17.45,0],[17.95,23.74,1],[24.06,26.8,2],[28,53.72,4],[54.88,129.52,7],
   [130.48,133.444,11],[133.636,133.979,12],[134.739,C-.13,15,.015]])pipe(...q);
 function tank(name,i,s,len,r){
  const g=part(name,i,s);
  shell(g,r,len,steel,.118);post(g,.437,r*2.35,len*.688,-r-.031);
  for(const j of sides)flange(g,j*len*.5,r+.007,navy,.005);
  lids.push(box(g,0,r+.008,0,r*1.62,.016,len,slate));return g;
 }
 const fe=tank('source monitor',1,17.7,.50,.089);
 for(const j of sides){
  box(fe,0,j*.026,0,.057,.044,.007,brass);rod(fe,0,j*.089,0,.009,.091,silver);
  box(fe,j*.033,0,.088,.047,.055,.007,teal);
 }cut(fe,0,2);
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
 const primary=aperture('white-beam aperture',2,23.9,.0032,.0014,.32,.095);
 const secondary=aperture('secondary source aperture',5,slit,.000036,.001,.235,.091);
 const guard=aperture('KB entrance',12,133.54,.00034,.00047,.192,.074);
 cut(tank('first mirror chamber',3,a.s,1.2,.137),2,4);
 cut(tank('MH2 chamber',6,b.s,.544,.136),5,7);
 cut(tank('TARUMÃ mirror vessel',13,134.359,.76,.121),12,15);
 const mono=obj('four reflections in silicon',8,at(130),X);
 box(mono,0,-.116,0,.35,.031,.93,navy);post(mono,.39,.254,.815,-.153);
 for(const j of sides){
  box(mono,j*.166,0,0,.014,.239,.94,steel,glass(.17));
  rod(mono,j*.115,-.072,0,.012,.897,ice,'z');
  rod(mono,0,-.076,j*.134,.101,.035,slate);
  rod(mono,0,-.053,j*.134,.067,.012,teal);
 }
 lids.push(box(mono,0,.128,0,.352,.022,.946,slate));cut(mono,7,12);
 const optics=mirrors.map(({id,s,p,t,n,b},j)=>{
  const chapter=[3,6,9,9,10,10,13,14][j],g=bases(obj(id,chapter,p),t,n,b);
  if(j>=2&&j<=5){
   box(g,0,-.0035,0,.027,.007,.026,teal);
   for(const k of sides)rod(g,.008*k,-.0101,0,.002,.031,brass,'z');
   box(g,0,-.0139,0,.028,.004,.031,steel);
  }else{
   const L=j===0?.91:j===1?.334:.21,w=j<2?.066:.032;
   box(g,0,-.00063,0,L,.00126,w,silver);box(g,0,-.01764,0,L,.03276,w,slate);
   if(j<2)for(const k of sides)box(g,0,-.00066,k*.021,L,.00128,.018,k>0?teal:0x627e99);
   for(const k of sides){
    box(g,.31*L*k,-.041,0,.049,.013,w*1.27,teal);
    rod(g,.31*L*k,-.067,0,.009,.039,steel);
    for(let h=0;h<3;h++)rod(g,.31*L*k,-.067+h*.008,0,.015,.004,brass);
   }
  }
  cut(g,chapter-1,chapter+1,.30);return g;
 });
 for(const [j,m] of [crystals[0],crystals[2]].entries()){
  const g=bases(obj('channel-cut silicon bridge',9+j,mix(m.p,crystals[j*2+1].p,.5)),m.t,m.n,m.b);
  box(g,0,0,.016,.061,.026,.006,teal);cut(g,8,11);
 }
 const stage=bases(obj('XYZ piezo inside the dark enclosure',15,P),T,V,N);
 box(stage,0,-.151,0,.236,.027,.193,navy);post(stage,.363,.179,.139,-.194);
 for(let j=0;j<3;j++){
  const g=group('piezo drive',endStages[15],[0,-.119+.029*j,0],null,stage);
  g.rotation.y=j%2*Math.PI/2;
  box(g,0,0,0,.137,.017,.085,j%2?slate:teal);
  for(const k of sides)rod(g,0,.012,k*.033,.004,.162,silver,'x');
 }
 rod(stage,0,-.03,0,.013,.042,slate);box(stage,0,-.009,0,.035,.009,.027,navy);
 box(stage,0,0,-.00032,.016,.016,.00053,0x84adbb,glass(.43));cut(stage,13,37,.11);
 const boxroom=bases(obj('light-tight cover',15,P),D,V,H);
 for(const j of sides)box(boxroom,.19*j,0,0,.008,.366,.431,navy,glass(.082));
 lids.push(box(boxroom,0,.183,0,.388,.012,.431,slate));
 lids.push(box(boxroom,0,0,.216,.38,.367,.008,slate));
 const sdd=obj('Vortex four-element detector',20,move(P,H,.084),H);
 shell(sdd,.025,.091,silver,.165);post(sdd,.12,.056,.087,-.051);
 for(const j of sides){
  flange(sdd,j*.044,.026,navy,.002);
  for(const k of sides){
   rod(sdd,j*.0068,k*.0068,-.031,.00628,.00043,teal,'z');
   rod(sdd,j*.0068,k*.0068,-.025,.00606,.006,steel,'z');
   rod(sdd,j*.0068,k*.0068,-.017,.0011,.015,brass,'z');
  }
 }
 rod(sdd,0,0,-.042,.019,.0005,ice,'z',glass(.18));
 rod(sdd,0,0,.012,.019,.032,slate,'z');
 for(let j=0;j<5;j++)flange(sdd,.014+.005*j,.024,teal,.0013);
 cut(sdd,13,37,.16);
 const lens=obj('visible collection optics',25,collector,optic);
 shell(lens,.012,.032,slate,.165);
 for(const j of sides){
  flange(lens,.013*j,.0126,teal,.0013);
  rod(lens,0,0,.012*j,.0108,.0021,ice,'z',glass(.21));
 }
 rod(lens,0,0,.033,.0046,.031,silver,'z',glass(.24));cut(lens,13,37,.23);
 const up=cross(T,optic);
 const spect=bases(obj('optical spectrometer section',26,grate),T,up,mul(optic,-1));
 box(spect,.012,-.018,.029,.069,.005,.091,navy);
 for(const j of sides){
  box(spect,.012+j*.033,0,.029,.003,.032,.091,slate,glass(.14));
  box(spect,j*.0046,0,.042,.0087,.014,.0012,brass);
 }
 box(spect,0,0,-.001,.025,.016,.002,steel);
 for(let k=-12;k<=12;k++)box(spect,.00089*k,0,.00019,.00026,.016,.00025,teal);
 cut(spect,13,37,.19);
 const camera=bases(obj('wavelength array',27,sensor),disp,up,axis);
 box(camera,0,0,.0014,.032,.012,.0027,navy);
 for(let k=0;k<31;k++)box(camera,(k-15)*.0008,0,.00021,.00071,.006,.00029,silver);
 cut(camera,13,37,.26);
 const fine=bases(obj('grain edge and raster',16,P,null,active),T,V,N);
 fine.scale.setScalar(1e-6);
 const plate=group('polycrystalline substrate',endStages[16],[0,0,0],null,fine);
 box(plate,0,0,-3.35,96,82,6,slate,glass(.32));
 const grain=new TH.Shape();
 grain.moveTo(-35,-29);
 for(let j=-29;j<=30;j++)grain.lineTo(15-.42*j-.016*(j+10)**2,j);
 grain.lineTo(-35,30);grain.closePath();
 const sample=new TH.Mesh(new TH.ExtrudeGeometry(grain,{steps:1,depth:.67,bevelEnabled:false}),new TH.MeshStandardMaterial({color:0x83b4c2,roughness:.32,metalness:.19,...glass(.61)}));
 sample.position.z=-.67;plate.add(sample);
 const doped=[[],[]];
 for(let j=0;j<254;j++){
  const x=30*Math.sin(j*13.717)*.96-1.8,y=27.9*Math.cos(j*4.35);
  if(truth(x,y).mask>.25)doped[j%2].push([x,y,.11]);
 }
 for(let j=0;j<2;j++){
  const m=new TH.InstancedMesh(new TH.SphereGeometry(.306,8,6),new TH.MeshBasicMaterial({color:j?tb:eu}),doped[j].length);
  doped[j].forEach((q,k)=>m.setMatrixAt(k,new TH.Matrix4().makeTranslation(...q)));
  plate.add(m);
 }
 const board=group('fitted maps',endStages[28],[0,0,.16],null,fine);
 const tiles=new TH.InstancedMesh(new TH.BoxGeometry(1.963,1.963,.051),new TH.MeshBasicMaterial(),625);
 board.add(tiles);tiles.frustumCulled=false;
 const matrix=new TH.Matrix4(),color=new TH.Color();
 for(let j=0;j<625;j++){const {x,y}=site(j);tiles.setMatrixAt(j,matrix.makeTranslation(x,y,0));}
 let last=-1;
 function paint(s){
  board.visible=true;tiles.count=s.i===28?s.j+1:625;
  if(last===s.i&&s.i!==34)return;
  for(let k=0;k<625;k++){
   const index=site(k).index,q=reconstruct()[index],c=s.i===34?joint(q,s.blend):rgb(q,s.i);tiles.setColorAt(k,color.setRGB(...c));
  }
  tiles.instanceColor.needsUpdate=true;last=s.i;
 }
 const ion=bases(obj('rare-earth site',18,P,null,active),T,V,N);
 ion.scale.setScalar(1e-6);
 const ball=(g,p,r,c)=>{
  const m=new TH.Mesh(new TH.SphereGeometry(r,13,11),new TH.MeshStandardMaterial({color:c,roughness:.35,metalness:.23}));
  g.add(m);m.position.fromArray(p);return m;
 };
 const dopant=ball(ion,[0,0,0],.397,eu);
 for(let j=0;j<8;j++){
  const q=TAU*j/8;ball(ion,[2.67*Math.cos(q),2.24*Math.sin(q),(j%2?1:-1)*.73],.215,0x67899f);
 }
 for(const [r,c]of [[.81,blue],[1.33,ice],[1.91,violet]]){
  trace(ion,series(72,t=>[r*Math.cos(t*TAU),r*Math.sin(t*TAU),.05]),c,.82);
 }
 const labels=[
 ['VPU','VPU',at(7)],['Monitor','监视器',at(17.7)],['Aperture','光阑',at(23.9)],['MH1','MH1',a.p],
 ['Secondary image','次级像',at(46)],['SSA','次级光源光阑',at(slit)],['MH2','MH2',b.p],['CARNAÚBA','CARNAÚBA',at(88)],
 ['4CM','四反射单色器',at(130)],['Si (111)','Si (111)',crystals[0].p],['Si (111)','Si (111)',crystals[2].p],
 ['ΔE','ΔE',at(130.4)],['KB','KB',at(133.54)],['VFM','VFM',v.p],['HFM','HFM',h.p],
 ['TARUMÃ','TARUMÃ',P],['YAGG','石榴石',P],['10 keV','10 keV',P],['L₃','L₃',P],['Lα','Lα',P],
 ['SDD','SDD',face],['XRF','XRF',face],['e⁻ + h⁺','e⁻ + h⁺',P],['Eu³⁺','Eu³⁺',P],['Tb³⁺','Tb³⁺',P],
 ['XEOL','XEOL',collector],['Grating','光栅',grate],['λ','λ',sensor],
 ...['25 × 25','(x,y,E)','I₀','Eu + Tb','XRF','XEOL','XRF × XEOL','XEOL / XRF','y = 4 µm','YAGG'].map(x=>[x,x,P])];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 const beam=dots(535,gold,.93),fan=dots(431,ice,.82),clip=dots(213,red,.91),light=dots(380,eu,.97,18),
  green=dots(386,tb,.97,17),heads=dots(46,gold,1,21),ions=dots(171,blue,.94,20),
  fluorescence=dots(329,violet,.93),holes=dots(116,red,.98,22),cursor=dots(403,0x19375d,1,17);
 function transport({i,s,t,distance,transmission}){
  const r=clamp(distance*.00325,.00011,.087),lo=Math.max(4,s-distance*.47),hi=Math.min(C,s+.47*distance);
  const points=seq(lo,hi,265,at);pulse(beam,points,i===11?r*(.18+.82*transmission):r);
  pulse(heads,series(11,u=>at(clamp(s-.079*distance*(1-u),lo,hi))),2.73*r);
  if(i===1||i===2||i===5||i===12){
   const stop=i===1?17.7:i===2?23.9:i===5?54:133.54;
   if(stop>lo)pulse(clip,sides.flatMap(k=>seq(lo,stop-.011,98,x=>move(at(x),Z,k*(i===5?.0017:i===12?.0018:.009)))),r*.71);
  }
  if(i===11){
   const n=Math.max(2,Math.round(350*transmission));
   pulse(fan,seq(lo,hi,n,at),r*1.16);
   const c=crystals[3];
   if(transmission<1)pulse(clip,seq(0,.11,Math.max(2,Math.round(170*(1-transmission))),z=>move(c.p,c.d,z)),r*.81);
   return;
  }
  if(i<=6||i>=12){
   const w=x=>i<=6?x<a.s?.0001*x:x<54?lerp(.00274,.000027,(x-a.s)/(54-a.s)):.000027+(x-54)*.00015:
    .00037*apertureWidth(C-x,i===13?.8:.5)+.000000062;
   const d=i===13?Y:Z;
   // The 54 m source is too narrow to resolve across a drift. Expand the fan about the central ray.
   const fanScale=i===4?Math.max(1,23*distance):1;
   pulse(fan,sides.flatMap(k=>seq(lo,hi,196,x=>move(at(x),d,k*w(x)*fanScale))),r*.61);
  }
  if(i>=8&&i<=11){
   const m=i<=9?crystals[0]:crystals[2];
   pulse(clip,seq(0,.086,113,z=>move(m.p,m.d,z)),.00039);
   pulse(fan,seq(crystals[0].s,crystals[3].s,251,at),.00034);
  }
 }
 function micro(s){
  const {i,t,distance}=s,r=distance*.00272;
  const loc=(x,y,z=0)=>spot(x,y,z);
  if(i===15||i===16||i===17){
   const len=.431*distance;
   pulse(beam,seq(-len,0,171,x=>move(P,D,x)),r);
   pulse(heads,[move(P,D,-len*(1-t))],3.41*r);
   if(i===17)pulse(fan,series(140,q=>loc(.38*Math.cos(q*TAU),.38*Math.sin(q*TAU),.2)),.000000047);
  }
  if(!ion.visible)return;
  dopant.material.color.setHex(i===24?tb:eu);
  if(i===18){
   const u=ease(s.f,.37,.77),k=ease(s.f,.08,.37);
   if(s.f<.38)pulse(beam,seq(-3.4*(1-k)-1.8,-3.4*(1-k),103,x=>loc(x-.81,0,.38)),.000000064);
   pulse(ions,[loc(-.81-u*2.1,u*1.7,.41)],.00000015);
   if(u>.18)pulse(holes,[loc(-.81,0,.41)],.000000149);
  }
  if(i===19){
   const w=ease(s.f,.02,.26);
   pulse(ions,[loc(-.81*w,-1.33*(1-w),.41)],.000000152);
   pulse(holes,[w<.51?loc(-.81,0,.41):loc(0,-1.33,.41)],.000000123);
  }
  if(i===22){
   const k=ease(s.f,.49,.99);
   pulse(ions,series(14,(u,j)=>loc(Math.cos(j*4.31)*(1-k)*2,Math.sin(j*4.31)*(1-k)*2,.45)),.000000099);
   pulse(holes,series(14,(u,j)=>loc(Math.cos(j*2.4)*(1-k)*1.74,Math.sin(j*2.4)*(1-k)*1.74,.45)),.000000081);
  }
  if(i===23||i===24){
   const u=ease(t,.05,.58),r=i===23?light:green;
   pulse(ions,[loc(0,1.91-u*1.1,.34)],.000000169);
   const d=s.nm/1000;
   pulse(r,seq(0,3.74*u,141,x=>loc(.27*Math.sin(TAU*x/d-2*t*TAU),.81+x,.43)),.000000065);
  }
 }
 function collect(s){
  const {t,i,distance}=s,r=distance*.00415;
  const pane=move(move(face,D,-.0068),V,.0068);
  if(i===19&&s.f>.24||i===20){
    const w=i===19?ease(s.f,.48,.94):1;
    pulse(fluorescence,seq(0,w,211,x=>mix(P,move(pane,D,.0027),x)),r*1.15);
    if(i===19)pulse(heads,[mix(P,move(pane,D,.0027),w)],r*3.65);
  }
  if(i===20){
   const arr=series(99,(u,j)=>{
    const r=.00059*Math.sqrt(u)*(1-.91*t),z=(1-t)*.0027;
    return move(move(pane,D,z+r*Math.cos(2.4*j)),V,r*Math.sin(2.4*j));
   });
   pulse(ions,arr,r*1.39);
  }
  if(i===21){
   if(distance>.001){
    const endpoints=sides.flatMap(a=>sides.map(b=>move(move(face,D,a*.0068),V,b*.0068)));
    pulse(fluorescence,endpoints.flatMap(p=>seq(0,1,74,x=>mix(P,p,x))),r*.68);
    pulse(heads,series(16,(u,j)=>mix(P,endpoints[j%4],frac(4*t+j*.188))),r*1.88);
   }
  }
  if(i>=25&&i<=27){
   const len=i===25?.034*t:i===26?.034+.083*ease(t,0,.7):.117;
   const markers=[];
   for(const [nm,m,j]of [[595,light,1],[545,green,-1]]){
    const end=disperser(nm).p;
    const rays=seq(0,len,177,x=>move(move(P,optic,x),T,.0047*j*Math.sin(Math.min(x/.072,1)*Math.PI)));
    const q=i===26?ease(t,.7,1):i===27?1:0;
    if(q>0)rays.push(...seq(0,q,148,x=>mix(grate,end,x)));
    markers.push(rays.at(-1));pulse(m,rays,r*.91);
   }
   pulse(heads,markers,r*2.41);
   if(i===27)pulse(clip,seq(0,1,166,x=>mix(grate,disperser(s.nm).p,x)),r*.76);
  }
 }
 function scan(s){
  const {i,j,x,y}=s;
  if(i===28){
   pulse(beam,seq(-29e-6,0,155,q=>move(P,D,q)),.000000237);
   pulse(heads,[P],.00000072);
   pulse(light,seq(0,.000022,97,q=>move(P,optic,q)),.00000014);
   return;
  }
  const moveY=i===36?4:y;
  const pts=[];
  for(const j of sides){
   pts.push(...seq(-1.35,1.35,37,t=>spot(x+1.35*j,moveY+t,.44)));
   pts.push(...seq(-1.35,1.35,37,t=>spot(x+t,moveY+1.35*j,.44)));
  }
  if(i===36)pts.push(...seq(-25,25,201,t=>spot(t,4,.39)));
  pulse(cursor,pts,.00000017);
  if(i>=29&&i<=31){
   const trace=(m,data,fn,z)=>pulse(m,data.raw.map((q,k)=>spot(48*k/(data.raw.length-1)-24,26+6*fn(k),z)),.000000184);
   if(i===29){
    trace(light,s.xr,k=>s.xr.corrected[k],1);
    trace(green,s.op,k=>s.op.corrected[k],1.25);
    pulse(heads,[spot(48*s.t-24,26+6*s.xr.corrected[s.k],1.5),spot(48*s.t-24,26+6*s.op.corrected[Math.round(138*s.t)],1.5)],.00000056);
   }else if(i===30){
    trace(light,s.xr,k=>s.xr.raw[k]/1480,1);
    trace(green,s.xr,k=>correctedStep(s.xr,k,s.t),1.25);
   }else{
    const data=s.opticFit?s.op:s.xr,refs=s.opticFit?oRefs:xRefs;
    trace(light,data,k=>data.weights[0]*refs[k][0],1.1);
    trace(green,data,k=>data.weights[1]*refs[k][1],1.36);
   }
  }
 }
 function update(stageId,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.opacity=open?c:1;m.material.transparent=open;m.material.depthWrite=!open;
  }
  board.visible=ion.visible=fine.visible=false;
  body.visible=!(s&&i>=16&&s.distance<.0025);
  if(!s){fine.position.fromArray(P);tiles.count=0;plate.visible=true;return;}
  ion.visible=s.distance<.000023&&i>=17&&i<=25;
  fine.visible=s.distance<.0025&&i>=16&&!ion.visible;
  if(i===28){
   const j=Math.min(624,f*625),u=site(Math.floor(j)),v=site(Math.min(624,Math.floor(j)+1));
   fine.position.fromArray(spot(-lerp(u.x,v.x,frac(j)),-lerp(u.y,v.y,frac(j))));
  }else if(i===29){const w=1-ease(f,0,.38);fine.position.fromArray(spot(-24*w,24*w));}
  else if(i===27){const w=ease(f,.69,1);fine.position.fromArray(spot(24*w,-24*w));}
  else fine.position.fromArray(P);
  if(i<=14)transport(s);
  if(i>=15&&i<=25)micro(s);
  if(i>=19&&i<=27)collect(s);
  if(i>=28){plate.visible=i===28;paint(s);scan(s);}else plate.visible=true;
 }
 update('',0,null);
 return {active,body,update,optics,crystals,stage,fine,board,plate,heads,ions,green,light,tiles,sdd,camera,streams,ion,spect};
}
