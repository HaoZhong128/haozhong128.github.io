import {MACHINES,cyclotronState,sscUnitOrbit,TAU,DEG,clamp,smooth} from './ithemba-physics.js';
import {DETECTOR,K600_REFERENCE_P,protonMomentum,HIGH_DISPERSION} from './ithemba-spectrometer.js';
// Compass of the operator C39 plan: north +x, east +z, up +y.
// Machine orbit dimensions use3scene units/m. Inter-vault drifts are compressed;
// SPC2 extraction channels and individual K600 bend splits are schematic.
export const SCALE=3;
export const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
export const norm=a=>mul(a,1/(Math.hypot(...a)||1));
export const sample=(fn,n=100)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function functionPath(fn,tangent=null){const point=u=>fn(clamp(u)),t=tangent||((u)=>norm(add(point(Math.min(1,u+1e-6)),mul(point(Math.max(0,u-1e-6)),-1))));let length=0,last=point(0);for(const p of sample(point,160)){length+=distance(last,p);last=p;}return {point,tangent:t,length};}
export function line(a,b){const d=norm(add(b,mul(a,-1)));return {point:u=>lerp(a,b,clamp(u)),tangent:()=>d,length:distance(a,b)};}
export function arcPlane(start,direction,normal,angle,radius){const a=Math.abs(angle),towards=mul(normal,Math.sign(angle));return {angle,radius,length:a*radius,point:u=>add(start,add(mul(direction,radius*Math.sin(a*u)),mul(towards,radius*(1-Math.cos(a*u))))),tangent:u=>add(mul(direction,Math.cos(a*u)),mul(towards,Math.sin(a*u)))};}
export const arc=(start,heading,angle,radius)=>arcPlane(start,[Math.cos(heading),0,Math.sin(heading)],[-Math.sin(heading),0,Math.cos(heading)],angle,radius);
export function cubic(a,da,b,db,reach){const c=add(a,mul(norm(da),reach)),d=add(b,mul(norm(db),-reach));return functionPath(u=>a.map((x,i)=>(1-u)**3*x+3*(1-u)**2*u*c[i]+3*(1-u)*u*u*d[i]+u**3*b[i]),u=>norm(a.map((x,i)=>3*(1-u)**2*(c[i]-x)+6*(1-u)*u*(d[i]-c[i])+3*u*u*(b[i]-d[i]))));}
export function join(parts){const length=parts.reduce((n,p)=>n+p.length,0),locate=u=>{let d=clamp(u)*length;for(const p of parts){if(d<=p.length)return [p,d/p.length];d-=p.length;}return [parts.at(-1),1];};return {parts,length,point:u=>{const [p,v]=locate(u);return p.point(v);},tangent:u=>{const [p,v]=locate(u);return p.tangent(v);}};}
export function shifted(path,offset){return {...path,point:u=>add(path.point(u),offset),parts:path.parts?.map(p=>shifted(p,offset))};}
export const CENTERS={ssc:[0,0,0],spc2:[-105,0,9],spc1:[-38,0,19],source:[-116,-13.5,21.6]};
export const polar=(name,radius,angle)=>add(CENTERS[name],[radius*Math.cos(angle),0,radius*Math.sin(angle)]);
export const sscOrbitAtMeanRadius=(radius,phase)=>add(CENTERS.ssc,mul(sscUnitOrbit(phase).point,radius));
export const orbitPoint=(name,turns)=>{const s=cyclotronState(name,turns);return name==='ssc'?sscOrbitAtMeanRadius(s.radiusM*SCALE,s.angle):polar(name,s.radiusM*SCALE,s.angle);};
export const orbitTangent=(name,angle)=>name==='ssc'?sscUnitOrbit(angle).tangent:mul([-Math.sin(angle),0,Math.cos(angle)],MACHINES[name].direction);

// SSC's nested injection curve is laid out from the named bend radii/angles,
// then placed so the MIC is tangent to the innermost reference orbit.
const bm1=arc([0,0,0],0,-18*DEG,.650*SCALE),b1end=bm1.point(1),b1drift=line(b1end,add(b1end,mul(bm1.tangent(1),.24))),bm2=arc(b1drift.point(1),-18*DEG,88*DEG,.304*SCALE),b2end=bm2.point(1),b2drift=line(b2end,add(b2end,mul(bm2.tangent(1),.20))),mic=arc(b2drift.point(1),70*DEG,107*DEG,.325*SCALE);
const injShift=add(orbitPoint('ssc',0),mul(mic.point(1),-1)),core=shifted(join([bm1,b1drift,bm2,b2drift,mic]),injShift),intake=[-18,0,core.point(0)[2]],sscInjection=join([line(intake,core.point(0)),...core.parts]);
export const SSC_INJECTION_COMPONENTS=[['BM1',bm1],['BM2',bm2],['MIC',mic]].map(([id,p])=>({id,...shifted(p,injShift)}));

