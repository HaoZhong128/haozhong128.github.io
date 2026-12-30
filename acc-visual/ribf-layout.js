import {clamp,smooth,DEG,TAU,MACHINES,cyclotronState} from './ribf-physics.js';
import {RIBF_LATTICE} from './ribf-lattice.js';
import {FIRST_STAGE_BRHO} from './ribf-pid.js';
// Three display units per metre. Inter-building geometry is schematic; separator
// reference lengths are measured lattice lengths. Page orientation follows HIAT2015.
export const SCALE=3;
export const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
export const norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
export const sample=(fn,n=100)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function pathFromFunction(point,derivative=null){return {point:u=>point(clamp(u)),tangent:u=>norm(derivative?derivative(clamp(u)):add(point(clamp(u+.000001)),point(clamp(u-.000001)),-1))};}
export function bezier(a,ta,b,tb,reach){const d=reach??Math.hypot(...add(b,a,-1))*.35,c=add(a,norm(ta),d),e=add(b,norm(tb),-d);return pathFromFunction(u=>a.map((v,i)=>(1-u)**3*v+3*(1-u)**2*u*c[i]+3*(1-u)*u*u*e[i]+u**3*b[i]),u=>a.map((v,i)=>3*(1-u)**2*(c[i]-v)+6*(1-u)*u*(e[i]-c[i])+3*u*u*(b[i]-e[i])));}
export function straight(a,b){const p=pathFromFunction(u=>lerp(a,b,u),()=>add(b,a,-1));p.length=Math.hypot(...add(b,a,-1));return p;}
export function joinPaths(routes){const lengths=routes.map(r=>{if(r.length!==undefined)return r.length;let p=r.point(0),l=0;for(let i=1;i<=160;i++){const q=r.point(i/160);l+=Math.hypot(...add(q,p,-1));p=q;}return l;}),length=lengths.reduce((a,b)=>a+b,0);function part(u){let s=clamp(u)*length;for(let i=0;i<routes.length;i++){if(s<=lengths[i]||i===routes.length-1)return [routes[i],clamp(s/lengths[i])];s-=lengths[i];}}return {length,parts:routes,lengths,point(u){const [r,s]=part(u);return r.point(s);},tangent(u){const [r,s]=part(u);return r.tangent(s);}};}
export function rounded(points,trim=4){const parts=[],bends=[];let last=points[0];for(let i=1;i<points.length-1;i++){const c=points[i],a=points[i-1],b=points[i+1],d1=norm(add(c,a,-1)),d2=norm(add(b,c,-1)),r=Math.min(trim,Math.hypot(...add(c,a,-1))*.3,Math.hypot(...add(b,c,-1))*.3),entry=add(c,d1,-r),exit=add(c,d2,r);if(Math.hypot(...add(entry,last,-1))>1e-8)parts.push(straight(last,entry));const bend=pathFromFunction(u=>c.map((v,j)=>(1-u)**2*entry[j]+2*(1-u)*u*v+u*u*exit[j]),u=>c.map((v,j)=>2*(1-u)*(v-entry[j])+2*u*(exit[j]-v)));parts.push(bend);bends.push(bend);last=exit;}parts.push(straight(last,points.at(-1)));const result=joinPaths(parts);result.bends=bends;return result;}
export const CENTERS={rrc:[0,0,0],frc:[-85,0,57],irc:[81,0,39],src:[90,0,-18]};
export function polar(machine,radiusM,angle){const c=CENTERS[machine],r=radiusM*SCALE;return [c[0]+r*Math.cos(angle),c[1],c[2]+r*Math.sin(angle)];}
export const orbitTangent=(machine,angle)=>{const d=MACHINES[machine].direction;return [-d*Math.sin(angle),0,d*Math.cos(angle)];};
export const drawRadius=(machine,s)=>s.radiusM+.10*smooth(s.turns-(MACHINES[machine].turns-1));
export function cyclotronPoint(machine,turns){const s=cyclotronState(machine,turns);return polar(machine,drawRadius(machine,s),s.angle);}
export const gapPoint=(machine,angleDeg,radiusM)=>polar(machine,radiusM,angleDeg*DEG);
export const SOURCE=[-67,12,-35];
export const SOURCE_LINE=straight(SOURCE,[-59,12,-35]);
export const ANALYZER=bezier(SOURCE_LINE.point(1),[1,0,0],[-50,12,-26],[0,0,1],5);
export const BUNCH_LINE=straight(ANALYZER.point(1),[-50,12,-20]);
export const LINAC_ROUTES={rfq:straight([-50,12,-20],[-50,12,-9]),dtl1:straight([-50,12,-8],[-50,12,-3]),dtl2:straight([-50,12,-2],[-50,12,4]),dtl3:straight([-50,12,5],[-50,12,12])};
export const LINAC_LINE=joinPaths([LINAC_ROUTES.rfq,straight(LINAC_ROUTES.rfq.point(1),LINAC_ROUTES.dtl1.point(0)),LINAC_ROUTES.dtl1,straight(LINAC_ROUTES.dtl1.point(1),LINAC_ROUTES.dtl2.point(0)),LINAC_ROUTES.dtl2,straight(LINAC_ROUTES.dtl2.point(1),LINAC_ROUTES.dtl3.point(0)),LINAC_ROUTES.dtl3]);
export const PORTS={rrc:[-12,12,-12],frc:[-91,0,41],irc:[63,0,47],src:[79,0,-37]};
export const PORT_TANGENTS={rrc:[1,0,1],frc:[0,0,1],irc:[1,0,-.5],src:[.5,0,.866025403784]};
export const INJECTIONS={};
for(const [name,m]of Object.entries(MACHINES)){
 const c=CENTERS[name],p=cyclotronPoint(name,0),d=orbitTangent(name,m.startDeg*DEG),port=PORTS[name],td=PORT_TANGENTS[name];
 // Explicit median-plane bends followed by inflection channels. These curves are
 // visual channel centerlines, not field-map solutions. RRC descends by 4 m.
 const center=add(c,[0,0,0]),near=add(p,d,-2.1);
 const first=bezier(port,td,center,name==='rrc'?[1,0,0]:norm(add(near,center,-1)),Math.min(5,Math.hypot(...add(port,center,-1))*.27));
 const second=bezier(center,first.tangent(1),near,d,1.1),third=straight(near,p);
 INJECTIONS[name]=joinPaths([first,second,third]);
}
export const EXITS={};
const exitSpecs={rrc:{sweep:180,port:[5,0,16],t:[0,0,1],reach:4},frc:{sweep:225,port:[16,0,-14],t:[1,0,0],reach:3},irc:{sweep:-180,port:[-13,0,-18],t:[-.5,0,-.866025403784],reach:6},src:{sweep:180,port:[6,0,23],t:[0,0,1],reach:5}};
for(const [name,m]of Object.entries(MACHINES)){
 const s=cyclotronState(name,m.turns),spec=exitSpecs[name],r=drawRadius(name,s),angle=spec.sweep*DEG;
 // Stay inside the return yokes until the selected exit valley / fRC NE bore.
 const arc=pathFromFunction(u=>polar(name,r+.08*u*u,s.angle+angle*u),u=>{const a=s.angle+angle*u,rr=r+.08*u*u,dr=.16*u;return [SCALE*(dr*Math.cos(a)-rr*Math.sin(a)*angle),0,SCALE*(dr*Math.sin(a)+rr*Math.cos(a)*angle)];});
 const out=bezier(arc.point(1),arc.tangent(1),add(CENTERS[name],spec.port),spec.t,spec.reach);EXITS[name]=joinPaths([arc,out]);
}
const inlet=LINAC_LINE.point(1);
export const TRANSFERS={
 'rilac-rrc':joinPaths([bezier(inlet,[0,0,1],[-39,12,16],[1,0,0],5),bezier([-39,12,16],[1,0,0],PORTS.rrc,PORT_TANGENTS.rrc,12)]),
 'rrc-frc':rounded([EXITS.rrc.point(1),[5,0,33],[-91,0,33],PORTS.frc],5),
 'frc-irc':joinPaths([rounded([EXITS.frc.point(1),[11,0,43],[11,0,72],[53,0,72]],6),bezier([53,0,72],[1,0,0],PORTS.irc,PORT_TANGENTS.irc,7)]),
 'irc-src':joinPaths([bezier(EXITS.irc.point(1),EXITS.irc.tangent(1),[60,0,9],[0,0,-1],7),rounded([[60,0,9],[60,0,-44],[72,0,-44]],5),bezier([72,0,-44],[1,0,0],PORTS.src,PORT_TANGENTS.src,3)]),
};
export const F0=[147,0,35],F0_HEADING=330*DEG;
TRANSFERS['src-f0']=joinPaths([rounded([EXITS.src.point(1),[96,0,45],[130,0,45]],8),bezier([130,0,45],[1,0,0],F0,[Math.cos(F0_HEADING),0,Math.sin(F0_HEADING)],6)]);
function nearestFraction(route,point){let best=0,d=Infinity;for(let i=0;i<=3000;i++){const x=Math.hypot(...add(route.point(i/3000),point,-1));if(x<d){d=x;best=i/3000;}}return best;}
export const STRIPPERS={};
for(const [which,key,at]of [['helium','rrc-frc',[5,0,25]],['graphite','frc-irc',[11,0,62]]]){const r=TRANSFERS[key],fraction=nearestFraction(r,at);STRIPPERS[which]={fraction,position:r.point(fraction),direction:r.tangent(fraction),selectorFraction:Math.min(.97,fraction+.10)};}
export const URANIUM_ROUTES=[SOURCE_LINE,ANALYZER,BUNCH_LINE,LINAC_LINE,TRANSFERS['rilac-rrc']];
for(const [i,name]of ['rrc','frc','irc','src'].entries()){URANIUM_ROUTES.push(INJECTIONS[name],pathFromFunction(u=>cyclotronPoint(name,u*MACHINES[name].turns),u=>orbitTangent(name,cyclotronState(name,u*MACHINES[name].turns).angle)),EXITS[name],TRANSFERS[['rrc-frc','frc-irc','irc-src','src-f0'][i]]);}
// A signed constant-curvature bend. Keeping physical length separate from the
// world scale avoids changing the TOF baseline when zooming a detector.
export function arcPath(origin,heading,lengthM,bendDeg){const theta=bendDeg*DEG,curvature=theta/lengthM;const point=u=>{const a=heading+theta*u;return [origin[0]+SCALE*(Math.sin(a)-Math.sin(heading))/curvature,origin[1],origin[2]+SCALE*(Math.cos(heading)-Math.cos(a))/curvature];};const r=pathFromFunction(point,u=>[Math.cos(heading+theta*u),0,Math.sin(heading+theta*u)]);r.length=lengthM*SCALE;return r;}
const elements=[],foci={},quads=[],dipoles=[],tripletMap=new Map();let position=F0,heading=F0_HEADING;
for(const e of RIBF_LATTICE){if(e.kind==='focus'){foci[e.name]={...e,position:[...position],direction:[Math.cos(heading),0,Math.sin(heading)]};continue;}
 const route=e.kind==='dipole'?arcPath(position,heading,e.length,e.bendDeg):straight(position,add(position,[Math.cos(heading),0,Math.sin(heading)],e.length*SCALE));
 const item={...e,route,position:route.point(.5),direction:route.tangent(.5)};elements.push(item);
 if(e.kind==='quad'){quads.push(item);if(!tripletMap.has(e.triplet))tripletMap.set(e.triplet,[]);tripletMap.get(e.triplet).push(item);}
 if(e.kind==='dipole'){item.radiusM=6;dipoles.push(item);heading+=e.bendDeg*DEG;}
 position=route.point(1);
}
export const BIGRIPS={elements,quads,dipoles,foci,triplets:[...tripletMap].map(([name,quads])=>({name,quads,position:quads[1].position,direction:quads[1].direction})),lengthM:foci.F7.s};
function separatorSegment(s){s=clamp(s,0,BIGRIPS.lengthM);const e=elements.find(e=>s<=e.s+e.length+1e-9)||elements.at(-1);return [e,clamp((s-e.s)/e.length)];}
export function separatorPoint(s){if(s>BIGRIPS.lengthM)return add(foci.F7.position,foci.F7.direction,(s-BIGRIPS.lengthM)*SCALE);const [e,u]=separatorSegment(s);return e.route.point(u);}
export function separatorTangent(s){const [e,u]=separatorSegment(s);return e.route.tangent(u);}
export const SEPARATOR=pathFromFunction(u=>separatorPoint(u*BIGRIPS.lengthM),u=>separatorTangent(u*BIGRIPS.lengthM));
export function detectorPoint(focus,xMm=0,yMm=0,depthM=0){const f=foci[focus],s=f.s+depthM,d=separatorTangent(s),side=[-d[2],0,d[0]];return add(add(separatorPoint(s),side,xMm/1000*SCALE),[0,yMm/1000*SCALE,0]);}
// Same field, higher rigidity: the primary ion bends less and is absorbed at D1.
const d1=dipoles[0],d1Heading=Math.atan2(d1.route.tangent(0)[2],d1.route.tangent(0)[0]);
const primaryArc=arcPath(d1.route.point(0),d1Heading,d1.length,-30*FIRST_STAGE_BRHO/8.056858288636212);
export const PRIMARY_DUMP=joinPaths([primaryArc,straight(primaryArc.point(1),add(primaryArc.point(1),primaryArc.tangent(1),.467*SCALE))]);
export function beamPacket(position,direction,count=24,length=.3,radius=.035){const d=norm(direction),side=norm(Math.abs(d[1])>.9?[1,0,0]:[-d[2],0,d[0]]),up=[d[1]*side[2]-d[2]*side[1],d[2]*side[0]-d[0]*side[2],d[0]*side[1]-d[1]*side[0]];return Array.from({length:count},(_,i)=>{const a=i*2.399963,r=radius*Math.sqrt((i+.5)/count);return add(add(add(position,d,((i*7)%count/count-.5)*length),side,r*Math.cos(a)),up,r*Math.sin(a));});}
export function cyclotronTour(machine,local){const duration=machine==='src'?28:26,t=clamp(local,0,duration),turns=t<9?t/9:t<12?1+3*(t-9)/3:4+(MACHINES[machine].turns-4)*(t-12)/(duration-12),s=cyclotronState(machine,turns);return {...s,position:cyclotronPoint(machine,turns)};}
