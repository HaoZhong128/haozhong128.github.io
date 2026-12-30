import {ARC10_HANDOFF} from './cebaf-physics.js';
import {clamp,mix,beamEnergy,INJECTION_ENERGY,LINAC_GAIN,photonEvent,photonAtPlane,passState,separatorKick} from './cebaf-physics.js';
export const add=(a,b,f=1)=>a.map((x,i)=>x+f*b[i]),lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sample=(fn,n=100)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const smooth=x=>x*x*(3-2*x);
export function path(point){const pts=sample(point,240),dist=[0];for(let i=1;i<pts.length;i++)dist.push(dist[i-1]+Math.hypot(...pts[i].map((x,k)=>x-pts[i-1][k])));return {length:dist.at(-1),point:u=>point(clamp(u)),tangent(u){const a=point(clamp(u-.000001)),b=point(clamp(u+.000001));return norm(b.map((x,i)=>x-a[i]));}};}
export const straight=(a,b)=>path(u=>lerp(a,b,u));
export const bezier=(a,b,c,d)=>path(u=>a.map((x,i)=>(1-u)**3*x+3*(1-u)**2*u*b[i]+3*(1-u)*u*u*c[i]+u**3*d[i]));
export const NORTH=straight([-50,0,-32],[50,0,-32]),SOUTH=straight([50,0,32],[-50,0,32]);
export const ARCS={};for(let n=1;n<=10;n++){const east=n%2===1,sign=east?1:-1,h=n===10?-2.6:Math.ceil(n/2)*1.8;ARCS[n]=path(u=>{if(u<.15){const f=u/.15;return [sign*(50+10*f),h*smooth(f),-sign*32];}if(u>.85){const f=(u-.85)/.15;return [sign*(60-10*f),h*(1-smooth(f)),sign*32];}const a=(u-.15)/.7*Math.PI;return [sign*(60+32*Math.sin(a)),h,-sign*32*Math.cos(a)];});}
for(let n=1;n<=10;n++){const sign=n%2?1:-1,tangent=ARCS[n].tangent;ARCS[n].tangent=u=>u<=0?[sign,0,0]:u>=1?[-sign,0,0]:tangent(u);}
export const SOURCE=[-104,0,-44],INJECTOR_FRONT=straight(SOURCE,[-70,0,-44]);
const injectionBend=bezier([-70,0,-44],[-61,0,-44],[-60,0,-32],[-50,0,-32]);
export const INJECTOR=path(u=>u<.63?INJECTOR_FRONT.point(u/.63):injectionBend.point((u-.63)/.37));
export const HALL_D=bezier(NORTH.point(1),[75,0,-32],[85,5,-48],[118,5,-48]);
const extractionAfterSplit=bezier(ARCS[10].point(.15),[-70,-2.6,32],[-78,-2.6,40],[-90,-2.6,40]);
export const EXTRACTION_COMMON=path(u=>u<.25?ARCS[10].point(u/.25*.15):extractionAfterSplit.point((u-.25)/.75));
export const HALL_PATHS={};for(const [i,name]of ['A','B','C'].entries()){const branch=bezier(EXTRACTION_COMMON.point(1),[-96,-2.6,40],[-102,-2.6+(i-1)*3,40+(i-1)*12],[-108,-2.6+(i-1)*3,40+(i-1)*12]);HALL_PATHS[name]=path(u=>u<.7?EXTRACTION_COMMON.point(u/.7):branch.point((u-.7)/.3));}
export const RADIATOR=HALL_D.point(1),TARGET=add(RADIATOR,[1,0,0],60),COLLIMATOR=add(RADIATOR,[1,0,0],40),PHOTON_LINE=straight(RADIATOR,TARGET);
// Tagger bend is horizontal. Angle enlarged for readability; full-energy nominal is13.4 degrees.
const focalZ=10*(1-Math.cos(1.05))+5*Math.sin(1.05);
export function taggerPath(energyGeV){const r=10*energyGeV/3.2,angle=1.05*3.2/energyGeV,end=[r*Math.sin(angle),0,r*(1-Math.cos(angle))],drift=(focalZ-end[2])/Math.sin(angle);return path(u=>{if(u<=.65){const a=angle*u/.65;return add(RADIATOR,[r*Math.sin(a),0,r*(1-Math.cos(a))]);}return add(add(RADIATOR,end),[Math.cos(angle),0,Math.sin(angle)],(u-.65)/.35*drift);});}
export const TAGGER_ELECTRON=taggerPath(3.2),TAGGER_CHANNELS=Array.from({length:24},(_,i)=>{const energyGeV=2+i*.1,position=taggerPath(energyGeV).point(1),left=taggerPath(energyGeV-.05).point(1)[0],right=taggerPath(energyGeV+.05).point(1)[0];return {id:i,energyGeV,position,left,right,width:right-left};});
export function taggerChannelAt(p){if(Math.abs(p[2]-RADIATOR[2]-focalZ)>.025||Math.abs(p[1]-RADIATOR[1])>.25)return null;return TAGGER_CHANNELS.find(c=>p[0]>=c.left&&p[0]<c.right)||null;}
export function taggerReadout(t){const u=mix(.35,1,clamp(t/12)),position=TAGGER_ELECTRON.point(u),hit=t>=12,channel=hit?taggerChannelAt(position):null;return {position,u,hit,channel,recorded:t>=17,residualEnergyGeV:t>=17?channel.energyGeV:null,photonGeV:t>=17?11.7-channel.energyGeV:null};}
export const DUMP_PATH=path(u=>{const a=.234*clamp(u/.5),r=32;if(u<=.5)return add(RADIATOR,[r*Math.sin(a),0,r*(1-Math.cos(a))]);return add(add(RADIATOR,[r*Math.sin(.234),0,r*(1-Math.cos(.234))]),[Math.cos(.234),0,Math.sin(.234)],(u-.5)*18);});
export const detectorPoint=(x,y=0,z=0)=>add(TARGET,[3*x,3*y,3*z]);
export const MODULES=[],CAVITIES=[],CELLS=[];
function addModule(section,s,type='five'){const route=section==='north'?NORTH:section==='south'?SOUTH:INJECTOR_FRONT,id=MODULES.length,position=route.point(s/route.length);MODULES.push({id,section,s,position,type,length:3.2});for(let j=0;j<8;j++)addCavity(section,s+(j-3.5)*.36,type,id);}
function addCavity(section,s,type,module){const route=section==='north'?NORTH:section==='south'?SOUTH:INJECTOR_FRONT,c={id:CAVITIES.length,module,section,s,type,cells:type==='seven'?7:5,position:route.point(s/route.length),direction:route.tangent(0)};CAVITIES.push(c);for(let k=0;k<c.cells;k++){const cs=s+(k-(c.cells-1)/2)*.038,p=route.point(cs/route.length);CELLS.push({cavity:c.id,section,s:cs,x:p[0],position:p});}}
for(const section of ['north','south'])for(let i=0;i<25;i++)addModule(section,3.2+i*3.9,i>=20?'seven':'five');
addModule('injector',23,'five');addModule('injector',29,'seven');for(const s of [17.5,18.2])addCavity('injector',s,'five',null);
const sectionCells={north:CELLS.filter(c=>c.section==='north'),south:CELLS.filter(c=>c.section==='south'),injector:CELLS.filter(c=>c.section==='injector')};
export function linacState(section,u,previousTraversals=0){const route=section==='north'?NORTH:section==='south'?SOUTH:INJECTOR_FRONT,s=clamp(u)*route.length,cells=sectionCells[section],nearest=cells.reduce((a,b)=>Math.abs(a.s-s)<Math.abs(b.s-s)?a:b),gained=cells.reduce((a,c)=>a+clamp((s-c.s+.008)/.016),0)/cells.length,phase=(s-nearest.s)/.038*Math.PI;return {s,position:route.point(u),direction:route.tangent(u),energyGeV:section==='injector'?mix(.0002,INJECTION_ENERGY,gained):beamEnergy(previousTraversals)+LINAC_GAIN*gained,fieldX:-Math.cos(phase),phase,nearest};}
export function circulationState(u){const state=passState(u),route=state.arc?ARCS[state.arc]:state.section==='north'?NORTH:SOUTH,linac=state.arc?null:linacState(state.section,state.fraction,state.linacTransit-1);return {...state,energyGeV:linac?.energyGeV??state.energyGeV,position:route.point(state.fraction),direction:route.tangent(state.fraction),route};}
export function linacTour(t){const first=CAVITIES.find(c=>c.section==='north'),s=t<=14?first.s-.18+.36*clamp(t/14):mix(first.s+.18,100,clamp((t-14)/8));return linacState('north',s/100);}
export function packet(p,T,n=24,length=.23,radius=.035){const N=norm(cross(Math.abs(T[1])>.9?[1,0,0]:[0,1,0],T)),V=cross(T,N);return Array.from({length:n},(_,i)=>add(add(add(p,T,(i/(n-1)-.5)*length),N,radius*Math.sin(i*2.399)),V,radius*Math.cos(i*2.399)));}
export const ECAL_CELLS=[];for(let y=0;y<40;y++)for(let z=0;z<40;z++){if((y===19||y===20)&&(z===19||z===20))continue;ECAL_CELLS.push({id:ECAL_CELLS.length,row:y,column:z,y:(y-19.5)*.0205,z:(z-19.5)*.0205});}
export const EVENT=photonEvent(),PHOTON_HITS=EVENT.photons.map(photon=>{const local=photonAtPlane(photon),cell=ECAL_CELLS.find(c=>Math.abs(c.y-local[1])<.01025&&Math.abs(c.z-local[2])<.01025);return {photon,local,cell,world:detectorPoint(...local)};});
export const HORIZONTAL_RF=EXTRACTION_COMMON.point(.095),VERTICAL_RF=EXTRACTION_COMMON.point(.85);
const hallSlots={A:0,D:1,B:2,C:4};
export function extractionTiming(hall){const slot=hallSlots[hall];return {slot,horizontalTime:2+slot*.65,verticalTime:hall==='D'?null:14+slot*.65};}
export function extractionState(t){const packets=[];for(const hall of ['A','D','B','C']){const timing=extractionTiming(hall),h=timing.horizontalTime,v=timing.verticalTime;if(t<h-2)continue;let route,u;if(hall==='D'){route=ARCS[10];const at=.095/.25*.15;u=t<=h?at*clamp((t-h+2)/2):mix(at,ARC10_HANDOFF,clamp((t-h)/(24-h)));}else{route=HALL_PATHS[hall];const at=.095*.7,end=.85*.7;u=t<=h?at*clamp((t-h+2)/2):t<=v?mix(at,end,clamp((t-h)/(v-h))):mix(end,1,clamp((t-v)/(24-v)));}packets.push({hall,slot:timing.slot,position:route.point(u),direction:route.tangent(u),u});}
 const near=(name,base)=>{const nearest=Object.keys(hallSlots).filter(h=>name==='horizontal'||h!=='D').map(h=>({hall:h,delta:Math.abs(t-extractionTiming(h)[name+'Time'])})).sort((a,b)=>a.delta-b.delta)[0],clock=(t-base)/.65,kick=separatorKick(clock)[name];return {hall:nearest.delta<.3?nearest.hall:null,kick,clock,active:nearest.delta<.6};};return {packets,horizontal:near('horizontal',2),vertical:near('vertical',14)};}
