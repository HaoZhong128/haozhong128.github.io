// Sirius · CARNAÚBA TARUMÃ · simultaneous XRF and XEOL of YAGG:Eu,Tb.
import {TAU,rad,unit,sub,add,mul,mix,clamp,ease,lerp,pose} from './sirius-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],step=(p,d,x)=>add(p,mul(d,x));
export const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const angle=(a,b,t)=>add(mul(a,Math.cos(t)),mul(b,Math.sin(t)));
const E=10,lambda=1.239841984/E,d=.31356,theta=Math.asin(lambda/(2*d));
const gap=.008,hop=gap/Math.sin(theta),pitch=.005,kb=.0039,mirrors=[];
function node(id,s,out){
 const m=mirrors.at(-1),d=m?.out||X,p=step(m?.p||[0,0,0],d,s-(m?.s||0));
 const n=unit(sub(out,d)),t=unit(add(out,d)),b=cross(t,n);
 const q={id,s,p,d,out,n,t,b};mirrors.push(q);return q;
}
const a=node('MH1',27.4,angle(X,Z,2*pitch)),slit=54,b=node('MH2',54.3,X);
const crystals=[
 node('Si 1',129.884-hop,angle(X,Z,2*theta)),node('Si 2',129.884,X),
 node('Si 3',130.116,angle(X,Z,-2*theta)),node('Si 4',130.116+hop,X)];