// XD-06, Figs. 2–4. Leave the low-energy matching straight *between*
// B1Q and B2Q. Its length and the individual lens centres are schematic.
const sourceLine=line(CENTERS.source,[-107.4,-13.5,CENTERS.source[2]]),analyzer=arc(sourceLine.point(1),0,-Math.PI/2,2.4);
const twist=line(analyzer.point(1),[-105,-13.5,12.6]),upBend=arcPlane(twist.point(1),[0,0,-1],[0,1,0],Math.PI/2,3.6);
const sourceTransport=join([analyzer,twist,upBend,line(upBend.point(1),[-105,-8,9])]);
export const SOURCE_BENDS=[analyzer,upBend],SOURCE_ROUTE=join([sourceLine,sourceTransport]);
export const SOURCE_LENSES=[['L1Q',sourceLine,.55,1],['L2Q',twist,.10,1],['L3Q',twist,.26,-1],['R1',twist,.44,1],['R2',twist,.56,-1],['L4Q',twist,.74,1],['L5Q',twist,.90,1]].map(([id,path,u,polarity])=>({id,position:path.point(u),direction:path.tangent(u),polarity}));
export const SOURCE_LANDMARKS={start:sourceLine.length,enter:sourceLine.length+analyzer.length,leave:sourceLine.length+analyzer.length+twist.length,end:sourceLine.length+analyzer.length+twist.length+upBend.length};
export function twistedAchromat(distance){
 const {start,enter,leave,end}=SOURCE_LANDMARKS,d=clamp(distance,0,SOURCE_ROUTE.length),before=clamp((d-start)/(enter-start)),after=clamp((d-leave)/(end-leave));
 // Normalised dispersion, not an optical transfer matrix. At B1Q it is
 // horizontal. At B2Q it follows the normal of the vertical reference arc.
 const v=clamp((d-enter)/(leave-enter)),phi=Math.PI/2*smooth((v-.65)/.33),magnitude=.175*smooth(before)*(1-smooth(after));
 const t=SOURCE_ROUTE.tangent(d/SOURCE_ROUTE.length),center=SOURCE_ROUTE.point(d/SOURCE_ROUTE.length);
 const side=d<=enter?[-t[2],0,t[0]]:d<=leave?[Math.cos(phi),Math.sin(phi),0]:[0,-t[2],t[1]];
 const delta=mul(side,magnitude);
 return {distance:d,center,delta,high:add(center,delta),low:add(center,mul(delta,-1)),magnitude,fraction:magnitude/.175,rotationDeg:phi/DEG};
}
const inflectorStart=[-105,-.38,9],inflector=cubic(inflectorStart,[0,1,0],orbitPoint('spc2',0),orbitTangent('spc2',MACHINES.spc2.startAngle),.12),axial=join([line(sourceTransport.point(1),inflectorStart),inflector]);

// The observed west EEC and east exit are anchored; two magnetic-channel
// locations between them are explanatory, not an as-built trajectory survey.
const spcR=MACHINES.spc2.extractionRadius*SCALE,spc2Extraction=functionPath(u=>polar('spc2',spcR+.30*smooth(u),-Math.PI/2-Math.PI*u));
const pExit=spc2Extraction.point(1),preDogleg=line(pExit,[-94,0,pExit[2]]),tb1=arc(preDogleg.point(1),0,-Math.PI/2,2.4),jog=line(tb1.point(1),[tb1.point(1)[0],0,intake[2]+2.4]),tb2=arc(jog.point(1),-Math.PI/2,Math.PI/2,2.4),afterDogleg=line(tb2.point(1),[-36,0,intake[2]]),transfer=join([preDogleg,tb1,jog,tb2,afterDogleg]),buncher=line(afterDogleg.point(1),intake);
export const TRANSFER_BENDS=[tb1,tb2];
export const TRANSFER_QUADS=[...Array.from({length:3},(_,i)=>({path:preDogleg,u:.30+i*.15})),...[.15,.34,.76].map(u=>({path:jog,u})),...Array.from({length:4},(_,i)=>({path:afterDogleg,u:.08+i*.065})),...Array.from({length:6},(_,i)=>({path:afterDogleg,u:.48+Math.floor(i/3)*.27+(i%3)*.055}))].map(q=>({position:q.path.point(q.u),direction:q.path.tangent(q.u)}));
export const BUNCHERS=[{position:afterDogleg.point(.42),direction:[1,0,0]},{position:buncher.point(.35),direction:[1,0,0]}];
const spc1Branch=cubic(add(CENTERS.spc1,[0,0,-1.8]),[0,0,-1],buncher.point(.72),[1,0,0],7);

