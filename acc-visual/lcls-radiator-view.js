import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {TAU,clamp,ease,mix,add,mul,sub,lerp} from './lcls-time.js';
import {hardware,split,station,limits,localToWorld,hxr,sxr,seededHxr} from './lcls-orbit.js';
import {paths,shots,hardRun,softRun,periodicPoint,settings,opticsAt,wakeField,bragg004} from './lcls-radiator.js';

const {brass,slate,silver,steel,teal,navy}=colors,red=0xcc4047,blue=0x1b68ae,ink=0x0347ac,amber=0xf19217,purple=0x8253bc;
const list=b=>b==='HXR'?hardRun:softRun;
const at=(b,s,y=0,z=0)=>localToWorld(paths[b],s,[0,y,z]);
const chapter=(b,s)=>list(b).find(id=>s<shots[id].b+.000001)||list(b).at(-1);
const actualEnd={HXR:1703.831909,SXR:1703.84362};
const uMag=d=>/^UMA/.test(d.name),sep=station('BLRCUS');
const lowEnd=sep.b+3;
export function buildLines(kit,root,mark=()=>{}){
 const {T,group,box,shell,flange,trace,channel,pulse,glass}=tools(kit,root);
 const modules=[],yokes=[],devices=[],active=group('BSY / LTU / UND · active',null);
 const cube=new T.BoxGeometry(),paint=new T.MeshStandardMaterial({color:0xffffff,metalness:.28,roughness:.4}),tmp=new T.Object3D(),tint=new T.Color();
 function batch(g,items){
  const mesh=new T.InstancedMesh(cube,paint,items.length);
  items.forEach(([x,y,z,w,h,l,c,a=0],j)=>{
   tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.z=a;tmp.updateMatrix();
   mesh.setMatrixAt(j,tmp.matrix);mesh.setColorAt(j,tint.setHex(c));
  });g.add(mesh);return mesh;
 }
 // A group points down local +Z. Local +X is minus the survey lateral unit.
 function magnet(d,g){
  const hard=d.branch==='HXR',rows=[],housings=[],N=2*d.periods;
  for(const sign of sides){
   const orient=(x,y,z,w,h,l,c)=>hard?[-sign*y,x,z,h,w,l,c]:[x,sign*y,z,w,h,l,c];
   const arr=series(N,(_,j)=>orient(0,hard?.036:.05,-d.L/2+d.period*(.25+.5*j),hard?.058:.082,.036,d.period*.48,(sign>0)===(j%2===0)?red:blue));
   rows.push(batch(g,arr));
   const frame=[orient(0,hard?.067:.081,0,.104,.025,d.L,slate),orient(0,hard?.084:.098,0,.076,.009,d.L,silver)];
   for(const z of [-1.34,-.67,0,.67,1.34])frame.push(orient(0,.128,z,.164,.059,.061,steel),orient(0,.176,z,.082,.039,.043,teal));
   housings.push(batch(g,frame));
  }
  batch(g,[[0,-.247,0,.37,.061,d.L,navy],...[-1.26,1.26].flatMap(z=>[[0,-.395,z,.16,.272,.19,steel],[0,-.54,z,.47,.035,.29,slate]])]);
  modules.push({g,d,rows,housings,near:1});
 }
 function install(d,b=d.branch){
  const path=paths[b],id=chapter(b,d.s),g=group(d.name,id,path.at(d.s),path.dir(d.s)),L=d.L||.044;
  g.userData.device=d;devices.push(g);
  if(uMag(d))return magnet(d,g);
  let body=[],cap=[];
  const row=(...a)=>body.push(a);
  if(d.name==='BLRCUS'){
   // The normal to the blade is the direction of the first, rolled kick.
   g.rotateZ(d.roll);
   row(0,.00735,0,.046,.0014,L,brass);
   for(const j of [-1,1]){
    const wall=j===-1?cap:body;
    wall.push([j*.026,.008,0,.007,.044,L,navy],[j*.019,.016,0,.005,.012,L*.93,red],[j*.019,0,0,.005,.011,L*.93,teal]);
   }
   cap.push([0,-.011,0,.049,.006,L,slate]);row(0,.027,0,.05,.006,L,steel);
  }else if(d.kind==='SBend'){
   const small=/^(BCX|WIG|BYCUS|BRCUSDC)/.test(d.name);
   const r=small?.048:.078,z=d.name==='BKRCUS';
   if(d.roll)g.rotateZ(d.roll);
   for(const j of sides){
    const wall=z&&j>0?cap:body;
    wall.push([0,j*r,0,2.45*r,.59*r,L*.97,z?purple:blue],[0,j*r*.63,0,1.64*r,.21*r,L*.91,brass],[0,j*r*.465,0,r,.15*r,L*.94,steel]);
    row(r*1.35,j*r,0,r*.32,.58*r,L*.94,slate);
   }
   row(1.33*r,0,0,.36*r,1.7*r,L*.94,navy);
   if(z)for(let j=0;j<14;j++)row(.099,.049,-L*.45+j*L*.9/13,.031,.036,.025,brass);
  }else if(d.kind==='Quadrupole'||d.kind==='Sextupole'){
   const n=d.kind==='Sextupole'?6:4,r=d.cell?.028:.048;
   for(let j=0;j<n;j++){
    const a=(j+.5)*TAU/n;
    for(const [rr,w,h,c]of [[1.64,1,.49,j%2?teal:0x00a68d],[1.19,.8,.33,brass],[.78,.42,.54,slate]])
     row(-rr*r*Math.sin(a),rr*r*Math.cos(a),0,w*r,h*r,L*.94,c,a);
   }
  }else if(d.kind==='Monitor'){
   const r=d.cell?.019:.025;
   for(let j=0;j<4;j++){const a=TAU*j/4;row(-r*Math.sin(a),r*Math.cos(a),0,r*1.48,r*.32,L,steel,a);row(-1.37*r*Math.sin(a),1.37*r*Math.cos(a),0,r*.41,r*.52,L*.58,brass,a);}
  }else if(d.name.startsWith('DCHIRP')){
   if(d.name.endsWith('H'))g.rotateZ(Math.PI/2);
   for(const j of sides){
    row(0,j*.059,0,.11,.032,2,slate);
    for(let i=0;i<90;i++)row(0,j*.033,((i+.5)/90-.5)*2,.087,.021,.012,brass);
   }
  }else if(d.kind.endsWith('Collimator')){
   for(const j of sides){row(0,j*.069,0,.18,.081,L,steel);row(0,j*.032,0,.087,.027,L*.9,brass);row(j*.094,0,0,.035,.185,L*.75,navy);}
  }else if(d.kind==='Taylor'){
   const n=d.cell?6:48;
   for(let i=0;i<n;i++)for(const j of sides)row(0,j*.041,((i+.5)/n-.5)*L,.078,.046,L*.88/n,(i+j+1)%2?red:blue);
  }
  if(!d.cell&&d.s>1080&&d.L>.145&&d.kind!=='Taylor')row(0,-.169,0,.27,.025,.95*L,slate);
  if(body.length)batch(g,body);
  if(cap.length)yokes.push(batch(g,cap));
 }
 for(const d of hardware.splitter)if(d.name!=='BPMCUS'||d.branch==='HXR')install(d,'HXR');
 for(const [b,arr]of [['HXR',hardware.hard],['SXR',hardware.soft]]){
  const path=paths[b];
  for(const d of arr)install(d);
  const starts=b==='HXR'?split:sep.b;
  const breaks=[starts,sep.a,sep.b,lowEnd,1080,limits[b].cell,actualEnd[b],...path.bends.flatMap(d=>[d.a,d.s,d.b])].filter(x=>x>=starts&&x<=actualEnd[b]).sort((a,b)=>a-b);
  for(let i=1;i<breaks.length;i++){
   const a=breaks[i-1],z=breaks[i];if(z-a<1e-6)continue;
   const n=Math.ceil((z-a)/9);
   for(let j=0;j<n;j++){
    const x=lerp(a,z,j/n),y=lerp(a,z,(j+1)/n),s=(x+y)/2,A=path.at(x),B=path.at(y);
    const g=group('Vacuum · '+b,chapter(b,s),mix(A,B,.5),sub(B,A));
    const r=s<sep.a?.019:s<lowEnd?.005:s<1080?.013:s<limits[b].cell?.017:.009;
    shell(g,r,Math.hypot(...sub(B,A)),steel,s<lowEnd?.13:.22);
    if(y-x>3&&s<limits[b].cell)flange(g,0,r*1.16,silver,r*.12);
   }
  }
 }
 const middle=seededHxr.centre-seededHxr.delay/2;
 const diamond=group('HXRSS · diamond','h-diamond',hxr.at(middle),hxr.dir(middle));
 const slab=box(diamond,-.0003,0,0,.004,.015,.00038,0x39bdc5,glass(.72));slab.rotation.y=bragg004-Math.PI/2;
 box(diamond,0,-.013,0,.006,.012,.002,slate);
 const guide=group('Other orbit',null,[0,0,0],null,active);
 const alternatives=[hxr,sxr].map(path=>trace(guide,series(181,u=>path.at(lerp(split,1066,u))),purple,.72));
 const electrons=channel(active,ink,576,.95,17),seed=channel(active,purple,165,.92,14),wave=channel(active,amber,292,.94,15);
 const axial=channel(active,0xffb90d,146,.88,14),wake=channel(active,0xa353c4,175,.88,13),lead=channel(active,0x058675,90,.9,16);
 const pathDots=channel(active,0x569fe2,294,.82,11);
 const boundary=channel(active,0x00887e,180,.72,11);
 const clouds=[electrons,seed,wave,axial,wake,lead,pathDots,boundary];
 for(const q of Object.values(shots)){
  if(q.id==='h-diamond'){
   mark('C (004)','C (004)',at('HXR',middle,.010),q.id);
   continue;
  }
  const d=station(q.tag,q.branch);
  mark(q.tag,q.tag,at(q.branch,clamp(d.s,q.a,q.b),q.end<.5?.024:.115),q.id);
 }
 function transport(v){
  const {s,key,branch:b,distance:D,opt}=v,path=paths[b],atS=x=>path.at(x);
  const r=clamp(D*.006,.00041,.081),width=clamp(D*.018,.00058,.16),L=Math.min(.27,D*.063);
  const points=series(102,(u,i)=>{
   const t=2*u-1,a=i*2.39996,w=width*Math.sqrt(1-t*t)*(.42+.58*frac(i*.307));
   return at(b,s+t*L,w*Math.sin(a)*opt.sy/86,w*Math.cos(a)*opt.sx/86);
  });
  pulse(electrons,points,r*.73);
  pulse(pathDots,series(122,u=>atS(s-(1-u)*D*.49)),D*.00195);
  if(s<1063){
   guide.visible=true;alternatives[0].visible=b==='SXR';alternatives[1].visible=!alternatives[0].visible;
   if(key==='kick'){
    const t=clamp((s-1044.412838)/1.0601);
    pulse(wake,series(87,(_,i)=>{const x=1044.5+Math.floor(i/9)*.096,k=(i%9-4)*.009;return at(b,x,k*.624,k*.781);}),.0021+.0014*Math.sin(t*Math.PI));
   }
   if(key==='bpm'){
    const marks=[];
    for(const i of sides)for(const j of sides){
     const z=i===1?j:0,y=i===-1?j:0,level=b==='HXR'?9:9+Math.round(5*y-4*z);
     for(let k=0;k<level;k++)marks.push(at('HXR',1050.66854,y*(.024+.002*k),z*(.024+.002*k)));
    }
    pulse(lead,marks,.0016);
   }
  }else if(key==='wake'||key==='cancel'){
   const horiz=key==='cancel';
   pulse(wake,series(173,(u,i)=>{
    const a=u*TAU*7,R=.018*(1-u)*Math.cos(a);
    return at(b,s-(1-u)*.52,horiz?0:R,horiz?R:0);
   }),.0028);
  }else{
   const outlines=[[],[]];
   for(let j=0;j<88;j++){
    const x=s+(j/87-.5)*D*1.05,q=opticsAt(b,x),R=Math.min(.011,D*.00067);
    for(const k of sides){outlines[0].push(at(b,x,R*k*q.sy,0));outlines[1].push(at(b,x,0,R*k*q.sx));}
   }
   pulse(boundary,outlines[0],.0019*D);pulse(wake,outlines[1],.0019*D);
  }
 }
 function radiate(v){
  const {s,key,branch:b,distance:D,p,field,gain,scale}=v,path=paths[b],hard=b==='HXR';
  const osc=(x,d=0)=>localToWorld(path,x,add(periodicPoint(b,x,scale),hard?[0,d,0]:[0,0,d]));
  const r=D*.0047,near=D<.72,blown=['peaks','coherent'].includes(key)&&near;
  const size=clamp(D*.075,.007,.24),sigma=clamp(D*.009,.00094,.038);
  const n=blown?4:1,lambda=blown?D*.098:p.period,pts=[];
  for(let i=0;i<field.theta.length;i++){
   const ph=frac(field.theta[i]/TAU+.22),R=(.3+.7*frac(i*.384))*sigma*(blown?2.15:v.seed?.45:1),ang=i*2.39996;
   for(let k=0;k<n;k++){
    const x=s+(blown?(k+ph-n/2)*lambda:(ph-.5)*size*2);
    const dp=blown?[0,0,0]:periodicPoint(b,x,scale);
    if(v.seed){
     const a=seededHxr.stationToArc(x),sigma=Math.min(R,.00021);
     pts.push(add(seededHxr.at(a),[0,sigma*Math.sin(ang),sigma*Math.cos(ang)]));
    }else pts.push(localToWorld(path,x,add(dp,[0,R*Math.sin(ang),R*Math.cos(ang)])));
   }
  }
  pulse(electrons,pts,blown?D*.0028:v.seed?r*.48:r*.76);
  if(v.seed){
   // One delayed electron packet. The SASE reference is drawn on the
   // graph only; no electrons cross the diamond on the optical axis.
   pulse(seed,series(162,u=>seededHxr.at(seededHxr.stationToArc(s+(u-.5)*D*.96))),D*.00191);
   pulse(axial,series(120,u=>path.at(s+(u-.5)*D*.99)),D*.0016);
   const prompt=s>middle?s+v.seedDelay*D*.006*ease(s,middle,middle+.02):s;
   pulse(lead,series(40,u=>path.at(prompt+(u-.5)*D*.017)),D*.0043);
   if(s>middle){
    const hi=Math.min(60,(prompt-middle)/(D*.006));
    pulse(wave,series(264,u=>{
     const t=hi*u,carrier=Math.sin(TAU*t/4);
     return at(b,prompt-t*D*.006,.041*D*clamp(wakeField(t),-1.55,1.55)*carrier,0);
    }),D*.00236);
   }
   return;
  }
  if(!blown){
   const half=Math.min(D*.44,p.period*5);
   pulse(pathDots,series(268,u=>osc(s+(2*u-1)*half)),D*.0022);
  }
  if(s<=p.start)return;
  const span=blown?4.95*lambda:Math.min(D*.59,4.8),begin=Math.max(p.start,s-span*.58);
  const end=s+span*.42,amp=D*(blown?.054:.021+.042*Math.sqrt(gain));
  const visualWave=blown?lambda:Math.max(p.period,span/5.4);
  pulse(axial,series(144,u=>path.at(lerp(begin,end,u))),D*(.00155+.0028*Math.sqrt(gain)));
  pulse(wave,series(265,u=>{
   const x=lerp(begin,end,u);
   const a=amp*Math.sin(Math.PI*u)**.65*Math.sin(TAU*(x-s)/visualWave+Math.atan2(field.ai,field.ar));
   return at(b,x,hard?a:0,hard?0:a);
  }),D*(.00195+.00138*Math.sqrt(gain)));
 }
 function update(id,f,v){
  active.visible=!!v;guide.visible=false;diamond.visible=!!v?.seed;
  for(const m of yokes)m.visible=!v||v.s>1068;
  for(const {d,rows,housings,near}of modules){
   const cut=v&&v.distance<8&&v.branch===d.branch&&Math.abs(v.s-d.s)<d.L/2+Math.max(.18,v.distance*.68);
   rows[near].visible=housings[near].visible=!cut;
  }
  if(!v)return;
  for(const c of clouds){c.visible=false;c.count=0;}
  if(v.field)radiate(v);else transport(v);
 }
 update('',0,null);
 return {update,active,modules,devices,electrons,seed,diamond,clouds};
}
