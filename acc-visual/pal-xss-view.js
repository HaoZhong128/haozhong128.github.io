import {tools,colors,series,sides} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './pal-time.js';
import {XSS as G,xssStages,xssPort as at,xssAxis,screenAt,atCrystal,displacement,delays,
 diffraction,integratedPixel,retrieve,gradient,imageTint,diverging,width} from './pal-xss.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x8052ca,ice=0x16bfdc,mint=0x00aa92,gold=0xffac24,red=0xe35356,blue=0x196ec3;
const {F,H,Y,N,P,V,D,U,C,a,b,tilt,crl,L,pitch,n,indices,support,dx,screen,NCI}=G;
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const move=(p,d,l)=>add(p,mul(d,l));
const seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const light=unit([.64,.27,-.75]);
export function buildXss(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('XSS · time-resolved Bragg coherent diffraction',xssStages[0]),active=group('XSS · beam and measurement',xssStages[0]);
 const obj=(name,i,p,d,g=body)=>group('XSS · '+name,xssStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),xssAxis(s));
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
 for(const row of [[10,28.85,0],[29.15,39.84,1],[40.16,54.97,2],[56.03,58.51,3],
  [59.2,59.97,5],[61.03,65.68,6],[66.75,66.84,6],[67.16,82.08,7],
  [82.4,89.05,9],[89.37,89.88,9],[C+1.88,NCI-6.73,11],[NCI-4.55,NCI-.7,11]])tube(...row);
 function tank(name,i,c,L,r){
  const g=part(name,i,c);
  shell(g,r,L,steel,.15);
  for(const k of sides){
   rims.push(flange(g,k*L*.5,r,navy,.006));
   box(g,k*r*.85,-r*.6,0,.018,.054,L,silver);
   rod(g,k*.55*r,-r-.15,0,.021,.26,teal);
  }
  lids.push(box(g,0,r+.01,0,1.78*r,.021,L,slate));post(g,.32,2*r,L*.72,-r-.031);
  return g;
 }

 const yag=tank('YAG viewer',1,29,.30,.119);
 const flag=box(yag,0,.057,0,.084,.065,.0015,0x82d678,{...glass(.54),emissive:0x3f9424});
 flag.rotation.x=Math.PI/4;
 const shaft=rod(yag,0,.132,0,.011,.15,steel);
 const camera=rod(yag,0,.186,-.007,.039,.093,navy);
 rod(yag,0,.147,-.007,.044,.012,teal);
 cut(yag,0,2,.35);
 const monitors=[];
 for(const [s,i] of [[40,2],[67,7],[89.21,9]]){
  const g=tank('Four-diode monitor',i,s,.32,.112),diodes=[];
  box(g,0,0,0,.029,.029,.000027,ice,glass(.29));
  for(let j=0;j<4;j++){
   const u=TAU*j/4,p=Math.cos(u)*.016,q=Math.sin(u)*.016;
   const board=box(g,p,q,-.021,.014,.014,.002,teal);
   board.rotation.x=q*29;board.rotation.y=-p*29;
   const sensor=box(g,.96*p,.96*q,-.019,.011,.011,.0015,navy);
   sensor.rotation.copy(board.rotation);diodes.push(sensor);
   rod(g,2.35*p,2.35*q,-.034,.004,.037,silver,'z');
  }
  cut(g,i-1,i+1,.41);monitors.push(diodes);
 }
 // Retracted pink-beam mirror pairs share the 30 mm exit elevation with the DCM.
 for(const [j,x] of [55.5,60.5,66.215].entries()){
  const g=tank('Parked M'+(j+1),3,x,1.06,.144),k=j===0?-1:1;
  box(g,0,k*.057,0,.063,.018,.851,slate);
  box(g,0,k*.0474,0,.059,.00098,.849,ice);
  for(const j of sides){
   rod(g,0,k*.089,j*.31,.019,.051,teal);
   box(g,0,k*.119,j*.31,.095,.011,.136,silver);
  }
  cut(g,3,6,.57);
 }
 tank('Si (111) DCM',4,58.856,.69,.168);
 const reflectors=[];
 for(const [j,p] of [a,b].entries()){
  const t=unit(add(F,tilt)),normal=mul(unit(sub(tilt,F)),j?-1:1);
  const g=bases(obj('Si (111) · '+(j+1),j+4,p),cross(normal,t),normal,t);
  box(g,0,-.00605,0,.053,.012,.07,slate);
  box(g,0,-.000044,0,.053,.000075,.07,0x48c6cf);
  for(let k=0;k<5;k++)box(g,0,-.00043-.002*k,0,.0533,.00039,.0703,ice);
  for(const k of sides){
   rod(g,.021*k,-.015,0,.0028,.063,brass,'z');
   rod(g,.015*k,-.022,0,.005,.018,steel);
  }
  box(g,0,-.032,0,.057,.006,.073,navy);cut(g,j+4,j+5,.56);
  reflectors.push(g);
 }
 const carriage=tank('Be lens stack',8,crl,.32,.113);
 for(const k of sides)rod(carriage,k*.007,-.009,0,.0021,.14,teal,'z');
 const lenses=[];
 for(let j=0;j<8;j++){
  const g=part('Be element',8,crl+(j-3.5)*.004);
  const wall=[];
  for(const k of sides)for(let m=0;m<=16;m++){
   const r=(k>0?m:16-m)*.000052;
   wall.push(new TH.Vector2(r,k*(.000021+r*r/.0012)));
  }
  const lens=new TH.Mesh(new TH.LatheGeometry(wall,24),new TH.MeshStandardMaterial({color:ice,side:TH.DoubleSide,...glass(.43)}));
  lens.rotation.x=Math.PI/2;g.add(lens);lenses.push(lens);
  rims.push(flange(g,0,.00137,steel,.00048));
  box(g,0,-.0035,0,.007,.0034,.0028,slate);
 }
 // Four-circle diffractometer and compact piezo translation stack.
 const huber=obj('Huber θ 2θ χ φ',11,P);
 for(let j=0;j<4;j++){
  const r=.094+j*.032;
  const q=flange(huber,0,r,[brass,teal,slate,navy][j],.009);
  if(j===0){q.rotation.x=Math.PI/2;q.position.y=-.084;}
  if(j===1)q.rotation.y=Math.PI/2;
  if(j===2){q.geometry.dispose();q.geometry=new TH.TorusGeometry(r,.009,10,64,Math.PI-.51);q.rotation.z=Math.PI+.255;}
  if(j===3)q.position.z=.034;
  q.name=['φ','χ','θ','2θ'][j];
  rod(huber,-r*.6,-r*.79,j===3?.034:0,.023,.043,teal,'z');
 }
 for(let j=0;j<3;j++)box(huber,0,-.049-j*.012,0,.054+.013*j,.011,.056, j%2?navy:steel);
 rod(huber,0,-.026,0,.009,.035,brass);
 rod(huber,0,-.136,0,.061,.091,slate);
 rod(huber,0,-.238,0,.185,.088,navy);
 rod(huber,0,-.291,0,.201,.021,teal);
 post(huber,.31,.411,.31,-.326);
 box(huber,0,-.006,0,.018,.007,.018,teal);
 box(huber,0,-.00132,0,.006,.00262,.006,navy);
 box(huber,0,-.000005,0,.00074,.0000095,.00081,steel);
 rod(huber,0,.228,0,.034,.112,navy);
 rod(huber,0,.167,0,.022,.023,steel);
 rod(huber,0,.154,0,.017,.004,0x2f90bd);
 box(huber,-.072,.291,0,.243,.017,.077,slate);
 cut(huber,9,21,.26);
 // Pump delivery shown on a side port; the delay stage uses a folded path.
 const pump=obj('266 nm pump',13,move(P,light,-.22),light);
 shell(pump,.018,.158,steel,.22);
 for(const k of sides)rims.push(flange(pump,k*.079,.019,navy,.002));
 box(pump,0,-.063,0,.021,.091,.019,steel);
 const stage=obj('Optical delay demonstration',13,move(P,light,-.348),light);
 box(stage,0,-.033,0,.118,.016,.185,navy);
 for(const k of sides)rod(stage,k*.022,-.021,0,.006,.144,teal,'z');
 const carriage2=obj('Delay slide',13,[0,0,0],null,stage);
 box(carriage2,0,-.009,-.052,.078,.009,.032,steel);
 for(const k of sides){
  const m=box(carriage2,.012*k,.008,-.055,.027,.031,.003,ice);m.rotation.y=k*Math.PI/4;
 }
 cut(stage,9,20,.38);cut(pump,9,20,.35);
 const flight=obj('Evacuated diffraction arm',18,move(P,D,L*.52),D);
 shell(flight,.033,1.058,steel,.102);
 for(const j of [-1,0,1])rims.push(flange(flight,.529*j,.034,teal,.0039));
 box(flight,.071,-.055,0,.023,.039,1.265,slate);
 for(const j of sides)box(flight,.054,-.038,j*.484,.055,.015,.039,brass);
 cut(flight,18,21,.19);
 const sensor=bases(obj('JUNGFRAU 0.5M',19,screen),H,V,N);
 box(sensor,0,0,-.075,.109,.071,.128,navy);
 box(sensor,0,0,-.00521,.096,.057,.010,teal);
 box(sensor,0,0,-.000109,.078,.039,.000202,0x102d4e);
 for(let x=0;x<4;x++)for(let y=0;y<2;y++)
  box(sensor,.0192*(x-1.5),.0192*(y-.5),-.000005,.01917,.01917,.000009,0x103453);
 for(const k of sides){
  for(let j=0;j<8;j++)box(sensor,k*.055,0,-.025-.014*j,.006,.05,.004,steel);
  for(const j of sides)rod(sensor,k*.043,j*.024,.00011,.002,.003,silver,'z');
 }
 // The NCI instrument is downstream. No photon beam enters it during XSS work.
 const stand=tank('NCI · KB optics',11,NCI-5.64,2.18,.133);
 box(stand,0,-.024,-.31,.039,.041,.6,teal);
 box(stand,.021,0,.305,.034,.041,.6,navy);
 const vessel=tank('NCI · alternate instrument',11,NCI,1.4,.245);
 for(const k of sides)rod(vessel,0,.119,k*.32,.078,.21,teal);
 box(vessel,0,-.052,0,.098,.054,.082,slate);
 rod(vessel,0,-.012,0,.01,.044,brass);

 const block=rod(huber,.101,0,0,.00114,.009,brass,'x');block.name='Direct-beam stop';
 const crystal=obj('Zeolite · projected support',14,P,null,active);
 const tile=new TH.InstancedMesh(new TH.BoxGeometry(31e-9,27e-9,26e-9),
   new TH.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.19}),indices.length*4);
 tile.frustumCulled=false;crystal.add(tile);
 const matrix=new TH.Matrix4(),palette=new TH.Color();
 const tint=(c,rgb)=>c.setRGB(...rgb.map(v=>v/255),TH.SRGBColorSpace);
 const sheet=bases(obj('JUNGFRAU · ROI',20,screen,null,active),H,V,N);
 const zoom=[];
 for(let y=-4;y<=4;y++)for(let x=-6;x<=6;x++){
  const m=new TH.Mesh(new TH.BoxGeometry(.922*pitch,.922*pitch,.000009),new TH.MeshBasicMaterial({color:steel}));
  sheet.add(m);m.position.set(x*pitch,y*pitch,6e-6);zoom.push({m,x,y});
 }
 const panels=[];
 for(let j=0;j<5;j++){
  const data=new Uint8Array(4*n*n),tex=new TH.DataTexture(data,n,n,TH.RGBAFormat);
  tex.colorSpace=TH.SRGBColorSpace;tex.magFilter=TH.NearestFilter;tex.minFilter=TH.NearestFilter;
  const m=new TH.Mesh(new TH.PlaneGeometry(n*pitch,n*pitch),new TH.MeshBasicMaterial({map:tex}));
  sheet.add(m);m.position.set(-pitch/2,-pitch/2,1e-6);
  if(j){
   m.position.x+=((j-1)%2-.5)*.00512;
   m.position.y+=(.5-Math.floor((j-1)/2))*.00512;
  }
  panels.push({data,tex,m,key:''});
 }
 function paint(j,kind,frame,pass=36){
  const p=panels[j],key=[kind,frame,pass].join('.');p.m.visible=true;
  if(key===p.key)return;p.key=key;
  const z=diffraction(frame),map=kind>=2?retrieve(frame)[pass]:null;
  for(let h=0;h<n*n;h++){
   let c;
   if(kind<2)c=imageTint(kind===0?Math.log1p(370*z.I[h])/Math.log(1+370*4):Math.sqrt(z.I[h]/4));
   else{
    const x=h%n-n/2,y=Math.floor(h/n)-n/2,k=G.site(Math.round(x/4),Math.round(y/4));
    if(!support[k])c=[13,34,61];
    else if(kind===2)c=[57,183,180];
    else if(kind===3)c=imageTint(map.amp[k]);
    else if(kind===4)c=diverging(map.phase[k]/1.1);
    else if(kind===5)c=diverging(map.u[k]/.35);
    else c=diverging(gradient(map.u,k)/.002);
   }
   p.data.set([...c,255],4*h);
  }
  p.tex.needsUpdate=true;
 }
 const ray=dots(245,0xf8a117),peak=dots(8,0xffcd44,1,18),losers=dots(122,red,.69);
 const cyan=dots(315,ice,.83),widthFan=dots(302,blue,.76),speck=dots(401,violet,.75);
 const optical=dots(295,0x9247dc,.96),signal=dots(305,mint,.94);
 const yellow=dots(216,0xffec90,.95,18),white=dots(301,0xf9fbe9,.88,18);
 const marks=[
 ['9.0 keV','9.0 keV',at(19)],['YAG','YAG',at(29)],['QBPM-1','QBPM-1',at(40)],['M1','M1',at(55.5)],
 ['Si (111)','Si (111)',a],['30 mm','30 mm',b],['0.50 eV','0.50 eV',at(62.2)],['QBPM-2','QBPM-2',at(67)],
 ['Be CRL','铍透镜',at(crl)],['QBPM-3','QBPM-3',at(89.21)],['FXS','FXS',P],['2θ','2θ',P],
 ['Overlap','空间重合',P],['Δt','Δt',P],['266 nm','266 nm',P],['Zeolite','沸石',P],['(020)','(020)',P],
 ['CXD','相干衍射',P],['1.3 m','1.3 m',move(P,D,.81)],['JUNGFRAU','JUNGFRAU',screen],
 ['75 µm','75 µm',screen],['0 ps','0 ps',screen],['30 ps','30 ps',screen],['80 ps','80 ps',screen],
 ['130 ps','130 ps',screen],['Δq','Δq',screen],['√I','√I',screen],['Support','有限支撑',screen],
 ['ER','误差缩减',screen],['φ','φ',screen],['u','u',screen],['ε','ε',screen],['0 → 130 ps','0 → 130 ps',screen]];
 marks.forEach(([e,z,p],i)=>mark(e,z,i>=21?move(screen,H,i===32?.00575:.00291):p,xssStages[i],xssStages[i]));
 function transport(s){
  const {s:x,i,distance:r,t}=s,R=clamp(r*.0026,4e-9,.006);
  const lo=Math.max(x-.4*r,4),hi=Math.min(C,x+.31*r);
  pulse(ray,seq(lo,x,176,at),R*.87);pulse(peak,[s.point],1.88*R);
  if(i===0||i===6){
   const envelope=[];
   for(const k of sides)envelope.push(...seq(lo,x,155,v=>move(at(v),Y,k*r*.029*Math.exp(-((v-x+.14*r)**2)/(.019*r*r))*Math.sin(11*TAU*(v-x)/r))));
   pulse(cyan,envelope,.57*R);
  }
  if(i===1&&x>28.52&&x<29.95){
   const p=at(29);
   pulse(signal,series(155,u=>move(move(p,H,.013*Math.cos(TAU*6*u)*u),Y,.011*Math.sin(TAU*6*u)*u)),.00103);
  }
  if(i===2||i===7||i===9){
   const c=i===2?40:i===7?67:89.21;
   if(Math.abs(c-x)<.33*r){
    const p=at(c),v=[];
    for(const k of sides)for(const h of [H,Y])
     v.push(...seq(0,1,57,u=>move(move(p,h,.0157*u*k),F,-.019*u)));
    pulse(signal,v,.00031);
   }
  }
  if(i===4&&lo<a[0]&&hi>a[0])pulse(losers,seq(a[0],hi,99,x=>[x,0,0]),R*.46);
  if(i===5&&lo<b[0]&&hi>b[0])pulse(losers,seq(b[0],hi,99,x=>move(b,tilt,x-b[0])),R*.48);
  if(i>=8&&i<=10){
   const pts=[];
   for(const k of sides)pts.push(...seq(lo,hi,145,v=>move(at(v),Y,k*width(Math.max(crl,v),1)*1e-6*clamp(r*430,1,1308))));
   pulse(widthFan,pts,.61*R);
  }
 }
 function site(s){
  const {i,t,distance:r}=s,R=clamp(r*.0024,3e-9,.003);
  if(i>=14&&i<=18&&r<.000066){
   crystal.visible=true;let k=0;
   for(const j of indices){
    const [h,v]=G.grid[j],x=h*dx,y=v*dx;
    const shift=displacement(x,y,1)*s.strain;
    for(const z of [-178,-57,57,178]){
     const v=move(atCrystal(x,y+shift*91),F,z*.96e-9);
     matrix.makeTranslation(...sub(v,P));tile.setMatrixAt(k,matrix);
     tile.setColorAt(k++,tint(palette,diverging(shift/.33)));
    }
   }
   tile.instanceMatrix.needsUpdate=true;tile.instanceColor.needsUpdate=true;
  }
  if(i===11||i===12){
   pulse(ray,seq(-r*.34,0,140,x=>move(P,F,x)),R*.81);
   if(i===11){
    pulse(cyan,seq(0,r*.39,137,x=>move(P,D,x)),R*.76);
    pulse(signal,seq(-r*.33,0,124,y=>move(P,Y,-y)),R*.55);
   }
  }
  if(i===12||i===13){
   const offset=i===12?(1-t)*r*.06:0;
   const pump=move(P,Y,offset);
   pulse(optical,seq(-r*.38,0,124,x=>move(pump,light,x)),R*.91);
   const spots=(p,r)=>series(132,t=>move(move(p,Y,r*Math.cos(t*TAU)),H,r*Math.sin(t*TAU)));
   pulse(speck,spots(pump,.00010),R*.6);
   pulse(cyan,spots(P,.000010),Math.min(R*.78,.0000011));
  }
  if(i===14){
   const edge=-.24*r*(1-s.pump);
   pulse(optical,seq(edge-.18*r,edge,115,x=>move(P,light,x)),R);
   pulse(peak,[move(P,light,edge)],R*1.95);
  }
  if(i===15){
   const p=[];
   for(const k of [-4,0,4])p.push(...seq(-192,192,80,x=>atCrystal(x,k*dx)));
   pulse(cyan,p,2.22e-9);
  }
  if(i===16||i===17){
   const d=(s.probe-.55)*.54*r,v=move(P,F,d);
   pulse(ray,seq(d-.32*r,d,155,x=>move(P,F,x)),R*.71);
   const wave=[];
   for(const k of [-1,0,1])wave.push(...seq(-.165*r,.165*r,76,y=>move(move(v,Y,y),F,k*.021*r)));
   pulse(cyan,wave,R*.57);
   if(s.probe>.55){
    const p=[];
    for(const m of [-3,0,3]){
     const y=m*dx,phase=-G.G*displacement(0,y,s.frame),q=atCrystal(0,y);
     const travel=i===16?ease(s.probe,.55,1):1;
     p.push(...series(96,w=>{
      const a=TAU*(w*4-3*t)+phase;
      return move(move(q,D,w*.36*r*travel),H,.012*r*Math.sin(a)*travel);
     }));
    }
    pulse(signal,p,R*.59);
   }
  }
 }
 function outgoing(s){
  const {distance:r,s:x}=s,R=clamp(r*.0024,5e-9,.0025);
  const d=x-C,lo=Math.max(0,d-.39*r),hi=Math.min(L,d+.29*r);
  pulse(signal,seq(lo,d,142,q=>move(P,D,q)),R);
  pulse(peak,[s.point],1.84*R);
  if(lo<.096)pulse(ray,seq(lo,Math.min(.096,hi),151,t=>move(P,F,t)),R*.65);
  const pts=[];
  for(const k of sides)pts.push(...seq(lo,hi,135,z=>move(move(P,D,z),V,k*z*.0014)));
  pulse(widthFan,pts,.64*R);
 }
 function detector(s){
  const {i,frame,t,pass}=s;
  if(i===19||i===20){
   const d=diffraction(frame);
   for(const {m,x,y} of zoom){
    m.visible=true;const v=integratedPixel(frame,x,y,s.exposure);
    tint(m.material.color,imageTint(v*.93));
   }
   if(i===19){
    const charges=[];
    for(const {x,y}of zoom){
     const v=d.I[G.site(x,y)]/d.peak;
     for(let k=0;k<2;k++){
      const r=(v*11+x*.8+y*.618+k*.5+t*2)%1;
      if(v>Math.abs(r)*.39)charges.push(move(screenAt(x,y),N,.00002+.00042*(1-s.exposure)*Math.abs(r)));
     }
    }
    pulse(signal,charges,.000024);
    return;
   }
   const row=Math.round(-4+8*t);
   pulse(white,seq(-6,6,83,x=>move(screenAt(x,row),N,.000015)),.0000053);
  }
  if(i===32){
   const scale=s.distance/.0246;
   for(let j=0;j<4;j++){
    paint(j+1,5,j);
    const m=panels[j+1].m;
    m.scale.setScalar(scale);
    m.position.x=((j%2-.5)*.00512-pitch/2)*scale;
    m.position.y=((.5-Math.floor(j/2))*.00512-pitch/2)*scale;
   }
   const p=panels[frame+1].m.position;const rows=[];
   for(const k of sides)rows.push(...seq(-.0024,.0024,128,x=>move(move(screen,H,p.x+x*scale),V,p.y+.0024*k*scale)));
   pulse(white,rows,.000018);return;
  }
  const kind=i<26?0:i-25;
  paint(0,kind,frame,pass);
  if(i>=21&&i<=25){
   pulse(white,seq(-22,22,118,x=>screenAt(x,0)),.0000077);
   pulse(yellow,seq(-16,16,145,x=>screenAt(x,s.centroid)),.0000086);
  }
  if(i===26||i===27){
   const q=lerp(-24,24,t);
   pulse(white,seq(-26,26,232,y=>screenAt(q,y)),.0000084);
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;crystal.visible=false;
  body.visible=!(s&&i>=14&&i<=17&&s.distance<.000068);
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of rims){
   m.material.transparent=!!s;m.material.opacity=s?.32:1;m.material.depthWrite=!s;
  }
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,k] of cuts){
   const on=i>=a&&i<=b;m.material.opacity=on?k:1;m.material.transparent=on;m.material.depthWrite=!on;
  }
  const insertion=i===1?ease(f,0,.14)*(1-ease(f,.23,.48)):0;
  flag.position.y=.057*(1-insertion);shaft.position.y=.132-.057*insertion;
  for(const [j,row] of monitors.entries())for(const [k,m]of row.entries())
   m.material.emissive.setHex(i===[2,7,9][j]&&s.t>=k/5?mint:0);
  for(const [j,m]of lenses.entries())m.material.color.setHex(i===8&&s.s>=crl+(j-3.5)*.004?gold:ice);
  for(const {m} of zoom)m.visible=false;
  for(const {m} of panels)m.visible=false;
  carriage2.position.z=(s?.delay||0)*.000149896229;
  if(!s)return;
  if(i<=10)transport(s);
  else if(i<=17)site(s);
  else if(i===18)outgoing(s);
  else detector(s);
 }
 update('',0,null);
 return {body,active,channels:streams,update,huber,monitors,reflectors,lenses,tile,panels,zoom,flight,block};
}
