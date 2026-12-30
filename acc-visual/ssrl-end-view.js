import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './ssrl-time.js';
import {BL as G,CU,endPort as at,endPath,endStages,base,shift,phase,damping,signal,shell as neighbors,model,windowK,result} from './ssrl-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xde3d72,ice=0x09bcdb,violet=0x7142c7,gold=0xffac21,red=0xde4550,green=0x069471,copper=0xcc713b;
const {X,Y,Z,D,H,P,E0,minE,maxE,slit,mono,gap,mid,inlet,C,outlet,screen,readout,d220,hc,c}=G;
const seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass,trace}=tools(kit,root);
 const body=group('BL4-1 · XAS',endStages[0]),active=group('BL4-1 · EXAFS',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('BL4-1 · '+name,endStages[i],p,d,g);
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



 for(const q of [[10,11.87,0],[12.23,14.35,1],[14.65,16.75,2],[17.01,19.01,3]])pipe(...q);
 const fan=part('angular pick-off',1,12.05);
 shell(fan,.135,.36,silver,.119);post(fan,.4,.37,.29,-.147);
 for(const k of sides)flange(fan,k*.18,.135,steel,.006);
 for(const [x,w] of [[.049,.077],[-.024,.018],[-.073,.018],[-.118,.032]])box(fan,x,0,0,w,.118,.022,brass);
 for(const k of sides)box(fan,-.027,k*.074,0,.257,.031,.026,slate);
 cut(fan,0,2,.53);
 const limiter=aperture('branch mask',2,14.5,.0053,.004,.3,.102);
 const window=tank('window assembly',3,16.88,.26,.096);
 for(const h of [-.031,.031]){
  flange(window,h,.051,teal,.009);const film=rod(window,0,0,h,.041,.0014,ice,'z',glass(.16));
 }
 cut(window,2,4,.25);
 const input=aperture('vertical entrance slit',4,slit,.006,.00025,.198,.095);
 const chamber=part('LN₂ cryostat',5,19.321);
 shell(chamber,.111,.17,silver,.134);post(chamber,.42,.239,.19,-.134);
 for(const j of sides){
  flange(chamber,j*.085,.113,slate,.006);
  rod(chamber,j*.056,-.111,0,.009,.11,ice);
  for(let k=0;k<4;k++)rod(chamber,j*.056,-.093-.014*k,0,.014,.008,steel);
 }
 rod(chamber,0,-.178,0,.034,.092,navy,'x');
 cut(chamber,4,10,.23);
 const crystals=sides.map((k,j)=>{
  const g=obj(j?'Si(220) exit':'Si(220) entrance',6+j,j?mid.B:mid.A);
  box(g,0,k*.00055,0,.032,.0011,.024,j?blue:ice);
  box(g,0,k*.0028,0,.032,.0034,.024,navy);
  box(g,0,k*.00543,0,.027,.00186,.024,brass);
  for(const b of sides){
   rod(g,0,k*.0076,b*.008,.0011,.033,teal,'x');
   box(g,b*.012,k*.0101,0,.003,.005,.022,steel);
  }
  box(g,0,k*.0146,0,.042,.004,.033,slate);
  rod(g,0,k*.021,0,.007,.009,brass);
  cut(g,5,9,.56);return g;
 });
 pipe(19.406,19.555,9,.034);
 function ion(id,x,i){
  const g=part(id,i,x);
  box(g,0,-.04,0,.121,.011,.227,slate);
  for(const j of sides){
   box(g,0,j*.016,0,.069,.002,.152,j>0?copper:teal);
   box(g,0,j*.033,0,.1,.011,.214,steel);
   flange(g,.112*j,.022,navy,.004);
   rod(g,0,0,.109*j,.021,.00021,ice,'z',glass(.13));
   box(g,j*.053,0,0,.005,.074,.217,teal,glass(.17));
   rod(g,j*.029,.046,j*.063,.008,.032,brass);
   rod(g,j*.029,.064,j*.063,.012,.009,navy);
   for(const l of sides)rod(g,j*.042,0,l*.096,.004,.083,steel);
  }
  post(g,.188,.113,.136,-.067);
  cut(g,9,37,.45);return g;
 }
 const i0=ion('I₀ ion chamber',inlet,10),it=ion('Iₜ ion chamber',outlet,24);
 const holder=part('motorized specimen ladder',12,C);
 box(holder,0,-.132,0,.173,.022,.125,slate);
 for(const j of sides){
  box(holder,j*.038,0,0,.012,.176,.017,navy);
  rod(holder,j*.055,-.021,0,.005,.213,silver);
  rod(holder,j*.055,-.11,0,.012,.048,teal);
  box(holder,0,j*.086,0,.089,.01,.022,steel);
 }
 for(let j=-2;j<=2;j++){
  flange(holder,0,.017,steel,.003).position.y=j*.034;
  if(j)rod(holder,0,j*.034,0,.013,.002,j>0?slate:teal,'z');
 }
 post(holder,.19,.139,.109,-.151);cut(holder,11,37,.4);
 const foil=part('Cu foil',13,C);
 box(foil,0,0,.00017,.032,.029,.00034,copper,glass(.52));
 const dump=part('transmission absorber',25,screen);
 shell(dump,.051,.106,steel,.196);
 rod(dump,0,0,.026,.043,.052,slate,'z');flange(dump,-.053,.052,teal,.005);
 post(dump,.15,.133,.138,-.083);cut(dump,23,37,.48);
 const card=obj('signals and Fourier modes',26,shift(readout,Z,-.004));
 box(card,0,0,-.009,.316,.177,.018,navy);
 box(card,0,0,.00021,.296,.158,.001,0xdfeef7);
 box(card,0,-.143,-.013,.025,.127,.026,slate);
 box(card,0,-.213,-.018,.144,.013,.077,steel);
 for(const k of sides)box(card,k*.145,-.073,.0022,.011,.004,.003,k<0?teal:brass);
 cut(card,23,26,.47);
 const display=obj('active plot',26,readout,null,active);
 trace(display,[[-.134,0,.002],[.134,0,.002]],slate,.54);
 for(let j=-2;j<=2;j++)trace(display,[[j*.059,-.065,.002],[j*.059,.065,.002]],steel,.25);
 const lattice=obj('FCC first neighbors',14,P,null,active);
 const atom=(v,r,col)=>{
  const m=new TH.Mesh(new TH.SphereGeometry(r,14,10),new TH.MeshStandardMaterial({color:col,metalness:.36,roughness:.38}));
  m.position.fromArray(v);lattice.add(m);return m;
 };
 const R=.00423,A=CU.R,origin=atom([0,0,0],.00055,brass);
 const cores=neighbors.map((d,i)=>{
  const x=mul(d,R);
  trace(lattice,[x,[0,0,0]],slate,.32);return atom(x,.000429,i===3?teal:copper);
 });
 const outgoing=series(4,()=>{const g=new TH.Mesh(new TH.SphereGeometry(1,22,12),new TH.MeshBasicMaterial({color:0x008ba7,wireframe:true,transparent:true,opacity:.14,depthWrite:false}));lattice.add(g);return g;});
 const photons=dots(160,ice),spectral=dots(110,violet),golden=dots(120,gold,.98,15),ref=dots(240,teal,.96);
 const eMinus=dots(150,blue),ions=dots(160,pink),routes=dots(250,teal,.64),inWave=dots(211,ice,.88),back=dots(211,pink,.9);
 const first=dots(211,violet,.95),second=dots(211,teal,.9),target=dots(211,red,.97);
 const span=(a,b,n,t)=>series(n,(_,j)=>mix(a,b,frac(j/n+t)));
 function transport(s){
  const {i,f,distance:d,cr}=s,x=s.s,a=Math.max(4,x-d),b=Math.min(screen,x+d*.81);
  const point=x=>x<=mono?base(x):shift(base(x),Y,cr.height*clamp((x-mono)/cr.dx));
  const r=clamp(d*.0044,.00028,.009);
  if(i<3){
   const fan=j=>seq(4,12.05,91,k=>[k,0,.004*k*j]);
   pulse(spectral,fan(0),r*.42);pulse(golden,fan(1),r*.42);
  }
  const pts=series(150,(_,j)=>point(lerp(a,b,frac(j/150+f*.6))));
  pulse(photons,pts,r*.63);
  if(i>=5&&i<=9){
   const ray=span(cr.A,cr.B,34,f*1.27);pulse(golden,ray,.00037);
   pulse(spectral,span(cr.B,point(Math.max(cr.B[0],b)),71,f),r*.83);
  }
  if(i===3||i===4){
   const rays=series(78,(_,j)=>add(at(slit-.011),[0,.018*Math.sin(j*.54),.018*Math.cos(j*.54)]));
   pulse(ions,rays,.00081);
  }
 }
 function charge(s,x){
  const v=[],u=[];
  for(let j=0;j<42;j++){
   const t=frac(j*.437+s.f*.92);
   const p=add(at(x-.062+.124*frac(j*.617),s.m.e),[0,0,.01*Math.sin(j)]);
   u.push(shift(p,Y,.015*t));v.push(shift(p,Y,-.015*t*.74));
  }
  pulse(eMinus,u,.00083);pulse(ions,v,.00114);
 }
 function physics(s){
  const {f,i,t,m}=s,k=m.k;
  if(i===13||i===14){
   const a=shift(P,D,-.011),b=shift(P,D,.011);
   pulse(photons,span(a,P,45,f),.000124);
   if(m.e<E0)pulse(photons,span(a,b,87,f),.00013);
   if(m.e>E0)pulse(eMinus,span(P,shift(P,Y,.005),28,f),.00009);
   if(i===14){
    const radius=.00121;
    const xyz=series(47,(q,j)=>add(P,[radius*Math.cos(q*TAU),radius*Math.sin(q*TAU),0]));
    pulse(routes,xyz,.000036);pulse(golden,[shift(P,D,-radius)],.000237);
    if(f<.51)pulse(ions,[shift(P,D,radius)],.000225);
    pulse(eMinus,[shift(P,D,radius+ease(f,.51,1)*.0029)],.00018);
   }
   return;
  }
  const n=neighbors[3],a=unit([n[1],-n[0],0]),length=2*k*A,clock=f*TAU;
  for(let j=0;j<4;j++){
   const v=frac(f+j*.25),g=outgoing[j];g.visible=i>=15&&i<=17;
   g.scale.setScalar(R*(.05+.93*v));g.material.opacity=.127*(1-v)+.021;
  }
  for(let j=0;j<12;j++){
   const q=i===22?2.5*s.spread.dr[j]/A*ease(f,0,.22):0;
   cores[j].position.fromArray(mul(neighbors[j],R*(1+q)));
   cores[j].visible=i>=16;
  }
  if(i>=15){
   const u=[],v=[],both=[];
   const loss=i===22?damping(k):1;
   const h=.00086;
   for(let j=0;j<180;j++){
    const x=j/179,w=shift(P,n,x*R),b1=Math.sin(length*x*.5-clock),b2=Math.sin(length*(1-x*.5)+s.phase-clock);
    u.push(shift(w,a,h*b1));v.push(shift(w,a,h*loss*b2));
    both.push(shift(w,a,h*.57*(b1+loss*b2)));
   }
   pulse(inWave,u,.000063);
   if(i>=18)pulse(back,v,.000062);
   if(i>=19){
    pulse(ref,both,.000048);
    pulse(golden,[shift(P,a,h*Math.sin(s.delta))],.000213);
   }
   const walker=i===18?1-t:t;
   if(i===22){
    // A crest for each scatterer. All leave the shell with the same
    // reference phase. The round trip adds 2k ΔR to the returned phase.
    const rays=[],near=[];
    neighbors.forEach((d,j)=>{
     const z=frac(2*f-s.spread.angles[j]/TAU);
     for(let h=0;h<12;h++)rays.push(shift(P,d,R*(1-.73*frac(z-h*.012))));
     near.push(shift(P,d,R*(.21+.12*(1+Math.cos(s.spread.angles[j]-clock)))));
    });
    pulse(ions,rays,.00008);
    pulse(eMinus,near,.00017);
   }else if(i<=18)pulse(eMinus,neighbors.map(d=>shift(P,d,R*walker)),.000109);
  }
 }

 function analyze(s){
  const {i,t,f,data}=s;
  const graph=(stream,items,fn,scale=1,count=1)=>{
   const pts=series(175,(x,j)=>{
    const raw=items===data.raw;
    const m=items[Math.round((items.length-1)*x*(raw&&count<1?s.index/(items.length-1):count))];
    const q=raw?(m.e-minE)/(maxE-minE):x*count;
    return add(readout,[(q-.5)*.261,fn(m)*scale,.004]);
   });
   pulse(stream,pts,.00147);
  };
  if(i===26||i===27){
   graph(first,data.raw,m=>m.I0/1.86e6-.5,.114,t);
   graph(second,data.raw,m=>m.I1/1.86e6-.5,.114,t);
   if(i===27)graph(target,data.raw,m=>m.mu-1,.071,t);
  }else if(i===28||i===29){
   graph(first,data.raw,m=>m.mu-1,.067,i===28?t:1);
   if(i===29)graph(second,data.raw,m=>m.bg-1,.066,t);
  }else if(i<=32){
   const y=i===30?m=>m.chi*9:m=>m.weighted;
   graph(first,data.data,y,.021);
   if(i===32)graph(second,data.data,m=>m.v,.021,t);
  }else{
   graph(first,data.naive.grid,m=>m.A-2.98,.018,i===33?t:1);
   if(i>=35)graph(second,data.cal.grid,m=>m.A-2.98,.018,i===35?t:1);
   pulse(golden,[add(readout,[(s.trial.r-2.75)*.261/3.5,(s.trial.A-2.98)*.018,.006])],.0047);
  }
  const cursor=i<30?(s.m.e-minE)/(maxE-minE):t;
  if(i<=32)pulse(golden,seq(-.064,.064,34,y=>add(readout,[(cursor-.5)*.261,y,.007])),.00074);
 }
 const labels=[
  ['20 poles','20 极磁场',at(7)],['BL4-1','BL4-1',at(12.05)],['0.75 mrad','0.75 mrad',at(14.5)],
  ['Window','真空窗',at(16.88)],['19.12 m slit','19.12 m 狭缝',at(slit)],['Liquid nitrogen','液氮冷却',mid.A],
  ['Si(220) · 1','Si(220) · 1',mid.A],['Si(220) · 2','Si(220) · 2',mid.B],['Variable exit','可变出射高度',mid.B],
  ['Unfocused beam','非聚焦光束',at(19.5)],['I₀', 'I₀',at(inlet)],['Ion pairs','离子对',at(inlet)],
  ['Sample ladder','样品架',P],['K edge','K 吸收边',P],['1s vacancy','1s 空穴',P],['Photoelectron','光电子',P],
  ['12 Cu neighbors','12 个近邻铜原子',P],['Outgoing wave','出射波',P],['Backscattering','背散射',P],
  ['Round trip','往返相位',P],['Absorption rises','吸收增强',P],['Absorption drops','吸收减弱',P],
  ['Damping','振幅衰减',P],['Transmission','透射光',P],['Iₜ','Iₜ',at(outlet)],['Current','电流',at(outlet)],
  ['Log ratio','比值取对数',readout],['Source drift','光强漂移',readout],['μt','μt',readout],['Smooth atom','光滑背景',readout],
  ['k · Å⁻¹','k · Å⁻¹',readout],['k²χ','k²χ',readout],['Hann','汉宁窗',readout],['Fourier sum','傅里叶求和',readout],
  ['Apparent R','表观距离',readout],['Phase correction','相位校正',readout],['First shell','第一近邻壳层',readout],
  ['Cu · K','铜 · K 边',P]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,p===readout?add(p,[.113,.021,0]):j>=17&&j<=22?add(p,[.0031,0,0]):p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?c:1;m.material.depthWrite=!open;
  }
  const cr=s?.cr||mid;
  crystals.forEach((g,j)=>{g.position.fromArray(j?cr.B:cr.A);bases(g,cr.t,cr.n,H);});
  lattice.visible=i>=14&&i<=22;foil.visible=!lattice.visible;
  lattice.children.forEach(m=>{if(m.isLine)m.visible=i>=16;});
  cores.forEach(m=>m.visible=i>=16);
  outgoing.forEach(m=>m.visible=false);
  display.visible=i>=26;
  if(!s)return;
  if(i<=12)transport(s);
  if(i===10||i===11)charge(s,inlet);
  if(i>=13&&i<=22)physics(s);
  if(i>=23&&i<=26){
   pulse(photons,span(at(19.57,s.m.e),at(C,s.m.e),121,f),.0013);
   pulse(golden,span(at(C,s.m.e),at(screen,s.m.e),Math.ceil(121*s.m.ratio),f),.00125);
   if(i>=24)charge(s,outlet);
  }
  if(i>=26)analyze(s);
 }
 update('',0,null);
 return {body,active,update,streams,crystals,foil,lattice,cores,card,display};
}