const v=node('KB-V',134.2,angle(X,Y,-2*kb)),h=node('KB-H',134.5,angle(v.out,Z,2*kb));
const D=h.out,V=cross(Z,v.out),H=cross(D,V),C=135;
function previous(s){for(let k=mirrors.length-1;k>=0;k--)if(s>=mirrors[k].s)return mirrors[k];}
export function endPort(s){
 const m=previous(s);return m?step(m.p,m.out,s-m.s):[s,0,0];
}
export const endPath={C,end:C,at:endPort,dir:s=>previous(s)?.out||X,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const P=endPort(C),sampleNormal=unit(sub(H,D)),sampleAxis=unit(add(D,H));
const optic=unit(add(mul(V,.79),mul(sampleNormal,.6)));
export const spot=(x,y,z=0)=>step(step(step(P,sampleAxis,x*1e-6),V,y*1e-6),sampleNormal,z*1e-6);
const face=step(P,H,.053),collector=step(P,optic,.034),display=step(P,V,.208);
export const SR={X,Y,Z,E,lambda,d,theta,gap,hop,pitch,kb,a,b,slit,crystals,v,h,D,H,V,C,P,mirrors,
  sampleNormal,sampleAxis,optic,face,collector,display};
export const endStages=["srVpu","srDiagnostic","srFront","srMirror","srFocus","srSlot","srSteer","srRelay","srMono","srPairOne","srPairTwo","srBandwidth","srLimit","srVertical","srHorizontal","srHutch","srGrain","srPoint","srIonize","srFluoresce","srCharge","srElements","srRelax","srEu","srTb","srLight","srCollect","srOptics","srScan","srCube","srCorrect","srUnmix","srXray","srOptical","srJoint","srYield","srLine","srClose"];
export const count=25,total=count**2,stepSize=2;
export const site=j=>{
 const row=Math.floor(j/count),col=row%2?count-1-j%count:j%count;
 return {row,col,x:stepSize*(col-12),y:stepSize*(12-row),index:row*count+col};
};
export const throughput=(e,n=4)=>Math.exp(-4*Math.log(2)*(e/2)**2*n);
export const apertureWidth=(x,d)=>clamp(x/d);
const gaussian=(x,c,s)=>Math.exp(-.5*((x-c)/s)**2);
export function truth(x,y){
 // A fabricated grain boundary, mild abundance variation and two regions
 // with changed radiative yield. These are deliberately independent effects.
 const interfaceX=15-.42*y-.016*(y+10)**2;
 const mask=1/(1+Math.exp((x-interfaceX)/1.16))*.98+.012;
 const eu=mask*(.77+.11*Math.cos((x-6)/8)+.03*Math.sin(y/4));
 const tb=mask*(.74+.09*Math.sin((x+y)/11)-.07*Math.sin(y/9));
 const euYield=.86-.54*gaussian(x,-9,5.3)*gaussian(y,4,6.2);
 const tbYield=.67-.26*gaussian(x,2,7)*gaussian(y,-9,5);
 return {eu,tb,euYield,tbYield,mask};
}
export const xLines=[[5.8457,5.8166,6.4564],[6.2728,6.238,6.978]];
export const optLines=[[595,612,650,710],[545,490,585,622]];
export function xBasis(E,j){
 const [a,b,c]=xLines[j];
 return gaussian(E,a,.065)+.127*gaussian(E,b,.065)+.36*gaussian(E,c,.067);
}
export function optBasis(nm,j){
 const [a,b,c,d]=optLines[j];
 return gaussian(nm,a,2.8)+(j?.27:.24)*gaussian(nm,b,3.21)+(j?.14:.15)*gaussian(nm,c,4.26)+(j?.08:.55)*gaussian(nm,d,3.25);
}
export function correctedStep(spectrum,k,t){
 const flat=.97-.082*Math.cos(k*.027);
 const y=(spectrum.raw[k]-spectrum.background[k]*ease(t,0,.333))/spectrum.scale;
 return y/lerp(1,flat,ease(t,.333,.667))/lerp(1,spectrum.monitor,ease(t,.667,1));
}
const sampled=(n,x,h)=>Array.from({length:n},(_,k)=>x+k*h);
export const energy=sampled(167,5.52,.01),wavelength=sampled(139,460,2);
const basis=(axis,fn)=>axis.map(x=>[fn(x,0),fn(x,1)]);
export const xRefs=basis(energy,xBasis),oRefs=basis(wavelength,optBasis);
export function fitChannels(data,refs){
 let aa=0,ab=0,bb=0,ay=0,by=0;
 for(let k=0;k<data.length;k++){
  const [a,b]=refs[k],y=data[k];
  aa+=a*a;bb+=b*b;ab+=a*b;ay+=a*y;by+=b*y;
 }
 const det=aa*bb-ab*ab;
 let a=(ay*bb-ab*by)/det,b=(by*aa-ab*ay)/det;
 if(a<0){a=0;b=by/bb;}if(b<0){b=0;a=ay/aa;}
 return [Math.max(0,a),Math.max(0,b)];
}
export function spectrum(row,col,optical=false){
 const x=(col-12)*stepSize,y=(12-row)*stepSize;
 const {eu,tb,euYield,tbYield}=truth(x,y),bases=optical?oRefs:xRefs;
 const phase=row*7.151+col*3.749,monitor=1+.082*Math.sin(phase);
 const scale=optical?2240:1480,corrected=[],raw=[],background=[];
 for(let j=0;j<bases.length;j++){
  const [a,b]=bases[j],model=optical?a*eu*euYield+b*tb*tbYield:a*eu+b*tb;
  const flat=.97-.082*Math.cos(j*.027),base=17+6*Math.sin(j*.124)+9*j/bases.length;
  const expected=scale*monitor*model*flat+base;
  const k=Math.round(expected+Math.sqrt(expected)*(.69*Math.sin(j*4.68+phase)+.73*Math.cos(j*3.117+phase*.8)));
  raw.push(k);background.push(base);corrected.push((k-base)/(scale*monitor*flat));
 }
 return {raw,background,corrected,scale,monitor,weights:fitChannels(corrected,bases)};
}
export function pixel(row,col){
 const x=spectrum(row,col),o=spectrum(row,col,true);
 const [eu,tb]=x.weights,[euLight,tbLight]=o.weights;
 const valid=eu>.145&&tb>.145;
 return {row,col,eu,tb,euLight,tbLight,valid,euRatio:valid?euLight/eu:null,tbRatio:valid?tbLight/tb:null};
}
let grid;
export function reconstruct(){
 if(!grid)grid=Array.from({length:total},(_,j)=>pixel(Math.floor(j/count),j%count));
 return grid;
}
export const readIndex=(row,col)=>reconstruct()[row*count+col];
export const channelKeys=['eu','tb','euLight','tbLight','euRatio','tbRatio'];
export function rgb(q,i){
 const v=x=>clamp(x??0);
 if(i===34||i===37)return [v(q.euLight*1.48),v(q.tbLight*1.78),.081];
 if(i===32)return [v(q.eu),.18,v(q.tb)];
 if(i===33)return [v(q.euLight*1.4),v(q.tbLight*1.78),.04];
 if(i===35||i===36)return q.valid?[1-v(q.euRatio),v(q.euRatio),.29]:[.09,.16,.21];
 return [v(q.eu),v(q.tbLight),.25];
}
export const joint=(q,t)=>mix(rgb(q,32),rgb(q,33),t);
const groove=1e6/600;
export const grate=step(P,optic,.117);
const beta0=Math.asin(590/groove),axis=angle(mul(optic,-1),sampleAxis,beta0),disp=angle(sampleAxis,optic,beta0);
const sensor=step(grate,axis,.069);
export function disperser(nm){
 const beta=Math.asin(nm/groove),x=.069*Math.tan(beta-beta0);
 return {nm,beta,x,p:step(sensor,disp,x),d:angle(mul(optic,-1),sampleAxis,beta)};
}
Object.assign(SR,{groove,grate,beta0,axis,disp,sensor});
const up=unit([-.26,.79,1]),side=unit([-.15,.31,1]),over=unit([-.05,.99,.08]),corner=unit([.47,.69,.34]),
 rim=unit([.57,.49,1]),near=unit([-.01,.067,1]),head=unit([-.81,.36,.44]),front=sampleNormal,
 frame=unit(add(mul(front,.76),mul(V,.67))),optLook=unit(cross(sampleAxis,optic)),reverse=unit(add(mul(D,-.86),mul(V,.72)));
const rails=[
 [4,2.2,up],[14,3.7,side],[23.2,3.52,up],[26.3,1.38,over],[28.5,2.21,over],
 [53.87,.343,over],[54.15,.278,corner],[55.1,1.45,over],[120,12,up],
 [129.79,.43,over],[130,.419,over],[130.19,.306,over],[130.54,.987,corner],
 [133.88,.635,side],[134.34,.583,near],[134.76,.394,corner],[C,.258,frame],
 [C,.000177,frame],[C,.000019,front],[C,.0000085,frame],[face,.086,reverse],
 [face,.032,reverse],[C,.000013,frame],[C,.000009,front],[C,.000009,front],
 [C,.000013,frame],[collector,.106,frame],[grate,.165,optLook],
 [C,.000165,front],[C,.000135,front],[C,.000138,front],[C,.000137,front],
 [C,.000128,front],[C,.000132,front],[C,.000128,front],[C,.00013,front],
 [C,.000129,front],[C,.00014,front],[C,.000167,front]
];
const vias={
 0:[[.39,7,6.4]],1:[[.37,17.7,1.6],[.77,21,4.33]],2:[[.26,23.9,.648],[.71,25.51,2.49]],
 3:[[.52,a.s,1.27]],4:[[.20,30,6.6],[.48,46,9],[.69,53.66,.971],[.87,53.92,.428]],5:[[.49,54,.16]],
 6:[[.43,54.3,.771,over]],7:[[.21,68,12],[.51,87,10.5],[.83,109,15]],
 8:[[.29,125,7],[.66,129,1.38]],9:[[.36,crystals[0].s,.136],[.68,crystals[1].s,.139]],
 10:[[.32,crystals[2].s,.152],[.69,crystals[3].s,.147]],
 11:[[.48,130.35,.721]],12:[[.38,131.79,2.88],[.69,133.54,.359]],
 13:[[.54,v.s,.449,side]],14:[[.44,h.s,.409,over]],
 15:[[.42,C-.091,.675,head],[.77,C,.38,frame]],
 16:[[.22,C,.009,frame],[.54,C,.000286,frame]],
 17:[[.46,C,.000064,front]],
 19:[[.32,C,.000009,front],[.5,C,.000206,frame],[.72,step(P,H,.021),.109,reverse]],
 20:[[.51,face,.046,unit(sub(mul(D,-.173),H))]],21:[[.26,step(P,H,.023),.123,head],[.58,step(P,H,.019),.099,head],[.86,C,.000017,frame]],
 25:[[.15,C,.000179,front],[.42,step(P,optic,.013),.069,head],[.77,step(P,optic,.017),.067,head]],
 26:[[.26,step(P,optic,.053),.157,frame],[.61,step(P,optic,.097),.119,optLook]],
 27:[[.21,sensor,.081,optLook],[.64,mix(grate,sensor,.53),.117,optLook],[.75,collector,.242,frame],[.89,C,.00147,front]],
 37:[[.42,C,.000131,frame]]
};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:P,distance:.000167,direction:front};
const curve=(i,f)=>{
 const A=rails[i],B=rails[i+1],keys=[[0,...A],...(vias[i]||[]),[1,...B]];
 const cam=pose(f,keys.map(([w,x,d,u])=>[w,Array.isArray(x)?x:i<=15?[x,0,0]:P,Math.log(d),u||unit(mix(A[2],B[2],w))]));
 const s=i<=15?cam.focus[0]:C;
 return {s,focus:i<=15?endPort(s):cam.focus,direction:cam.direction,distance:Math.exp(cam.distance)};
};
const panels=new Map();
export function dataAt(row,col){
 const key=row*count+col;
 if(!panels.has(key))panels.set(key,{xr:spectrum(row,col),op:spectrum(row,col,true),data:readIndex(row,col)});
 return panels.get(key);
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);
 const t=ease(f),cam=curve(i,f);
 const j=i<28?312:i===28?Math.min(624,Math.floor(f*625)):i===36?250+Math.round(t*24):258;
 const mismatch=i===11?2*Math.sin(TAU*t):0,transmission=throughput(mismatch);
 const blend=i===34?Math.cos(Math.PI*t)**2:i===32?0:1;
 const bins=i===21?2+Math.floor(165*t):167;
 const {row,col,x,y}=site(j),record=dataAt(row,col);
 const nm=i===24?545:i===27?490+t*220:595;
 const opticFit=i===31&&t>=.5,k=Math.round(166*t);
 return {stage,i,f,t,...cam,point:cam.focus,row,col,x,y,j,...record,rx:x,ry:y,nm,blend,bins,mismatch,transmission,k,opticFit};
}
