import {clamp,smooth,TAU,DEG,MACHINES,CYCLOTRON_GAPS,cyclotronState,orbitAtEnergy,SANS} from './hipa-physics.js';
export const SCALE=4;
export const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
export const norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
export const sample=(fn,n=100)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function pathFromFunction(point,derivative=null){return {point:u=>point(clamp(u)),tangent:u=>norm(derivative?derivative(clamp(u)):add(point(clamp(u+.000001)),point(clamp(u-.000001)),-1))};}
export function bezier(a,ta,b,tb,reach){const d=reach??Math.hypot(...add(b,a,-1))*.38,c=add(a,norm(ta),d),e=add(b,norm(tb),-d);return pathFromFunction(u=>a.map((v,i)=>(1-u)**3*v+3*(1-u)**2*u*c[i]+3*(1-u)*u*u*e[i]+u**3*b[i]),u=>a.map((v,i)=>3*(1-u)**2*(c[i]-v)+6*(1-u)*u*(e[i]-c[i])+3*u*u*(b[i]-e[i])));}
export function straight(a,b){return bezier(a,add(b,a,-1),b,add(b,a,-1),Math.hypot(...add(b,a,-1))/3);}
export function joinPaths(routes){const lengths=routes.map(r=>{let p=r.point(0),l=0;for(let i=1;i<=80;i++){const q=r.point(i/80);l+=Math.hypot(...add(q,p,-1));p=q;}return l;}),length=lengths.reduce((a,b)=>a+b,0);function part(u){let s=clamp(u)*length;for(let i=0;i<routes.length;i++){if(s<=lengths[i]||i===routes.length-1)return [routes[i],clamp(s/lengths[i])];s-=lengths[i];}}return {length,parts:routes,point(u){const [r,s]=part(u);return r.point(s);},tangent(u){const [r,s]=part(u);return r.tangent(s);}};}
export const CENTERS={injector:[-55,0,-15],ring:[0,0,0]},ROTATION={injector:90*DEG,ring:-165*DEG};
export function polar(machine,radiusM,angle){const c=CENTERS[machine],a=angle+ROTATION[machine],flutter=machine==='injector'?.028:.012,r=radiusM*SCALE*(1+flutter*Math.sin(MACHINES[machine].sectors*angle));return [c[0]+r*Math.cos(a),c[1],c[2]-r*Math.sin(a)];}
// A localized, explicitly enlarged final-turn separation exposes the septum.
// This display offset is not used to infer the physical average field or energy.
export const drawRadius=(machine,s)=>s.radiusM+.10*smooth(s.turns-(MACHINES[machine].turns-1));
export function cyclotronPoint(machine,turns){const s=cyclotronState(machine,turns);return polar(machine,drawRadius(machine,s),s.angle);}
export const orbitTangent=(machine,angle)=>{const a=angle+ROTATION[machine];return [-Math.sin(a),0,-Math.cos(a)];};
export const machineGaps=machine=>CYCLOTRON_GAPS[machine];
export const gapPoint=(machine,angleDeg,radiusM)=>polar(machine,radiusM,angleDeg*DEG);
export function extractionPath(machine){const m=MACHINES[machine],end=cyclotronState(machine,m.turns),sweep=(machine==='injector'?70:90)*DEG;return pathFromFunction(u=>polar(machine,drawRadius(machine,end)+(machine==='injector'?.22:.65)*u*u,end.angle+sweep*u));}
export const INJECTOR_EXIT=extractionPath('injector'),RING_EXIT=extractionPath('ring');
export const SOURCE=[-55,6,-52],CW_END=[-55,6,-38],BUNCH_END=[-55,6,-18];
export const CW_LINE=straight(SOURCE,CW_END),BUNCH_LINE=straight(CW_END,BUNCH_END);
const ic=CENTERS.injector,ip=cyclotronPoint('injector',0),it=orbitTangent('injector',MACHINES.injector.startDeg*DEG);
export const AXIAL=joinPaths([bezier(BUNCH_END,[0,0,1],add(ic,[0,4,0]),[0,-1,0],2.3),straight(add(ic,[0,4,0]),add(ic,[0,1.7,0])),bezier(add(ic,[0,1.7,0]),[0,-1,0],ip,it,1.2)]);
const injExit=INJECTOR_EXIT.point(1),injT=INJECTOR_EXIT.tangent(1),ringPort=[0,0,-26],ringFirst=cyclotronPoint('ring',0);
export const IW2=joinPaths([bezier(injExit,injT,[-30,0,-40],[1,0,0],6),straight([-30,0,-40],[-8,0,-40]),bezier([-8,0,-40],[1,0,0],ringPort,[0,0,1],7)]);
export const RING_INJECTION=joinPaths([straight(ringPort,[0,0,-6]),bezier([0,0,-6],[0,0,1],[5.5,0,1],[1,0,0],3.8),bezier([5.5,0,1],[1,0,0],ringFirst,orbitTangent('ring',170*DEG),2.5)]);
export const IP2_BRANCH=joinPaths([bezier([-19,0,-40],[1,0,0],[-12,0,-32],[0,0,1],4),straight([-12,0,-32],[-12,0,-22])]);
export const KICKER=[42,0,21],TARGET_M=[62,0,38],TARGET_E=[80,0,53],SINQ=[132,6,64],UCN=[78,0,3];
const end=RING_EXIT.point(1);
export const PK1=joinPaths([bezier(end,RING_EXIT.tangent(1),[13,0,28],[1,0,0],5),bezier([13,0,28],[1,0,0],KICKER,[1,0,0],10)]);
export const NORMAL=bezier(KICKER,[1,0,0],TARGET_M,[1,0,.8],9);
export const M_TO_E=bezier(TARGET_M,[1,0,.8],TARGET_E,[1,0,.8],7);
export const TO_SINQ=joinPaths([bezier(TARGET_E,[1,0,.8],[104,0,64],[1,0,0],8),bezier([104,0,64],[1,0,0],[120,-16,64],[1,-.4,0],7),bezier([120,-16,64],[1,-.4,0],[132,-7,64],[0,1,0],6),straight([132,-7,64],SINQ)]);
export const UCN_LINE=joinPaths([straight(KICKER,[56,0,21]),bezier([56,0,21],[1,0,0],[70,0,3],[1,0,0],7),straight([70,0,3],UCN)]);
export const BEAM_DUMP=bezier([104,0,64],[1,0,0],[119,0,67],[1,0,0],5);
export const MUON_LINE=joinPaths([straight(TARGET_E,add(TARGET_E,[0,0,11])),bezier(add(TARGET_E,[0,0,11]),[0,0,1],add(TARGET_E,[11,0,19]),[1,0,0],5),straight(add(TARGET_E,[11,0,19]),add(TARGET_E,[20,0,19]))]);
export const COLD_SOURCE=add(SINQ,[3,0,0]);
export const GUIDE=bezier(COLD_SOURCE,[1,0,0],[161,6,70],[1,0,0],10),SELECTOR=[165,6,70],COLLIMATION_START=[171,6,70],SAMPLE=[189,6,70],DETECTOR=[221,6,70];
export const GUIDE_TO_SELECTOR=straight(GUIDE.point(1),add(SELECTOR,[-2.4,0,0]));
export const SANS_AXIS=straight(add(SELECTOR,[2.4,0,0]),SAMPLE);
export const detectorPoint=(xM,yM,depthM=0)=>add(DETECTOR,[depthM*SCALE,yM*SCALE,xM*SCALE]);
export function beamPacket(position,direction,count=24,length=.35,radius=.055){const d=norm(direction),side=norm(Math.abs(d[1])>.9?[1,0,0]:[-d[2],0,d[0]]),up=[d[1]*side[2]-d[2]*side[1],d[2]*side[0]-d[0]*side[2],d[0]*side[1]-d[1]*side[0]];return Array.from({length:count},(_,i)=>{const a=i*2.399963,r=radius*Math.sqrt((i+.5)/count);return add(add(add(position,d,((i*7)%count/count-.5)*length),side,r*Math.cos(a)),up,r*Math.sin(a));});}
export function deliveryPackets(local){const result=[];for(let id=Math.floor(local/.5)-13;id<=Math.floor(local/.5);id++){const born=id*.5,age=local-born;if(age<0||age>6.8)continue;const crossed=born+1.8,branch=crossed>=6&&crossed<11?'ucn':'normal';let route,u;if(age<1.8){route=PK1;u=age/1.8;}else if(branch==='ucn'){route=UCN_LINE;u=(age-1.8)/5;}else if(age<4){route=NORMAL;u=(age-1.8)/2.2;}else {route=M_TO_E;u=(age-4)/2.8;}result.push({id,branch,route,fraction:clamp(u),position:route.point(u),direction:route.tangent(u)});}return result;}
export function injectorTour(local){const t=clamp(local,0,32),turns=t<10?t/10:t<14?1+3*(t-10)/4:4+(MACHINES.injector.turns-4)*(t-14)/18;return {...cyclotronState('injector',turns),position:cyclotronPoint('injector',turns)};}
export function ringTour(local){const t=clamp(local,0,34),turns=t<10?t/10:t<13?1+8*(t-10)/3:9+(MACHINES.ring.turns-9)*(t-13)/21;return {...cyclotronState('ring',turns),position:cyclotronPoint('ring',turns)};}
