import {SOLEIL,soleilRing as ring,soleilMagnets,soleilRF,soleilKickers,soleilMonitors,soleilIDs,soleilPorts,offset,track,optics,oscillation,desirWorld} from './soleil-ring-orbit.js';
import {soleilStages,soleilState} from './soleil-ring.js';
import {feedTR} from './soleil-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './soleil-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R,first,M}=SOLEIL;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'soleil-'+k;
export function buildSoleilRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SOLEIL · storage ring',null),active=group('SOLEIL · 2.75 GeV',null);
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
 const blocks=new Map(),girders=[];
 function row(s,x,y,w,h,l,c,a=0){
  const j=Math.floor(s/.67);
  if(!blocks.has(j))blocks.set(j,[[],[]]);
  const f=ring.frame(s),p=offset(s,-x,y);
  blocks.get(j)[y>0?1:0].push([p[0],p[1],p[2],w,h,l,c,a,Math.PI*.5-f.theta]);
 }
 function open(s){
  for(const p of soleilPorts){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(z>0&&z<.212)return true;
  }
  return false;
 }
 for(const m of soleilMagnets){
  const {s,l,type,name}=m;
  if(type==='B'){
   dipoles.push(m);
   // H-yoke with parallel faces and an uninterrupted outer extraction slot.
   const steps=16;
   for(let j=0;j<steps;j++){
    const x=m.a+(j+.5)*l/steps,w=l/steps;
    for(const k of sides){
     row(x,.014,k*.0475,.218,.058,w,0x225c86);
     row(x,.017,k*.106,.263,.057,w,0xb86a39);
     row(x,-.121,k*.070,.091,.141,w,slate);
     row(x,-.011,k*.156,.348,.043,w,navy);
     row(x,.146,k*.111,.033,.071,w,steel);
     if(j<2||j>=14)row(x,.012,k*.183,.284,.017,w,teal);
    }
   }
  }else{
   const clear=open(s),qa=name==='Q1'||name==='Q2';
   function lens(n,z,l,c){
    const rad=qa?.064:.052;
    for(let j=0;j<n;j++){
     const a=(j+.5)*TAU/n,r=Math.cos(a),p=Math.sin(a);
     const part=(R,w,h,c)=>{
      if(clear&&r>0&&Math.abs(R*p)<.011+(w*Math.abs(p)+h*Math.abs(r))/2)return;
      row(z,R*r,R*p,w,h,l,c,a);
     };
     part(rad,.031,.15/n,c);part(rad+.025,.019,.266/n,brass);part(rad+.052,.029,.526/n,slate);
    }
   }
   lens(type==='S'?6:4,s,l*.969,type==='S'?0xbb603a:m.k>0?teal:blue);
   if(type==='S'){
    for(const a of sides)row(s,0,a*.123,.113,.009,l*.434,brass);
   }
   for(const a of sides){
    const D=qa?.159:.137;
    row(s,0,D*a,D*2,.019,l*.987,navy);
    row(s,-D,.042*a,.019,.089,l*.981,steel);
    if(!clear)row(s,D,.042*a,.019,.089,l*.981,steel);
   }
  }
  row(s,0,-.159,.231,.021,l*.958,slate);row(s,0,-.226,.144,.128,l*.651,steel);row(s,0,-.316,.218,.044,l*.751,navy);
 }
 for(const z of soleilMonitors){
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
   const m=batch(body,list);m.name='SOLEIL · '+(j*.67).toFixed(2);
   if(k)cap(m,(j+.5)*.67,.574);
  }
 }
 const pipe=kit.pipe(range(.053,C-2.52,3619),.0144,steel,body);Object.assign(pipe.material,glass(.211));
 for(const d of soleilKickers){
  const g=mount(d.s,d.name,d.name==='K3'?'third':d.name==='K4'?'fourth':'bump');kickers.push(g);
  const tube=shell(g,.046,d.l,0xbdd3e1,.274);tube.scale.y=.613;
  for(const a of sides){
   const rows=[[0,a*.026,0,.084,.018,d.l,d.pol>0?teal:blue],[0,a*.052,0,.118,.018,d.l,brass]];
   for(let j=0;j<22;j++)rows.push([0,a*.084,d.l*((j+.5)/22-.5),.134,.029,d.l/23,j%2?slate:navy]);
   const m=batch(g,rows);if(a>0)cap(m,d.s,d.l*.5);
   flange(g,a*(d.l*.5+.006),.045,steel,.003);
  }
  post(g,.207,.181,.281,-.119);
 }
 for(const [z,h,name] of [[2.8825,0,'VSCRAP'],[10.872,1,'HSCRAP'],[339.8713,1,'HSCRAP']]){
  const g=mount(z,name,h?'scraper':'bladev');
  for(const k of sides){
   const jaws=group('Jaw',null,[0,0,0],null,g);if(h)jaws.rotation.z=Math.PI*.5;
   box(jaws,0,k*.046,0,.084,.027,.098,brass);rod(jaws,0,k*.097,0,.016,.083,slate);
   for(let j=0;j<8;j++)rod(jaws,0,k*(.073+j*.006),0,.026,.003,steel);
   box(jaws,0,k*.15,0,.066,.046,.085,teal);
  }
 }
 for(const [name,z] of [['V',-4.4865],['H',2.1995],['FC',1.5985]]){
  const g=mount(z,name,'channel');
  for(const k of sides){
   box(g,0,k*.061,0,.178,.026,.196,steel);
   box(g,0,k*.041,0,.124,.013,.208,teal);
   box(g,-.103,k*.039,0,.028,.078,.214,slate);
  }
 }
 const electrodes=[];
 const mik=mount(M,'MIK • SDC02','mik');
 shell(mik,.034,.39,cyan,.284);
 for(const a of sides)for(const b of sides)for(let j=0;j<2;j++){
  const x=a*(j?.026:.009),y=b*(j?.014:.02);
  const shaft=rod(mik,x,y,0,.0027,.372,j?brass:copper);
  shaft.rotation.x=Math.PI*.5;electrodes.push(shaft);
 }
 for(const k of sides)flange(mik,.21*k,.047,steel,.006);
 post(mik,.161,.172,.278,-.133);
 for(const z of [258.951,262.5,265.82,269.369]){
  const g=mount(z,'SDL13','canted');
  for(const k of sides){
   box(g,0,k*.061,0,.119,.026,.169,0x137f87);
   box(g,0,k*.04,0,.102,.015,.169,brass);
   box(g,-.085,k*.037,0,.035,.074,.185,steel);
  }
 }
 const tanks=[],loads=[];
 for(const z of [R-1.45,R+1.45]){
  const g=mount(z,'4.5 K • SDM02','cm');
  tanks.push(g);shell(g,.475,2.617,0x9dc5d9,.184);
  const tube=shell(g,.388,1.91,cyan,.125);
  for(const k of sides){
   flange(g,1.31*k,.463,slate,.019);
   flange(g,.95*k,.39,steel,.018);
   rod(g,0,.51,.98*k,.071,.242,steel);
   rod(g,0,.646,.98*k,.104,.035,navy);
   const s=z+.56*k,cell=mount(s,'352 MHz • Nb/Cu',k>0?'two':'field');
   rfs.push(cell);
   const edges=[[-.379,.073],[-.18,.073],[-.171,.116],[-.214,.181],[-.182,.264],[-.118,.313],[-.06,.326],[0,.329]];
   const material=new T.MeshStandardMaterial({color:0xc3d7e6,roughness:.237,metalness:.683,side:T.DoubleSide});
   for(let half=0;half<2;half++){
    const profile=edges.concat(edges.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
    const geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(y,x)),45,(half+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
    const m=new T.Mesh(geo,material);cell.add(m);if(!half)cap(m,s,.374);
   }
   for(const n of sides)flange(cell,n*.242,.101,brass,.021);
   rod(cell,0,.363,k*.301,.046,.589,steel);rod(cell,0,.448,k*.301,.068,.155,brass);
   box(cell,-.121,.662,k*.301,.431,.163,.232,0x39789e);
   post(g,.298,.473,.776,-.573);
  }
  const sleeve=shell(g,.092,.533,steel,.359);
  for(let j=0;j<4;j++){
   const a=(j+.5)*TAU/4,x=Math.cos(a),y=Math.sin(a),d=(j%2?1:-1)*.082;
   const load=group('HOM',ch('higher'),[0,0,d],null,g);load.rotation.z=a;
   box(load,.17,0,0,.212,.062,.071,brass);
   for(let t=0;t<8;t++)box(load,.262+.018*t,0,0,.012,.071,.082,t%2?steel:teal);
   loads.push({s:z+d,p:x,q:y});
  }
 }
 // OPHELIE2. Paired, orthogonal air-core racetracks. Two vertical-field
 // circuits are displaced by a quarter of the 640 mm period.
 const windings=[];
 function coils(g,k,d){
  for(let bank=0;bank<3;bank++){
   const rows=[],side=!bank,a=side?.169:bank===1?.172:.234,c=side?0x059985:bank===1?0xb44b46:0x346ba6;
   for(let j=0;j<32;j++){
    const z=(j-15.5)*.32+(bank===2?.08:bank===1?-.08:0),shade=j<2||j>29?steel:c;
    for(const r of sides){
     const x=side?k*a:r*.126,y=side?r*.126:k*a;
     rows.push([x,y,z,side?.048:.037,side?.037:.048,.292,shade]);
     rows.push([x,y,z,side?.051:.039,side?.039:.051,.041,brass]);
     rows.push([side?k*a:0,side?0:k*a,z+r*.128,side?.048:.22,side?.22:.048,.041,shade]);
    }
   }
   const bankMesh=batch(g,rows);windings.push(bankMesh);
   if(side?k<0:k>0)cap(bankMesh,d.s,5.297);
  }
  const rail=box(g,0,k*.307,0,.528,.046,10.485,slate);if(k>0)cap(rail,d.s,5.246);
  for(let j=-3;j<=3;j++){
   if(k===1){
    const up=box(g,0,.368,1.59*j,.654,.051,.092,navy);cap(up,d.s+1.59*j,.051);
   }else post(group('Support',null,[0,0,1.59*j],null,g),.264,.73,.198,-.386);
   const tie=rod(g,k*.291,0,1.59*j,.019,.716,steel);if(k<0)cap(tie,d.s+1.59*j,.026);
  }
 }
 for(const d of soleilIDs){
  const g=mount(d.s,d.name,d.name==='DESIRS'?'winding':'wsv'),n=2*d.n;
  ids.push(g);
  for(const a of sides){
   if(d.name==='DESIRS'){coils(g,a,d);continue;}
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[];
   const l=d.l,r=d.type==='WSV50'?.018:.014;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*l/n;
    rows.push([0,a*(r+.014),x,.062,.028,l/n*.935,i%2?0xcb4551:0x2676c1]);
    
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
 for(const src of soleilPorts){
  const L=src.type==='BM'?3.1:10,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.844);
  if(src.name==='DESIRS'){
   const tube=kit.pipe([src.p,end],.0117,steel,body);Object.assign(tube.material,glass(.153));
  }
  ports.push({beam,src,L});
 }
 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,966,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,3164),deep,.69);
 const track1=trace(active,range(0,C,4297,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(-4.48,4.48,1653,z=>oscillation(z,437).p),deep,.753);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000176,.406);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000186,.053);
  const span=clamp(.033*d,.001,onID?.0042:.128);
  const n=ring.frame(loc).n;
  for(const k of inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(inject)p=s.settle||s.damp?offset(z,.001*(k?s.x:s.bumped)):k?z<0?feedTR.at(feedTR.C+z):track(z).p:track(z).stored;
    if(onID)p=oscillation(X+span*c,437,s.k).p;
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*.906);
  }
  if(i===25||i===26||i===21){
   const x=u*C*(i===25?1:2);
   pulse(train,Array.from({length:416},(_,j)=>ring.at(x-j*C/416)),.306);
   if(i!==21)pulse(photons,range(x-7,x,44),.998);
   if(i===26&&u>.49&&u<.89){
    // A charge correction near the injection point, then follow the marked packet.
    const z=24*ease(u,.69,.89)-22*(1-ease(u,.49,.615));
    pulse(fresh,series(37,t=>{const x=z-1.5*t;return x<0?feedTR.at(feedTR.C+x):track(x).p;}),.565);
   }
   if(i===21){
    const b=[];
    for(const {src,L} of ports)for(let h=0;h<29;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.35+h*.011))));
    pulse(photons,b,.512);
   }
  }
 }
 function injection(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[];
  for(const k of soleilKickers)for(let j=0;j<54;j++){
   const x=k.s+(frac(j/54+k.pol*u*2.12)-.5)*k.l;
   (k.pol>0?a:b).push(offset(x,-.023,.045));
  }
  if(i===5){
   for(let j=0;j<243;j++)a.push(offset(-6.4695+j*10.229/242,track(-6.4695+j*10.229/242).bump*.006));
  }
  pulse(pos,a,Math.min(.017,w*.849));pulse(neg,b,Math.min(.017,w*.914));
 }
 function magnets(s){
  const {i,u,loc,distance:d}=s,w=width(d),a=[],b=[],p=[];
  const L=Math.min(.831*d,13.69);
  for(let j=0;j<167;j++){
   const t=j/166,x=loc+(t-.5)*L,q=optics(x);
   if(i===6){
    for(const k of sides){
     const n=(k>0?a:b);
     if(t<.54+k*s.x/68)n.push(offset(4.2765,k*.022,.016+.043*t));
    }
   }else if(i===8||i===15){
    const r=.011+.004*Math.sin(TAU*u),delta=44*r*r*t*t;
    a.push(offset(x,r-delta));b.push(offset(x,-r-delta));
   }else if(i===11||i===12||i===13){
    const q=ring.frame(loc);
    for(const k of sides){
     const z=8.383815+(k*.171),v=ring.frame(z);
     (k>0?a:b).push(add(v.p,mul(v.t,t*.467)));
    }
    p.push(add(q.p,mul(q.t,t*.474)));
   }else if(i===14){
    const r=.024+.028*t;
    a.push(offset(10.872,r,.017*Math.sin(5*u+TAU*t)));
    b.push(offset(10.872,-r,.017*Math.sin(7*u+TAU*t)));
   }else{
    for(const k of sides){
     a.push(offset(x,k*.0043*Math.sqrt(q.bx)));b.push(offset(x,0,k*.0043*Math.sqrt(q.by)));
    }
   }
  }
  pulse(pos,a,w*.571);pulse(neg,b,w*.607);pulse(photons,p,w*.822);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(const z of soleilRF){
   const v=Math.sin(s.r);
   for(let row=-3;row<=3;row++)for(let j=0;j<18;j++){
    const t=frac(j/18-(v>0?1:-1)*u*2.3);
    (v>0?a:b).push(offset(z+.314*(t-.5),row*.019,.135*Math.abs(v)));
   }
  }
  if(i===28)for(const z of soleilRF.slice(0,2))for(let j=0;j<171;j++){
   const t=frac(u+j/171),q=TAU*t*3;
   p.push(offset(z-.387+.774*t,.361*Math.cos(q),.361*Math.sin(q)));
  }
  if(i===31)for(const {s:z,p:x,q:y} of loads.slice(0,4))for(let j=0;j<53;j++){
   const t=.124+.29*frac(u*1.683+j*.011);p.push(offset(z,-x*t,y*t));
  }
  if(i===33)for(let j=0;j<162;j++){
   const t=1-frac(u*1.71+j*.00226);p.push(offset(R+.589,0,.092+.581*t));
  }
  pulse(pos,a,Math.min(.014,w*.72));pulse(neg,b,Math.min(.013,w*.716));pulse(photons,p,Math.min(.016,w*.741));
 }
 function source(s){
  const {i,u,X,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  if(i===37){
   for(let j=0;j<167;j++){
    const z=53.965+(j/166-.5)*1.9;
    a.push(offset(z,0,.015*Math.sin((z-53.965)*TAU/.05)));
   }
   for(let k=-4;k<=4;k++)for(let j=0;j<37;j++){
    const z=frac(u+j/37);p.push(offset(53.965+z*1.12,z*k*.043));
   }
  }else for(let j=0;j<=224;j++){
   const t=j/224,x=X+(t-.477)*Math.min(.785*d,1.95);
   if(i<=42){
    const z=-4.32+t*1.28;
    a.push(desirWorld([z,.094,.096*Math.cos(TAU*z/.64)]));
    if(i===40||i===41){
     b.push(desirWorld([z,.097*Math.sin(TAU*z/.64),0]));
     c.push(desirWorld([z,.097*Math.cos(TAU*z/.64),0]));
    }
    const q=TAU*(t+u);p.push(desirWorld([-4.32+.127*Math.cos(q),.126*Math.sin(q),-.169]));
   }else{
    const o=oscillation(x,437,s.k);a.push(o.p);
    if(i===43||i===44)b.push(desirWorld([x,0,.127*o.b/SOLEIL.peak]));
    if(i===45){
     const z=X+t*.226;p.push(desirWorld([z,.082*Math.sin(TAU*(t-u)),0]));
     c.push(desirWorld([X,.061*t*Math.sin(TAU*(.5-u)),0]));
    }
    if(i===46||i===47){
     const plot=v=>desirWorld([X+.017,.095*Math.cos(s.mixAngle)*Math.sin(v),.095*Math.sin(s.mixAngle)*Math.cos(v)]);
     b.push(plot(TAU*t));
     const v=plot(TAU*u*4);c.push(mix(desirWorld([X+.017,0,0]),v,t));p.push(plot(TAU*(u*4+.021*t)));
    }
    if(i===48){
     const q=TAU*(t*2*SOLEIL.wavelength/s.wavelength-u);
     p.push(desirWorld([X+.31*d*t,.074*d*Math.sin(q),0]));
     b.push(desirWorld([x,0,.11*o.b/SOLEIL.peak]));
    }
    if(i===49){
     // Enlarged projected lead. The green trace still uses the full curved path.
     const ahead=s.lead*1.42e6;
     p.push(desirWorld([X+ahead*t,.122,0]));
     c.push(desirWorld([X+ahead,.122+.008*Math.cos(TAU*t),.008*Math.sin(TAU*t)]));
     b.push(desirWorld([X,.122*t+s.o.y*437*(1-t),0]));
    }
    if(i>=51){
     const q=TAU*(t*3.57*SOLEIL.wavelength/s.wavelength-u),r=.067*d,z=X+.367*d*t;
     const y=s.theta*460*(z-X);
     p.push(desirWorld([z,y+r*Math.sin(q),0]));
     c.push(desirWorld([z,y,0]));
     if(i===51)for(const k of sides)b.push(desirWorld([z,t*k*.068*d,0]));
    }
   }
  }
  if(i===50){
   // The N packets arrive with identical phase. Compare the sum at a fixed scale.
   for(let j=0;j<s.N;j++){
    for(let p0=0;p0<29;p0++){
     const t=p0/28;
     b.push(desirWorld([X-.361*d+.724*d*t,d*(.117+.0132*j+.0062*Math.sin(TAU*(3*t-u))),0]));
    }
   }
   for(let j=0;j<240;j++){
    const t=j/239,q=TAU*(3*t-u),x=X-.361*d+.724*d*t;
    p.push(desirWorld([x,-.124*d+d*.091*s.N/14*Math.sin(q),0]));
    c.push(desirWorld([x,-.124*d+d*.091*Math.sin(q),0]));
   }
  }
  pulse(pos,a,w*.666);pulse(neg,b,w*.784);pulse(photons,p,w*.851);pulse(aux,c,w*.747);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>8||Math.min(d,C-d)>r+Math.max(.112,s.distance*.779);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s){guide.visible=track1.visible=orbit.visible=false;for(const p of ports)p.beam.visible=false;return;}
  const {i}=s;guide.visible=i<39;track1.visible=i<=22;orbit.visible=i>=39&&i<=53&&i!==48;
  ports.forEach(({beam,src})=>beam.visible=i===21||i===20&&(src.name==='ANATOMIX'||src.name==='NANOSCOPIUM')||i===37&&src.name==='PSICHÉ'||i>49&&src.name==='DESIRS');
  bunch(s);
  if(i<6)injection(s);
  if(i>=6&&i<19)magnets(s);
  if(i>=27&&i<=35)rf(s);
  if(i>=37)source(s);
 }
 const names=['PtINJ','K3','FC','VSCRAP','K4','K1–K4','BPM','Q1','S1','Q2','Q3','11.25°','1.711 T','B1','HSCRAP','S4','DBA','SDC02','SDC03','88.524 m','SDL13','354.097 m','1.181 µs','6.5 µs','τₓ','416','500 mA','SDM02','4.5 K','352 MHz','φₛ','HOM','CM1','CM2','3 MV','575 kW','MIK','WSV50','SDL05','14 + 2','OPHELIE2','160 mm','Bₕ','e⁻','640 mm','βₓ','Eᵥ','S₃','K ≈ 4.01','100 nm','N = 14','θ','8.96 m','VUV','DESIRS'];
 soleilStages.forEach((id,i)=>{
  const v=soleilState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.004,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,stored,fresh,train,orbit,pos,neg,photons,aux,dipoles,kickers,ids,rfs,bpms,ports,tanks,loads,electrodes,windings};
}
