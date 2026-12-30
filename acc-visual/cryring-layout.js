import {RING,DEG,TAU,clamp} from './cryring-physics.js';
export const SCALE=2,add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),norm=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
export const sample=(fn,n=80)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function line(a,b){const length=Math.hypot(...sub(b,a)),d=norm(sub(b,a));return {kind:'line',length,point:u=>lerp(a,b,clamp(u)),tangent:()=>d};}
export function arc(start,heading,radius,turn){const sign=Math.sign(turn),n=[-Math.sin(heading)*sign,0,Math.cos(heading)*sign],center=add(start,mul(n,radius)),a0=Math.atan2(start[2]-center[2],start[0]-center[0]);return {kind:'arc',length:radius*Math.abs(turn),radius,angle:turn,center,point:u=>[center[0]+radius*Math.cos(a0+turn*clamp(u)),start[1],center[2]+radius*Math.sin(a0+turn*clamp(u))],tangent:u=>[Math.cos(heading+turn*clamp(u)),0,Math.sin(heading+turn*clamp(u))],outward:u=>[Math.cos(a0+turn*clamp(u)),0,Math.sin(a0+turn*clamp(u))]};}
export function join(parts){const length=parts.reduce((s,p)=>s+p.length,0);function at(u){let s=clamp(u)*length;for(const p of parts){if(s<=p.length)return [p,s/p.length];s-=p.length;}return [parts.at(-1),1];}return {parts,length,point:u=>{const[p,f]=at(u);return p.point(f);},tangent:u=>{const[p,f]=at(u);return p.tangent(f);}};}
const rho=1.2*SCALE,straightLength=(RING.circumferenceM-TAU*1.2)/12*SCALE;
export const APOTHEM=rho+straightLength/(2*Math.tan(15*DEG));
export const STRAIGHTS=[],BENDS=[],QUADS=[],SEXTS=[];
export const FUNCTIONS={1:'injection',3:'cooler',5:'rf',7:'extraction',9:'experiment',11:'diagnostics'};
for(let i=0;i<12;i++){
 const theta=(150-i*30)*DEG,n=[Math.cos(theta),0,Math.sin(theta)],d=[Math.sin(theta),0,-Math.cos(theta)],mid=mul(n,APOTHEM),s={...line(add(mid,mul(d,-straightLength/2)),add(mid,mul(d,straightLength/2))),mid,normal:n,section:i+1};STRAIGHTS.push(s);BENDS.push({...arc(s.point(1),Math.atan2(d[2],d[0]),rho,-30*DEG),section:i+1});
 if(i%2===1){for(const [u,f]of [[.18,1],[.38,-1],[.68,1]])QUADS.push({section:i+1,position:s.point(u),direction:d,focusing:f});for(const u of [.53,.83])SEXTS.push({section:i+1,position:s.point(u),direction:d});}
}
export const ORBIT=join(STRAIGHTS.flatMap((s,i)=>[s,BENDS[i]]));
export const orbitPoint=turn=>ORBIT.point(((turn%1)+1)%1),orbitTangent=turn=>ORBIT.tangent(((turn%1)+1)%1);
const s1=STRAIGHTS[0];
export const INJECTION={position:add(s1.mid,mul(s1.normal,.42)),direction:s1.tangent(0),normal:s1.normal,septum:add(s1.mid,mul(s1.normal,.58)),bump:.42};
let end=INJECTION.position,head=Math.atan2(INJECTION.direction[2],INJECTION.direction[0]);const reversed=[];
function beforeLine(length,id){const start=add(end,[-length*Math.cos(head),0,-length*Math.sin(head)]),p={...line(start,end),id};reversed.unshift(p);end=start;return p;}
function beforeArc(radius,degrees,id){const angle=degrees*DEG,startHeading=head-angle,back=arc(end,head+Math.PI,radius,-angle),start=back.point(1),p={...arc(start,startHeading,radius,angle),id};reversed.unshift(p);end=start;head=startHeading;return p;}
// Two small YR01 electrostatic bends. Their split angles and drift
// positions are illustrative, the magnetic septum follows its design.
beforeLine(.28,'septum-end');beforeArc(.82/(1.8*DEG),1.8,'LP2');beforeLine(.28,'split');
beforeArc(.82/(1.8*DEG),1.8,'LP1');beforeLine(.4,'septum-start');
beforeArc(.683*SCALE/(16.8*DEG),16.8,'septum');beforeLine(1.52,'matching-end');
beforeArc(2.4,35,'bend35');beforeLine(5.15,'matching');export const RFQ=beforeLine(1.54*SCALE,'rfq');
beforeLine(2.44,'rfq-input');beforeArc(2.2,90,'analyzer');beforeLine(4,'source-line');
export const SOURCE={position:add(end,[-1.1*Math.cos(head),0,-1.1*Math.sin(head)]),direction:[Math.cos(head),0,Math.sin(head)]};reversed.unshift(line(SOURCE.position,end));export const INJECTOR=join(reversed),INJECTOR_BENDS=reversed.filter(p=>p.kind==='arc'&&!p.id.startsWith('LP'));
export const ELECTROSTATIC_BENDS=reversed.filter(p=>p.id?.startsWith('LP'));
export const ANALYZER=INJECTOR_BENDS[0];
// A common extraction voltage gives p/q proportional to √(m/q).
// Vary the radius in an ideal 90° sector. Intersect the common exit
// plane, then intersect a straight illustrative selection aperture.
export function analyzed(q){
 const a=ANALYZER,R=a.radius*Math.sqrt(6/q),turn=Math.acos((R-a.radius)/R);
 const p=arc(a.point(0),Math.atan2(a.tangent(0)[2],a.tangent(0)[0]),R,turn);
 const end=add(a.point(1),mul(a.tangent(1),.3));
 const l=dot(sub(end,p.point(1)),a.tangent(1))/dot(p.tangent(1),a.tangent(1));
 const stop=add(p.point(1),mul(p.tangent(1),l));
 return {...join([p,line(p.point(1),stop)]),q,stop,R};
}
export const SPECTROMETER=[5,6,7].map(analyzed);
export const RFQ_CENTER=RFQ.point(.5);
const z=STRAIGHTS[2].mid[2],r=.65,a=50*DEG;
function verticalArc(cx,reverse=false){const start=reverse?0:-a,delta=a;return {length:r*a,point:u=>[cx+r*Math.sin(start+delta*clamp(u)),r-r*Math.cos(start+delta*clamp(u)),z],tangent:u=>[Math.cos(start+delta*clamp(u)),Math.sin(start+delta*clamp(u)),0]};}
const merge=verticalArc(-1.1),split=verticalArc(1.1,true),gun=add(merge.point(0),mul(merge.tangent(0),-2.0)),collector=add(split.point(1),mul(split.tangent(1),2.0));
export const COOLER={center:[0,0,z],gun,collector,merge,split,interaction:line([-1.1,0,z],[1.1,0,z]),gunLine:line(gun,merge.point(0)),collectorLine:line(split.point(1),collector)};
export const ELECTRON=join([COOLER.gunLine,merge,COOLER.interaction,split,COOLER.collectorLine]);
export function productOrbit(q=5){const bend=BENDS[2],start=bend.point(0),heading=Math.atan2(bend.tangent(0)[2],bend.tangent(0)[0]),radius=bend.radius*6/q,edge=bend.point(1),exitNormal=bend.tangent(1);let low=0,high=40*DEG;for(let i=0;i<60;i++){const angle=(low+high)/2,p=arc(start,heading,radius,-angle).point(1);if(dot(sub(p,edge),exitNormal)<0)low=angle;else high=angle;}const bendAngle=(low+high)/2,curve=arc(start,heading,radius,-bendAngle),exit=curve.point(1),tail=line(exit,add(exit,mul(curve.tangent(1),.8)));return {...join([line(COOLER.center,start),curve,tail]),radius,bendAngle,exit,curve,tail};}
const product=productOrbit(5);
export const DETECTOR={hit:product.point(1),direction:product.tangent(1)};
// Detector optical readout extends radially outside the orbit, not in the ion beam.
DETECTOR.optical=norm([DETECTOR.direction[2]*-1,0,DETECTOR.direction[0]]);
DETECTOR.window=add(DETECTOR.hit,mul(DETECTOR.optical,.65));DETECTOR.cathode=add(DETECTOR.hit,mul(DETECTOR.optical,1.05));DETECTOR.anode=add(DETECTOR.hit,mul(DETECTOR.optical,2.45));DETECTOR.daq=add(DETECTOR.hit,mul(DETECTOR.optical,3.7));
// The schematic electrodes and their animation share one ordered geometry.
DETECTOR.dynodeLocal=Array.from({length:7},(_,i)=>[1.22+i*.17,(i%2?1:-1)*.095,0]);
DETECTOR.dynodes=DETECTOR.dynodeLocal.map(([x,y])=>add(add(DETECTOR.hit,mul(DETECTOR.optical,x)),[0,y,0]));
DETECTOR.cascade=[DETECTOR.cathode,...DETECTOR.dynodes,DETECTOR.anode];
export const INJECTION_TURN=straightLength/2/ORBIT.length;
export const injectionOrbit=(turn,amplitude=.42)=>{const u=((turn%1)+1)%1,p=orbitPoint(u),s=((u-INJECTION_TURN+.5)%1+1)%1-.5,bump=Math.exp(-1*(s/.024)**4);return add(p,mul(INJECTION.normal,amplitude*bump));};
