import {clamp,lerp,unit} from './maxiv-time.js';

// NanoMAX local x runs along the source tangent, y is up, +z to the
// observer's right when facing downstream. Station labels are axial metres.
const energy=10,lambda=1.239841984/energy,d=.31356,theta=Math.asin(lambda/(2*d));
const m1=25.2,m2=25.8,c1=28,c2=28+.010/Math.tan(2*theta);
const ssa=51,vertical=85.30,horizontal=85.42,sample=85.50,detector=92.60;
const z1=(m2-m1)*Math.tan(.0054),z0=z1+.010;
export const beamSize=keV=>1.239841984/keV/(2*.0013125);
function mirror(key,x,L,sign){
 const f=sample-x,target=sign*f*Math.tan(.007);
 return {key,x,L,f,target,sign,acceptance:.0035*L,sum:x-ssa+Math.hypot(f,target)};
}
const kb=[mirror('VFM',vertical,.150,-1),mirror('HFM',horizontal,.060,1)];
export const NANO={energy,lambda,d,theta,m1,m2,c1,c2,ssa,vertical,horizontal,sample,detector,kb,z1,z0,
 spot:47.2,distance:7.1,NA:.0013125};
// Common-centre instrument layout. Non-surveyed front-end appliances are
// ordered as in Johansson et al., 2021, Fig. 3. The KBs are EH1 (2024).
export const components=[
 ['MA',5.4,'heat'],['XBPM',7.05,'blade'],['XBPM',12.25,'pair'],
 ['MA',14.0,'heat'],['MA',15.2,'heat'],['HA',16.4,'stop'],
 ['S1',17.9,'accept'],['SS1',19.7,'shutter'],['SS1',20.4,'shutter'],
 ['ED',21.15,'wall'],['BC',21.65,'wall'],['FV',22.5,'wall'],
 ['VS1',23.1,'filter'],['MASK',23.76,'filter'],['BC',24.08,'filter'],['FL',24.51,'diamond'],
 ['M1',m1,'first'],['M2',m2,'second'],['VS2',26.7,'parallel'],
 ['Si1',c1,'bragg'],['Si2',c2,'fixed'],['VS3',30,'clean'],
 ['BC',31.7,'clean'],['NBPM',50.3,'image'],['SSA',ssa,'slit'],
 ['FS',51.42,'coherent'],['SS2',52.07,'coherent'],['SS2',52.59,'coherent'],
 ['DBPM',83.34,'delivery'],['D1',83.69,'delivery'],['AT',84.0,'delivery'],
 ['S2',84.35,'pupil'],['D2',84.71,'pupil'],['KB slit',85.08,'pupil'],
 ['VFM',vertical,'vertical'],['HFM',horizontal,'horizontal'],['Sample',sample,'waist'],
 ['EIGER2',detector,'detector']
].map(([kind,x,key])=>({kind,x,key}));
export function nanoPort(x){
 return [x,Math.max(0,x-vertical)*Math.tan(-.007),
  clamp((x-m1)/(m2-m1))*z1+clamp((x-c1)/(c2-c1))*.010+Math.max(0,x-horizontal)*Math.tan(.007)];
}
function dir(x){
 return unit([1,x>=vertical?-Math.tan(.007):0,x>=horizontal?Math.tan(.007):
   x>=c1&&x<c2?Math.tan(2*theta):x>=m1&&x<m2?Math.tan(.0054):0]);
}
export const nanoPath={at:nanoPort,dir,C:detector};
// Two cylindrical elliptic sections, one in each transverse plane.
// Newton's method enforces equal path from the SSA to the focal plane.
export function ellipseHit(m,r){
 const x=m.x+r*m.L/2;
 let y=(x-m.x)*m.sign*Math.tan(.0035),slope;
 for(let i=0;i<7;i++){
  const a=Math.hypot(x-ssa,y),b=Math.hypot(sample-x,m.target-y);
  const dy=y/a+(y-m.target)/b,dx=(x-ssa)/a+(x-sample)/b;
  slope=-dx/dy;y-=(a+b-m.sum)/dy;
 }
 return {x,y,slope};
}
const bundle=new Map();
function component(x,m,r){
 const key=m.key+':'+r;
 let h=bundle.get(key);if(!h){h=ellipseHit(m,r);if(bundle.size<1000)bundle.set(key,h);}
 return x<=h.x?h.y*(x-ssa)/(h.x-ssa):lerp(h.y,m.target,(x-h.x)/(sample-h.x));
}
export function crossRay(x,verticalRay,horizontalRay){
 return [x,component(x,kb[0],verticalRay),z0+component(x,kb[1],horizontalRay)];
}
export function preRay(x,v,h){
 const p=nanoPort(x);
 // First-order sagittal and meridional focus to the secondary aperture.
 p[1]+=v*20e-6*(x<m1?x:m1*(ssa-x)/(ssa-m1));
 p[2]+=h*25e-6*(x<m2?x:m2*(ssa-x)/(ssa-m2));
 return p;
}
