import {NANO,nanoPort} from './maxiv-nano-optics.js';
import {grid,positions,simulation,oneStep} from './maxiv-nano-imaging.js';
import {size,ratio,diffractionMap,objectMap} from './maxiv-nano-maps.js';
import {clamp,add,TAU} from './maxiv-time.js';
import {colors,series,sides} from './facility-hardware.js';
const {navy,steel,slate,silver,brass,orange,violet,teal,blue,cyan}=colors;
const focus=nanoPort(NANO.sample),sensor=nanoPort(NANO.detector);
export function scope(H,base,hardware){
 const {T,group,box,rod,flange,shell,glass}=H,{axis,station,frame}=hardware;
 const g=station('EH1 microscope',85.5),stage=group('nPoint · SR-5714C','nano',focus,null,base);
 // Scanner base, flexures, piezo stacks and vertical-axis goniometer.
 for(const j of sides){
  rod(g,j*.021,-.071,0,.005,.015,silver);
  box(g,j*.024,-.048,0,.009,.025,.068,slate);
  for(const k of sides){
   box(g,j*.017,-.048,k*.025,.004,.009,.016,teal);
   box(g,j*.018,-.042,k*.019,.003,.020,.007,brass);
  }
 }
 box(g,0,-.061,0,.077,.012,.083,navy);
 box(stage,0,-.037,0,.038,.007,.053,steel);
 rod(stage,0,-.028,0,.017,.013,navy);
 rod(stage,0,-.019,0,.018,.005,brass);
 rod(stage,0,-.016,0,.014,.002,steel);
 box(stage,0,-.010,0,.0035,.011,.009,teal);
 frame(stage,0,.013,.013,.007,.007,.00055,brass);
 frame(stage,-.0003,.012,.012,.008,.008,.00009,navy);
 for(const j of sides)for(const k of sides)rod(stage,-.00035,j*.0049,k*.0049,.00049,.00016,silver,'x');
 for(const j of sides){
  const head=group('Parked fluorescence SDD','nano',add(focus,[0,0,j*.039]),[0,0,-j],base);
  rod(head,0,0,-.042,.011,.066,steel,'z');
  rod(head,0,0,-.009,.008,.012,navy,'z');
  rod(head,0,0,-.002,.006,.004,slate,'z');
  rod(head,0,0,.00005,.004,.00009,0x263b56,'z');
  flange(head,0,.0043,brass,.0007);
 }
 axis('EH1 evacuated sample chamber',nanoPort(85.482),nanoPort(85.65),.111,.067);
 // Segmented vacuum flight tube. The active detector plane is at the end.
 const t=[85.65,86.6,87.6,89.6,91.6,92.37];
 for(let j=1;j<t.length;j++){
  axis('Vacuum flight segment',nanoPort(t[j-1]),nanoPort(t[j]),.142,.072);
  const a=station('Detector tube support',t[j-1]);
  box(a,0,-.17,0,.123,.041,.351,slate);
  box(a,0,-.372,0,.096,.365,.116,navy);
  box(a,0,-.574,0,.174,.043,.236,teal);
 }
 const det=station('EIGER2 X 4M',92.6);
 det.rotation.order='YXZ';det.rotation.z=-.007;det.rotation.y=-.007;
 frame(det,.012,.206,.211,.156,.164,.046,navy);
 frame(det,-.004,.17,.179,.1552,.1625,.007,teal);
 box(det,.000275,0,0,.00045,.1625,.1552,0x182e4a);
 for(const k of sides){
  box(det,.05,k*.049,0,.081,.093,.154,slate);
  for(const j of sides)rod(det,-.012,.094*k,.09*j,.005,.004,silver,'x');
  for(let j=0;j<8;j++)box(det,.079,k*.055,(j-3.5)*.017,.038,.069,.006,steel);
 }
 axis('In-vacuum camera',nanoPort(92.37),nanoPort(92.77),.16,.074);
 function plane(g,n,width,dx){
  const a=new Uint8Array(4*n*n),texture=new T.DataTexture(a,n,n,T.RGBAFormat);
  texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestFilter;
  const material=new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.DoubleSide});
  const mesh=new T.Mesh(new T.PlaneGeometry(width,width),material);
  mesh.rotation.y=-Math.PI/2;mesh.position.x=dx;g.add(mesh);
  return {a,texture,mesh};
 }
 const detector=plane(det,grid.n,.1536,-.00023),object=plane(stage,grid.width,size,0);
 const ring=group('Scanned area','nano',focus,null,base);
 const circle=(g,r,w,color,opacity=1)=>{
  const obj=new T.Mesh(new T.TorusGeometry(r,w,6,84),new T.MeshBasicMaterial({color,...glass(opacity),depthTest:false}));
  obj.rotation.y=-Math.PI/2;g.add(obj);obj.renderOrder=9;
  return obj;
 };
 const phasePlane=new T.Mesh(new T.PlaneGeometry(.012,.012),new T.MeshBasicMaterial({color:0xf2f7fc,side:T.DoubleSide,toneMapped:false}));
 phasePlane.rotation.y=-Math.PI/2;phasePlane.position.x=-.0001;ring.add(phasePlane);
 const probe=circle(ring,ratio*grid.zero*.5,.000014,orange);
 const prior=circle(stage,ratio*grid.zero*.5,.000011,teal,.68);
 const sweep=box(stage,-.000012,0,0,.000003,.0031,.000022,orange,{...glass(.92),depthTest:false});
 sweep.renderOrder=9;
 const shade=box(det,-.00096,0,0,.000282,.1536,.0012,orange,{...glass(.79),depthTest:false});shade.renderOrder=10;
 let token='',frameId=-1;
 function update(s){
  const k=s?.key||'',i=s?.i??-1;
  const shift=i>=22&&i<=36;
  stage.position.fromArray(add(focus,[0,shift?s.move.y*ratio:0,shift?s.move.x*ratio:0]));
  const phase=s?.phaseMix||0;
  const next=i<36?'truth':[k,s.iteration,Math.round(phase*64),k==='guess'||k==='stitch'?Math.round(64*s.u):0].join('.');
  if(token!==next){objectMap(s||{i},object.a);object.texture.needsUpdate=true;token=next;}
  // The Fourier phase plane gets a clear field. Restore the sample on
  // both forward and backward seeks, including a direct return to overview.
  object.mesh.visible=i!==35;phasePlane.visible=i===35;
  probe.visible=i>=24&&i<=26||i>=31&&i<=34;
  probe.material.opacity=s?.motion>0&&s.motion<1?.34:1;
  prior.visible=i>=31&&i<=34;
  if(prior.visible){
   const p=positions[clamp(Math.ceil(s.scan)-1,0,48)];
   prior.position.set(-.000019,p.y*ratio,p.x*ratio);
  }
  sweep.visible=i>=36&&i!==40;
  if(sweep.visible)sweep.position.z=.0029*(s.u-.5);
  shade.visible=i===29;if(shade.visible)shade.position.z=.1536*(s.u-.5);
  detector.mesh.visible=i>=28;
  const id=s?.frame||0;
  if(detector.mesh.visible&&frameId!==id){
   diffractionMap(detector.a,id);detector.texture.needsUpdate=true;frameId=id;
  }
 }
 return {update,stage,detector,object,probe,prior,shade,sweep,phasePlane};
}
