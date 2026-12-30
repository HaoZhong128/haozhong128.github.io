// Siam Photon Source · BL2.2. Lengths in metres, photon energies in eV.
import {TAU,rad,unit,sub,add,mul,mix,clamp,ease,lerp,pose} from './siam-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],step=(x,v,d)=>add(x,mul(v,d));
export const dot=(a,b)=>a.reduce((sum,x,j)=>sum+x*b[j],0);
const hc=1239.841984,d=.31356,theta=23.32*rad,p=9.7,q=.685,L=.6;
const D=[Math.cos(2*theta),0,Math.sin(2*theta)],H=[-D[2],0,D[0]];
const tangent=[Math.cos(theta),0,Math.sin(theta)],normal=[-tangent[2],0,tangent[0]];
const O=[0,0,0],M=[p,0,0],C=p+q,end=C+L,P=step(M,D,q),S=step(P,D,L);
const radius=2/(Math.sin(theta)*(1/p+1/q)),pitch=.000025,channels=1024;
export const endPort=s=>s<=p?[s,0,0]:step(M,D,s-p);
export const endWorld=v=>[...v],endDirection=v=>[...v];
export const endPath={C,end,at:endPort,dir:s=>s<p?X:D};
export const screen=x=>step(S,H,x);
export const sample=(x,y,z)=>step(step(step(P,D,x),Y,y),H,z);
export function traceRay(x){
 // The detector fixes an outgoing direction through the sample. The
 // ellipse fixes the sum of the two distances and determines the hit.
 const target=screen(x),out=unit(sub(target,P)),total=p+q;
 const length=(total**2-dot(P,P))/(2*(total-dot(P,out)));
 const pos=step(P,out,-length),incoming=unit(pos),n=unit(sub(out,incoming));
 const angle=.5*Math.acos(clamp(dot(incoming,out),-1,1)),E=hc/(2*d*Math.sin(angle));
 const at=s=>s<p?mix(O,pos,s/p):s<C?mix(pos,P,(s-p)/q):mix(P,target,(s-C)/L);
 return {x,out,length,pos,incoming,n,angle,E,target,at};
}
export const rays=Array.from({length:channels},(_,i)=>traceRay((i-(channels-1)/2)*pitch));
export const select=E=>rays.reduce((i,r,j)=>Math.abs(r.E-E)<Math.abs(rays[i].E-E)?j:i,0);
export const SI={X,Y,Z,D,H,O,M,P,S,p,q,C,L,end,radius,pitch,channels,tangent,normal,d,hc,theta};
export const endStages=["smTangent","smHeat","smMask","smTube","smShutter","smFoil","smPosition","smPrimary","smSecondary","smBender","smCrystal","smColors","smEllipse","smFocus","smCell","smPellet","smHeatUp","smDisorder","smOctahedron","smCore","smAttenuation","smDiverge","smScreen","smDiodes","smRead","smBlank","smLog","smAverage","smPre","smMain","smResolve","smRamp","smCool","smCompare"];
const peak=(E,m,s)=>Math.exp(-.5*((E-m)/s)**2);
export const features=[4968.1,4970.7,4973.4,4978.3,4985.6,4991.8,5001.8];
const shapes=[[.016,.109,.083,.038,.154,.109,.064],[.072,.095,.144,.129,.367,.146,.236],[.057,.089,.096,.098,.177,.398,.153]];
const blur=[[1.2,1.4,1.5,2.3,3.7,3.6,4.3],[.5,.67,.78,1.13,1.94,2.46,2.1],[.54,.71,.81,1.26,2.47,1.81,2.56]];
export function reference(E,j){
 let v=.096+.825/(1+Math.exp(-(E-4981.54)/1.43));
 for(let k=0;k<7;k++)v+=shapes[j][k]*peak(E,features[k],blur[j][k]);
 return v;
}
export const orderedFraction=(T,cool=false)=>cool?1:ease(T,623,673);
export const depth=(E,T,cool=false)=>lerp(reference(E,0),reference(E,1),orderedFraction(T,cool));
const pixels=rays.map(({E,x},j)=>{
 const bases=[0,1,2].map(k=>reference(E,k));
 const flux=20263*Math.exp(-.31*(x/.0128)**2)*(1+.059*Math.sin(.34*E));
 const dark=114+7*Math.cos(j*.12),eff=.92+.047*Math.sin(j*.323);
 return {E,x,dark,flux,eff,bases};
});
export function record(j,T,cool=false,ms=200,n=10){
 const {E,dark,flux,eff,bases}=pixels[j],a=orderedFraction(T,cool),expected=lerp(bases[0],bases[1],a);
 const beam=ms/200*eff*flux,through=beam*Math.exp(-expected);
 const u=1/Math.sqrt(n);
 const I0=Math.round(dark+beam+u*Math.sqrt(beam)*Math.sin(3.817*j+.17*T));
 const I=Math.round(dark+through+u*Math.sqrt(through)*Math.sin(17.19*j+.42*T+1.13));
 const absorbance=Math.log((I0-dark)/Math.max(1,I-dark));
 return {E,dark,beam,through,I0,I,absorbance,expected};
}
export const temperatures=[293,323,373,423,473,523,573,...Array.from({length:15},(_,j)=>583+10*j)];
export function resolve(T,cool=false,ms=200,n=10){
 const data=[];let aa=0,bb=0,ab=0,ad=0,bd=0;
 for(let j=0;j<channels;j++){
  const row=record(j,T,cool,ms,n);data.push(row);
  if(row.E<4964||row.E>5009)continue;
  const [base,r1,r2]=pixels[j].bases,a=r1-base,b=r2-base,v=row.absorbance-base;
  aa+=a*a;bb+=b*b;ab+=a*b;ad+=a*v;bd+=b*v;
 }
 // Least squares on the closed simplex. Test each edge as well as the
 // unconstrained solution in case sensor noise pushes the fit outside.
 const det=aa*bb-ab*ab;
 const candidates=[[clamp(ad/aa),0],[0,clamp(bd/bb)]];
 const edge=clamp((aa-ab-ad+bd)/(aa+bb-2*ab));
 candidates.push([1-edge,edge]);
 const x=(bb*ad-ab*bd)/det,y=(aa*bd-ab*ad)/det;
 if(x>=0&&y>=0&&x+y<=1)candidates.push([x,y]);
 const score=([x,y])=>aa*x*x+bb*y*y+2*ab*x*y-2*ad*x-2*bd*y;
 const [an,ru]=candidates.sort((a,b)=>score(a)-score(b))[0];
 const rms=Math.sqrt(data.reduce((s,p)=>s+(p.expected-p.absorbance)**2,0)/channels);
 return {T,cool,ms,n,data,weights:[1-an-ru,an,ru],rms};
}
const cache=new Map();
export function measure(j=temperatures.length-1,cool=false,ms=200,n=10){
 const key=[j,cool,ms,n].join('-');
 if(!cache.has(key))cache.set(key,resolve(temperatures[j],cool,ms,n));
 return cache.get(key);
}
export const means=(E,weights)=>weights.reduce((s,w,j)=>s+w*reference(E,j),0);
const up=unit([-.26,.79,1]),side=unit([-.14,.26,1]),steep=unit([-.08,.97,.16]),corner=unit([.49,.42,1]),
 rayview=unit(add(mul(H,.81),mul(Y,.78))),zoom=unit(add(mul(H,.82),mul(Y,.17))),
 face=mul(D,-1),rear=unit(add(mul(D,-.69),mul(Y,.68))),atom=unit(add(mul(H,.87),add(mul(D,-.46),mul(Y,.57))));
