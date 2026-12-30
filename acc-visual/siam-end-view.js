import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './siam-time.js';
import {SI as G,endStages,endPath,endPort as at,screen,sample,rays,traceRay,means,measure} from './siam-end.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x894fcd,ice=0x0cbce2,mint=0x10ac89,gold=0xffa820,red=0xe45355,blue=0x216abd;
const {X,Y,Z,D,H,O,M,P,S,C,p,q,end,pitch,normal,tangent}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('BL2.2 · dispersive XAS',endStages[0]),active=group('BL2.2 · spectrum and heat',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('BL2.2 · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function tube(name,i,lo,hi,r=.037,foot=false){
  const len=hi-lo,g=part(name,i,(lo+hi)/2);
  shell(g,r,len,steel,.123);
  for(const k of sides)flange(g,k*(len/2-.002),r+.004,navy,.0034);
  if(foot){
   post(g,.323,r*2.51,len*.75,-r-.026);
   lids.push(box(g,0,r+.009,0,r*1.63,.018,len,slate));
  }
  return g;
 }
 for(const [i,lo,hi]of [[1,1.94,2.06],[2,2.34,2.5],[3,3.26,3.34],[5,3.6,3.622],
  [5,3.838,3.934],[6,4.206,5.157],[7,5.443,6.62],[8,6.62,7.8],[8,7.8,8.757],[8,9.043,9.364]]){
  const g=tube('vacuum pipe',i,lo,hi);
  if(hi-lo>.5){post(g,.324,.162,.137,-.081);
   rod(g,0,-.123,.22,.024,.14,steel);rod(g,0,-.187,.22,.053,.046,teal);
   for(let n=0;n<4;n++)flange(g,-.23+n*.014,.041,silver,.004);}
  cut(g,i-1,i+1,.31);
 }
 const abs=tube('heat collector',1,1.7,1.94,.079,true);
 for(const k of sides){
  box(abs,k*.023,0,0,.031,.061,.098,brass);rod(abs,k*.046,0,0,.006,.165,ice,'z');
  rod(abs,k*.046,.058,.061,.006,.126,ice);
 }cut(abs,0,2);
 for(const [i,x,dx]of [[2,2.2,.0055],[7,5.3,.0094],[8,8.9,.0146]]){
  const g=tube(i===2?'front mask':'horizontal and vertical slit',i,x-.143,x+.143,.091,true);
  for(const k of sides){
   box(g,k*(.022+dx),0,-.014,.044,.052,.018,brass);
   box(g,0,k*.022,.014,.075,.039,.015,silver);
   rod(g,k*.081,0,-.014,.007,.073,steel,'x');rod(g,0,k*.078,.014,.007,.088,steel);
   if(i>2){box(g,k*.124,0,-.014,.022,.037,.042,teal);box(g,0,k*.125,.014,.037,.024,.042,teal);}
  }cut(g,i-1,i+1,.35);
 }
 const pump=tube('differential pumping tube',3,2.5,3.26,.033,true);
 for(const j of sides){
  const m=group('pumping stage',endStages[3],[j*.091,0,.16*j],X,pump);
  rod(m,0,0,-.035*j,.019,.089,slate,'z');rod(m,0,0,.031*j,.064,.074,teal,'z');
  for(let h=0;h<4;h++)flange(m,j*(.009+.011*h),.066,silver,.002);
 }cut(pump,2,4,.23);
 const bs=tube('open shutter',4,3.34,3.60,.09,true);
 for(const j of sides){box(bs,j*.067,0,0,.052,.073,.079,brass);rod(bs,j*.119,0,0,.011,.052,slate,'x');}
 cut(bs,3,5);
 const foil=tube('retractable water-cooled foil',5,3.622,3.838,.081,true);
 rod(foil,0,0,0,.024,.000025,silver,'z',glass(.32));
 flange(foil,0,.027,brass,.003);flange(foil,.002,.031,ice,.002);
 rod(foil,0,.075,0,.007,.088,slate);box(foil,0,.128,0,.036,.048,.034,teal);cut(foil,4,6);
 const bpm=tube('beam-position monitor',6,3.934,4.206,.087,true);
 for(const j of sides){
  box(bpm,0,j*.029,0,.051,.042,.0025,brass);rod(bpm,0,.067*j,0,.005,.059,steel);
 }cut(bpm,5,7);
 const mono=obj('energy-dispersive monochromator',9,M,Y);
 shell(mono,.334,.37,steel,.112);
 for(const k of sides)flange(mono,.185*k,.338,navy,.013);
 lids.push(rod(mono,0,0,.184,.33,.012,slate,'z'));
 rod(mono,0,0,-.136,.212,.052,slate,'z');rod(mono,0,0,-.099,.144,.023,teal,'z');
 for(const j of sides){
  rod(mono,j*.132,0,-.331,.041,.282,steel,'z');
  box(mono,j*.132,0,-.472,.141,.229,.023,navy);
 }
 cut(mono,8,14,.2);
 const bender=bases(obj('Si(111) bender',9,M),tangent,Y,normal),crystal=[];
 // A bent wafer cut into short elliptical facets normal to the Bragg bisector.
 function surface(x){
  if(Math.abs(x)<1e-11)return M;
  let z=x*.135;
  for(let j=0;j<6;j++){
   const t=traceRay(z);
   z*=x/(Math.abs(t.pos[0]-p)<1e-10?x:(t.pos[0]-p)*tangent[0]+t.pos[2]*tangent[2]);
  }
  return traceRay(z).pos;
 }
 for(let j=0;j<48;j++){
  const A=surface(-.125+.25*j/48),B=surface(-.125+.25*(j+1)/48);
  const d=unit(sub(B,A)),n=[-d[2],0,d[0]];
  const m=bases(obj('silicon wafer facet',10,mix(A,B,.5)),d,Y,n);
  box(m,0,0,-.00061,Math.hypot(...sub(B,A)),.025,.001,teal);crystal.push(m);
 }
 for(const j of sides){
  box(bender,j*.109,0,-.008,.016,.033,.014,brass);rod(bender,.107*j,0,-.028,.006,.032,steel,'z');
  box(bender,.098*j,0,-.049,.035,.021,.023,navy);
 }
 box(bender,0,0,-.064,.27,.029,.017,slate);rod(bender,0,0,-.03,.007,.047,brass,'z');
 cut(bender,8,13,.41);
 const arm=obj('2θ translation bench',13,move(M,D,1.4),D);
 box(arm,0,-.164,0,.168,.028,2.8,slate);
 for(const j of sides){
  rod(arm,j*.056,-.142,0,.009,2.78,silver,'z');
  rod(arm,0,-.303,.727*j,.031,.251,teal);box(arm,0,-.428,.727*j,.247,.029,.156,navy);
 }cut(arm,11,33,.29);
 for(const [lo,hi,r]of [[p+.334,C-.041,.028],[C+.041,end-.036,.024]]){
  const g=tube('beam path at reduced pressure',14,lo,hi,r);
  for(const k of sides)rod(g,0,0,k*((hi-lo)*.5-.001),.018,.0000075,brass,'z',glass(.12));cut(g,12,33,.21);
 }
 const cell=part('heated steel cell',14,C),heaters=[];
 for(const k of sides){
  box(cell,k*.011,0,0,.018,.060,.038,steel,glass(.32));
  box(cell,0,k*.016,0,.004,.028,.038,silver,glass(.34));
  rod(cell,0,0,k*.019,.002,.00006,brass,'z',glass(.23));
  flange(cell,k*.019,.0023,slate,.00037);
  for(let j=-1;j<=1;j++){
   heaters.push(rod(cell,k*.011,0,j*.011,.003175,.0508,brass));
   rod(cell,k*.011,.033,j*.011,.00121,.016,red);
  }
  const gas=group('port',endStages[14],[k*.024,.006,0],X,cell);
  rod(gas,0,0,0,.0021,.022,teal,'z');flange(gas,0,.0024,navy,.00062);
 }
 box(cell,0,-.036,0,.052,.011,.053,navy);
 for(let k=0;k<3;k++)box(cell,0,-.051-.012*k,0,.061+.012*k,.01,.062+.013*k,k%2?teal:steel);
 rod(cell,0,-.103,0,.017,.042,slate);rod(cell,0,-.127,0,.028,.014,teal);
 const pellet=rod(cell,0,0,0,.002,.00068,0xc1d6dd,'z',glass(.34));cut(cell,12,33,.315);
 const detector=bases(obj('S3904 linear detector',22,S),H,Y,mul(D,-1));
 box(detector,0,0,-.005,.038,.014,.008,navy);
 box(detector,0,0,-.00073,.032,.009,.00141,teal);
 box(detector,0,0,.00018,.026,.00255,.000032,mint,glass(.21));
 for(const j of sides){
  box(detector,j*.016,0,-.00026,.002,.008,.00061,silver);
  for(let k=0;k<21;k++)box(detector,(k-10)*.0016,j*.005,-.002,.0005,.004,.00031,brass);
  rod(detector,j*.013,-.063,-.008,.004,.114,steel);
 }cut(detector,20,33,.19);
 const board=bases(obj('detector traces',23,S,null,active),H,Y,mul(D,-1));
 const pixels=new TH.InstancedMesh(new TH.BoxGeometry(.000020,.0025,.000018),new TH.MeshBasicMaterial(),1024);
 board.add(pixels);
 const bars=new TH.InstancedMesh(new TH.BoxGeometry(.000022,1,.000012),new TH.MeshBasicMaterial(),1024);board.add(bars);
 bars.frustumCulled=false;
 const rawScale=22000,fullHeight=.0039;
 const matrix=new TH.Matrix4(),color=new TH.Color(),baseColor=new TH.Color(0x164161),peakColor=new TH.Color(0xfdb540);
 for(let j=0;j<1024;j++)pixels.setMatrixAt(j,matrix.makeTranslation(rays[j].x,0,.000031));
 let last=null,mode=-1;
 function paint(s){
  const k=s.i===25?0:s.i===26?1:2;
  if(k===mode&&s.result===last)return;
  mode=k;last=s.result;
  for(let j=0;j<1024;j++){
   const d=last.data[j],f=k===0?d.I0/rawScale:k===1?d.I/rawScale:d.absorbance/1.37;
   const intensity=clamp(f);
   pixels.setColorAt(j,color.lerpColors(baseColor,peakColor,clamp((k===0?d.I0:d.I)/(s.ms*110))));
   const h=fullHeight*intensity;
   bars.setMatrixAt(j,matrix.makeScale(1,h,1).setPosition(rays[j].x,.00163+h*.5,.00005));
   bars.setColorAt(j,color.setHex([blue,teal,0x00aca1][k]));
  }
  pixels.instanceColor.needsUpdate=bars.instanceColor.needsUpdate=bars.instanceMatrix.needsUpdate=true;
 }
 const network=bases(obj('TiO₆ coordination motifs',17,P,null,active),D,Y,H);network.scale.setScalar(.000001);
 const atoms=[],links=[],sphere=new TH.SphereGeometry(1,12,10);
 const mats=[0x2288b7,0xe45157].map(color=>new TH.MeshStandardMaterial({color,metalness:.16,roughness:.31}));
 function addAtom(p,i){
  const atom=new TH.Mesh(sphere,mats[i]);network.add(atom);atom.scale.setScalar(i?.42:.72);
  const n=atoms.length+1,offset=p.map((_,j)=>1.06*Math.sin(n*9.25+j*3.73));
  atoms.push({m:atom,p,i,offset});return atom;
 }
 for(const p of [[0,0,0],[2.1,2.1,0],[2.1,-2.1,0],[-2.1,2.1,0],[-2.1,-2.1,0]]){
  const Ti=addAtom(p,0);
  for(const j of [0,1,2])for(const k of sides){
   const o=p.map((x,l)=>x+(l===j?k*(l===2?2.23:2.1):0));
   const oxygen=atoms.find(q=>q.p.every((x,l)=>Math.abs(x-o[l])<.0001))?.m||addAtom(o,1);
   const m=group('Ti–O',endStages[18],[0,0,0],null,network);
   rod(m,0,0,0,.059,1,silver,'z');links.push([Ti,oxygen,m]);
  }
 }
 const zAxis=vector(Z),u=new TH.Vector3();
 function rearrange(w){
  network.visible=true;
  for(const {m,p,offset}of atoms)m.position.fromArray(move(p,offset,1-w));
  for(const [A,B,m]of links){
   m.position.lerpVectors(A.position,B.position,.5);u.subVectors(B.position,A.position);
   m.scale.z=u.length();m.quaternion.setFromUnitVectors(zAxis,u.normalize());
  }
 }
 const labels=[
 ['BL2.2','BL2.2',at(1)],['ABS','吸热器',at(1.82)],['Mask','前端光阑',at(2.2)],['Vacuum','差分抽气',at(2.88)],
 ['BS','光闸',at(3.47)],['Be','Be',at(3.73)],['BPM','位置监测',at(4.07)],['Slit 1','狭缝一',at(5.3)],
 ['Slit 2','狭缝二',at(8.9)],['EDM','弯晶',M],['Si (111)','Si (111)',M],['θ','θ',M],['R','R',M],['Focus','焦点',P],
 ['Heater','加热器',P],['TiO₂','TiO₂',P],['2 K/min','2 K/min',P],['TiO₆','TiO₆',P],['Anatase','锐钛矿',P],
 ['Ti K','Ti K',P],['I / I₀','I / I₀',P],['Dispersion','色散',at(C+.31)],['NMOS','NMOS',S],['p–n','p–n',S],
 ...['1024','I₀','μt','10 ×','A₁ · A₂ · A₃','C₁ · C₂ · C₃','Fit','T ↑','T ↓','TiO₂'].map(t=>[t,t==='Fit'?'拟合':t,S])];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 const beam=dots(330,gold,.91),lo=dots(303,red,.88),hi=dots(303,blue,.92),fan=dots(490,ice,.71),
  wave=dots(254,mint,.98),pin=dots(41,gold,1,20),spark=dots(215,violet,.97,19),
  measured=dots(240,red,.96,20),fit=dots(256,blue,.96,20);
 function optical({i,s,t,distance,channel}){
  const R=clamp(distance*.002,.00014,.0045),a=Math.max(1,s-distance*.48),b=Math.min(C,s+distance*.5);
  function path(ray,n){
   if(a<p&&b>p)return [...seq(a,p,n,ray.at),...seq(p,b,n,ray.at)];
   return seq(a,b,n,ray.at);
  }
  pulse(beam,path(traceRay(0),139),R);
  pulse(hi,path(rays[0],141),R*.74);pulse(lo,path(rays[1023],141),R*.74);
  pulse(pin,series(5,(u,j)=>rays[44+230*j].at(lerp(a,b,frac(1.8*t+j*.06)))),R*2.81);
  if([1,2,7,8].includes(i)){
   const x=({1:1.82,2:2.2,7:5.3,8:8.9})[i];
   if(x>a)pulse(spark,sides.flatMap(k=>seq(a,x-.015,82,y=>[y,0,k*y*(i===1?.007:i===2?.004:i===7?.0024:.00197)])),R*.88);
  }
  if(i===3){
   const pts=series(148,(u,j)=>{const k=j%2?1:-1;return [2.88+.16*k,.017*Math.sin(74*j),-k*.114*frac(u+t*2)];});
   pulse(fan,pts,R*1.17);
  }
  if(i===5&&a<3.73)pulse(spark,seq(a,3.73,107,(x,j)=>[x,.006*Math.sin(j*.799),.003]),R*.79);
  if(i===6)pulse(wave,series(86,(u,j)=>[4.07+.006*Math.sin(2.7*j),.016*(j%2?1:-1)*frac(u+1.6*t),0]),R*.76);
  if(i>=9){
   const bundle=[];
   for(let j=1;j<6;j++)bundle.push(...path(rays[170*j],42));
   pulse(fan,bundle,R*.62);
   if(i===11){const selected=rays[channel];pulse(wave,path(selected,117),R*1.38);pulse(pin,[selected.pos],R*4.76);}
   if(i===12)pulse(spark,[rays[0].pos,M,rays.at(-1).pos],R*2.39);
  }
 }
 function inSitu(s){
  const {i,t,distance,crystalline:w}=s,r=distance*.00237;
  const close=distance<.00022;
  if(close){
   rearrange(w);
   if(i===19||i===20){
    // State and vacancy markers, not a classical electron orbit.
    const t=i===19?s.f:1,f=ease(t,0,.47),g=ease(t,.47,.71);
    const start=sample(.42e-6,.23e-6,.51e-6);
    if(f<1)pulse(beam,seq(-2.6e-6,0,116,v=>move(start,D,v*(1-f)-6.21e-6*(1-f))),r*2.86);
    pulse(spark,[sample((.42+1.03*g)*1e-6,(.23+1.22*g)*1e-6,(.51+.79*g)*1e-6)],.00000034);
    if(g>.015)pulse(pin,seq(0,TAU,35,q=>sample((.42+.327*Math.cos(q))*1e-6,(.23+.327*Math.sin(q))*1e-6,.51e-6)),.000000088);
   }
   return;
  }
  const A=Math.max(p,C-.46*distance),B=Math.min(end,C+.46*distance);
  pulse(beam,seq(A,i===20?C:B,195,at),r);
  if(i===20){
   // Three distinct ray bundles traverse the same focal plane.
   for(const [j,stream] of [hi,wave,lo].entries()){
    const bin=[0,s.channel,1023][j],row=s.result.data[bin];
    const packet=[],source=rays[bin],n=96,passed=Math.round(n*Math.exp(-row.absorbance));
    for(let m=0;m<n;m++){
     const r0=frac(m*.618+2.5*t);
     packet.push(source.at(lerp(A,C,r0)));
     if((53*m)%n<passed)packet.push(source.at(lerp(C,B,r0)));
    }
    pulse(stream,packet,r*1.25);
   }
  }
  if(i===15||i===16){
   pulse(hi,series(126,t=>sample(-.0004,.001*Math.cos(t*TAU),.0005*Math.sin(t*TAU))),r);
   if(i===16)pulse(lo,series(183,(u,j)=>sample(.011*((j%3)-1),.019*Math.sin(j*.78),(j%2?1:-1)*.011*(1-frac(u+t)))),r*1.27);
  }
 }
 function spread({i,s,t,distance}){
  const r=distance*.00219,A=Math.max(C,s-.47*distance),B=Math.min(end,s+.49*distance);
  pulse(beam,seq(A,B,140,at),r);
  pulse(lo,seq(A,B,166,rays.at(-1).at),r);pulse(hi,seq(A,B,166,rays[0].at),r);
  pulse(fan,series(462,(u,j)=>rays[112*(j%10)].at(lerp(A,B,frac(u+t)))),r*.85);
  if(i===22)pulse(pin,series(23,(u,j)=>rays[j*46].at(end)),r*2.13);
 }
 // Plot the same physical channels on a single, fixed scale. Both
 // positions below are computed live from the detector response.
 const blank=dots(540,blue,.96,19),logSignal=dots(540,gold,.97,18),before=dots(232,gold,.98,20);
 blank.name='BL2.2 · blank';logSignal.name='BL2.2 · logarithm';before.name='BL2.2 · cold reference';
 const atPixel=(j,y)=>move(screen(rays[j].x),Y,y);
 const amps=(j,I)=>atPixel(j,.00163+I*fullHeight/rawScale);
 const attenuation=(j,d)=>atPixel(j,-.00163-d.absorbance*fullHeight/1.37);
 function display(s){
  const {i,t,channel,result}=s;
  board.visible=true;paint(s);bars.visible=i>=25;
  if(i===23){
   pulse(spark,series(166,(u,j)=>move(screen(pitch*((j%9)-4.5)),Y,.000103*frac(u+t*3))),.00000187);
  }
  if(i===25||i===26){
   const d=s.data,src=amps(channel,d.I0),target=amps(channel,d.I);
   pulse(pin,[src],.000148);
   if(i===26){
    const j=series(513,u=>Math.round(u*1023));
    pulse(blank,j.map(k=>amps(k,result.data[k].I0)),.000052);
    pulse(logSignal,j.filter(k=>k<=channel).map(k=>attenuation(k,result.data[k])),.000049);
    const lower=attenuation(channel,d);
    pulse(pin,[src,target,lower],.00014);
    pulse(spark,seq(0,1,107,v=>mix(target,src,v)),.000047);
    pulse(wave,seq(0,1,56,v=>mix(target,lower,v)),.000039);
   }
  }
  if(i===24||i===28||i===29){
   const x=rays[channel].x;
   pulse(pin,[move(screen(x),Y,.00152)],.000175);
   pulse(spark,seq(-.00125,.00125,93,y=>move(screen(x),Y,y)),.000066);
  }
  if(i>=28){
   const position=(x,y)=>move(screen(x),Y,.00163+y*.0039/1.37);
   const bins=series(222,u=>Math.round(382+u*304));
   pulse(measured,bins.map(k=>position(rays[k].x,result.data[k].absorbance)),.000042);
   if(i===33){
    const cold=measure(0).data;
    pulse(before,bins.map(k=>position(rays[k].x,cold[k].absorbance)),.000041);
   }
   if(i>=30){
    pulse(fit,bins.map(k=>position(rays[k].x,means(rays[k].E,result.weights))),.000038);
    for(const [j,c]of [beam,wave,spark].entries()){
     const w=result.weights[j];
     if(w>.0001)pulse(c,seq(-.011,-.011+.022*w,202,x=>move(screen(x),Y,-.00235-.0011*j)),.000121);
    }
   }
  }
 }
 function update(stage,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c]of cuts){
   const open=i>=a&&i<=b;m.material.opacity=open?c:1;m.material.transparent=open;m.material.depthWrite=!open;
  }
  board.visible=network.visible=false;
  pellet.visible=!s||s.distance>=.00022;
  body.visible=!(i>=17&&i<=20&&s.distance<.00022);
  const heat=clamp(((s?.temp??293)-293)/430);
  for(const m of heaters)m.material.emissive.setRGB(heat*.96,heat*.113,.005);
  if(!s)return;
  if(i<=13)optical(s);
  if(i>=14&&i<=20)inSitu(s);
  if(i===21||i===22)spread(s);
  if(i>=23)display(s);
 }
 update('',0,null);
 return {body,active,update,board,network,crystal,diodes:pixels,heaters,cell,foil,bars,mono,streams};
}