// EEC in south valley, SPM1 inside west main RF, SPM2 in north valley.
// Final-turn separation is enlarged for viewing; the RF/energy states are not.
const sscR=MACHINES.ssc.extractionRadius*SCALE;
const extractionRadius=a=>sscR+.24*smooth((a-180)/35)+.18*smooth((a-255)/30)+.34*smooth((a-335)/25);
const exCoast=functionPath(u=>sscOrbitAtMeanRadius(sscR,MACHINES.ssc.startAngle+(Math.PI-MACHINES.ssc.startAngle)*u));
const exChannel=functionPath(u=>{const a=180+180*u;return sscOrbitAtMeanRadius(extractionRadius(a),a*DEG);});
const finalSeptum=arc(exChannel.point(1),Math.PI/2,-15.1*DEG,2.6*SCALE),sscExtraction=join([exCoast,exChannel,finalSeptum]);
export const SSC_EXTRACTION_COMPONENTS=[['EEC',183],['SPM1',270],['SPM2',355]].map(([id,a])=>({id,position:sscOrbitAtMeanRadius(extractionRadius(a),a*DEG),direction:norm(add(exChannel.point(clamp((a-180)/180+1e-5)),mul(exChannel.point(clamp((a-180)/180-1e-5)),-1)))}));

// The exit drift follows the final septum tangent. Its direction changes only
// within X, not along an arbitrary spline through the matching quadrupoles.
const output=sscExtraction.point(1),outputDirection=sscExtraction.tangent(1),outputHeading=Math.atan2(outputDirection[2],outputDirection[0]),toX=line(output,add(output,mul(outputDirection,(35-output[2])/outputDirection[2]))),xBend=arc(toX.point(1),outputHeading,-outputHeading,3),p1=line(xBend.point(1),[85,0,xBend.point(1)[2]]),rBend=arc(p1.point(1),0,-Math.PI/2,3),rLine=line(rBend.point(1),[88,0,-10]),delivery=join([toX,xBend,p1,rBend,rLine]);
export const DELIVERY_BENDS=[xBend,rBend];
// B1/B2 and total bend are documented. Use equal effective magnetic
// lengths for the otherwise unknown split of the two hard-edge sectors.
const k=HIGH_DISPERSION.fieldRatio,bend=-115*DEG/(1+k),r2=2.1*SCALE*(1+k)/2;
const target=delivery.point(1),qDrift=line(target,add(target,[0,0,-5.5])),d1=arc(qDrift.point(1),-Math.PI/2,k*bend,r2/k),between=line(d1.point(1),add(d1.point(1),mul(d1.tangent(1),.5))),d2=arc(between.point(1),-Math.PI/2+k*bend,bend,r2),fpDrift=line(d2.point(1),add(d2.point(1),mul(d2.tangent(1),10.2))),spectrometer=join([qDrift,d1,between,d2,fpDrift]),focal=spectrometer.point(1),direction=spectrometer.tangent(1),heading=Math.atan2(direction[2],direction[0]),width=[Math.cos(heading+32.2*DEG),0,Math.sin(heading+32.2*DEG)],normal=[width[2],0,-width[0]];
// Greater rigidity means larger bend radii. With the same magnetic lengths,
// D1 and D2 deflect the transmitted primary less, towards increasing X.
// The port and extra drift to the shielded stop are schematic.
const ratio=protonMomentum(200)/K600_REFERENCE_P,primaryD1=arc(d1.point(0),-Math.PI/2,d1.angle/ratio,d1.radius*ratio);
const mid=line(primaryD1.point(1),add(primaryD1.point(1),mul(primaryD1.tangent(1),between.length)));
const primaryD2=arc(mid.point(1),-Math.PI/2+primaryD1.angle,d2.angle/ratio,d2.radius*ratio);
const primaryExit=line(primaryD2.point(1),add(primaryD2.point(1),mul(primaryD2.tangent(1),fpDrift.length+6)));
const primary=join([qDrift,primaryD1,mid,primaryD2,primaryExit]);
export const K600={target,quadrupole:{position:qDrift.point(.55),direction:qDrift.tangent(0)},collimator:{position:qDrift.point((.7355*SCALE-.08)/qDrift.length),direction:qDrift.tangent(0)},bends:[d1,d2],trimCoils:[{id:'H',path:d1,u:.5},{id:'K',path:d2,u:.5}],focal,direction,detector:{width,normal,direction},primary,primaryExit,beamstop:primary.point(1),individualBendSplitSchematic:true};
export function detectorPoint(station,normalMm,xMm,yMm){
 const stationVector=add(normal,mul(width,DETECTOR.centralSlope)),center=add(focal,mul(stationVector,station*DETECTOR.stationDepthMm*SCALE/1000));
 return add(center,add(mul(normal,normalMm*SCALE/1000),add(mul(width,xMm*SCALE/1000),[0,yMm*SCALE/1000,0])));
}
export const PATHS={sourceLine,sourceTransport,axial,inflector,spc2Extraction,transfer,buncher,sscInjection,sscExtraction,delivery,spectrometer,spc1Branch};
