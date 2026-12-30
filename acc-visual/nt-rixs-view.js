import {tools,colors,series,sides} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './nt-time.js';
import {RIXS as G,rixsStages,rixsPath as path,rixsPort as at,transverse,width,
 outgoing,hit,sensor,shiftAt,events,gate,xAt,yAt,scanData,flake} from './nt-rixs.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x7949ca,ice=0x19c9dc,mint=0x00ac9d,gold=0xfc9923,red=0xe35356,blue=0x196ec3;
const {P,Y,H,arrival,normal,T,target,detector,pixel,nx,ny}=G;
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const move=(p,d,l)=>add(p,mul(d,l));
const seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const tile=(x,y)=>move(move(P,H,x),Y,y);
const apertureColors=[blue,0x168fcd,mint,0x8e58cb,gold,red],orders=apertureColors.map((_,j)=>hit((j-2.5)*58,1.1));
const lossRays=[0,.34,1.1,2.4,3.2,4.2].map(loss=>hit(target.y,loss));
export function buildRixs(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('BL02U · hν² instrument',rixsStages[0]),active=group('BL02U · excitation and photon maps',rixsStages[0]);
 const obj=(name,i,p,d,g=body)=>group('BL02U · '+name,rixsStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),path.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const rims=[],streams=[],lids=[],cuts=[],traces=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function contour(pts,c,a=.57){const m=trace(active,pts,c,a);traces.push(m);return m;}
 function cut(obj,a,b,opacity=.3){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,opacity]);});}
 function tube(a,b,i,r=.043){
  const n=Math.ceil((b-a)/3.42);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n);
   const L=hi-lo,g=part('vacuum transport',i,(lo+hi)/2);
   shell(g,r,L,steel,.15);
   for(const k of sides)rims.push(flange(g,k*(L/2-.004),r+.006,slate,.004));
   if(L>.9){
    flange(g,0,r+.005,teal,.004);
    post(g,.395,.193,.14,-r-.026);
    if(j%2===0){
     rod(g,0,-.101,.215,.032,.13,steel);
     rod(g,0,-.187,.215,.048,.082,teal);
     for(let h=0;h<3;h++)rod(g,0,-.087-.018*h,.215,.04,.009,silver);
    }
   }
  }
 }
 for(const row of [[6.66,10.85,0],[11.15,19.686,1],[20.302,21.689,2],[22.292,25.879,3],
 [26.121,30.98,4],[31.22,53.843,6],[54.856,75.31,9],[76.606,78.997,18,.058],[79.795,87.831,20,.062]])tube(...row);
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
 const fe=tank('fixed mask',1,11,.3,.111);
 for(const k of sides){
  box(fe,k*.056,0,-.026,.089,.141,.029,brass);box(fe,0,.044*k,.026,.168,.07,.026,brass);
  for(const h of sides)rod(fe,h*.047,k*.075,.059,.006,.077,mint,'x');
 }
 cut(fe,0,1,.48);
 const jaws=[];
 for(const [s,i,vertical] of [[26,4,true],[31.1,5,false]]){
  const g=tank(vertical?'S1V':'S1H',i,s,.242,.094);
  for(const k of sides){
   const h=obj('knife edge',i,[0,0,0],null,g);if(!vertical)h.rotation.z=Math.PI/2;
   const b=box(h,0,.023*k,0,.078,.046,.005,brass);jaws.push({b,k,vertical});
   box(h,0,.062*k,0,.116,.036,.026,navy);rod(h,0,.118*k,0,.011,.079,steel);
   box(h,0,.159*k,0,.062,.033,.054,teal);
  }
  cut(g,i-1,i,.39);
 }
 for(const [id,i,s,L,r] of [['M0',2,20,.62,.122],['M1',3,22,.62,.122],['FVLSPGM',7,54.35,1.01,.15],
 ['spectrometer',19,79.4,.795,.107]])tank(id,i,s,L,r);
 const reflectors=[];
 for(const [j,m] of path.mirrors.entries()){
  const i=[2,3,7,8,10,11,17,17,19][j],isG=[3,8].includes(j);
  const g=bases(obj(m.id,i,m.p),cross(m.n,m.t),m.n,m.t);
  const w=j<2?.051:.026,d=j<2?.014:.006;
  box(g,0,-d/2-.000071,0,w,d,m.L,slate);
  box(g,0,-.000045,0,w,.000075,m.L,isG?0xe4a93d:0x26b8b8,{metalness:.25});
  for(const k of sides){
   box(g,0,-1.41*d,.36*k*m.L,1.24*w,d,m.L*.074,steel);
   rod(g,0,-2.59*d,.36*k*m.L,d*.58,d*1.5,brass);
  }
  box(g,0,-3.38*d,0,w*1.27,d*.81,m.L*.95,navy);
  if(isG)for(let u=0;u<41;u++){
   const t=(u-20)/20;
   box(g,0,-.000009,m.L*(.44*t-.031*t*t),w,.000014,.00059,navy);
  }
  if(j===1){
   rod(g,0,-d*2.65,0,.006,.036,teal);
   box(g,0,-d*4.9,0,.027,.024,.032,brass);
  }
  if(j===4||j===5)cut(g,16,18,.13);
  reflectors.push({m,g});
 }
 // Motorized sample cradle. A thin stage, flake and charge states share P.
 const sample=bases(obj('sample · goniometer',13,P),H,Y,mul(arrival,-1));
 box(sample,0,0,-.005,.024,.027,.006,slate);
 box(sample,0,0,-.00107,.013,.012,.00186,brass);
 box(sample,0,0,-.000073,.003,.0027,.000144,0x574383);
 rod(sample,0,-.033,-.006,.006,.043,steel);rod(sample,0,-.057,-.006,.018,.009,navy);
 for(const k of sides){
  rod(sample,.009*k,.011,-.0016,.0012,.004,silver,'z');
  rod(sample,.009*k,-.011,-.0016,.0012,.004,silver,'z');
 }
 const table=part('scatter arm · rotary stage',16,76);
 rod(table,0,-.113,0,.121,.057,slate);rod(table,0,-.079,0,.085,.016,teal);
 for(const k of sides)rod(table,.084*k,-.27,0,.019,.267,steel);
 const ring=flange(table,0,.165,brass,.006);ring.rotation.x=Math.PI/2;ring.position.y=-.113;
 const arm=obj('arm frame',17,mix(at(76),at(88),.5),unit(sub(at(88),at(76))));
 box(arm,0,-.544,0,.223,.104,11.95,slate);
 for(const k of sides)box(arm,k*.096,-.476,0,.023,.035,11.95,teal);
 for(let j=0;j<4;j++){
  const z=1.09+2.92*j-6;box(arm,0,-.667,z,.263,.2,.423,steel);
  for(const k of sides)rod(arm,k*.153,-.753,z,.081,.04,navy,'x');
 }
 // Cropped CCD neighbourhood, on a tilted sensor; each spot is a photon.
 const CCD=bases(obj('RIXScam · CCD',21,detector),T,Y,normal);
 box(CCD,0,0,-.00091,G.W*pixel,G.V*pixel,.0018,0x112447,{metalness:.1});
 for(const k of sides){
  box(CCD,.0142*k,0,-.00076,.002,.030,.0014,teal);
  box(CCD,0,.0144*k,-.00076,.026,.002,.0014,slate);
  for(let j=0;j<20;j++)box(CCD,.01572*k,-.01245+j*.00131,-.00069,.0014,.00056,.0013,brass);
 }
 box(CCD,0,0,-.004,.037,.041,.005,0x33665d);
 box(CCD,0,0,-.022,.076,.081,.031,slate);
 rod(CCD,0,0,-.057,.044,.038,steel,'z');
 for(let i=0;i<4;i++)rod(CCD,0,0,-.045-.009*i,.051,.003,teal,'z');
 function grid(parent,name,sx,sy,px,py,ox,oy,z){
  const mat=new TH.MeshBasicMaterial({color:0xffffff}),q=new TH.InstancedMesh(new TH.PlaneGeometry(px,py),mat,sx*sy);
  parent.add(q);q.name=name;const m=new TH.Matrix4();
  for(let x=0;x<sx;x++)for(let y=0;y<sy;y++)q.setMatrixAt(x*sy+y,m.makeTranslation((x-(sx-1)/2)*px+ox,(y-(sy-1)/2)*py+oy,z));
  return q;
 }
 const sheet=grid(sample,'NiPS₃ · synthetic islands',nx,ny,8e-6,8e-6,0,0,0);
 const sheetColors=[0x52478f,0x317cbe,0x35becb,0xf1c66a];
 for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)sheet.setColorAt(x*ny+y,new TH.Color(sheetColors[Math.round(flake(xAt(x),yAt(y))*3)]));
 const panel=grid(CCD,'Energy-gated counts · reconstructed',nx,ny,.0005,.0005,0,0,.000022);
 const dark=new TH.Color(0x152949),sea=new TH.Color(0x20c9c6),light=new TH.Color(0xffdf79);
 function colour(c){
  const p=clamp(c/14);return p<.5?dark.clone().lerp(sea,2*p):sea.clone().lerp(light,2*p-1);
 }
 const pixels=G.charge.map(q=>{
  const g=box(CCD,(q.col-G.W/2)*pixel,(G.V/2-q.row)*pixel,0,pixel*.946,pixel*.946,.000001,navy,{metalness:0});
  g.material=new TH.MeshBasicMaterial({color:navy});g.name="CCD charge pixel";return g;
 });
 const local=obj('Ni · core and valence occupancy',14,outgoing(target,76),null,active);
 bases(local,H,Y,mul(arrival,-1));
 for(const r of [.000046,.00011]){
  const loop=flange(local,0,r,steel,.00000147);loop.position.z=.000003;
  loop.material=new TH.MeshBasicMaterial({color:r>.00007?ice:gold});
 }
 const atom=tile(0,target.y*1e-6);
 const states=dots(25,0xe9f6ff,1,14),hole=dots(4,red,.98,15),promoted=dots(50,gold,.95,17);
 const colourRays=apertureColors.map(c=>dots(128,c,.96)),pulseCore=dots(261,violet,.97),
 selected=dots(51,0xffbe40,1,18),waist=dots(290,mint,.78),other=dots(290,gold,.78);
 const screenHits=channel(active,ice,events.length,.79,15);pulse(screenHits,events.map(q=>q.p),.000109);
 const recovered=dots(Math.max(...scanData.map(q=>q.events.length)),0xf2d077,.95,15);
 const crosshair=dots(118,0xf8f4da,.89,17),front=dots(124,0xd7505e,.91);
 
 const slitCuts=sides.map(k=>contour([tile(k*.000006,-.000161),tile(k*.000006,.000161)],gold,.82));
 const labels=[
  ['853 eV','853 eV',at(8)],['Front end','前端',at(11)],['M0','M0',G.m0.p],['M1','M1',G.m1.p],
  ['S1V','S1V',at(26)],['S1H','S1H',at(31.1)],['BL02U','BL02U',at(42)],['M2','M2',G.m2.p],
  ['BL-G900','BL-G900',G.blG.p],['Eᵢₙ','入射能量',at(71)],['M3a','M3a',G.m3a.p],['M3b','M3b',G.m3b.p],
  ['Image plane','像平面',P],['NiPS₃','NiPS₃',P],['Ni L₃','Ni L₃',atom],['d–d','d–d',atom],
  ['150°','150°',P],['M4','M4',at(76.27)],['43×','43×',at(78.13)],['Spec-G1000','Spec-G1000',G.sg.p],
  ['Eₒᵤₜ','出射能量',at(84.28)],['CCD','CCD',detector],['16 µm','16 µm',target.p],
  ['Centroid','电荷质心',target.p],['Events','光子计数',detector],['ΔE','能损',target.p],
  ['d–d','d–d',target.p],['X scan','横向扫描',P],['Elastic','弹性',detector],['d–d','d–d',detector]
 ];
 labels.forEach(([a,b,p],i)=>mark(a,b,p,rixsStages[i],rixsStages[i]));

 const ray=(s,q,targetScale=1)=>{
  const p=outgoing(q,s),main=outgoing(target,s);
  return mix(main,p,targetScale);
 };
 function transport(s){
  const {i,s:d,distance:r}=s,R=clamp(.0024*r,.00000075,.0046);
  const a=Math.max(4,d-.37*r),b=Math.min(88,d+.26*r);
  const head=clamp(d,a,b);
  if(i<13){
   const span=seq(a,head,108,x=>at(x));
   pulse(pulseCore,span,R*.84);
   if(i===0){
    pulse(waist,seq(a,d,220,x=>move(at(x),transverse(x),.039*Math.sin(TAU*(x-d)/.156))),R*.62);
   }else if(i===1){
    const halted=[];
    for(const k of sides)for(let j=0;j<24;j++){
     const t=j/23,x=10.736+t*.225;
     halted.push(move(at(x),Y,k*(.018+.008*t)));
    }
    if(d<11.2)pulse(front,halted.filter((_,j)=>10.736+(j%24)*.225/23<=d+.042),.00125);
   }
   if(i>0&&i<8)for(const j of [0,1]){
    const rows=[];
    for(const k of sides)rows.push(...seq(a,b,117,x=>move(at(x),j?Y:transverse(x),k*width(x,!!j)*1e-6*8)));
    pulse(j?other:waist,rows,R*.52);
   }
   if(i>=8){
    orders.forEach((q,j)=>{
     const spread=clamp(r/.033,1,43);
     const pts=seq(a,b,104,x=>{
      const v=Math.min(76,x);
      const h=q.y*1e-6*spread*clamp((v-G.blG.s)/21.5);
      return move(at(v),Y,h);
     });
     pulse(colourRays[j],pts,R*.56);
    });
    if(i===10||i===11){
     const fan=[];
     for(const k of sides)fan.push(...seq(a,b,100,x=>move(at(x),transverse(x),k*width(x,false)*5e-6)));
     pulse(waist,fan,R*.66);
    }
   }
   pulse(selected,[i===12?s.focus:at(d)],R*1.67);
  }else if(i===16||i===17||i===18||i===19||i===20||i===21){
   const start=Math.max(76,a);
   if(i===16)pulse(waist,seq(a,76,117,x=>outgoing(target,x)),R*.74);
   const row=seq(start,head,125,x=>outgoing(target,x));
   pulse(pulseCore,row,R*.85);
   const set=i<=18?orders:lossRays;
   set.forEach((q,j)=>{
    const scale=i<=18?clamp(r/.025,1,37):clamp(r/.29,1,12);
    pulse(colourRays[j],seq(start,b,110,x=>ray(x,q,scale)),R*.62);
   });
   pulse(selected,[s.point],R*1.65);
  }
 }
 function sampleFlow(s){
  if(s.i===14||s.i===15){
   local.visible=true;
   const spot=(a,r)=>move(tile(r*Math.cos(a),target.y*1e-6+r*Math.sin(a)),arrival,-.000004);
   const inner=spot(Math.PI,.000046),outer=spot(Math.PI,.00011),down=spot(Math.PI/4,.00011);
   const rest=series(5,(_,j)=>spot(Math.PI+(j+1)*TAU/6,.000046));
   rest.push(...series(6,(_,j)=>spot(Math.PI/4+(j+1)*TAU/8,.00011)));
   pulse(states,rest,.0000059);
   const d=mix(down,inner,s.relax);
   if(s.excite>.3&&s.relax<.78)pulse(hole,[inner],.0000086);
   pulse(promoted,[mix(inner,outer,s.excite),d],.0000072);
   if(s.i===14&&s.excite<.68)pulse(pulseCore,seq(-.00016,0,48,x=>move(mix(inner,outer,s.excite),arrival,x)),.00000186);
   if(s.i===15&&s.relax>.38)pulse(other,seq(0,.00025*s.relax,72,x=>move(d,G.toM4,x)),.0000025);
  }else{
   pulse(waist,seq(-.00016,.00016,145,y=>tile(0,y)),.00000272);
   pulse(selected,[s.i===13?tile(0,lerp(-.00014,target.y*1e-6,ease(s.f,.02,.61))):atom],.0000072);
   for(const line of slitCuts)line.visible=true;
   if(s.i===13){
    const pts=orders.map(q=>tile(0,q.y*1e-6));
    pts.forEach((p,j)=>pulse(colourRays[j],seq(-.00027,0,52,x=>move(p,arrival,x)),.00000208));
   }
  }
 }
 function record(s){
  const {i}=s;
  if(i===22){
   const moveIn=1-ease(s.f,0,.32),p=move(target.p,G.toCCD,-moveIn*.002);
   pulse(selected,[p],clamp(s.distance*.006,.0000013,.000085));
  }
  if(i===23){
   const p=sensor((G.center[0]-G.W/2)*pixel,(G.V/2-G.center[1])*pixel),d=.000045*(1-.77*s.center);
   pulse(crosshair,[...seq(-d,d,47,t=>move(p,T,t)),...seq(-d,d,47,t=>move(p,Y,t))],.00000068);
   pulse(selected,[p],Math.max(s.distance*.0048,.0000021));
  }
  if(i===24){if(s.written)pulse(selected,[events[s.written-1].p],.000235);}
  if(i===25||i===26){
   const pts=events.filter(q=>i===25||gate(q.loss,1)&&q.loss<=.65+3.95*s.cut);
   const pos=q=>sensor(shiftAt(G.energy-lerp(G.energy-q.eout,q.loss,s.correct)),q.dy);
   pulse(recovered,pts.map(pos),.00011);
   if(i===25||s.probe.loss<=.65+3.95*s.cut)pulse(selected,[pos(s.probe)],.000226);
   if(i===26){
    const edge=[.65,lerp(.65,4.6,s.cut)];
    pulse(crosshair,edge.flatMap(e=>seq(-.008,.008,56,y=>sensor(shiftAt(G.energy-e),y))),.000058);
   }
  }
  if(i>=27){
   const rows=scanData[s.scan];
   if(s.s>87.8)pulse(recovered,rows.events.map(q=>q.p),.000105);
   if(s.s<76.004)sampleFlow(s);
   if(i===28&&s.f>.85||i===29){
    panel.visible=true;
    for(let x=0;x<nx;x++)for(let y=0;y<ny;y++){
     const [a,b]=scanData[x].rows[y];
     panel.setColorAt(x*ny+y,colour(lerp(a,b,s.mode)));
    }
    panel.instanceColor.needsUpdate=true;recovered.visible=false;
   }
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;local.visible=false;
  for(const m of streams){m.count=0;m.visible=false;}
  for(const m of traces)m.visible=false;
  for(const m of lids)m.visible=!s;
  for(const m of rims){m.material.transparent=!!s;m.material.opacity=s ? .37 : 1;m.material.depthWrite=!s;}
  for(const [m,a,b,alpha] of cuts){
   const hide=i>=a&&i<=b;m.material.transparent=hide;m.material.opacity=hide?alpha:1;m.material.depthWrite=!hide;
  }
  screenHits.count=i===24?s.written:0;screenHits.visible=screenHits.count>0;
  for(const {b,k,vertical} of jaws)b.position.y=k*(.023+(vertical?.000045:.000521));
  panel.visible=false;sample.position.fromArray(i>=27?tile(-xAt(s.scan)*1e-6,0):P);
  for(const [j,m] of pixels.entries()){
   const q=G.charge[j];m.visible=(i===22||i===23)&&s.distance<.00183;
   if(!m.visible)continue;
   const fraction=s.pulse*q.weight;
   m.material.color.copy(colour(14*fraction));
   m.position.z=fraction*2.3e-6;
  }
  if(!s)return;
  if(i<13||i>=16&&i<=21)transport(s);else if(i<=15)sampleFlow(s);else record(s);
 }
 update('',0,null);
 return {body,active,update,reflectors,sample,CCD,pixels,screenHits,panel,sheet,jaws};
}