const rails=[
 [1,2.2,up],[1.65,.92,side],[2.05,.49,corner],[2.49,.73,up],[3.26,.68,side],
 [3.59,.46,corner],[3.86,.47,side],[4.24,.53,corner],[5.75,1.04,side],
 [9.42,.75,steep],[9.61,.49,steep],[p,.283,steep],[p,.274,steep],
 [p+.234,.89,steep],[C,.286,rayview],[C,.094,zoom],[C,.016,atom],
 [C,.096,rayview],[C,.000031,atom],[C,.000016,atom],[C,.000012,atom],
 [C+.051,.207,rayview],[end-.042,.192,rayview],[end,.056,face],[end,.000455,face],
 [end,.055,face],[end,.049,face],[end,.051,face],[end,.051,face],
 [end,.024,face],[end,.026,face],[end,.058,face],[end,.057,face],
 [end,.057,face],[end,.075,face]
];
const vias={
 0:[[.52,1.43,1.31]],1:[[.42,1.82,.27]],2:[[.41,2.2,.221,steep]],
 3:[[.43,2.88,.431]],4:[[.48,3.47,.269]],5:[[.54,3.73,.194]],6:[[.54,4.07,.252]],
 7:[[.39,4.93,1.45],[.73,5.3,.327]],8:[[.32,7.68,3.49],[.71,8.9,.253,steep]],
 9:[[.45,p-.011,.731]],12:[[.51,p,.53,steep]],13:[[.43,p+.482,.891,steep]],
 14:[[.52,C,.113,atom]],15:[[.39,C,.033,rayview]],16:[[.37,C,.063,zoom]],
 17:[[.33,C,.0031,atom],[.72,C,.00017,atom]],19:[[.21,C,.000012,atom]],
 20:[[.24,C,.00035,atom],[.49,C,.012,rayview]],21:[[.46,C+.273,.674,steep]],22:[[.51,end,.103,rear]],
 23:[[.47,end,.006,face]],24:[[.47,end,.006,face]]
};
export const endEntry={focus:endPort(1),direction:up,distance:2.2};
export const endEnd={focus:S,direction:face,distance:.075};
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1],keys=[[0,...A],...(vias[i]||[]),[1,...B]];
 const cam=pose(f,keys.map(([w,s,d,v])=>[w,[s,0,0],Math.log(d),v||unit(mix(A[2],B[2],w))]));
 const s=cam.focus[0],distance=Math.exp(cam.distance),focus=endPort(s);
 const last=temperatures.length-1;
 const frame=i<16?0:i===16?Math.round(11*t):i===17?11:i===18?11+Math.round(5*t):
  i===31?Math.round(last*t):i===32?Math.round(last*(1-t)):i===33?0:16;
 const cool=i>=32,ms=i===27&&f<.33?25:200,n=i===27&&f<.66?1:10;
 const result=measure(frame,cool,ms,n),temp=result.T;
 const channel=i===25?Math.round((1-t)*(channels-1)):i===11||i===24||i===26?Math.round(t*(channels-1)):i===19?select(features[1]):i===28?select(4965+10*t):i===29?select(4979+28*t):select(4985.6);
 const data=result.data[channel],ratio=(data.I-data.dark)/(data.I0-data.dark);
 return {i,stage,f,t,focus,ratio,point:focus,distance,direction:cam.direction,s,temp,frame,cool,result,ms,n,channel,
  data,crystalline:orderedFraction(temp,cool)};
}

