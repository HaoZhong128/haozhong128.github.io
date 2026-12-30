import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {ring,lattice,outside,C,cell,port04,ports,photonAt} from './indus-orbit.js';
import {TAU,add,mul,mix,lerp,ease,clamp} from './indus-time.js';
import {ringStages,ringState,RF,tri,sext,station,optics,orbitError,wiggle,phaseAt,rfGain,chromatic,undulator} from './indus-ring.js';
const {navy,steel,slate,silver,brass,teal,orange,violet,blue}=colors;
const yellow=0xe2ad24,copper=0xb26b34,cream=0xf7ebc6,azure=0x26639b,deep=0x223748,red=0xbf413c,gold=0xffba34;
const pi=Math.PI,up=[0,1,0];
export function buildRing(kit,root,mark=()=>{}){
 const {T,channel,pulse}=tools(kit,root),v=p=>new T.Vector3(...p);
 const active=new T.Group();active.name='Indus-2 · storage-ring beam';root.add(active);
 // Equipment frame: local +x outwards, +y vertically up, +z along the beam.
 const frame=s=>new T.Matrix4().makeBasis(v(outside(s)),v(up),v(ring.dir(s))).setPosition(v(ring.at(s)));
 const batches=new Map(),obj=new T.Object3D();
 const hardware={B:[],Q:[],S:[],COR:[],BPM:[]},cavities=[],undulators=[],fronts=[];
 const geo={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,10),ring:new T.TorusGeometry(1,.067,6,28)};
 // Inner sectors remain visible in the cutaway. Each chamber is open on-axis.
 function skin(name,profile){
  geo[name]=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),28,0,pi).rotateX(pi/2);
 }
 skin('body',[[-.5,.17],[-.42,.17],[-.36,.5],[-.3,.79],[-.19,.965],[0,1],[.19,.965],[.3,.79],[.36,.5],[.42,.17],[.5,.17]]);
 skin('nose',[[-.5,.56],[-.5,1],[.16,1],[.5,.72],[.5,.56],[-.5,.56]]);
 skin('wall',[[-.5,1],[.5,1]]);
 const placement=(s,id,type,index)=>{
  const p={s,id,type,index,transform:frame(s)};
  if(hardware[type])hardware[type].push(p);return p;
 };
 function piece(o,kind,pos,size,c,angle=0,cut=0,at=o.s){
  // Keep the nearest covers open at the injection and BL-04 hand-offs.
  const injection=Math.abs(at-C)<8.42||Math.abs(at)<2.91;
  const source=Math.abs(at-port04.s)<3.6;
  const key=o.id+'/'+kind+'/'+cut+'/'+(injection?'injection':source?'source':'arc');
  if(!batches.has(key))batches.set(key,{id:o.id,kind,cut,injection,source,items:[]});
  obj.position.fromArray(pos);obj.rotation.set(0,0,angle);obj.scale.fromArray(size);obj.updateMatrix();
  const base=at===o.s?o.transform:frame(at);batches.get(key).items.push([obj.matrix.clone().premultiply(base),c]);
 }
 const box=(o,pos,size,c,cut=0,angle=0,s=o.s)=>piece(o,'box',pos,size,c,angle,cut,s);
 const pin=(o,pos,r,L,c,cut=0,angle=0,s=o.s)=>piece(o,'rod',pos,[r,L,r],c,angle,cut,s);
 // The chamber follows the actual curved orbit. A closed centripetal curve
 // avoids a duplicate seam and never inserts opaque caps in the ID straights.
 const centreline=new T.CatmullRomCurve3(Array.from({length:1672},(_,i)=>v(ring.at(C*i/1672))),true);
 const chamber=new T.Mesh(new T.TubeGeometry(centreline,1744,.026,12,true),new T.MeshStandardMaterial({color:silver,roughness:.32,metalness:.25,side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false}));
 chamber.name='Indus-2 · closed vacuum chamber';chamber.userData.chapter='ringCoast';root.add(chamber);
 function support(o,s,length,width,depth,legs=true){
  box(o,[0,-depth,0],[width,.048,length],silver,0,0,s);
  box(o,[0,-depth-.065,0],[width*.83,.083,length*.98],navy,0,0,s);
  if(!legs)return;
  for(const j of sides){
   box(o,[j*width*.32,-(.87+depth)*.5,0],[.062,.83-depth,length*.28],slate,0,0,s);
   pin(o,[j*width*.33,-depth+.036,0],.021,.054,steel,0,0,s);
  }
  box(o,[0,-.878,0],[width,.045,length*.67],slate,0,0,s);
 }
 // Sector chambers cross the iron gap, with a C return on the inboard side
 // so the two optical tangents have a free exit on the opposite side.
 for(const b of lattice.B){
  const o=placement(b.s,'ringBend','B',b.i),N=16,L=b.L/N;
  for(let j=0;j<N;j++){
   const s=b.s+b.L*((j+.5)/N-.5);
   box(o,[-.38,0,0],[.15,.661,L*.96],azure,1,0,s);
   for(const k of sides){
    const top=+(k>0);
    box(o,[-.059,k*.267,0],[.68,.18,L*1.054],j%4===3?0x245982:azure,top,0,s);
    box(o,[0,k*.123,0],[.277,.134,L*1.03],steel,top,0,s);
    for(const a of sides){
     box(o,[a*.198,k*.121,0],[.106,.107,L*(1+a*.04)],copper,top,0,s);
     box(o,[a*.198,k*.125,0],[.115,.014,L*(1+a*.041)],yellow,top,0,s);
    }
    if(j%4===1){
     box(o,[k*.172,.364,0],[.071,.026,.19],silver,1,0,s);
     pin(o,[k*.172,.401,0],.021,.055,navy,1,0,s);
    }
   }
   if(j%4===1)support(o,s+L*.45,L*4.05,.85,.443,j===1||j===13);
  }
 }
 // Five quadrupole families are interleaved with two sextupole families.
 // Each pole has a laminated tip, winding and clamp. The downstream
 // quadrupoles have an outboard slot at the height of the photon fan.
 for(const type of ['Q','S'])for(const p of lattice[type]){
  const q=type==='Q',n=q?4:6,r=q?.272:.227,L=p.L;
  const id=q?(p.family==='Q4'||p.family==='Q5'?'ringTriplet':'ringTune'):'ringChromatic';
  const o=placement(p.s,id,type,p.i),paint=q?(p.sign>0?yellow:0xd18132):teal;
  const aperture=q&&(p.family==='Q3'||p.family==='Q4');
  for(let j=0;j<n;j++){
   const a=TAU*(j+.5)/n,x=Math.cos(a),h=Math.sin(a);
   const cut=+(h>0||p.s>C-8.42&&x>.01);
   function pole(u,w,v,z,c){
    box(o,[u*x,u*h,0],[w,v,z],c,cut,a);
   }
   pole(.456*r,.488*r,r*(q?.29:.214),L*.83,deep);
   pole(.641*r,.37*r,r*(q?.61:.424),L*.92,copper);
   pole(.665*r,.17*r,r*(q?.628:.445),L*.971,cream);
   const outer=aperture&&x>0;
   pole(.913*r,.055,2*r*(outer?.716:.912)*Math.tan(pi/n),L*.887,paint);
   pin(o,[r*.9*x,r*.9*h,L*.31],.012,.064,silver,cut,a-pi/2);
   if(!q)pole(.822*r,.023,.105,L*.95,navy);
  }
  support(o,p.s,L*.92,2*r,q?.391:.296,q||p.sign<0);
 }
 for(const p of lattice.COR){
  const o=placement(p.s,'ringFeedback','COR',p.i);
  for(const sign of sides){
   const cut=+(sign>0);
   box(o,[0,.119*sign,0],[.27,.055,.111],teal,cut);
   box(o,[0,.078*sign,0],[.108,.043,.116],copper,cut);
   box(o,[sign*.124,0,0],[.045,.212,.106],navy,cut);
  }
  box(o,[0,-.189,0],[.26,.056,.127],steel);
 }
 for(const p of lattice.BPM){
  const o=placement(p.s,'ringFeedback','BPM',p.i);
  for(const k of sides)piece(o,'ring',[0,0,k*.031],[.049,.049,.052],silver,0,1);
  for(let j=0;j<4;j++){
   const a=TAU*(j+.5)/4,c=Math.cos(a),h=Math.sin(a);
   for(const [r,w,z,col]of [[.042,.009,.019,brass],[.057,.012,.019,slate],[.08,.006,.032,steel]])
    pin(o,[r*c,r*h,0],w,z,col,h>0?1:0,a-pi/2);
  }
  box(o,[0,-.113,0],[.118,.03,.071],slate);
 }
 // LS-7 received the two additional cells. LS-8 retains four. The noses
 // face along the tangent, with a side coupler, tuner and vacuum manifold.
 for(const p of lattice.RF){
  const o=placement(p.s,p.ls===7?'ringPair':'ringQuartet','RF',p.i);
  cavities.push(o);
  for(const cut of [0,1]){
   const a=cut?pi*.74:-pi*.26;
   piece(o,'body',[0,0,0],[.252,.252,.61],0xd98a48,a,cut);
   for(const k of sides){
    piece(o,'nose',[0,0,.108*k],[.073,.073,.117],gold,a,cut);
    piece(o,'wall',[0,0,.247*k],[.045,.045,.194],steel,a,cut);
   }
  }
  for(const k of sides){
   piece(o,'ring',[0,0,.327*k],[.056,.056,.056],silver,0,1);
   piece(o,'ring',[0,0,.076*k],[.25,.25,.12],copper,0,1);
  }
  pin(o,[-.33,0,0],.053,.252,slate,0,pi/2);
  pin(o,[-.46,.156,0],.049,.369,silver);
  pin(o,[-.46,.34,0],.062,.058,navy);
  pin(o,[.278,0,.064],.041,.16,steel,1,-pi/2);
  box(o,[.39,0,.064],[.081,.093,.104],teal,1);
  pin(o,[0,-.281,-.092],.053,.126,slate);pin(o,[0,-.381,-.092],.082,.131,steel);
  support(o,p.s,.724,.632,.462);
 }
 const movingRows=[];
 for(const u of lattice.ID){
  const id=['ringPlanar','ringTuneGap','ringApple'][u.i],o=placement(u.s,id,'ID',u.i);
  undulators.push(o);
  const group=new T.Group();group.name='Indus-2 · U'+u.id;group.userData.chapter=id;
  group.matrixAutoUpdate=false;group.matrix.copy(o.transform);root.add(group);
  // Only U3 has a directly cited count. U1 and U2 terminate at the last
  // complete schematic period that clears the chamber end assemblies.
  const n=u.n??Math.floor((u.L-.31)/u.period),width=u.apple?.053:.115;
  for(const sign of sides){
   for(const side of (u.apple?sides:[0])){
    const count=n*2,blocks=new T.InstancedMesh(geo.box,new T.MeshStandardMaterial({metalness:.34,roughness:.33}),count*2);
    blocks.name='U'+u.id+' · '+(sign>0?'upper':'lower')+' pole row';
    for(let j=0;j<count;j++){
     const z=(j+.5-count*.5)*u.period*.5;
     for(let k=0;k<2;k++){
      obj.rotation.set(0,0,0);obj.position.set(side*width*.55,sign*(k?.071:.028),z);
      obj.scale.set(width,k?.026:.053,u.period*(k?.49:.456));obj.updateMatrix();
      blocks.setMatrixAt(2*j+k,obj.matrix);
      blocks.setColorAt(2*j+k,new T.Color(k?steel:(j%2===+(sign>0)?red:azure)));
     }
    }
    movingRows.push({u,sign,side,blocks});group.add(blocks);
   }
   box(o,[0,sign*.186,0],[.343,.135,u.L-.17],sign>0?0xcfa649:0x455186,sign>0?1:0);
   box(o,[0,sign*.261,0],[.369,.023,u.L-.21],steel,sign>0?1:0);
   for(const end of sides){
    box(o,[-.24,sign*.183,end*(u.L*.5-.147)],[.086,.207,.091],slate,sign>0?1:0);
    pin(o,[-.244,sign*.214,end*(u.L*.5-.147)],.025,.412,silver,sign>0?1:0);
   }
  }
  for(const end of sides){
   box(o,[-.259,0,end*(u.L*.5-.147)],[.131,.71,.174],navy,1);
   support(o,u.s+end*(u.L*.5-.288),.334,.623,.38);
   pin(o,[-.235,.423,end*(u.L*.5-.147)],.059,.135,teal,1);
  }
 }
 // Only front-end stubs are shown outside BL-04. A hollow aperture,
 // gate flanges and supports distinguish each of the 20 operating ports.
 for(const p of ports){
  const range=p.id===4?[0,4.5]:p.undulator?[8.4,13.65]:[2.88,9.32];
  const anchor=photonAt(p,(range[0]+range[1])/2),len=range[1]-range[0];
  fronts.push({...p,range});if(p.id===4)continue;
  const o={id:'ringLines',s:p.s,transform:frame(p.s).setPosition(v(anchor))};
  piece(o,'wall',[0,0,0],[.054,.054,len],steel);piece(o,'wall',[0,0,0],[.054,.054,len],steel,pi,1);
  for(const k of [-.46,-.27,.15,.37,.46])piece(o,'ring',[0,0,len*k],[.078,.078,.108],brass,0,1);
  for(const k of [-.27,.37]){
   box(o,[0,-.101,len*k],[.22,.07,.19],slate);
   pin(o,[0,-.49,len*k],.046,.734,steel);
   box(o,[0,-.854,len*k],[.247,.052,.29],navy);
  }
  box(o,[0,.16,len*.152],[.149,.211,.128],azure,1);
 }
 const movable=[];
 for(const [name,{id,kind,cut,injection,source,items}] of batches){
  const material=new T.MeshStandardMaterial({metalness:.28,roughness:.43,side:T.DoubleSide});
  const mesh=new T.InstancedMesh(geo[kind],material,items.length);
  mesh.name='Indus-2 · '+name;mesh.userData.chapter=id;
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
  if(cut)movable.push({mesh,injection,source});root.add(mesh);
 }
 batches.clear();
 let injected=false,showing=false,sourceOpen=false;
 function visibility(){
  for(const {mesh,injection,source}of movable)mesh.visible=!(showing||injected&&injection||sourceOpen);
 }
 function cutInjection(on){injected=!!on;visibility();}
 function cutSource(on){sourceOpen=!!on;visibility();}
 function rows(s){
  for(const {u,blocks,side,sign}of movingRows){
   // The undulator aperture and deflection are enlarged in the local model.
   const opening=(u.id===2?s?.gap.gap??32:24)*.001;
   blocks.position.y=sign*(.024+opening*.7);
   blocks.position.z=u.apple&&side===sign?.25*u.period*(s?.ellipticity??0):0;
   blocks.visible=!(showing&&sign>0&&(side>=0||!u.apple));
  }
 }
 const streams=[];
 function stream(name,c,n,alpha=1,order=15){
  const a=channel(active,c,n,alpha,order);a.name='Indus-2 · '+name;streams.push(a);return a;
 }
 const bunch=stream('reference electrons',0x075dc1,329),trail=stream('head and tail',0x3a94dc,1105,.79,10);
 const outlines=stream('group outlines',0xf8fcff,350,.99,8),leader=stream('electron outline',0xfffdf7,18,.98,14);
 const train=stream('stored charge tracers',blue,1718,.95,9),low=stream('horizontal',teal,785),high=stream('vertical',red,785);
 const rays=stream('tangent radiation',0xf38910,1840,1,17),core=stream('accepted light',0xffb415,1010,.97,18);
 const field=stream('field markers',violet,1248,.96,13),negative=stream('opposite field',0xcb517f,1120,.97,14);
 const ruler=stream('reference',slate,925,.79,9),pickups=stream('monitor readings',teal,420,.96,16);
 const locator=stream('tracking',0x00ad97,760,.97,16);
 function bump(s,t=0){
  const j=s.i;
  if(j>=17&&j<=19){
   const u=lattice.ID[j-17],p=s.s+t;
   const [x,y]=wiggle(u,p,j===19?s.ellipticity:0,j===18?s.gap.K/undulator(0).K:1);
   return station(p,.022*x,.021*y);
  }
  return station(s.s+t);
 }
 function electrons(s){
  const {distance:d,zoom,i}=s,v=clamp(d*.0029,.00145,.16),wide=1-zoom;
  const scaleX=i===14?.057*s.sigma:i===3?.018*s.optics[0]:v*.95;
  const scaleY=i===14?.011:i===3?.018*s.optics[1]:v*.95;
  const size=i===14?.0026:v;
  const length=i===14?.003:clamp(d*.028,.016,.57);
  const count=i===14?291:116,head=[];
  for(let j=0;j<count;j++){
   const a=j*2.39996,h=Math.sqrt(-2*Math.log(.018+.98*frac(j*.7375)));
   // Independent low-discrepancy longitudinal coordinates avoid
   // phase-locking the spiral sample to the longitudinal projection.
   const k=(frac(.4142135623730951*j+.31)-.5)*length;
   const q=add(bump(s,k),mul(outside(s.s+k),h*Math.sin(a)*scaleX));
   q[1]+=h*Math.cos(a)*scaleY;head.push(q);
  }
  pulse(bunch,head,size);
  if(i!==14){
   const length=clamp(d*.477,.247,6.94);
   pulse(trail,series(225,u=>bump(s,-length*(1-u))),clamp(d*.00122,.00096,.057));
  }
  if(wide>.04){
   const all=[],edges=[],n=5;
   for(let j=0;j<288;j++)for(let k=0;k<n;k++){
    const u=s.s-j*C/RF.h+.32*(k/(n-1)-.5);
    all.push(station(u,Math.sin(k*4.56)*.088,Math.cos(k*2.4)*.066));
   }
   const contrast=ease(d,19,72)*wide;
   for(let j=0;j<288;j++)edges.push(station(s.s-j*C/RF.h));
   if(contrast>.02){
    pulse(outlines,edges,.254*contrast);
    pulse(leader,series(11,u=>station(s.s+(u-.5)*.74)),.54*contrast);
   }
   pulse(train,all,(.085+.079*contrast)*Math.sqrt(s.current/200)*wide);
  }
 }
 function magnets(s){
  const pts=[],other=[],{i,f}=s;
  const list=i===2?[lattice.B[2]]:i===7?[lattice.B[11]]:lattice.B;
  for(const b of list)for(let j=0;j<7;j++){
   const u=b.s+b.L*(j/7-.421),strong=(s.energy/2.5);
   for(let k=0;k<9;k++){
    const z=frac(2.3*f+k/9),y=(.5-z)*(.17+.18*strong);
    pts.push(station(u,.085,y));
   }
  }
  pulse(field,pts,i===6?.051*(.49+s.ramp):.008+.003*s.ramp);
  if(i===7||i===2){
   const b=list[0],p=ring.at(b.s-b.L/2),v=ring.dir(b.s-b.L/2);
   for(let k=0;k<150;k++)other.push(add(p,mul(v,k/63)));
   pulse(ruler,other,.006);
  }
 }
 function lenses(s){
  const a=[],b=[],fld=[];
  if(s.i===3){
   for(let j=0;j<280;j++){
    const u=lerp(tri[0].s-.33,tri.at(-1).s+.95,j/279),[x,y]=optics(u);
    for(const sign of sides){
     a.push(station(u,.044*sign*x));b.push(station(u,0,.044*sign*y));
    }
   }
  }else{
   for(let j=0;j<292;j++){
    const u=lerp(-.69,.82,j/291);
    for(const sign of sides){
     const r=chromatic(sign*.01,s.t);
     const x=sign*.026*(1-ease(u,0,.65))+r*.004*ease(u,0,.65);
     (sign>0?b:a).push(station(sext+u,x,.007*Math.sin(j*.13)));
    }
   }
   for(let j=0;j<6;j++)for(let k=0;k<36;k++){
    const a=TAU*j/6,r=lerp(.033,.126,frac(s.f*1.63+k/36));
    fld.push(station(sext,r*Math.cos(a),r*Math.sin(a)));
   }
   pulse(field,fld,.0048*s.t+.0005);
  }
  pulse(low,a,s.i===3?.0047:.0031);pulse(high,b,s.i===3?.0047:.0031);
 }
 function radiation(s){
  const arr=[];
  for(const b of lattice.B)for(let j=-2;j<=2;j++){
   const u=b.s+.34*j,elapsed=(s.s-u+C*2)%C;
   if(elapsed>14)continue;
   const v=ring.dir(u);
   for(let k=0;k<52;k++)arr.push(add(ring.at(u),mul(v,elapsed*(.24+.76*k/51))));
  }
  pulse(rays,arr,.075);
 }
 function clock(s){
  const pts=[],marker=[];
  for(let i=0;i<RF.h;i++){
   const u=s.s-C*i/RF.h;
   for(let k=0;k<3;k++)pts.push(station(u,.264+.13*k));
   if(i===0)for(let k=0;k<16;k++)marker.push(station(u,.235+.049*k));
  }
  pulse(ruler,pts,.045);pulse(locator,marker,.092);
 }
 function accelerate(s){
  const pos=[],neg=[],f=s.f;
  const cells=s.i===9?lattice.RF.slice(0,2):s.i===10?lattice.RF.slice(2):lattice.RF.slice(-1);
  for(const c of cells){
   const phase=s.i===11?s.phase:phaseAt(s.s,c.s),gain=rfGain(phase)/250;
   for(let j=0;j<8;j++)for(let k=0;k<18;k++){
    const h=.009+j*.008,off=frac(1.56*f+k/18);
    (gain>=0?pos:neg).push(station(c.s+(off-.5)*.124*Math.sign(gain),.02*Math.sin(j*1.8),h*Math.abs(gain)));
   }
   if(s.i!==11&&s.s>c.s)for(let k=0;k<57;k++)pos.push(station(c.s,.116*Math.cos(TAU*k/56),.116*Math.sin(TAU*k/56)));
  }
  pulse(field,pos,.0041);pulse(negative,neg,.0041);
 }
 function quality(s){
  const a=[],b=[],m=[];
  if(s.i===12){
   for(let j=0;j<665;j++){
    const u=C*j/664;
    a.push(station(u,.165*orbitError(u,0,s.corrected),.165*orbitError(u,1,s.corrected)));
    b.push(station(u,.165*orbitError(u,0,0),.165*orbitError(u,1,0)));
   }
   for(const q of lattice.BPM)for(let j=0;j<4;j++)m.push(station(q.s,j*.083));
   pulse(pickups,m,.075);pulse(ruler,b,.044);pulse(locator,a,.081);
  }else if(s.i===13){
   const ripple=(sites,range,list)=>{
    for(const q of sites)for(let j=0;j<8;j++){
     const a=TAU*j/8+s.f*2;list.push(station(q.s,range*Math.cos(a),range*Math.sin(a)));
    }
   };
   ripple(lattice.Q,.48-.14*s.tune,a);ripple(lattice.S,.33+.21*s.tune,b);
   pulse(low,a,.093);pulse(high,b,.112);
  }else{
   for(let j=0;j<256;j++){
    const a=TAU*j/255;
    b.push(station(s.s,.1026*Math.cos(a),.022*Math.sin(a)));
    m.push(station(s.s,.114*s.sigma*Math.cos(a),.022*Math.sin(a)));
   }
   pulse(ruler,b,.0016);pulse(locator,m,.0019);
  }
 }
 function lines(s){
  const a=[],b=[];
  for(let j=0;j<Math.min(20,s.light);j++){
   const ray=fronts[j],L=ray.range[1];
   for(let k=0;k<90;k++)(ray.undulator?b:a).push(photonAt(ray,frac(k/90+1.36*s.f)*L));
  }
  pulse(rays,a,.079);pulse(field,b,.084);
 }
 function insertion(s){
  const j=s.i,arr=[],wave=[],up=[],down=[];
  const u=lattice.ID[Math.min(2,j-17)],k=j===18?s.gap.K/undulator(0).K:1;
  const a=u.s-u.L*.42,b=u.s+u.L*.42;
  if(j!==20){
   for(let t=0;t<686;t++){
    const v=lerp(a,b,t/685),z=wiggle(u,v,s.ellipticity,k);
    arr.push(station(v,z[0]*.022,z[1]*.021));
   }
   for(let t=0;t<Math.floor(u.L*.81/u.period)*2;t++){
    const pos=a+t*.5*u.period;
    for(let k=0;k<12;k++)(t%2?up:down).push(station(pos,-.044,.036*(k/11-.5)*(t%2?1:-1)));
   }
   for(let t=0;t<193;t++){
    const v=lerp(a,b+.25,frac(t/193+s.f*2.06));wave.push(station(v));
   }
   pulse(trail,arr,.0017);pulse(field,up,.0026);pulse(negative,down,.0026);pulse(rays,wave,.00145);
  }else{
   for(let t=0;t<490;t++){
    const q=t/489,a=TAU*(q*3.8-2.1*s.f),z=u.s+.86+q*.97;
    wave.push(station(z,.074*Math.sin(a),.074*Math.cos(a)));arr.push(station(z));
   }
   for(let t=0;t<36;t++){
    const a=TAU*(1.9-2.1*s.f),r=.074*t/35;
    up.push(station(u.s+1.345,r*Math.sin(a),r*Math.cos(a)));
   }
   pulse(rays,wave,.0038);pulse(core,arr,.0016);pulse(field,up,.0035);
  }
 }
 function fan(s){
  const a=[],b=[],limits=[];
  if(s.i===21){
   for(let j=0;j<9;j++){
    const u=ports[2].s-.42+.087*j;
    if(s.f<.47||u>s.s%C+.17)continue;
    for(let k=0;k<66;k++)a.push(add(ring.at(u),mul(ring.dir(u),frac(k/66+s.f*2.2)*2.07)));
   }
  }else if(s.i===22){
   for(const p of ports.slice(2,4))for(let j=0;j<232;j++){
    const t=frac(j/232+1.3*s.f);(p.id===4?b:a).push(photonAt(p,t*2.19));
   }
  }else{
   // Enlarge only angular offsets, never displace the central tangent.
   for(let j=0;j<9;j++)for(let k=0;k<77;k++){
    const u=frac(k/77+s.f*1.95)*s.path,p=photonAt(port04,u);
    const q=add(p,mul(outside(port04.s),(j-4)*.00275*.25*u*8));
    q[1]=Math.sin(j*2.4)*u*.00025*8;
    (j===4?b:a).push(j===4?p:q);
   }
   for(let j=0;j<300;j++)limits.push(ring.at(port04.s+j*.0061));
  }
  pulse(rays,a,.0031);pulse(core,b,.0051);pulse(locator,limits,.0029);
 }
 const instructions=[
  ['172.474 m','172.474 米',cell*3],['Two bends per cell','一单元两块弯铁',lattice.B[1].s],
  ['DP-3 · 22.5°','DP-3 · 22.5°',lattice.B[2].s],['F–D–F','聚焦 · 散焦 · 聚焦',tri[1].s],['Sextupole','六极磁铁',sext],
  ['291 RF buckets','291 个射频桶',cell*6],['0.55 → 2.50 GeV','0.55 → 2.50 GeV',cell*4],['1.50 T','1.50 特斯拉',lattice.B[11].s],
  ['623 keV / turn','每圈 623 keV',cell*2],['LS-7 · 2 RF','LS-7 · 两腔',cell*6],['LS-8 · 4 RF','LS-8 · 四腔',cell*7],
  ['505.812 MHz','505.812 兆赫',lattice.RF.at(-1).s],['56 BPMs','56 个位置探头',lattice.BPM[27].s],
  ['45 nm·rad','45 纳米·弧度',tri[0].s],['2σ contour','2σ 轮廓',cell],['Stored beam','储存束',cell*4],
  ['20 beamlines','20 条光束线',cell*3],['U1 · LS-2','U1 · LS-2',cell],['U2 · LS-3','U2 · LS-3',2*cell],
  ['U3 · APPLE-II','U3 · APPLE-II',4*cell],['Polarization','偏振方向',4*cell+1.43],
  ['DP-2','第二块弯铁',lattice.B[1].s],['BL-04 · 10°','BL-04 · 10°',port04.s],['BL-04','成像线站 BL-04',port04.s]
 ];
 for(const [i,[en,zh,s]]of instructions.entries()){
  const id=ringStages[i];mark(en,zh,ring.at(s),id,id+(i===0||i===17?' overview':''));
 }
 function update(id,f,state){
  const s=state===undefined?ringState(id,f):state;
  active.visible=!!s;
  const open=!!s&&s.distance<28;
  if(open!==showing){showing=open;visibility();}
  rows(s);
  for(const m of streams){m.visible=false;m.count=0;}
  if(!s)return;
  electrons(s);
  if([2,6,7].includes(s.i))magnets(s);
  if(s.i===3||s.i===4)lenses(s);
  if(s.i===5)clock(s);
  if(s.i===8)radiation(s);
  if(s.i>=9&&s.i<=11)accelerate(s);
  if(s.i>=12&&s.i<=14)quality(s);
  if(s.i===16)lines(s);
  if(s.i>=17&&s.i<=20)insertion(s);
  if(s.i>=21)fan(s);
 }
 update('overview',0,null);
 return {update,active,channels:streams,hardware,cavities,undulators,ports:fronts,chamber,cutInjection,cutSource};
}
