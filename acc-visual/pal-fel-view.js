import {beamWindow} from './pal-cutaway.js';
import {SX,HX,SSS,seed,chicane,sxDump,hxDump,sxWorld,hxWorld,sssAt,sssLocal,sssDir,sssEnvelope,dispersion,pathPoint,scale} from './pal-fel-orbit.js';
import {feedFork} from './pal-feed.js';
import {felStages,felState} from './pal-fel.js';
import {wake,initialPulse} from './pal-fel-physics.js';
import {add,sub,mul,unit,ease,lerp,mix,TAU,clamp} from './pal-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7348ab,copper=0xb76527,red=0xc64353,light=0xe69300,orange=0xe6671b,deep=0x055eaa,green=0x008871;
const range=(a,b,n,fn)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'pf-'+k,R=SSS.origin,forward=[1,0,0],M=SSS;
export function buildFel(kit,root,mark=()=>{}){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('PAL-XFEL · two undulator lines',null),active=group('Pulse routing · SASE · FBD · XMCD',null);
 const mount=(B,z,name,key)=>group(name,ch(key),B.axis(z),forward,body);
 const optical=(z,name,key)=>group('SSS · '+name,ch(key),sssAt(z),sssDir(z),body);
 const units=[],gaps=[],dumpLines=[],roofs=[],chicaneBends=[],screens=[],mirrors=[],rays=[];
 const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({metalness:.375,roughness:.451});
 const paint=new T.Color(),part=new T.Object3D();
 function batch(g,list,geo=cube){
  const m=new T.InstancedMesh(geo,metal,list.length);
  list.forEach(([x,y,z,w,h,l,c,roll=0,heading=0],i)=>{
   part.position.set(x,y,z);part.scale.set(w,h,l);part.rotation.set(0,heading,roll,'YXZ');part.updateMatrix();
   m.setMatrixAt(i,part.matrix);m.setColorAt(i,paint.setHex(c));
  });
  g.add(m);return m;
 }
 function cover(m,B,x,d=.1){roofs.push({m,B,x,d});return m;}
 function tube(p,r,a=.16,c=steel){
  const m=kit.pipe(p,r,c,body);Object.assign(m.material,glass(a));return m;
 }
 function quad(g,bodyLength,colour){
  const list=[];
  for(let j=0;j<4;j++){
   const a=Math.PI*(.25+j*.5),p=Math.cos(a),q=Math.sin(a);
   for(const [r,u,v,c] of [[.059,.066,.046,colour],[.098,.033,.086,copper],[.139,.043,.18,slate]])
    list.push([p*r,q*r,0,u,v,bodyLength*.99,c,a]);
  }
  for(const n of sides){
   list.push([n*.154,0,0,.028,.313,bodyLength,steel],[0,n*.163,0,.321,.027,bodyLength,navy]);
  }
  batch(g,list);post(g,.276,.359,bodyLength*.966,-.192);
 }
 for(const B of [SX,HX]){
  const h=B.hard,name=h?'HX1':'SX1';
  for(const m of B.modules){
   const key=h?m.i<=8?'eighth':'twentyone':'saturation';
   const g=mount(B,m.c,name+' · U'+m.i,key);
   const hardware=[],banks=[];
   shell(g,.015,5,steel,.18).scale.y=.61;
   for(const n of sides){
    const rows=[],w=B.period/2;
    for(let j=0;j<2*B.periods;j++){
     const z=m.start-m.c+(j+.5)*w;
     rows.push([0,n*.031,z,.119,.044,w*.934,(j%2===0)===(n>0)?0xce4553:0x2469a9]);
     rows.push([0,n*.00733,z,.073,.00338,w*.444,j%2?silver:brass]);
    }
    rows.push([0,n*.069,0,.164,.03,4.996,teal],[0,n*.137,0,.249,.095,5,slate],
     [.103,n*.129,0,.056,.078,4.97,h?0x0e7199:0x078d8e]);
    for(let j=0;j<20;j++){
     const z=-2.375+j*.25;
     rows.push([0,n*.092,z,.211,.015,.187,j%2?navy:steel]);
    }
    const m0=batch(g,rows);banks.push(m0);if(n>0)cover(m0,B,m.c,2.5);
    hardware.push([n*.166,-.534,0,.079,.106,4.92,slate]);
   }
   for(let j=0;j<4;j++){
    const z=-2.103+1.402*j;
    hardware.push([-.321,-.113,z,.137,.788,.224,navy],[-.112,-.255,z,.531,.102,.24,steel],
     [-.092,-.379,z,.468,.145,.154,teal],[0,-.66,z,.531,.079,.394,navy],
     [0,-.574,z,.127,.205,.227,silver]);
    const top=batch(g,[[-.107,.243,z,.509,.107,.253,steel],[0,.316,z,.187,.081,.141,h?0x2c70a9:0x138885],
     [0,.361,z,.156,.017,.155,brass],[-.203,.163,z,.063,.266,.104,slate]]);
    cover(top,B,m.c,2.5);
    for(const n of sides)rod(g,-.176,n*.162,z+.11,.014,.205,brass);
   }
   batch(g,hardware);
   for(const n of sides)flange(g,n*2.497,.019,slate,.003).scale.y=.66;
   units.push({B,m,g,banks});
  }
  for(const [j,a] of B.gaps.entries()){
   const q=mount(B,a+.206,name+' · Q'+(j+1),h?'steer':'quad');quad(q,.257,j%2?0x406ca0:0x00807b);
   const g=mount(B,a+.474,name+' · RF BPM',h?'steer':'position');shell(g,.044,.158,brass,.55);
   for(const n of sides){
    flange(g,n*.075,.048,slate,.005);flange(g,n*.042,.045,brass,.004);
    rod(g,n*.057,0,0,.009,.038,teal,'x');rod(g,0,n*.057,0,.009,.038,teal);
   }
   const p=mount(B,a+.858,name+' · phase',h?'steer':'match');
   for(const n of sides){
    const rows=[];
    for(let k=-1;k<=1;k++)rows.push([0,n*.052,.084*k,.117,.071,k?.059:.093,(k===0)===(n>0)?red:blue]);
    rows.push([0,n*.108,0,.151,.037,.235,steel]);
    const row=batch(p,rows);if(n>0)cover(row,B,a+.858,.136);
    flange(p,n*.153,.023,teal,.003);
   }
   const loss=mount(B,a+.637,name+' · BLM','position');
   box(loss,-.115,0,0,.103,.098,.084,navy);box(loss,-.055,0,0,.022,.082,.061,cyan);
   post(loss,.352,.17,.11,-.061);tube([B.axis(a),B.axis(a+1.05)],.013);
   gaps.push({B,q,g,p});
  }
 }
 const base=mount(HX,seed.center,'HX1 · diamond station','chicane');
 for(const n of sides){
  box(base,n*.159,-.242,0,.106,.129,5,slate);
  for(const k of sides)box(base,n*.16,-.442,k*1.801,.092,.352,.272,teal);
 }
 tube([HX.axis(seed.start),HX.axis(seed.start+5)],.023,.12);
 for(const [j,m] of chicane.entries()){
  const g=mount(HX,m.c,'HX1 · D'+(j+1),'chicane'),rows=[];
  for(const n of sides){
   const tint=(m.n>0)===(n>0)?0x376fb0:0xb33549;
   const a=batch(g,[[0,n*.064,0,.162,.069,m.l,tint],[0,n*.113,0,.215,.03,m.l*.97,brass],
    [0,n*.147,0,.249,.036,m.l,navy],[-.113,n*.071,0,.042,.142,m.l,slate]]);
   if(n>0)cover(a,HX,m.c,m.l*.5);
  }
  chicaneBends.push(g);
 }
 // Local carrier x points towards world −z, opposite the chicane offset.
 const crystal=mount(HX,seed.center,'C(400) · 100 µm','diamond');
 const plate=box(crystal,0,0,0,.0038,.00016,.0039,0x2ac2d2,glass(.83));
 plate.rotation.x=-seed.theta;
 for(const n of sides){
  box(crystal,n*.0061,-.0053,0,.002,.0081,.0018,brass);
  rod(crystal,n*.0061,-.0015,0,.00071,.0039,teal,'x');
 }
 box(crystal,0,-.0125,0,.019,.007,.012,steel);
 rod(crystal,0,-.027,0,.008,.023,slate);
 for(let j=0;j<4;j++)rod(crystal,0,-.044-j*.006,0,.014,.004,j%2?teal:navy);
 for(const n of sides){
  const bp=mount(HX,seed.center+n*.231,'FBD · BPM','overlap');
  for(const k of sides){
   flange(bp,k*.057,.025,steel,.003);
   box(bp,k*.017,0,0,.006,.012,.099,brass);
   box(bp,0,k*.018,0,.011,.005,.099,brass);
  }
 }
 for(const dump of [sxDump,hxDump]){
  const B=dump.B,h=B.hard,bname=h?'HX1':'SX1';
  const create=(s,name,key)=>group(bname+' · '+name,ch(key),dump.at(s),dump.dir(s),body);
  tube(range(0,dump.end,144,dump.at),.026,.179);tube([B.end,B.axis(B.length+(h?10:17))],.019,.21);
  for(const [j,b] of dump.bends.entries()){
   const g=create((b.a+b.b)*.5,'DV'+(j+1),h?'divert':'softdump');
   const rows=[];
   for(const n of sides){
    rows.push([n*.103,.156,0,.104,.681,b.l,0x326d97],[n*.178,.165,0,.051,.727,b.l*.939,brass],
     [n*.25,.137,0,.081,.801,b.l,slate],[n*.123,-.271,0,.334,.071,b.l,navy]);
   }
   batch(g,rows);post(g,.211,.559,b.l*.556,-.318);
  }
  for(const [j,x] of dump.Q.entries()){
   const g=create(x,'Q'+(j+1),h?'screen':'softstop');quad(g,.425,j?teal:blue);
  }
  const screen=create(dump.screen,'YAG',h?'screen':'softstop');screens.push(screen);
  for(const n of sides)flange(screen,n*.118,.064,navy,.009);
  const y=box(screen,0,.064,0,.083,.005,.074,0x73bb58);y.rotation.x=.73;
  rod(screen,0,.169,0,.031,.136,steel);box(screen,0,.275,0,.103,.077,.118,teal);
  const stop=create(dump.end,'Absorber',h?'hardstop':'softstop');
  for(const n of sides){
   box(stop,n*.359,0,.13,.256,.77,1.27,slate);
   box(stop,0,n*.34,.13,.477,.123,1.27,navy);
  }
  for(let j=0;j<12;j++)rod(stop,0,0,.032+j*.047,.184,.042,j%2?copper:0x454f5d,'z');
  for(let j=0;j<7;j++)flange(stop,-.041-j*.057,.199,teal,.018);
  box(stop,0,0,.722,.909,.741,.223,steel);
  dumpLines.push({dump,stop,screen});
 }
 // SSS optics along the local photon path from the effective source.
 const knots=[19.5,35,40,59.61,61.068,68,68.51,69.01,72.01,81.01,89.01,93.01,100,105,106,111.01,111.51,112.598,113.01,113.52];
 for(let j=1;j<knots.length;j++){
  const a=knots[j-1],b=knots[j];tube([sssAt(a),sssAt(b)],.018,.135);
  if(b-a>3){
   for(let k=1;k<=Math.ceil((b-a)/3.2);k++){
    const z=lerp(a,b,k/(Math.ceil((b-a)/3.2)+1)),g=optical(z,'vacuum','gas');
    flange(g,0,.026,steel,.004);post(g,.489,.107,.058,-.047);
   }
  }
 }
 for(const [z,l,name] of [[35,2.65,'gas'],[40,.641,'monitor']]){
  const g=optical(z,z===35?'GA':'GMD',name);shell(g,.097,l,0x2b9bb4,.184);
  for(const n of sides){
   for(let j=0;j<3;j++)flange(g,n*(l/2-.032*j),.102,j===1?teal:steel,.01);
   rod(g,n*.115,0,l*.28*n,.038,.093,slate,'x');
   box(g,n*.192,0,l*.28*n,.058,.083,.074,brass);
   if(z===40)box(g,0,n*.11,0,.13,.042,.256,teal);
  }
  post(g,.389,.246,l*.691,-.13);
 }
 function mirror(name,z,L,key,h,angle,sign){
  const g=group('SSS · '+name,ch(key),sssAt(z),forward,body);
  const hflip=h?1:0,vflip=h?0:1;
  const block=group(name,null,[0,0,0],null,g);
  if(h)block.rotation.y=-angle;else block.rotation.x=-angle;
  const surf=(r,d,c,w=.051,l=L)=>box(block,hflip*r*sign,-vflip*r*sign,0,h?d:w,h?w:d,l,c);
  surf(.026,.05,steel);surf(.0005,.001,0x30aab9);
  for(const n of sides){
   const m=surf(.062,.028,slate,.089,L*.128);m.position.z=n*.366*L;
   if(h)rod(g,.061*sign,-.083,n*L*.363,.012,.129,brass);
   else rod(g,n*.046,-.089,0,.008,.111,brass);
  }
  post(g,.332,.197,L*.811,-.157);mirrors.push({g,z,block});
  return block;
 }
 mirror('M1',M.M1,.6,'m1',true,.012,1);mirror('M2',M.M2,.6,'m2',true,.012,-1);
 mirror('M3',M.M3,.3,'premirror',false,.01744,1);
 const G=mirror('G2',M.G,.17,'grating',false,M.beta,-1);
 const grooves=[];for(let j=0;j<88;j++)grooves.push([0,-.00023,-.084+j*.001928,.048,.00041,.00061,0x3b5697]);
 batch(G,grooves);
 mirror('M4',M.M4,.4,'kb4',true,.01,1);
 const m5=mirror('M5',M.M5,.4,'kb5',false,-.01,-1);m5.parent.rotation.y=-.02;
 for(const [z,key] of [[M.jaws,'slit'],[M.slit,'pass']]){
  const g=optical(z,'slit',key),fine=z===M.slit;
  for(const n of sides){
   const a=fine?.00068:.0039;
   box(g,0,n*(.015+a),0,.048,.03,.009,teal);box(g,0,n*(.036+a),0,.063,.013,.024,navy);
   rod(g,0,n*.064,0,.009,.04,brass);
   if(!fine){box(g,n*.02,0,-.026,.032,.048,.011,steel);rod(g,n*.052,0,-.026,.007,.037,brass,'x');}
  }
  post(g,.397,.129,.078,-.096);
 }
 for(const [z,key] of [[M.C1,'col1'],[M.C2,'col2']]){
  const g=optical(z,'W · '+key,key);
  for(let j=0;j<10;j++)flange(g,-.045+.01*j,.0175,j%2?navy:slate,.00745);
  for(const n of sides)flange(g,n*.053,.0235,brass,.0027);
  post(g,.437,.089,.116,-.033);
 }
 const mcp=optical(M.MCP,'MCP','mcp');
 for(let j=0;j<4;j++)flange(mcp,.012*j-.016,.023,j%2?navy:brass,.006);
 const membrane=(g,z,s,tint)=>box(g,0,0,z,s,s,.00024,tint,glass(.36));
 membrane(mcp,.023,.032,steel);post(mcp,.462,.105,.089,-.048);
 const pol=optical(M.pol,'Co / SiN','film'),rotor=group('Co polarizer',null,[0,0,0],null,pol);
 const frame=group('45°',null,[0,0,0],null,rotor);frame.rotation.y=Math.PI/4;
 membrane(frame,0,.027,teal);
 for(const n of sides){
  box(frame,n*.0231,0,0,.015,.039,.023,n>0?red:blue);
  box(frame,0,n*.018,0,.033,.006,.007,slate);
 }
 flange(pol,0,.048,slate,.004);post(pol,.41,.139,.091,-.061);
 const au=optical(M.filter,'Au / SiN','attenuate');membrane(au,0,.023,brass);
 flange(au,0,.025,navy,.006);post(au,.455,.128,.086,-.041);
 const inCoupler=optical(112.598,'LIN','pin');
 const ring=flange(inCoupler,0,.017,brass,.0078);ring.rotation.y=Math.PI/4;
 rod(inCoupler,-.04,0,0,.006,.043,slate,'x');post(inCoupler,.443,.085,.067,-.042);
 const sample=optical(M.sample,'Co / Pt','magnet');
 for(const n of sides){
  flange(sample,n*.026,.029,n>0?red:blue,.009);
  box(sample,n*.014,0,0,.006,.036,.011,teal);
  box(sample,0,n*.015,0,.03,.006,.011,steel);
 }
 for(let j=0;j<13;j++)membrane(sample,-.0012+j*.0002,.022,j%2?0x256a97:silver).material.opacity=.116;
 post(sample,.441,.111,.084,-.043);
 const foil=optical(113.421,'Al / parylene','diode');
 membrane(foil,-.001,.034,0x3f86a2);membrane(foil,.001,.034,silver);flange(foil,0,.028,steel,.004);
 const ccd=optical(M.ccd,'PI-MTE','pixel');
 box(ccd,0,0,.048,.094,.089,.083,slate);box(ccd,0,0,.006,.067,.067,.005,navy);
 box(ccd,0,0,.001,.054,.054,.002,0x204776);
 for(let j=0;j<9;j++)box(ccd,0,.051,.011+.008*j,.088,.017,.004,steel);
 post(ccd,.451,.122,.156,-.058);
 const matrix=batch(ccd,series(192,(_,k)=>[((k%16)-7.5)*.003,((k>>4)-5.5)*.003,-.00031,.00266,.00266,.00045,navy]));
 const electrons=channel(active,deep,540,.92,16),photons=channel(active,light,812,.95,15);
 const pos=channel(active,teal,388,.96,11),neg=channel(active,violet,388,.95,11),aux=channel(active,red,442,.94,15);
 const pulse2=channel(active,0x079ab2,526,.86,11);
 const channels=[electrons,photons,pos,neg,aux,pulse2];
 const reference=[SX,HX].map(B=>trace(active,[B.origin,B.end],0x1172b1,.62));
 const track=trace(active,range(48.4,53.4,191,x=>pathPoint(HX,x)),deep,.98);
 const through=trace(active,[HX.axis(48.4),HX.axis(53.4)],light,.96);
 const reflect=trace(active,[HX.axis(50.9),add(HX.axis(50.9),[.056*Math.cos(2*seed.theta),.056*Math.sin(2*seed.theta),0])],violet,.91);
 const dumpTraces=[sxDump,hxDump].map(D=>trace(active,range(0,D.end,131,D.at),deep,.87));
 const opticsTrace=trace(active,[sxExitPoint(),...knots.map(sssAt)],light,.69);
 const lines=[...reference,...dumpTraces,track,through,reflect,opticsTrace];
 function sxExitPoint(){return SX.end;}
 const scatter=series(151,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.024+.976*frac(j*.381966011+.38))),p=j*2.343;
  return [r*Math.cos(p),r*Math.sin(p),Math.sin(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.0041*d,.000237,.151);
 function beam(s){
  const {B,i,x,gain,distance:d,u}=s,w=width(d),span=clamp(.082*d,.0049,.127),amp=clamp(.77*w,.00019,.025);
  const points=[],xpoint=t=>pathPoint(B,t,scale(B));
  const micro=[4,9,10,11,12,13,47,48,50,57,58,59,60,61].includes(i);
  if(micro){
   for(let j=0;j<gain.phase.length;j++)for(let k=-1;k<=1;k++){
    const v=frac(gain.phase[j]/TAU)-.5,t=x+span*(k+v),a=scatter[j];
    const p=xpoint(t);
    points.push(add(p,[0,a[1]*amp*.69,a[0]*amp+gain.p[j]*amp*2.04]));
   }
  }else for(const [a,b,c] of scatter){
   const p=xpoint(clamp(x+span*.269*c,0,B.length));points.push(add(p,[0,amp*b*.66,amp*a]));
  }
  pulse(electrons,points,w*.903);
  if(d<2.72&&s.seg){
   const lines=range(Math.max(s.seg.start,x-.52*d),Math.min(s.seg.end,x+.52*d),373,xpoint);
   pulse(pulse2,lines,w*.49);
  }
  if(i<=2||i===43||i===44){
   const a=[],b=[],m=s.seg||B.modules[0];
   for(let j=-5;j<=5;j++){
    const k=Math.floor((x-m.start)*2/B.period)+j,z=m.start+(k+.5)*B.period/2;
    if(z<m.start||z>m.end)continue;
    for(let n=0;n<18;n++)(k%2?a:b).push(add(B.axis(z),[0,.018*(frac(u*(k%2?-3:3)+n/18)-.5),.0041]));
   }
   pulse(pos,a,Math.min(.00069,w));pulse(neg,b,Math.min(.00069,w));
  }
  if(i===6||i===7||i===8||i===46){
   const h=i===46?HX:SX,a=[],b=[];
   if(i===8){
    for(let j=0;j<153;j++){
     const f=j/152,t=TAU*(f*2-u*2);
     a.push(add(B.axis(5.68+.36*f),[0,.026*Math.sin(t),.011]));
     b.push(add(B.axis(5.68+.36*f),[0,.026*Math.sin(t+s.phase),-.011]));
    }
   }else for(let j=0;j<157;j++){
    const p=TAU*j/156,n=.03+(i===6?-.018:.002)*u,t=h.axis(i===6?5.206:5.474);
    a.push(add(t,[0,n*Math.cos(p),(.044-n*.46)*Math.sin(p)]));
    b.push(add(t,[0,.032*Math.cos(p),.032*Math.sin(p)]));
   }
   pulse(pos,a,w*.74);pulse(neg,b,w*.65);
  }
  if(i<3||[6,7,8,46].includes(i))return;
  if(i>=49&&i<=56){seedPulse(s);return;}
  const a=[],b=[],pwr=Math.sqrt(Math.max(0,gain.power));
  for(let j=0;j<257;j++){
   const f=j/256,p=2*TAU*(f*1.5-u),z=x+Math.min(1.67,d*.421)*(f-.149);
   const phase=i<=5||i===47?Math.sin(f*29+j*.029)*.74:0;
   a.push(add(B.axis(z),[0,-w*1.33,(.36+1.91*pwr)*w*Math.sin(p+phase)]));
   if(j%6===0)b.push(add(B.axis(z),[0,w*(.78+f)*Math.cos(j),w*5*f*Math.sin(j*2.1)]));
  }
  pulse(photons,a,w*(.49+.73*pwr));pulse(neg,b,w*.44);
 }
 function seedPulse(s){
  const {x,distance:d,i,u}=s,w=width(d),a=[],b=[],c=[];
  if(i<=50){
   const p=range(x-d*.23,x+d*.34,139,t=>HX.axis(t));
   pulse(photons,p,w*.813);return;
  }
  if(i<=53){
   const origin=HX.axis(seed.center),angle=2*seed.theta;
   for(let j=0;j<133;j++){
    const t=j/132-.5;a.push(HX.axis(seed.center+d*.62*t));
    if(j<81)b.push(add(origin,[Math.cos(angle)*j*d*.004,Math.sin(angle)*j*d*.004,0]));
    const v=j/132;
    if(i===53)c.push(HX.axis(seed.center+.038*frac(v+u)));
   }
   pulse(photons,a,w*.72);pulse(neg,b,w*.63);pulse(pos,c,w*.338);return;
  }
  const shift=s.delay/seed.delay;
  for(let j=0;j<233;j++){
   const T=-8+j*.265,z=x+w*2.06*(s.delay-T),phase=TAU*(T/5-2*u);
   if(wake(T)>.008)a.push(add(HX.axis(z),[0,0,w*14*wake(T)*Math.sin(phase)]));
   if(initialPulse(T)>.035)b.push(add(HX.axis(z),[0,w*2.13*Math.cos(phase),w*2*Math.sin(phase)]));
  }
  pulse(photons,a,w*(.65+.335*shift));pulse(neg,b,w*.963);
 }
 function separate(s){
  const {B,dump,dx,u,distance:d}=s,w=width(d);
  const z=clamp(dx,0,dump.end),r=ease(z,dump.Q[0],dump.end);
  const p=scatter.map(([a,b,c])=>dump.local(z+clamp(w*4*c,-.12,.12),w*a*(.66+2.5*r),w*b*(.76+2.4*r)));
  pulse(electrons,p,w);
  pulse(photons,range(z-.25,z+.29,57,t=>B.axis(B.length+t)),w*.842);
  if(z>dump.end-.72){
   const power=ease(z,dump.end-.72,dump.end);
   pulse(aux,scatter.map(([a,b,c],j)=>dump.local(dump.end+.548*frac(j*.744+u),.058*a*power,.052*b*power)),.012*power+.001);
  }
 }
 function sss(s){
  const {i,u,z,distance:d}=s,w=width(d),a=[],b=[],c=[];
  const [h,v]=sssEnvelope(z),spread=Math.min(.059,Math.max(h,v)*5);
  // During reframing the focus leaves the beam path. No radiation
  // travels upstream with the camera or comes from the dump.
  if(s.back){
   const r=clamp(.004*d,.005,1.45);
   if(s.f<.58)pulse(pos,[sssAt(M.ccd)],r);
   if(s.f>.40)pulse(electrons,range(-Math.min(d*.08,.52),0,54,x=>add(feedFork.focus,[x,0,0])),r);
   return;
  }
  if(i===16||i===65){
   if(s.q<.83)pulse(aux,[s.dump.at(s.dump.end)],.041*(1-s.q));
   pulse(photons,range(3.81,4,60,t=>s.B.axis(s.B.length+t)),w);
   return;
  }
  if(s.turning){
   pulse(aux,range(0,TAU,96,t=>sssLocal(M.ccd-.001,.03*Math.cos(t),.03*Math.sin(t))),.0005);return;
  }
  const beam=series(173,(f,j)=>{
   const x=clamp(z+(f-.5)*Math.min(.29,.071*d),6,M.ccd);
   const p=j*2.399,t=Math.sqrt(frac(j*.5553));
   return sssLocal(x,t*Math.cos(p)*Math.min(h*3.2,w*2.18),t*Math.sin(p)*Math.min(v*3.2,w*2.18));
  });
  pulse(photons,beam,w);
  if(i===17||i===18){
   const p=i===17?35:40;
   for(let j=0;j<207;j++){
    const z0=p+(frac(j*.635+u*.26)-.5)*(i===17?2.53:.421);
    const r=i===17?.064*Math.sqrt(frac(j*.439)):.078*frac(u*5+j/207);
    a.push(sssLocal(z0,r*Math.sin(2.41*j),r*Math.cos(2.41*j)));
   }
  }else if(i>=19&&i<=22||i===27||i>=32&&i<=34){
   const span=Math.min(4.4,Math.max(.149,.61*d));
   for(let j=0;j<141;j++)for(const k of sides){
    const z0=z+span*(j/140-.5),[h0,v0]=sssEnvelope(z0);
    a.push(sssLocal(z0,k*h0*3.2,0));b.push(sssLocal(z0,0,k*v0*3.2));
   }
   if(i===19||i===20){
    for(let j=0;j<144;j++)c.push(sssLocal(M.M1+.003*j,-.003*j*.024,0));
   }
  }else if(i>=23&&i<=26){
   const span=Math.min(4.6,.69*d);
   for(let j=0;j<171;j++){
    const z0=z+span*(j/170-.5);
    for(const k of sides){
     if(z0>M.slit||z0<M.G)continue;
     const shift=dispersion(776+3*k)*clamp((z0-M.G)/20);
     (k>0?a:b).push(sssLocal(z0,0,shift*4.6));
    }
   }
  }else if(i===28){
   for(let j=0;j<150;j++){
    const q=frac(j*.232+u*3),p=TAU*j*.532;a.push(sssLocal(100+.023-.031*q,.023*q*Math.cos(p),.023*q*Math.sin(p)));
   }
  }else if(i===29||i===30||i===31){
   for(let j=0;j<183;j++){
    const p=j/182,t=TAU*(p*3-2*u),r=.008,z0=M.pol+.074*p;
    a.push(sssLocal(z0,r*Math.sin(t),.57*s.helical*r*Math.cos(t)));
    b.push(sssLocal(z0-.074,r*Math.sin(t),0));
   }
  }else if(i===35||i===36){
   const strength=Math.sqrt(s.pulse.T);
   for(let j=0;j<155;j++){
    const p=j/154,t=TAU*(p*3-2*u);
    a.push(sssLocal(M.sample-.041*(1-p),.006*Math.sin(t),.00342*s.helical*Math.cos(t)));
    b.push(sssLocal(M.sample+.042*p,strength*.006*Math.sin(t),strength*.00342*s.helical*Math.cos(t)));
    if(j%4===1)c.push(sssLocal(M.sample+.034*(frac(p+u)-.5),.009,.009));
   }
  }else if(i===37){
   for(let j=0;j<166;j++){
    const v=frac(j/166+u*3);b.push(sssLocal(113.421-.059+.059*v,.008*Math.cos(v*50),0));
   }
  }
  pulse(pos,a,w*.631);pulse(neg,b,w*.648);pulse(aux,c,w*.687);
 }
 const expose=beamWindow(T,body,[rotor],[matrix]);
 function update(id,f,s){
  active.visible=!!s;
  for(const m of channels){m.visible=false;m.count=0;}
  for(const r of roofs)r.m.visible=!s||s.back||s.B!==r.B||s.distance>18||Math.abs(s.x-r.x)>r.d+Math.max(.19,.81*s.distance);
  rotor.rotation.z=s&&!s.hx&&s.i>=30&&s.i<=41?Math.acos(s.helical):0;
  matrix.visible=!!s&&s.i>=37&&s.i<=41&&!s.turning;
  if(matrix.visible){
   for(let j=0;j<192;j++){
    const counts=s.pulse.pixels[j];
    matrix.setColorAt(j,paint.setHSL(.601-.489*clamp(counts/351),.87,.09+.61*clamp(counts/371)));
   }
   matrix.instanceColor.needsUpdate=true;
  }
  for(const v of lines)v.visible=false;
  expose(s);
  if(!s)return;
  const {i,hx,type}=s;
  for(let j=0;j<2;j++){
   reference[j].visible=+hx===j&&type==='und'&&!(i>=49&&i<=56);
   dumpTraces[j].visible=+hx===j&&type==='dump';
  }
  track.visible=through.visible=i>=49&&i<=56;
  reflect.visible=i>=51&&i<=53;opticsTrace.visible=i>=16&&i<=41;
  if(type==='und')beam(s);else if(type==='dump')separate(s);else sss(s);
 }
 const labels=[
  'SX1 · U1','35 mm','K / γ','Δs','b₁','SASE','Q1','BPM','Δφ','ΔE','b₁','SX1 · U4','SX1 · U6',
  'SX1 · U7','SX1 · DV','SX1 · e⁻','776 eV','GA','GMD','M1','M2','B₄C','M3','G2','C1','C2','30 µm','H','I₀','Co','±P₃','Au','M4','M5','LIN',
  'Co / Pt','0.1 T','Al','CCD','I / I₀','Co L₃','XMCD','60 Hz',
  'HX1','26 mm','U1','BPM','SASE','U8','D1–D4','R₅₆','C(400)','θʙ','ΔE','FBD','Δt','e⁻ + γ','U9','U11','U15','U19','U21','HX1 · DV','YAG','HX1 · e⁻','9.0 keV'
 ];
 felStages.forEach((id,i)=>{
  const s=felState(id,1),p=add(s.focus,[0,clamp(s.distance*.098,.007,.143),0]);
  mark(labels[i],labels[i],p,id,id);
 });
 update('',0,null);return {update,body,active,units,gaps,chicaneBends,dumpLines,screens,mirrors,channels,lines,matrix,rotor};
}
