import {SLS,slsRing as ring,slsMagnets,slsRF,slsKickers,slsMonitors,slsIDs,slsPorts,offset,track,optics,oscillation,xilWorld} from './sls-ring-orbit.js';
import {slsStages,slsState} from './sls-ring.js';
import {feedTR} from './sls-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './sls-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R,first}=SLS;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'sls-'+k;
export function buildSlsRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('PSI · SLS 2.0',null),active=group('SLS · 2.7 GeV',null);
 const mount=(z,name,key)=>group(name,ch(key),ring.at(z),ring.dir(z),body);
 const dipoles=[],rfs=[],kickers=[],roofs=[],bpms=[],ids=[],ports=[];
 const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({metalness:.36,roughness:.43});
 const paint=new T.Color(),part=new T.Object3D();
 function batch(g,list,geo=cube){
  const m=new T.InstancedMesh(geo,metal,list.length);
  list.forEach(([x,y,z,w,h,l,c,roll=0,heading=0],i)=>{
   part.position.set(x,y,z);part.scale.set(w,h,l);part.rotation.set(0,heading,roll,'YXZ');part.updateMatrix();
   m.setMatrixAt(i,part.matrix);m.setColorAt(i,paint.setHex(c));
  });
  g.add(m);return m;
 }
 function cap(m,s,r){roofs.push({m,s,r});return m;}


 // Group short sections into batches, keeping the upper halves removable.
 const blocks=new Map(),monitors=[],fcs=[];
 function row(s,x,y,w,h,l,c,a=0){
  const j=Math.floor(s/.67);
  if(!blocks.has(j))blocks.set(j,[[],[]]);
  const f=ring.frame(s),p=offset(s,-x,y);
  blocks.get(j)[y>0?1:0].push([p[0],p[1],p[2],w,h,l,c,a,Math.PI*.5-f.theta]);
 }
 function open(s){
  for(const p of slsPorts){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(z>0&&z<.212)return true;
  }
  return false;
 }
 for(const m of slsMagnets){
  const {s,l,type,family}=m;
  if(type==='B'){
   dipoles.push(m);
   const reverse=family==='AN'||family==='ANM',core=family==='BN'||family==='BS',n=reverse?2:core?9:4;
   const tint=reverse?violet:core?family==='BS'?red:0x1e6794:teal;
   for(let j=0;j<n;j++){
    const x=m.a+(j+.5)*l/n,w=.991*l/n;
    for(const k of sides){
     row(x,.009,k*.023,.099,.019,w,tint);
     row(x,-.013,k*.046,.136,.024,w,reverse?brass:core?0xbd7041:steel);
     row(x,-.068,k*.032,.029,.065,w,slate);
     row(x,.001,k*.081,.189,.04,w,navy);
     if(reverse)row(x,.013,k*.107,.071,.009,w*.761,silver);
     if(family==='BS'&&j>=3&&j<=5)row(x,.022,k*.118,.134,.034,w,red);
    }
   }
  }else{
   const clear=open(s),qa=family==='QA';
   function lens(n,z,l,c){
    const rad=qa?.064:.036;
    for(let j=0;j<n;j++){
     const a=(j+.5)*TAU/n,r=Math.cos(a),p=Math.sin(a);
     const part=(R,w,h,c)=>{
      if(clear&&r>0&&Math.abs(R*p)<.011+(w*Math.abs(p)+h*Math.abs(r))/2)return;
      row(z,R*r,R*p,w,h,l,c,a);
     };
     part(rad,.035,.095/n,c);part(rad+.03,.018,.186/n,brass);part(rad+.05,.022,.402/n,slate);
    }
   }
   if(family==='SOQ'){
    lens(6,s-.041,.092,0xb96949);lens(8,s+.049,.057,violet);
   }else lens(type==='S'?6:4,s,l*.955,type==='S'?0xa95332:m.pol>0?teal:blue);
   for(const a of sides){
    const D=qa?.129:.097;
    row(s,0,D*a,D*2,.019,l*.987,navy);
    row(s,-D,.042*a,.019,.089,l*.981,steel);
    if(!clear)row(s,D,.042*a,.019,.089,l*.981,steel);
   }
  }
  row(s,0,-.159,.231,.021,l*.958,slate);row(s,0,-.226,.144,.128,l*.651,steel);row(s,0,-.316,.218,.044,l*.751,navy);
 }
 for(const z of slsMonitors){
  const r=z<0?.056:.036;
  bpms.push(z);
  for(const a of sides){
   row(z,0,a*r,r*2,.018,.066,silver);
   for(const j of sides)row(z,j*.016,a*r*.775,.007,.012,.022,brass);
   row(z-.05,0,a*(r+.012),.111,.021,.021,teal);
  }
 }
 for(const [j,parts] of blocks){
  for(let k=0;k<2;k++){
   const list=parts[k];if(!list.length)continue;
   const m=batch(body,list);m.name='SLS · '+(j*.67).toFixed(2);
   if(k)cap(m,(j+.5)*.67,.574);
  }
 }
 const pipe=kit.pipe(range(.053,C-3.643,3279),.009,steel,body);Object.assign(pipe.material,glass(.211));
 for(const d of slsKickers){
  const g=mount(d.s,d.name,d.name==='K3'?'third':d.name==='K4'?'fourth':'bump');kickers.push(g);
  const tube=shell(g,.039,d.l,0xbdd3e1,.274);tube.scale.y=.613;
  for(const a of sides){
   const rows=[[0,a*.033,0,.084,.018,d.l,d.pol>0?teal:blue],[0,a*.055,0,.118,.018,d.l,brass]];
   for(let j=0;j<22;j++)rows.push([0,a*.084,d.l*((j+.5)/22-.5),.134,.029,d.l/23,j%2?slate:navy]);
   const m=batch(g,rows);if(a>0)cap(m,d.s,d.l*.5);
   flange(g,a*(d.l*.5+.006),.045,steel,.003);
  }
  post(g,.207,.181,.281,-.119);
 }
 // Four HOM-damped 500 MHz cells in 05L, two passive superconducting
 // 1.5 GHz cells in a common vessel at 09L.
 const passive=[],loads=[];
 function cavity(s,h){
  const g=mount(s,h?'1.5 GHz':'500 MHz',h?'harmonic':'field');
  const scale=h?.38:1,profile=[[-.235,.049],[-.128,.049],[-.08,.116],[-.121,.171],[-.109,.213],[-.066,.249],[0,.264]];
  const shape=profile.concat(profile.slice(0,-1).reverse().map(([z,r])=>[-z,r]));
  const metal=new T.MeshStandardMaterial({color:h?0xa5c6e8:0xd48c5f,side:T.DoubleSide,metalness:.56,roughness:.356});
  for(let k=0;k<2;k++){
   const geo=new T.LatheGeometry(shape.map(([z,r])=>new T.Vector2(r*scale,z*scale)),31,(k+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
   const m=new T.Mesh(geo,metal);g.add(m);if(!k)cap(m,s,.265*scale);
  }
  for(const a of sides){
   flange(g,a*.23*scale,.061*scale,navy,.006*scale);
   flange(g,a*.117*scale,.19*scale,steel,.007*scale);
  }
  if(h){
   passive.push(g);
   return;
  }
  rfs.push(g);
  rod(g,0,.312,-.071,.041,.203,steel);rod(g,0,.381,-.071,.069,.038,brass);
  box(g,.159,.438,-.071,.387,.084,.14,navy);
  for(let j=0;j<3;j++){
   const a=j*TAU/3+.461,p=Math.cos(a),q=Math.sin(a);
   const load=group('HOM',ch('hom'),[0,0,0],null,g);load.rotation.z=a;
   box(load,.293,0,0,.158,.075,.124,steel);
   for(let z=0;z<6;z++)box(load,.391+z*.017,0,0,.012,.096,.151,z%2?teal:navy);
   loads.push({s,p,q});
  }
  post(g,.172,.62,.432,-.521);
 }
 for(const d of slsRF)cavity(d,false);
 for(const a of sides)cavity(R+a*.1499,true);
 const tank=mount(R,'Third harmonic · 09L','passive');
 shell(tank,.232,.971,cyan,.183);
 for(const a of sides){
  flange(tank,.481*a,.229,slate,.019);
  rod(tank,0,.286,.238*a,.049,.161,steel);rod(tank,0,.384,.238*a,.081,.044,navy);
 }
 post(tank,.211,.474,.656,-.281);
 for(const d of slsIDs){
  const g=mount(d.s,d.name,d.name==='XIL-II'?'u70':'sectors'),n=2*d.n;
  ids.push(g);
  for(const a of sides){
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[];
   const l=d.l,r=d.name==='XIL-II'?.017:.011;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*l/n;
    rows.push([0,a*(r+.014),x,.062,.028,l/n*.935,i%2?0xcb4551:0x2676c1]);
    if(d.type.startsWith('UE')||d.type==='APPLE')rows.push([a*.046,0,x,.022,.049,l/n*.937,i%2?teal:brass]);
   }
   rows.push([0,a*.057,0,.128,.024,l,slate],[0,a*.081,0,.162,.021,l,teal]);
   for(let i=0;i<6;i++)rows.push([0,a*.096,l*(i-2.5)*.161,.179,.015,.028,navy]);
   batch(bank,rows);
   if(a>0)cap(bank,d.s,d.l/2);
   const rail=box(g,0,a*.145,0,.356,.026,d.l,navy);if(a>0)cap(rail,d.s,d.l/2);
   for(const j of sides){
    rod(g,j*.161,0,a*d.l*.367,.012,.355,steel);
    rod(g,j*.214,-.084,a*d.l*.367,.014,.198,teal);
    box(g,j*.193,.11,a*d.l*.367,.051,.051,.079,slate);
   }
   post(group('ID support',null,[0,0,a*d.l*.258],null,g),.186,.358,.179,-.229);
  }
 }
 for(const src of slsPorts){
  const L=src.type==='BS'?3.1:10,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.844);
  if(src.name==='XIL-II'){
   const tube=kit.pipe([src.p,end],.0117,steel,body);Object.assign(tube.material,glass(.153));
  }
  ports.push({beam,src,L});
 }
 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,966,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,3164),deep,.69);
 const track1=trace(active,range(0,C,4297,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(-.77,.77,1793,z=>oscillation(z,1270).p),deep,.753);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000176,.406);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000186,.053);
  const span=i===41||i===42?.003*s.length:clamp(.033*d,.001,onID?.0042:.128);
  const n=ring.frame(loc).n;
  for(const k of ((i===28||i===29||i===37)&&d>4)?[]:inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(inject)p=s.settle||s.damp?offset(z,.001*(k?s.x:s.bumped)):k?z<0?feedTR.at(feedTR.C+z):track(z).p:track(z).stored;
    if(onID&&X+span*c<=SLS.L/2)p=oscillation(X+span*c,1270,s.k).p;
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*.906);
  }
  if((i===28||i===29||i===37)&&d>4){
   const x=u*C*(i===28?1:2);
   pulse(train,Array.from({length:480},(_,j)=>ring.at(x-j*C/480)),.306);
   if(i!==37)pulse(photons,range(x-7,x,44),.998);
   if(i===29&&u>.48&&u<.89){
    const z=18*ease(u,.69,.89)-17*(1-ease(u,.48,.615));
    pulse(fresh,series(25,t=>{const x=z-t;return x<0?feedTR.at(feedTR.C+x):track(x).p;}),.47);
   }
   if(i===37){
    const b=[];
    for(const {src,L} of ports)for(let h=0;h<29;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.35+h*.011))));
    pulse(photons,b,.512);
   }
  }
 }
 function injection(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[];
  for(const k of slsKickers)for(let j=0;j<54;j++){
   const x=k.s+(frac(j/54+k.pol*u*2.12)-.5)*k.l;
   (k.pol>0?a:b).push(offset(x,-.023,.045));
  }
  if(i===5){
   for(let j=0;j<243;j++)a.push(offset(-8+j*11.19/242,track(-8+j*11.19/242).bump*.009));
  }
  pulse(pos,a,Math.min(.017,w*.849));pulse(neg,b,Math.min(.017,w*.914));
 }
 function arc(s){
  const {i,u,loc,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(let j=0;j<188;j++){
   const t=j/187,z=loc+(t-.5)*Math.min(.839*d,14.7),m=optics(z),q=ring.frame(z);
   if(i===7||i===8||i===10){
    for(const k of sides){
     const r=k*(.0084+.0036*Math.sin(u*TAU)),dv=i===8?2700*r**3:32*r*r;
     (k<0?a:b).push(offset(z,r-dv*t*t));
    }
   }else if(i>=9&&i<=21){
    a.push(offset(z,0,Math.min(.023,d*.066)*q.field));b.push(offset(z,.426*m.eta));
    if(i===19||i===20){
     const v=ring.frame(loc);p.push(add(v.p,mul(v.t,t*.326*d)));
    }
   }else{
    for(const k of sides){
     a.push(offset(z,k*.00329*Math.sqrt(m.bx)));b.push(offset(z,0,k*.00329*Math.sqrt(m.by)));
    }
   }
  }
  pulse(pos,a,w*.618);pulse(neg,b,w*.663);pulse(photons,p,w*.769);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[],h=i>=38;
  for(const z of h?[R-.1499,R+.1499]:slsRF){
   const v=h?(s.sum-s.fundamental)/SLS.voltage:Math.sin(s.r);
   for(let row=-3;row<=3;row++)for(let j=0;j<16;j++){
    const t=frac(j/16-(v>0?1:-1)*u*2.3),r=h?.41:1;
    (v>0?a:b).push(offset(z+.148*r*(t-.5),row*.009*r,.085*r*Math.abs(v)));
   }
  }
  if(i===31||i===34){
   for(const {s:z,p:x,q:y} of loads)for(let j=0;j<59;j++){
    if(i===31&&Math.abs(z-slsRF[0])<.001){
     const t=1-frac(u*1.874+j*.012);p.push(offset(z-.071,-.327*clamp(2*t-1),.253+.172*clamp(2*t)));
     continue;
    }
    if(i===34&&Math.abs(z-slsRF[1])<.001){
     const t=.221+.25*frac(u*1.36+j*.011);p.push(offset(z,-x*t,y*t));
    }
   }
  }
  if(i>=38&&i<=40){
   // The summed restoring voltage and fundamental share one scale.
   const values=[s.fundamental,s.sum-s.fundamental,s.sum];
   const q=[];
   for(let j=0;j<3;j++){
    for(let k=0;k<31;k++)q.push(offset(s.loc+.07*(j-1),-.044,.00005*values[j]*k/30));
   }
   pulse(aux,q,w*.76);
  }
  if(i===41||i===42){
   for(let j=0;j<183;j++){
    const q=7*(j/182-.5),len=.003*s.length;
    p.push(offset(s.loc+q*len,0,.013*Math.exp(-.5*q*q)/s.length));
   }
  }
  pulse(pos,a,Math.min(.008,w*.712));pulse(neg,b,Math.min(.008,w*.714));pulse(photons,p,Math.min(.013,w*.867));
 }
 function xil(s){
  const {u,i,X,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  for(let j=0;j<=221;j++){
   const t=j/221,x=X+(t-.475)*Math.min(.751*d,.772);
   if(i<52){
    const o=oscillation(x,1270,s.k);a.push(o.p);
    if(i===44||i===45||i===47)b.push(xilWorld([x,.018*o.b/SLS.field,0]));
    if(i===46){
     p.push(xilWorld([X+t*.035,0,.024*Math.sin(TAU*(t-u))]));
     c.push(xilWorld([X,0,.026*t*Math.sin(-u*TAU)]));
    }
    if(i===47){
     const lead=s.lead*4.7e6;
     p.push(xilWorld([X+lead*t,.031,0]));
     c.push(xilWorld([X+lead,.031+.002*Math.cos(TAU*t),.002*Math.sin(TAU*t)]));
    }
    if(i>=48){
     const q=TAU*(t*3.87*SLS.wavelength/s.wavelength-u),wave=.058*d,z=X+.367*d*t;
     const y=s.theta*(z-X)*800;
     p.push(xilWorld([z,y,wave*Math.sin(q)*s.N/22]));
     c.push(xilWorld([z,y,0]));
     if(i===49)b.push(xilWorld([z,0,wave*Math.sin(q)]));
    }
   }else{
    const z=lerp(X-.54*d,X,t);a.push(ring.at(src+z));p.push(xilWorld([z,0,0]));
    b.push(xilWorld([z,0,.024*d*Math.sin(TAU*(6*t-u))]));
   }
  }
  if(i===49){
   for(let j=0;j<s.N;j++){
    const x=X-.306*d+.276*d*j/21;
    for(let k=0;k<11;k++)p.push(xilWorld([x,0,.047*d*k/10*Math.cos(TAU*u)]));
   }
  }
  pulse(pos,a,w*.718);pulse(neg,b,w*.726);pulse(photons,p,w*.769);pulse(aux,c,w*.693);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>8||Math.min(d,C-d)>r+Math.max(.112,s.distance*.779);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s){guide.visible=track1.visible=orbit.visible=false;for(const p of ports)p.beam.visible=false;return;}
  const {i}=s;guide.visible=i<43;track1.visible=i<=25;orbit.visible=i>=44&&i<=51&&i!==48;
  ports.forEach(({beam,src})=>beam.visible=i===37||i>49&&src.name==='XIL-II');
  bunch(s);
  if(i<6)injection(s);
  if(i>=6&&i<24)arc(s);
  if(i>=30&&i<=36||i>=38&&i<=42)rf(s);
  if(i>=43)xil(s);
 }
 const names=['Y3','QA3','QA4','K3','K4','4 K','QPH','SOQ','OC','BE','SXQ','VE','ANM','AN','VBX','BN','VB','AN','5°','2.1 T','10.18 keV','7BA','02S','03M','12 × 30°',
  '960.7 ns','6 µs','τₓ','480','400 mA','05L','150 kW','500 MHz','φₛ','HOM','4 × 440 kV','668 keV','288 m','09L','1.5 GHz','3f','×2.5','λ(t)','09LB','U70','70 mm','Eₕ','4.42','91.84 eV','22','θ','13.5 nm','EUV','XIL-II'];
 slsStages.forEach((id,i)=>{
  const v=slsState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.004,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,stored,fresh,train,pos,neg,photons,aux,orbit,dipoles,kickers,ids,rfs,bpms,ports,passive,loads};
}
