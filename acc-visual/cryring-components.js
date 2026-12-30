import {align,torus} from './esrf-components.js';
import * as L from './cryring-layout.js';
import {TAU,rodPhase} from './cryring-physics.js';
export const COLORS={gate:0x03899d,ions:0xc8784a,products:0x269b8a,electrons:0x347dc2,photons:0xe7b749,signals:0x9a79c1,neutral:0x9caab6,steel:0x9eafbc,dipole:0x7797ac,quad:0xa58c9e,coil:0xbba078,rf:0xc6af83,cooler:0x83a9a3};
const C=COLORS;
export function tube(kit,parent,path,r=.08){const pts=L.sample(path.point,path===L.ORBIT?420:path===L.INJECTOR?156:68),p=kit.pipe(pts,r,C.steel,parent);p.material.transparent=true;p.material.opacity=.12;p.material.depthWrite=false;kit.line(pts,C.steel,parent,.38);return p;}
function shell(kit,parent,length,r,color=C.steel){const T=kit.THREE,m=new T.Mesh(new T.CylinderGeometry(r,r,length,32,1,true,.15*Math.PI,1.7*Math.PI),new T.MeshStandardMaterial({color,side:T.DoubleSide,transparent:true,opacity:.15,depthWrite:false,roughness:.5}));m.rotation.z=Math.PI/2;parent.add(m);return m;}
function coil(kit,parent,position,direction,r=.4,length=.7,color=C.cooler){const g=align(kit,parent,position,direction);for(let i=0;i<6;i++)torus(kit,g,(i-2.5)*length/6,r,.045,color);return g;}
function multipole(kit,parent,q,poles=4){const g=align(kit,parent,q.position,q.direction);for(let i=0;i<poles;i++){const a=i*TAU/poles,r=.32;kit.box(0,Math.cos(a)*r,Math.sin(a)*r,.50,.14,.14,poles===4?C.quad:C.cooler,g);kit.box(0,Math.cos(a)*.45,Math.sin(a)*.45,.62,.17,.17,C.coil,g);}for(const x of [-.36,.36])torus(kit,g,x,.55,.055,poles===4?C.quad:C.cooler);return g;}
function dipole(kit,parent,path,width=.65){const g=align(kit,parent,path.point(.5),path.tangent(.5)),length=path.length+.16,upper=[];for(const y of [-.38,.38]){const p=kit.box(0,y,0,length,.24,width*2,C.dipole,g),c=kit.box(0,y*1.6,0,length*.82,.12,width*1.6,C.coil,g);if(y>0)upper.push(p,c);}const yoke=kit.box(0,0,path.id==="septum"?width+.12:-width-.12,length,.95,.20,C.dipole,g);return {root:g,upper,yoke,path};}
function plates(kit,parent,p,d,length=.6,spacing=.3){const g=align(kit,parent,p,d);for(const z of [-spacing/2,spacing/2])kit.box(0,0,z,length,.4,.04,C.rf,g);return g;}
export function buildCRYRINGHardware(kit){
 const groups={};for(const id of ['source','injector','ring','injection','rf','cooler','detector','context']){const g=new kit.THREE.Group();g.name='CRYRING '+id;g.userData.chapter=({source:'source',injector:'extraction',ring:'ramp',injection:'injection',rf:'capture',cooler:'cooling',detector:'scintillation',context:'overview'})[id];kit.equipment.add(g);groups[id]=g;}
 const bends=L.BENDS.map(p=>dipole(kit,groups.ring,p,.72)),quads=L.QUADS.map(q=>multipole(kit,groups.ring,q)),sexts=L.SEXTS.map(q=>multipole(kit,groups.ring,q,6));tube(kit,groups.ring,L.ORBIT,.095);
 const source=align(kit,groups.source,L.SOURCE.position,L.SOURCE.direction);shell(kit,source,2.4,.65);const sourceCoils=[];for(const x of [-.85,0,.85])sourceCoils.push(coil(kit,source,[x,0,0],[1,0,0],.72,.4,C.quad));for(let j=0;j<6;j++){const a=j*TAU/6;kit.box(0,.5*Math.cos(a),.5*Math.sin(a),1.8,.10,.10,C.steel,source);}for(const x of [1.4,1.7,2])torus(kit,source,x,.23,.04,C.rf);kit.cylinder(-.4,1,0,.07,.9,C.coil,source);kit.box(-.4,1.5,0,.7,.3,.4,C.steel,source);
 tube(kit,groups.injector,L.INJECTOR,.065);const injectorBends=L.INJECTOR_BENDS.map(p=>({...dipole(kit,groups.injector,p,p.id==="analyzer"?.91:.5),id:p.id}));
 const part=id=>L.INJECTOR.parts.find(p=>p.id===id);
 const matching=part('matching'),lastDoublet=part('matching-end');
 for(const [path,positions]of [[matching,[.404,.558,.757,.91]],[lastDoublet,[.24,.76]]])
  for(const u of positions)multipole(kit,groups.injector,{position:path.point(u),direction:path.tangent(u)});
 const esQuads=[];
 for(const [path,positions]of [[part('rfq-input'),[.46,.66,.86]],[matching,[.054,.149]]]){
  for(const u of positions){
   const q=align(kit,groups.injector,path.point(u),path.tangent(u));q.name='Electrostatic quadrupole';
   for(let j=0;j<4;j++)kit.cylinder(0,.16*Math.sin(Math.PI*j/2),.16*Math.cos(Math.PI*j/2),.049,.34,j%2?C.coil:C.rf,q,'x');
   for(const x of [-.19,.19])torus(kit,q,x,.239,.023,C.steel);
   esQuads.push(q);
  }
 }
 const selector=align(kit,groups.injector,L.SPECTROMETER[1].stop,L.ANALYZER.tangent(1));
 for(const k of [-1,1])kit.box(0,0,k*.211,.036,.43,.28,C.steel,selector);
 for(const u of [.215,.254,.293])torus(kit,align(kit,groups.injector,matching.point(u),matching.tangent(0)),0,.145,.027,C.cooler);
 const low=L.INJECTOR.parts.find(p=>p.id==='source-line');for(const u of [.28,.53])plates(kit,groups.injector,low.point(u),low.tangent(u),.5,.32);
 const rfq=align(kit,groups.injector,L.RFQ_CENTER,L.RFQ.tangent(0));rfq.userData.chapter='rfq';shell(kit,rfq,3.2,.60,C.rf);const rods=[];for(let pole=0;pole<4;pole++){const a=pole*TAU/4,points=L.sample(u=>{const x=(u-.5)*L.RFQ.length,r=.22+.045*Math.sin(rodPhase(u)+(pole%2)*Math.PI);return [x,r*Math.cos(a),r*Math.sin(a)];},480);rods.push(kit.pipe(points,.065,pole%2?C.coil:C.rf,rfq));}
 const injectionPlates=[];for(const u of [.12,.25,.75,.88])injectionPlates.push(plates(kit,groups.injection,L.STRAIGHTS[0].point(u),L.INJECTION.direction,.75,1.34));const septa=L.ELECTROSTATIC_BENDS.map(m=>plates(kit,groups.injection,m.point(.5),m.tangent(.5),m.length,.25)),septum=septa[1];
 const rf=align(kit,groups.rf,L.STRAIGHTS[4].mid,L.STRAIGHTS[4].tangent(0));shell(kit,rf,2.3,.65,C.rf);shell(kit,rf,1.16,.19,C.coil);for(const x of [-.7,.7]){for(let i=0;i<3;i++)torus(kit,rf,x+(i-1)*.1,.48,.065,C.rf);torus(kit,rf,x,.198,.044,C.steel);}const rfArrow=kit.arrow([-.7,.265,0],[1,0,0],.39,C.rf,rf),returnGap=kit.arrow([.7,.265,0],[-1,0,0],.39,C.rf,rf);for(const a of [rfArrow,returnGap])a.setLength(.39,.12,.07);
 const coolerCoils=[],coolerPipe=tube(kit,groups.cooler,L.ELECTRON,.09);for(const u of [.12,.30,.78,.92])coolerCoils.push(coil(kit,groups.cooler,L.ELECTRON.point(u),L.ELECTRON.tangent(u),u<.2?.40:.48,.5));
 const gun=align(kit,groups.cooler,L.COOLER.gun,L.COOLER.gunLine.tangent(0));shell(kit,gun,1.1,.32);kit.cylinder(0,0,0,.12,.05,0xce9874,gun,'x');for(const x of [.135,.205,.805])torus(kit,gun,x,.169,.027,C.rf);
 const anode=align(kit,gun,[.505,0,0],[1,0,0]);shell(kit,anode,.6,.163,C.rf);
 for(const m of [L.COOLER.merge,L.COOLER.split])for(const u of [.17,.5,.83]){
  const g=align(kit,groups.cooler,m.point(u),m.tangent(u));torus(kit,g,0,.27,.062,C.coil);coolerCoils.push(g);
 }
 for(const u of [.1,.28,.46,.64,.82])coolerCoils.push(coil(kit,groups.cooler,L.COOLER.interaction.point(u),[1,0,0],.52,.28));
 const drift=align(kit,groups.cooler,L.COOLER.center,[1,0,0]);shell(kit,drift,2.2,.26,C.rf);const electrodes=[];
 // The total 0.9 m biased span includes the highlighted central
 // 0.6 m. Segment count is illustrative.
 const edges=[-.9,-.75,-.6,-.4,-.2,0,.2,.4,.6,.75,.9];
 for(let n=0;n<edges.length-1;n++){
  const g=align(kit,drift,[(edges[n]+edges[n+1])/2,0,0],[1,0,0]),width=edges[n+1]-edges[n];
  const wall=shell(kit,g,width-.014,.237,C.rf);electrodes.push(wall);
  for(const k of [-1,1])torus(kit,g,(width-.014)/2*k,.237,.01,C.steel);
  kit.cylinder(0,-.304,0,.015,.14,C.coil,g);
 }
 for(const k of [-1,1]){
  for(let j=0;j<4;j++)kit.box(k,Math.sin(j*Math.PI/2)*.22,Math.cos(j*Math.PI/2)*.22,.18,.069,.069,C.steel,drift);
  torus(kit,drift,k,.29,.021,C.steel);
 }
 const collector=align(kit,groups.cooler,L.COOLER.collector,L.COOLER.collectorLine.tangent(0));shell(kit,collector,.65,.25);kit.cylinder(.16,0,0,.23,.08,C.coil,collector,'x');
 const detector=align(kit,groups.detector,L.DETECTOR.hit,L.DETECTOR.optical);detector.userData.chapter='scintillation';
 const crystal=kit.box(0,0,0,.06,.18,.18,C.products,detector,{transparent:true,opacity:.8,depthWrite:false});kit.box(.36,0,0,.60,.18,.16,0xa8c9cf,detector,{transparent:true,opacity:.2,depthWrite:false});kit.box(.67,0,0,.03,.43,.4,0xa2b5c0,detector,{transparent:true,opacity:.24,depthWrite:false});kit.box(.83,0,0,.035,.40,.36,0x8c9bba,detector,{transparent:true,opacity:.30,depthWrite:false});
 const cathode=kit.cylinder(1.05,0,0,.2,.025,0x647d90,detector,'x');const pmtShell=shell(kit,detector,1.65,.32);pmtShell.position.x=1.72;const dynodes=L.DETECTOR.dynodeLocal.map(p=>kit.box(...p,.055,.12,.25,C.coil,detector));kit.cylinder(2.45,0,0,.18,.03,C.steel,detector,'x');
 kit.line([L.DETECTOR.anode,L.DETECTOR.daq],C.signals,groups.detector,.7);const daq=kit.box(...L.DETECTOR.daq,.45,.7,.5,C.steel,groups.detector);for(let i=0;i<5;i++)kit.box(L.DETECTOR.daq[0],L.DETECTOR.daq[1]-.22+i*.11,L.DETECTOR.daq[2]+.26,.3,.02,.03,C.signals,groups.detector);
 // Off-route equipment is retained in context. It is not the DR daughter-ion detector.
 const ex=plates(kit,groups.context,L.STRAIGHTS[6].mid,L.STRAIGHTS[6].tangent(0),1.5,.4);ex.userData.chapter='overview';for(const u of [.18,.38])plates(kit,groups.context,L.STRAIGHTS[5].point(u),L.STRAIGHTS[5].tangent(0),.7,.4);
 const branch=lineBranch();tube(kit,groups.context,branch,.07);kit.box(...branch.point(1),.4,.7,.7,C.steel,groups.context);
 const exp=L.STRAIGHTS[8].mid;kit.cylinder(exp[0],.6,exp[2],.16,.7,C.cooler,groups.context);kit.cylinder(exp[0],-.6,exp[2],.22,.6,C.steel,groups.context);const diag=align(kit,groups.context,L.STRAIGHTS[10].mid,L.STRAIGHTS[10].tangent(0));torus(kit,diag,0,.35,.1,C.cooler);
 return {electrodes,septa,esQuads,selector,returnGap,groups,bends,quads,sexts,source,sourceCoils,injectorBends,rfq,rods,injectionPlates,septum,rf,rfArrow,coolerCoils,coolerPipe,drift,gun,collector,detector,crystal,cathode,dynodes,daq};
}
function lineBranch(){const s=L.STRAIGHTS[6],start=s.mid;return L.line(start,L.add(start,L.add(L.mul(s.tangent(0),5),L.mul(s.normal,3))));}
