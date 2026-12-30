import {PLS,plsMagnets,plsRing as ring,plsRF,plsKickers,plsIDs,plsPorts,track,offset,bump,oscillation,nineWorld,optics} from './pls-ring-orbit.js';
import {plsStages,plsState,trainOffset,feedbackTurns} from './pls-ring.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './pls-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src}=PLS;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'pls-'+k;
export function buildPlsRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('PAL · PLS-II 3 GeV',null),active=group('PLS-II · DBA and hybrid fill',null);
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

 // Plan angles are negative in this counter-clockwise ring.
 // A mounted group has local +x pointing inward. The outer return
 // yoke leaves a tangent channel for each extracted photon beam.
 const lenses=plsMagnets,points=plsPorts;
 function block(m){
  const {type,name,s,l}=m;
  const g=mount(s,name,type==='B'?'b1':type==='Q'?'lens':'six');
  const low=[],high=[];
  const mid=ring.frame(s);
  const open=points.some(p=>{
   const ds=(s-p.s+C)%C;
   if(ds>11||ds<.45)return false;
   const r=sub(mid.p,p.p),a=p.t[0]*r[2]-p.t[2]*r[0];
   return a<=-.015&&a>-.28;
  });
  function skin(x,y,z,w,h,d,c,roll=0,heading=0){
   if(open&&x<-.017&&type!=='B'){
    const height=(Math.abs(h*Math.cos(roll))+Math.abs(w*Math.sin(roll)))/2;
    if(Math.abs(y)<1e-5){
     if(height<.019)return;
     for(const n of sides)(n>0?high:low).push([x,n*(height+.019)*.5,z,w,height-.018,d,c,0,heading]);
     return;
    }
    if(Math.abs(y)<height+.019)y=Math.sign(y)*(height+.019);
   }
   (y>.0001?high:low).push([x,y,z,w,h,d,c,roll,heading]);
  }
  if(type==='B'){
   dipoles.push(g);
   for(let j=0;j<12;j++){
    const f=ring.frame(m.a+(j+.5)*l/12),d=sub(f.p,mid.p),w=-d[0]*mid.n[0]-d[2]*mid.n[2],z=d[0]*mid.t[0]+d[2]*mid.t[2],h=mid.theta-f.theta;
    const row=(r,y,W,H,c)=>skin(w+r*Math.cos(h),y,z-r*Math.sin(h),W,H,l/12*.999,c,0,h);
    for(const n of sides){
     for(let q=0;q<5;q++){
      const r=-.091+q*.044;
      row(r,n*(.055-.065*r),.044,.056,0x168388);
     }row(-.018,n*.101,.316,.031,brass);
     row(.011,n*.151,.394,.062,0x254760);row(.173,n*.077,.071,.154,slate);
     row(-.134,n*.058,.032,.061,copper);
    }
   }
  }else{
   const count=type==='S'?6:4;
   for(let j=0;j<count;j++){
    const a=(j+.5)*TAU/count,cs=Math.cos(a),sn=Math.sin(a);
    const radial=(r,w,h,d,c)=>skin(r*cs,r*sn,0,w,h,d,c,a);
    radial(.072,.059,.142/count,l*.941,type==='S'?0x965636:m.pol>0?teal:blue);
    radial(.116,.026,.336/count,l*.879,copper);radial(.145,.031,.658/count,l*.965,slate);
   }
   for(const n of sides){
    skin(0,n*.176,0,.387,.032,l,navy);
    skin(n*.174,n*.082,0,.037,.165,l*.982,steel);
   }
  }
  batch(g,low);cap(batch(g,high),s,l/2);
  const rack=[[0,-.224,0,.414,.046,l,slate],[0,-.268,0,.357,.041,l,teal]];
  const baseX=s>C-7.3?-.175:0;
  for(const n of sides)rack.push([baseX,-.409,n*l*.311,.166,.259,l*.231,steel],[baseX,-.555,n*l*.311,.216,.031,l*.284,navy]);
  batch(g,rack);
 }
 for(const m of lenses)block(m);
 const pipe=(a,b,r=.024)=>{const m=kit.pipe(range(a,b,Math.ceil((b-a)*7)+1),r,steel,body);Object.assign(m.material,glass(.167));};
 pipe(.122,C-1.502);

 for(const d of plsKickers){
  const g=mount(d.s,'Injection · '+d.name,d.name==='K3'?'third':d.name==='K4'?'close':'four');
  const ceramic=shell(g,.049,d.l,0x70b9ce,.204);ceramic.scale.y=.595;
  for(const n of sides){
   const rows=[[0,n*.038,0,.153,.017,d.l,teal],[0,n*.05,0,.163,.006,.501,brass]];
   for(let j=0;j<19;j++)rows.push([0,n*.062,-.243+(j+.5)*.486/19,.19,.017,.021,j%2?navy:slate]);
   for(const x of sides)rows.push([x*.087,n*.027,0,.015,.054,.506,slate]);
   const slab=batch(g,rows);if(n>0)cap(slab,d.s,d.l/2);
   flange(g,n*(.5*d.l+.004),.052,steel,.003).scale.y=.64;
   rod(g,.126,-.042,n*.069,.018,.074,teal,'x');
  }
  if(d.s>0)post(g,.306,.234,.365,-.122);else box(g,.137,-.129,0,.053,.177,.408,navy);
  kickers.push(g);
 }
 for(const z of [1.016,2.618,4.43,8.259,14.465,20.03,31.786,33.94,35.587,232.52,260.889]){
  const g=mount(z,'BPM · '+z,'pick');
  for(const n of sides){
   flange(g,n*.039,.041,slate,.003);
   rod(g,n*.049,0,0,.007,.022,brass,'x');rod(g,0,n*.047,0,.007,.023,brass);
  }
  bpms.push(g);
 }
 // The pickup, converter racks and stripline show the feedback signal
 // path in the 2C bay. Their longitudinal positions are schematic.
 const fb=mount(34.3,'TFS · 500 MHz','fir');
 for(let j=0;j<3;j++){
  box(fb,.257,-.024+j*.046,0,.133,.043,.338,navy);
  for(let k=0;k<9;k++)box(fb,.185,-.024+j*.046,(k-4)*.028,.011,.022,.019,(k+j)%2?teal:brass);
 }
 for(const n of sides){
  const m=box(fb,0,n*.028,.678,.077,.005,.536,brass);if(n>0)cap(m,34.978,.29);
  for(const j of sides)rod(fb,j*.047,n*.049,.678,.007,.552,slate,'z');
  kit.pipe([[.12,n*.032,-.36],[.171,n*.032,-.33],[.257,n*.032,-.175]],.005,teal,fb);
  kit.pipe([[.257,n*.024,.17],[.185,n*.024,.28],[.076,n*.048,.416]],.007,slate,fb);
 }
 // CESR-B type single-cell SRF modules. A niobium cavity inside the
 // liquid helium jacket, insulating vacuum and external cryostat.
 for(const {s,name,l} of plsRF){
  const g=mount(s,name,'srf');rfs.push(g);
  const nose=[[-.261,.083],[-.172,.083],[-.141,.087],[-.123,.103],[-.115,.136],[-.104,.181],[-.085,.214],[-.054,.24],[-.028,.248],[0,.25]];
  const section=nose.concat(nose.slice(0,-1).reverse().map(([z,r])=>[-z,r]));
  for(const [k,arr,c] of [['Nb',section,0xc5dae8],['He',[[-.318,.092],[-.318,.294],[.318,.294],[.318,.092]],0x1597b0],['Vacuum',[[-.601,.132],[-.601,.405],[.601,.405],[.601,.132]],slate]]){
   for(const j of [0,1]){
    const geo=new T.LatheGeometry(arr.map(([z,r])=>new T.Vector2(r,z)),48,(j+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,metalness:.453,roughness:.298}));
    m.name=name+' · '+k;g.add(m);if(!j)cap(m,s,.631);
   }
  }
  for(const n of sides){
   const sleeve=shell(g,.108,.68,silver,.291);sleeve.position.z=n*.936;
   for(let j=0;j<7;j++)flange(g,n*(.858+.028*j),.129,j%2===0?slate:navy,.012);
   flange(g,n*.59,.416,steel,.018);flange(g,n*.674,.158,brass,.014);
   flange(g,n*1.284,.131,steel,.013);flange(g,n*1.338,.063,slate,.011);
   cap(rod(g,n*.149,.438,.11,.064,.201,silver),s,.218);
   cap(rod(g,n*.149,.561,.11,.081,.05,teal),s,.218);
  }
  box(g,.242,.13,-.419,.514,.214,.128,teal);box(g,.525,.273,-.419,.132,.512,.194,slate);
  box(g,.525,.558,-.419,.174,.089,.239,teal);
  post(g,.224,.637,1.301,-.457);
 }
 const movable=[];
 for(const d of plsIDs){
  const {s,name,l,mm,n,type}=d;
  const epu=type==='EPU',small=type==='REV'||type==='IVU',rev=type==='REV',taper=name==='8C';
  const key=epu?'epu':rev?'revolver':type==='MPW'?'wiggle':name==='9A'?'ivu':'short';
  const g=mount(s,name,key),rack=[];
  if(small)shell(g,.12,l+.086,steel,.148);
  for(const sign of sides){
   const half=mm*.0005,z0=.5*n*mm*.001;
   const h=small?.042:.063;
   const carriage=group(name+' row',ch(key),[0,0,0],null,g);
   const bars=[];
   const pitches=rev?[.01,.012,.005,.0075]:[half];
   for(const [r,pitch] of pitches.entries()){
    const a=r*Math.PI/2,bank=Math.round(z0/pitch);
    for(let j=0;j<2*bank;j++){
     const z=-bank*pitch+(j+.5)*pitch,c=(j%2===0)===(sign>0)?red:blue;
     const gap=taper?z/l*.012:0;
     for(const rail of epu?[-1,1]:[0]){
      const shift=epu?rail*sign*half/5:0,tx=rev?Math.sin(a)*.082:rail*.039;
      const y=rev?.109-Math.cos(a)*.076:h+gap;
      bars.push([tx,y*sign,z+shift,rev?.07:epu?.072:.136,rev?.043:2*(h-.014),pitch*.933,c,a]);
     }
    }
   }
   batch(carriage,bars);
   if(sign>0&&!rev)cap(carriage,s,l/2);
   if(rev||name==='9A')movable.push({m:carriage,sign,rev});
   const beam=box(g,0,sign*(rev?.242:2*h+.012),0,.213,.041,l,teal);
   if(sign>0)cap(beam,s,l/2);
   rack.push([.183,.013,sign*l*.388,.05,rev?.543:.396,.074,navy],[0,rev?-.282:-.218,sign*l*.388,.441,.058,.112,slate]);
   rod(g,.183,rev?.298:.229,sign*l*.388,.031,.097,brass);
  }
  batch(g,rack);post(g,.297,.381,l*.876,rev?-.341:-.281);ids.push({g,d});
 }
 for(const p of plsPorts){
  const id=p.type==='ID',n=id?10:5.2,first=id?2.181:.21;
  const g=group(p.name+' · '+p.type,ch('ports'),p.p,p.t,body);
  const m=shell(g,.0109,n-first,steel,.25);m.position.z=(first+n)*.5;
  if(p.name!=='9A'){
   for(const k of sides)box(g,0,k*.068,n,.148,.092,.173,p.active?teal:slate);
   for(let j=0;j<3;j++)flange(g,n-.43-.153*j,.023,slate,.003);
   box(g,0,-.253,n,.111,.269,.161,steel);
  }
  const beam=trace(active,[p.p,add(p.p,mul(p.t,n))],light,.742);ports.push({p,g,beam,n});
 }
 const stored=channel(active,deep,185,.96,16),fresh=channel(active,orange,182,.92,17),train=channel(active,blue,728,.96);
 const photons=channel(active,light,633,.958,14),pos=channel(active,teal,457,.94,14),neg=channel(active,violet,434,.9,14),aux=channel(active,red,361,.96,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];

 const guide=trace(active,range(0,C,2503),deep,.724);
 const track1=trace(active,range(0,C,2883,z=>track(z).p),orange,.812);
 const bumpLine=trace(active,range(-4.156,2.72,330,t=>offset(t,.001*bump(t))),deep,.89);
 const wiggle=trace(active,range(-.9,.9,1584,t=>oscillation(t,5800).p),deep,.951);
 const ray=trace(active,[nineWorld([0,0,0]),nineWorld([10,0,0])],light,.912);

 const scatter=series(153,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000343,.152);


 const signal=channel(active,cyan,288,.929,13);
 channels.push(signal);
 function beam(s){
  const {i,u,loc,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.721,.000213,.016);
  const span=clamp(.023*d,.00173,onID?.005:.115);
  const n=ring.frame(loc).n;
  const fill=i>=28&&i<=30;
  for(const k of fill&&d>2.2?[]:inject?[0,1]:[0]){
   const pts=scatter.map(([a,b,c])=>{
    const l=span*c,z=s.s+l;
    let p=ring.at(z);
    if(inject){
     const t=track(z);
     p=k?s.damp?offset(z,.001*s.x):z<0&&tr?tr.at(tr.C+z):t.p:t.stored;
    }
    if(i===31){
     const g=ease(s.f,.44,.73)*(1-ease(s.f,.76,.94));p=offset(z,.001*bump(l)*g);
    }
    if(i===34||i===35||i===36)p=offset(z,0,.0105*s.fb.position);
    if(i===39)p=offset(z,0,.011*s.fb.x+.032*s.fb.kick*ease(loc,34.7,35));
    if(i===40)p=offset(z,0,.013*s.fb.x);
    if(onID)p=oscillation(X+l,5800).p;
    return [p[0]+a*r*n[0],p[1]+b*r*.487,p[2]+a*r*n[2]];
   });
   pulse(k?fresh:stored,pts,w*(.924+(inject?s.wide*(k?5.8:2.6):0)));
  }
  if(d>2.2&&!onID&&!inject){
   const list=[],slot=C/PLS.slots,move=fill?((i-28)+u)*C/3:0;
   for(let j=0;j<s.buckets;j++){
    const x=s.s-j*slot+move;
    list.push(ring.at(x-.034),ring.at(x+.034));
   }
   pulse(train,list,fill?w*1.88:w*.814);
   if(s.hybrid>0)pulse(aux,[ring.at(s.s-399*slot+move)],w*(1+(fill?6.6:1.64)*s.hybrid));
  }
  if((i<=4||i>=23&&i<=26)&&s.g>1e-5){
   const a=[],b=[];
   for(const k of plsKickers){
    for(let j=0;j<27;j++){
     const q=frac(j/27+k.pol*u*2.9);
     (k.pol>0?a:b).push(offset(k.s+(q-.5)*.484,.047,.042));
    }
   }
   pulse(pos,a,Math.min(.017,w*1.13*s.g));pulse(neg,b,Math.min(.017,w*1.13*s.g));
  }
  if(i===31&&s.f>=.34){
   const x=-.178*(1-ease(s.f,.34,.76)),amp=1-ease(s.f,.76,.96);
   pulse(fresh,scatter.map(([a,b,c])=>{
    const z=x+.005*c,t=z<0&&tr?mix(offset(z),tr.at(tr.C+z),amp):offset(z,.001*track(z).x*amp);
    return [t[0],t[1]+b*.00073,t[2]+a*.00134];
   }),w*.913);
  }
  if(i===41){
   const p=[];
   for(const a of plsPorts)if(a.active)for(let j=0;j<18;j++)p.push(add(a.p,mul(a.t,(a.type==='ID'?10:5.2)*frac(u*1.6+j*.016))));
   pulse(photons,p,.159);
  }
 }
 function opticsScene(s){
  const {u,i,loc,distance:d}=s,w=width(d),a=[],b=[];
  for(let j=0;j<183;j++){
   const t=j/182,z=loc+(t-.5)*Math.min(.861*d,20),m=optics(z);
   if(i===6){
    const x=.017*(1+.2*Math.cos(u*TAU));a.push(offset(z,x-.012*t*t));b.push(offset(z,-x-.012*t*t));
   }else if(i===8||i===12){
    const f=ring.frame(loc);a.push(add(f.p,mul(f.t,t*1.19)));
    b.push(offset(z,.013*m.eta));
   }else if(i===9){
    const q=frac(t+u);
    for(const n of sides)(n>0?a:b).push(offset(loc,.029*n,.083*(q-.5)));
   }else{
    for(const n of sides){
     a.push(offset(z,n*.005*Math.sqrt(m.bx)));b.push(offset(z,0,n*.005*Math.sqrt(m.by)));
    }
   }
  }
  pulse(i===8||i===12?photons:pos,a,Math.min(.014,w*.798));pulse(neg,b,Math.min(.014,w*.834));
 }
 function feedback(s){
  const {u,i,loc,distance:d,fb}=s,w=width(d),a=[],b=[],c=[];
  if(i<=33){
   for(let j=0;j<330;j++){
    const x=loc+d*.56*(u-j/329),y=.02*trainOffset(j);
    b.push(offset(x,0,y));a.push(offset(x,0,0));
   }
  }else if(i<=36){
   const scale=i===36?10:390/330;
   for(const k of sides)for(let j=0;j<126;j++){
    const v=j/125,h=(k>0?fb.up:fb.down)/scale;
    (k>0?a:b).push(offset(33.94,.005,.043*k*h*v));
    if(j<60)c.push(offset(33.94+.063*v,-.02,k*.013+.004*h*Math.sin(TAU*v)));
   }
  }else if(i<=38){
   for(let j=0;j<9;j++){
    // Nine bars: height = input or signed weighted contribution.
    const y=(i===37?fb.history:fb.terms)[j],z=33.94+.021*(4-j);
    for(let h=0;h<32;h++){
     const p=offset(z,0,.032*h/31*y);
     if(i===38&&j>=fb.done)c.push(p);else (y>=0?a:b).push(p);
    }
   }
   const pos=i===37?u:(fb.done-.5)/9;
   pulse(aux,[offset(33.94+.021*(4-8*pos),0,.044)],.0031);
  }else if(i===39){
   for(let j=0;j<125;j++){
    const t=j/124,x=34.978+.48*(t-.5);
    b.push(offset(x,0,.011*fb.x));
    a.push(offset(x,0,.011*fb.x+.032*fb.kick*ease(t,.3,.7)*u));
    c.push(offset(34.68+.59*frac(t+u),-.011,.021*Math.sign(fb.kick)));
   }
  }else{
   for(let n=0;n<=fb.n;n++){
    const z=loc+(n-fb.n)*.00345,r=feedbackTurns[n];
    b.push(offset(z,0,.013*r.free));a.push(offset(z,0,.013*r.x));
   }
   c.push(offset(loc,0,.013*fb.x));
  }
  pulse(pos,a,w*(i===40?1.39:.81));pulse(neg,b,w*(i===40?1.08:.76));pulse(signal,c,w*.81);
 }
 function cryo(s){
  const {i,u,distance:d,loc}=s,a=[],b=[],p=[],w=width(d);
  const m=plsRF.reduce((q,v)=>Math.abs(loc-v.s)<Math.abs(loc-q.s)?v:q,plsRF[0]);
  const f=i===19?Math.sin(2*TAU*u):Math.sin(s.phase);
  for(let j=0;j<223;j++){
   const t=j/222,angle=t*5*TAU,r=.272+.004*Math.sin(8*angle);
   const z=m.s+.207*(frac(t*5+(f>0?-u:u)*2)-.5);
   (f>0?a:b).push(offset(z,.034*Math.sin(angle),.027*Math.cos(angle)));
   if(i===18)p.push(offset(m.s+.417*(frac(t+u)-.5),r*Math.sin(angle),r*Math.cos(angle)));
  }
  pulse(pos,a,Math.min(.008,w));pulse(neg,b,Math.min(.008,w));pulse(signal,p,Math.min(.012,w*1.4));
 }
 function idsScene(s){
  const {i,u,loc,distance:d}=s,w=width(d),a=[],b=[];
  const m=plsIDs.reduce((q,k)=>Math.abs(k.s-loc)<Math.abs(q.s-loc)?k:q,plsIDs[0]);
  for(let j=0;j<208;j++){
   const t=j/207,z=m.s+(t-.5)*Math.min(.72*d,m.l);
   const q=TAU*((z-m.s)*1000/m.mm-u);
   const phase=m.type==='EPU'?.009*Math.cos(q):0;
   const h=(i===45?.004+.007*u:.01)*(i===49?.81+.38*t:1);
   a.push(offset(z,h*Math.sin(q),phase));
   if(i===43)b.push(offset(m.s,.017*Math.sin(TAU*t),.012*Math.cos(TAU*t)));
   if(i===46||i===47)b.push(offset(z+.081,h*Math.sin(q)+.01*Math.cos(q),0));
  }
  pulse(pos,a,Math.min(.013,w*.653));pulse(i===46||i===47?photons:neg,b,Math.min(.012,w*.729));
 }
 function source(s){
  const {i,u,X,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(let j=0;j<197;j++){
   const t=j/196;
   if(i<=55)a.push(oscillation(X+d*(t-.5)*.71,5800).p);
   if(i===53){
    const v=ring.frame(src),q=oscillation(X,5800),len=d*t*.422;
    p.push(add(add(q.p,mul(v.t,len)),mul(v.n,len*q.slope*370)));
    if(j%5===0)b.push(add(add(q.p,mul(v.t,len)),mul(v.n,len*(q.slope+Math.cos(j*1.709)/PLS.gamma)*370)));
   }
   if(i>=54){
    const z=X+.329*d*t,h=i>=56?5:1,phase=TAU*(h*t-u),{factor,arg}=s.light;
    p.push(nineWorld([z,0,.050*d*factor*Math.sin(phase+arg)]),nineWorld([z,0,0]));
    if(i===54)b.push(nineWorld([z,0,.050*d*Math.sin(phase+TAU*u)]));
    if(i===55)b.push(nineWorld([z,.018*d,.019*d*Math.sin(phase+2*arg)]));
    if(i===56)b.push(nineWorld([z,.018*d,.03*d*Math.sin(TAU*(t-u))]));
   }
  }
  pulse(pos,a,w*.552);pulse(photons,p,w*.657);pulse(neg,b,w*.569);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>13||Math.min(d,C-d)>r+Math.max(.124,s.distance*.791);
  }
  for(const {m,sign,rev} of movable){
   const slide=s&&rev&&s.i===45?.031*(1-s.u):0;
   m.position.y=sign*slide;
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s){guide.visible=track1.visible=bumpLine.visible=wiggle.visible=ray.visible=false;for(const a of ports)a.beam.visible=false;return;}
  const {i}=s;guide.visible=i<=49;track1.visible=i<=23;bumpLine.visible=i<=4||i===31;
  wiggle.visible=s.onID;ray.visible=i>=55;ports.forEach(({beam,p})=>beam.visible=i===41&&p.active);
  beam(s);
  if(i>=5&&i<=10||i===12||i===14)opticsScene(s);
  if(i>=16&&i<=22)cryo(s);
  if(i>=32&&i<=40)feedback(s);
  if(i===11||i===13||i>=42&&i<=50)idsScene(s);
  if(s.onID)source(s);
 }
 const names=['29 mm','K3','Δx′','K4','K1 – K4','Q1','S1','Q2','B1','4 T/m','ηₓ','1C','B2','2A','DBA',
 '12 DBA','1.242 MeV','SRF · 11','He','499.96 MHz','φₛ','SRF · 12','4.5 MV','T₀','2 T₀','3 T₀','4 T₀','τₓ',
 '330','10 mA','140 ns','400 mA','Z⊥','Δy','BPM','Σ · Δ','ADC','500 MHz','FIR','TFS','Δy','PLS-II',
 '2A','EPU72','3A','RIVXUN','10C','MPW10','8A','8C','9A','IVU20B','K = 1.36','1/γ','λ₁','90','n = 5','11.08 keV','9A U-SAXS'];
 plsStages.forEach((id,i)=>{
  const v=plsState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.008,.178),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,pos,neg,stored,fresh,signal,photons,dipoles,kickers,ids,rfs,bpms,ports};
}
