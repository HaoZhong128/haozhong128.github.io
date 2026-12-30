import {tools,colors,series,sides} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './pf-time.js';
import {PF as G,endStages,endPath,endPort as at,reference,idx,offset,measure,temperature,readAt,signalAt,heat,voxel,projectionBasis,localPhase} from './pf-end.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x8052ca,ice=0x16bfdc,mint=0x00aa92,gold=0xffac24,red=0xe35356,blue=0x196ec3;
const {X,Y,Z,D,V,H,theta,S,M1,M2,A,sample,ref,screen,feedback,start,end,rejoin,n,rows,a,b,asym,normal,bisector}=G;
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const move=(p,d,l)=>add(p,mul(d,l));
const seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const arrow=x=>unit(add(mul(X,Math.cos(x)),mul(Z,Math.sin(x))));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('BL-14C · two-crystal interferometer',endStages[0]),active=group('BL-14C · beam and measurement',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('BL-14C · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const rims=[],streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,opacity=.3){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,opacity]);});}
 function tube(a,b,i,r=.039){
  const n=Math.ceil((b-a)/3.24);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n);
   const L=hi-lo,g=part('beam transport',i,(lo+hi)/2);
   shell(g,r,L,steel,.12);
   for(const k of sides)rims.push(flange(g,k*(L/2-.004),r+.006,slate,.004));
   if(L>.9){
    rims.push(flange(g,0,r+.005,teal,.004));post(g,.395,.193,.14,-r-.026);
    if(j%2===0){
     rod(g,0,-.101,.215,.032,.13,steel);rod(g,0,-.187,.215,.048,.082,teal);
     for(let h=0;h<3;h++)rod(g,0,-.087-.018*h,.215,.04,.009,silver);
    }
   }
  }
 }
 for(const row of [[10,33.99,0],[34.31,34.73,1],[35.71,36.07,3],[36.39,36.63,4]])tube(...row);
 function tank(name,i,c,L,r){
  const g=part(name,i,c);
  shell(g,r,L,steel,.16);post(g,.37,r*2.1,L*.73,-r-.026);
  for(const k of sides)rims.push(flange(g,k*L/2,r+.002,navy,.005));
  lids.push(box(g,0,r+.007,0,1.73*r,.018,L,slate));return g;
 }
 const slitBoxes=[];
 for(const [c,i]of [[34.15,1],[36.23,4]]){
  const g=tank('Fan aperture',i,c,.32,.109);
  for(const k of sides){
   box(g,.019*k,0,0,.029,.071,.009,brass);
   box(g,0,.037*k,.012,.067,.033,.007,steel);
   rod(g,.073*k,0,0,.008,.082,silver,'x');
   rod(g,0,.086*k,0,.008,.073,silver);
   slitBoxes.push(box(g,.121*k,0,0,.025,.032,.033,teal));
   box(g,0,.139*k,0,.032,.033,.03,teal);
  }cut(g,i-1,i+1,.38);
 }
 const mono=obj('Fixed-exit DCM',2,at(35.05+.1355),X);
 // The DCM bends in the horizontal plane. Mount this cover along the incoming axis.
 box(mono,0,-.106,0,.36,.026,.958,navy);
 lids.push(box(mono,0,.109,0,.36,.015,.958,slate));
 for(const k of sides){
  box(mono,k*.171,0,0,.009,.217,.97,steel,glass(.14));
  rod(mono,k*.126,-.265,0,.027,.29,teal);
 }
 const optics=[];
 for(const [j,p] of [a,b,asym].entries()){
  const gut=j===1?-1:1;
  // The asymmetrically cut surface is closer to grazing incidence.
  const d=j===2?arrow(theta*.4):bisector,N=mul([-d[2],0,d[0]],gut);
  const g=bases(obj(j===2?'Asymmetric Si (220)':'Si (220)',[2,3,6][j],p),cross(N,d),N,d);
  const L=[.1,.28,.20][j];
  box(g,0,-.006031,0,.06,.012,L,slate);
  box(g,0,-.000017,0,.059,.000022,L,0x49bccc);
  for(const k of sides){
   box(g,.019*k,-.017,0,.014,.011,L*.97,brass);
   rod(g,.019*k,-.024,0,.0045,L*.96,silver,'z');
  }
  box(g,0,-.032,0,.072,.01,L*.84,navy);cut(g,[1,2,5][j],[3,4,7][j],.5);
  optics.push(g);
 }
 const shutter=tank('DSS',4,36.76,.26,.168);
 for(const k of sides)box(shutter,0,.092*k,0,.16,.122,.158,brass);
 cut(shutter,3,5,.41);
 const bench=part('C1 · optical bench',5,38.512);
 box(bench,0,-.144,0,.86,.076,2.91,slate);
 for(const k of sides){
  box(bench,k*.31,-.101,0,.038,.012,2.87,silver);
  for(const h of sides)rod(bench,k*.29,-.346,h*1.26,.062,.343,teal);
 }
 for(let j=0;j<15;j++)for(const k of sides)rod(bench,k*.31,-.092,1.35-j*.19,.006,.006,navy);
 for(const q of [37.44,39.54]){
  const g=part('C1 · aperture',5,q);
  rims.push(flange(g,0,.083,slate,.007));box(g,0,-.091,0,.062,.03,.044,steel);
 }
 const platform=obj('C2 · isolated metrology base',6,[41.251,0,.27]);
 box(platform,0,-.184,0,1.73,.075,.91,slate);
 for(const k of sides)for(const j of sides){
  rod(platform,.714*k,-.39,.342*j,.062,.36,navy);
  for(let a=0;a<3;a++)rod(platform,.714*k,-.232-a*.013,.342*j,.079,.009,silver);
 }
 for(const j of sides)box(platform,.759*j,-.123,0,.018,.038,.756,steel);
 const wafer=[];
 for(const [j,[p,q]] of [[S,M1],[M2,A]].entries()){
  const g=obj('Si block '+(j+1),j?12:7,mix(p,q,.5),D);
  rod(g,0,-.107,0,.106,.061,navy);rod(g,0,-.072,0,.097,.01,teal);
  box(g,0,-.052,0,.09,.031,G.l+.039,steel);
  for(const k of sides)rod(g,k*.062,-.062,0,.006,.016,brass);
  for(const [k,o] of [p,q].entries()){
   const plate=obj(['S · split','M1 · sample','M2 · reference','A · recombine'][2*j+k],j?13:7,o,bisector);
   const blade=box(plate,0,0,0,.068,.074,.001,0x3ba9be,glass(.46));
   for(const t of sides)box(plate,.033*t,0,0,.002,.074,.002,navy);
   box(plate,0,-.039,0,.071,.005,.009,blue);
   wafer.push(blade);
  }
 }
 const cell=obj('Water jacket and tube',9,sample),rotor=obj('Rotary stage',9,[0,0,0],null,cell);
 const jacket=obj('Jacket cutaway',9,[0,0,0],null,cell);
 for(const k of sides){
  box(jacket,0,0,.012*k,.018,.021,.002,navy);
  box(jacket,.009*k,0,0,.001,.018,.022,steel,glass(.15));
  box(jacket,0,.011*k,0,.02,.004,.027,steel);
 }
 const water=rod(rotor,0,0,0,.005,.012,0x58c4df,'y',glass(.16));
 const cover=shell(rotor,.00542,.015,0xaadddd,.23);cover.rotation.x=Math.PI/2;
 const heater=rod(rotor,0,.00652,0,.0046,.00091,brass);
 for(const k of sides)rod(rotor,0,.008,.0022*k,.00045,.0038,red);
 rod(rotor,0,-.009,0,.0042,.006,teal);
 rod(rotor,0,-.019,0,.014,.015,navy);
 rod(rotor,0,-.047,0,.012,.041,silver);
 rod(rotor,0,-.092,0,.027,.053,slate);cut(cell,8,30,.24);
 const scan=obj('Acrylic phase wedge',11,ref),wedge=obj('Reference thickness',11,[0,0,0],null,scan);
 const profile=new TH.Shape();
 profile.moveTo(-.001,-.024);profile.lineTo(.0021,-.024);profile.lineTo(-.00061,.024);profile.lineTo(-.001,.024);
 const prism=new TH.Mesh(new TH.ExtrudeGeometry(profile,{depth:.041,bevelEnabled:false}),new TH.MeshStandardMaterial({color:violet,side:TH.DoubleSide,...glass(.48)}));
 prism.position.z=-.0205;wedge.add(prism);
 box(wedge,0,-.028,0,.017,.008,.067,navy);rod(wedge,0,-.061,0,.007,.058,silver);
 rod(scan,0,-.108,0,.023,.065,teal);
 const lock=obj('Image feedback camera',14,feedback,D);
 box(lock,0,0,.029,.089,.067,.057,navy);
 box(lock,0,0,.00014,.059,.051,.00019,teal);post(lock,.085,.09,.067,-.047);cut(lock,14,16,.37);
 const camera=bases(obj('Scintillator, fibre taper and CCD',15,screen),Z,Y,mul(X,-1));
 // Actual detection sits downstream of the optical taper. The chart is
 // projected onto its input plane after counting for legibility.
 const gos=box(camera,0,0,-.000016,.0501,.033125,.00003,0x8bd487,glass(.54));
 for(const k of sides){
  box(camera,0,k*.019,-.011,.06,.004,.024,navy);
  box(camera,k*.03,0,-.011,.002,.039,.024,teal);
 }
 const fibre=box(camera,0,0,-.012,.049,.032,.023,steel,glass(.13));
 const fibreGeo=new TH.BufferGeometry();
 const strands=[];
 for(let j=-6;j<=6;j++)for(let i=-10;i<=10;i++){
  strands.push(i*.0023,j*.00252,-.00004,i*.0023/1.4,j*.00252/1.4,-.024);
 }
 fibreGeo.setAttribute('position',new TH.Float32BufferAttribute(strands,3));
 camera.add(new TH.LineSegments(fibreGeo,new TH.LineBasicMaterial({color:teal,...glass(.51)})));
 box(camera,0,0,-.0242,.036,.024,.00037,0x103b53);
 box(camera,0,0,-.061,.081,.053,.073,slate);
 for(let j=0;j<7;j++)box(camera,0,-.029,-.034-j*.009,.082,.008,.004,navy);
 post(camera,.082,.14,.14,-.048);
 cut(camera,15,17,.4);

 const beam=dots(254,gold),edge=dots(298,ice,.87),vFan=dots(301,violet,.68),sampleBeam=dots(376,mint,.95);
 const phaseBeam=dots(376,0x8858d0,.92),output=dots(296,gold,.98),feedbackBeam=dots(226,blue,.87);
 const spark=dots(216,0xffcf41,.98),pulseHead=dots(12,0xffdb60,1,19),cold=dots(114,0xe7f6fb,.85,18);
 const phaseWave=dots(204,0x3936bb,.94),sampleWave=dots(204,red,.94);
 const diagram=bases(obj('Measured image',18,screen,null,active),Z,Y,mul(X,-1));
 const roi=new Uint8Array(4*n*rows),tex=new TH.DataTexture(roi,n,rows,TH.RGBAFormat);
 tex.colorSpace=TH.SRGBColorSpace;tex.minFilter=TH.NearestFilter;tex.magFilter=TH.NearestFilter;
 const panel=new TH.Mesh(new TH.PlaneGeometry(.013,.012),new TH.MeshBasicMaterial({map:tex,side:TH.DoubleSide}));
 panel.position.z=.000001;diagram.add(panel);
 const pixels=[];
 for(let j=-5;j<=5;j++)for(let k=-7;k<=7;k++){
  const m=new TH.Mesh(new TH.PlaneGeometry(.00000845,.00000845),new TH.MeshBasicMaterial({color:blue}));
  m.position.set(j*.000009,k*.000009,-.02399);diagram.add(m);pixels.push({m,j,k});
 }
 const grid=obj('Recovered temperature',27,sample,null,active);
 const shade=new TH.Color(),matrix=new TH.Matrix4();
 const volume=new TH.InstancedMesh(new TH.BoxGeometry(G.px*1e-3,G.dy*1e-3,G.px*1e-3),new TH.MeshBasicMaterial({color:0xffffff}),n*n*rows);
 grid.add(volume);volume.frustumCulled=false;
 const color=(a,values)=>a.setRGB(...values.map(v=>v/255),TH.SRGBColorSpace);
 const tint=series(257,t=>heat(t));let last='',screenKey='';
 const thermometer=t=>tint[Math.round(256*clamp((t-G.origin)/40))];
 function paint(kind,v=0,refFrame=0){
  const key=kind+'.'+v+'.'+refFrame;panel.visible=true;
  if(key===screenKey)return;screenKey=key;
  const {phase,wrapped}=measure();
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const code=offset(v,j,i);
   const c=kind<4?signalAt(v,i,j,kind?kind-1:refFrame,!kind):
     kind===4?.5+.5*wrapped[code]/Math.PI:phase[code]/5;
   const t=Math.round(clamp(c)*253);
   roi.set([...(kind<4?[Math.round(t*.47),t,Math.round(t*.91)]:tint[t]),255],4*(i+(rows-j-1)*n));
  }
  tex.needsUpdate=true;
 }
 function imageVolume(s){
  const {i,row,level,pass,reveal}=s;grid.visible=true;
  const key=[i,row,pass,Math.round(reveal*rows),Math.round(level*32)].join('.');
  if(key===last)return;last=key;
  const half=i>=29||i===9||i===10,count=Math.round(reveal*rows);
  let m=0;
  for(let j=0;j<rows;j++){
   if(i===27&&j!==G.plane||i===28&&j!==row||i===29&&j<rows-1-count)continue;
   for(let z=0;z<n;z++)for(let u=0;u<n;u++){
    const x=G.coord(u),w=G.coord(z),r=Math.hypot(x,w);
    if(r>G.radius||half&&w>.02)continue;
    if(i===24&&j>0&&j<rows-1&&r<4.73)continue;
    if(half&&j>0&&j<rows-1&&r<4.73&&w<-.25&&j!==rows-1-count)continue;
    const temp=i===27?G.origin+measure().steps[pass][idx(u,z)]:i<25?lerp(G.origin,temperature(u,z,j),level):readAt(u,z,j);
    matrix.makeTranslation(...voxel(u,z,j));
    volume.setMatrixAt(m,matrix);
    volume.setColorAt(m++,color(shade,thermometer(temp)));
   }
  }
  volume.count=m;volume.instanceMatrix.needsUpdate=true;volume.instanceColor.needsUpdate=true;
 }
 const marks=[
 ['BL-14C','BL-14C',at(19)],['Aperture','光阑',at(34.15)],['Si (220)','Si (220)',a],['Fixed exit','固定出射',b],
 ['DSS','DSS',at(36.76)],['C1','C1',at(38.61)],['Asymmetric Si','非对称硅晶体',asym],
 ['S','S',S],['M₁','M₁',M1],['H₂O','水',sample],['Δφ','Δφ',sample],['PMMA','有机玻璃',ref],
 ['M₂','M₂',M2],['A','A',A],['Feedback','反馈',feedback],['GOS','GOS',screen],
 ['1 : 1.4','1 : 1.4',screen],['CCD','CCD',move(screen,X,.024)],
 ['Blank','冷态参考',screen],['0°','0°',screen],['120°','120°',screen],['240°','240°',screen],
 ['atan2','atan2',screen],['2π','2π',screen],['360°','360°',sample],['500','500',sample],
 ['Filter','滤波',sample],['Backprojection','反投影',sample],['Δρ','Δρ',sample],['T(x,y,z)','T(x,y,z)',sample],
 ['T(y)','T(y)',sample]];
 marks.forEach(([e,z,p],j)=>mark(e,z,j>=29?move(p,Z,-.008):j>=18&&j<=23?move(p,Z,.008):p,endStages[j],endStages[j]));

 function incoming(s){
  const {s:c,distance:r,i}=s,R=clamp(r*.0026,.00024,.0042),lo=Math.max(4,c-.42*r),hi=Math.min(c+.3*r,start);
  pulse(beam,seq(lo,Math.min(c,start),162,at),R*.82);
  if(c<start)pulse(pulseHead,[s.point],R*1.86);
  const verts=[],horiz=[];
  if(lo<hi){
   for(const k of sides){
    verts.push(...seq(lo,hi,135,z=>move(at(z),Y,k*.02*clamp(z/34.15))));
    horiz.push(...seq(lo,hi,135,z=>move(at(z),z<endPath.nodes[3].s?Z:V,k*.004*clamp(z/34.15)*(z>endPath.nodes[3].s?3.95:1))));
   }
   pulse(vFan,verts,.6*R);pulse(edge,horiz,.67*R);
  }
  if(i===0)pulse(phaseWave,seq(lo,c,186,u=>move(at(u),Y,.034*r*Math.sin(TAU*9*(u-c)/r))),.65*R);
  if(i===1&&hi>=34.15&&lo<34.15){
   const lost=[];
   for(const k of sides)lost.push(...seq(lo,34.14,81,z=>move(at(z),Y,k*.026)));
   pulse(spark,lost,.89*R);
  }
  if(i===2&&hi>35.05&&lo<35.05)pulse(spark,seq(35.05,hi,145,x=>[x,0,0]),R*.58);
 }
 function paths(s){
  const {s:c,distance:r,i,t}=s,R=clamp(r*.0029,.000052,.00127);
  if(i<10||i>10&&i<15){
   const d=i===7?Math.max(c,start):i===8?c:rejoin;
   pulse(sampleBeam,seq(start,d,297,at),R*.78);
   pulse(phaseBeam,seq(start,d,297,reference.at),R*.78);
   if(i===7||i===8)pulse(pulseHead,[at(d),reference.at(d)],R*1.75);
  }
  if(i===9||i===10){
   imageVolume(s);
   if(i===10){
    const y=sample[1]+(6-G.depth(G.plane))*.001,v=seq(-.0087,.0087,186,x=>[sample[0]+x,y+.00086*Math.sin((x/.0032-t*2)*TAU),sample[2]]);
    const p=x=>localPhase(x*1000);
    pulse(phaseWave,v,R*.8);
    pulse(sampleWave,seq(-.0087,.0087,186,x=>[sample[0]+x,y+.00086*Math.sin((x/.0032-t*2)*TAU+p(x)),sample[2]]),R*.76);
   }
  }
  if(i===11||i===12){
   pulse(spark,seq(-.036,.036,154,x=>move(move(ref,X,x),Y,.0027*Math.sin(TAU*(x/.012-t)+(x>0?s.wedge*TAU/3:0)))),R*.62);
  }
  if(i>=13){
   const endSignal=i===13?Math.max(c,rejoin):i===14?Math.min(c,reference.end):reference.end;
   const split=s.output;
   feedbackBeam.material.opacity=.07+.92*(1-split);output.material.opacity=.07+.92*split;
   pulse(feedbackBeam,seq(rejoin,endSignal,205,reference.at),(.56+.78*Math.sqrt(1-split))*R);
   pulse(output,seq(rejoin,i===13?Math.max(c,rejoin):i===14?c:end,193,at),(.56+.78*Math.sqrt(split))*R);
   if(i===14){
    const error=.010*Math.sin(t*TAU*2)*Math.exp(-3.1*t);
    pulse(spark,seq(-.024,.024,156,x=>move(move(feedback,V,x),Y,error)),.00048);
   }
  }
 }
 // Place a live projection beside the rotating object. Detector column
 // runs to the right and angle runs down, like the sinogram in the chart.
 const bytes=new Uint8Array(n*G.views*4),scanTexture=new TH.DataTexture(bytes,n,G.views,TH.RGBAFormat);
 scanTexture.colorSpace=TH.SRGBColorSpace;scanTexture.magFilter=scanTexture.minFilter=TH.NearestFilter;
 const study=new TH.Mesh(new TH.PlaneGeometry(1,1),new TH.MeshBasicMaterial({map:scanTexture,transparent:true,depthTest:false,depthWrite:false}));
 active.add(study);study.renderOrder=20;
 const palette=series(256,heat),blank=[12,32,56],line=[255,254,203];
 const cursor=dots(150,0xffdf74,1,21);
 let cachedStudy='';
 function projection(s){
  const {distance:r,direction:v,view,i,t}=s;
  const right=unit(cross(Y,v)),up=cross(v,right),w=r*.279,h=r*.35;
  const origin=move(move(sample,right,r*.304),v,r*.025);
  study.position.fromArray(origin);
  study.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(right),vector(up),vector(v)));
  study.scale.set(w,h,1);study.visible=true;
  const filter=i===26,col=Math.round(t*(n-1)),state=filter?'k'+col:'s'+view;
  const point=(x,y)=>move(move(origin,right,w*x),up,h*y);
  const trace=filter?seq(-.5,.5,125,y=>point(col/(n-1)-.5,y)):seq(-.5,.5,125,x=>point(x,.5-view/(G.views-1)));
  pulse(cursor,trace,r*.00168);
  if(cachedStudy===state)return;
  cachedStudy=state;
  const {phase,filtered}=measure();
  for(let y=0;y<G.views;y++)for(let x=0;x<n;x++){
   let c=blank;
   if(filter){
    // Top: raw phase. Bottom: signed weights for the first projection.
    const pos=y/G.views,phi=phase[offset(0,G.plane,x)],weight=filtered[offset(0,G.plane,x)];
    if(pos<.45&&pos>.45-.41*clamp(phi/5))c=[91,199,235];
    if(x<=col&&pos>=.5&&Math.abs(pos-.75)<Math.abs(weight)/88&&(pos-.75)*weight<=0)c=weight>0?[42,214,169]:[245,111,77];
    if(y===375||y===225)c=line;
   }else if(y<=view)c=palette[Math.round(255*clamp(phase[offset(y,G.plane,x)]/5))];
   const k=4*((G.views-y-1)*n+x);
   bytes[k]=c[0];bytes[k+1]=c[1];bytes[k+2]=c[2];bytes[k+3]=255;
  }
  scanTexture.needsUpdate=true;
 }
 function imaging(s){
  const {i,t,frame}=s;
  if(i===16||i===17||i===18&&s.f<.29){
   const pts=[];
   for(let j=-2;j<=2;j++)pts.push(...seq(0,1,41,u=>move(move(screen,X,.024*u),Z,j*.0023*(1-u*.2857))));
   if(i<18)pulse(spark,pts,s.i===17?Math.min(s.distance*.001,.00005):.000091);
   if(i===17||i===18&&s.f<.3){
    for(const {m,j,k}of pixels){
     m.visible=true;m.material.color.setHex((j*j+k*k)<(i===17?t:1)*57?0x4fd6ab:0x23486e);
    }
   }
  }
  if(i>=18&&i<25&&(i!==18||s.f>=.29))paint(i===18?0:i<22?frame+1:i===22?4:5,i===24?s.view:0,frame);
  if(i===22||i===23){
   const z=G.coord(s.column)*.001;
   pulse(cold,seq(-.0059,.0059,102,y=>move(move(screen,Y,y),Z,z)),.000063);
  }
  if(i===24){
   imageVolume(s);grid.rotation.y=s.rotation;
   const pts=[];
   for(let j=0;j<10;j++)pts.push(...seq(-.025,.025,29,x=>move(move(sample,X,x),Z,(j-4.5)*.001)));
   pulse(edge,pts,.000064);
  }
  if(i===25||i===26)projection(s);
  if(i>=25&&i<28){
   const first=i===27?G.kept*s.pass:i===26?0:s.view;
   const {d,z}=projectionBasis(first),pts=[];
   const c=move(sample,Y,(6-G.depth(G.plane))*.001);
   for(let j=0;j<9;j++)pts.push(...seq(-.012,.012,29,x=>move(move(c,d,x),z,(j-4)*.0011)));
   pulse(edge,pts,.000116);
  }
  if(i>=27)imageVolume(s);
  if(i>=28){
   const loc=move(sample,Y,(6-G.depth(s.row))*.001);
   pulse(cold,series(113,t=>move(move(loc,X,.00513*Math.cos(t*TAU)),Z,.00513*Math.sin(t*TAU))),.000066);
   if(i===30)pulse(pulseHead,[loc],.000192);
  }
 }

 function update(stage,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of rims){m.material.transparent=!!s;m.material.opacity=s ? .29:1;m.material.depthWrite=!s;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,k] of cuts){
   const on=i>=a&&i<=b;m.material.opacity=on?k:1;m.material.transparent=on;m.material.depthWrite=!on;
  }
  study.visible=panel.visible=grid.visible=false;grid.rotation.y=0;
  for(const {m} of pixels)m.visible=false;
  heater.material.emissive.setHex(s?.level?0xaa3410:0);
  water.visible=cover.visible=i<27;
  jacket.visible=!(i===9||i===10||i>=24);
  for(const m of rotor.children)if(m.position.y>.006||m===heater)m.visible=i<24;
  wedge.position.y=(s?.wedge||0)*.004;
  rotor.rotation.y=s?.rotation||0;
  if(!s)return;
  if(i<=7)incoming(s);
  if(i>=7&&i<16)paths(s);
  if(i>=16)imaging(s);
 }
 update('',0,null);
 return {active,body,update,study,jacket,wafer,optics,rotor,panel,volume,grid,camera,lock,wedge,output,feedbackBeam};
}

