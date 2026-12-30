import {add,sub,unit,mul,TAU,clamp,rad} from './ssrl-time.js';
const {cos,sin}=Math;
const axis=(yaw,tilt,[x,y,z])=>{
 const u=x*cos(tilt)-y*sin(tilt);
 return [u*cos(yaw)-z*sin(yaw),x*sin(tilt)+y*cos(tilt),u*sin(yaw)+z*cos(yaw)];
};
const advance=(p,d,y,t,a=0,b=0)=>{
 const avg=(x,w,f)=>f(x+.5*w)*(w?sin(.5*w)/(.5*w):1);
 return add(p,mul([.5*(avg(y+t,a+b,cos)+avg(y-t,a-b,cos)),avg(t,b,sin),.5*(avg(y+t,a+b,sin)+avg(y-t,a-b,sin))],d));
};
// Angles in the drawing turn from +x to +z. Bends are circular in either
// the local vertical or the horizontal plane. All points on a drift use
// the same local tangent used by the neighbouring element.
function orbit(C,start,angle,bends=[],loop=false){
 let x=0,p=[0,0,0],w=angle,h=0;
 const parts=[],mag=[];
 function append(b,name='',dg=0,plane='H'){
  const L=b-x;if(L<1e-9)return;
  const a=plane==='V'?0:dg,d=plane==='V'?dg:typeof plane==='number'?plane*rad:0;
  const r={a:x,b,L,s:(x+b)/2,name,plane,start:p,yaw:w,pitch:h,turn:dg,dw:a,dh:d};
  parts.push(r);if(name)mag.push(r);
  p=advance(p,L,w,h,a,d);w+=a;h+=d;x=b;
 }
 for(const [name,s,L,deg,plane]of bends){append(s-L/2);append(s+L/2,name,deg*rad,plane)}
 append(C);
 const local=s=>loop?((s%C)+C)%C:s;
 function frame(s){
  s=local(s);
  const j=parts.find(m=>m.b>=s)||parts.at(-1),r=clamp((s-j.a)/j.L),a=j.dw*r,b=j.dh*r;
  const pos=advance(j.start,s-j.a,j.yaw,j.pitch,a,b);
  return {pos:add(pos,start),w:j.yaw+a,h:j.pitch+b};
 }
 const vec=(s,v)=>{const r=frame(s);return axis(r.w,r.h,v)};
 return {parts,C,start,mag,at:s=>frame(s).pos,heading:s=>frame(s).w,tilt:s=>frame(s).h,
  dir:s=>vec(s,[1,0,0]),axis:vec,local:(s,z=0,y=0)=>add(frame(s).pos,vec(s,[0,y,z]))};
}
const backward=(C,end,angle,bends)=>{
 const r=orbit(C,[0,0,0],angle,bends);return orbit(C,sub(end,r.at(C)),angle,bends);
};
export const layout={C:234.137*4/7,h:160,br:476.315*70/93,rfSR:476.315,period:1/2.856,phase:2.856};
const ds=layout.C/40;
layout.inS=2*ds+1.43;layout.rf=20.5*ds;
const idx=Array.from({length:40},(_,k)=>k);
export const synQ=idx.map(k=>[k*ds,k%2?.29:.355,k%2?'QD':'QF']);
export const synB=idx.filter(k=>![0,2,17,19].includes(k%20)).map(k=>(k+.5)*ds);
export const synS=idx.filter(k=>k%20>3&&k%20<16).map(k=>[k*ds+.34,k%2?-1:1]);
export const synBPM=idx.map(k=>(k*ds+layout.C-.345)%layout.C);
export const injS=2*ds+2.51,kickS=37.51*ds,exitS=39*ds+.491;
export const Lq=[1.816,3.257,3.684,5.234,6.993,9.226],
 Lcorr=[1.124,1.334,2.4,2.713,4.276,7.482,8.941,11.225],
 Lbpm=[1.575,2.986,4.118,7.932,8.566,10.718];
export const h0=0,hLimit=42.57;
export const Hq=[4.364,10.36,15.168,21.211,24.875,27.148,28.933,32.478,33.298],
 Hcorrect=[5.351,8.394,14.661,21.989,23.878,26.242,30.983,35.554],
 Hbpm=[2.153,4.902,9.868,13.992,20.73,24.371,28.384,36.961,39.44];
const lambda=8.792,dl=1.17;
const hAngles=(e=.1)=>[['EJS',.714,1.428,e,'V'],['B1V',3.187,1.16,-.9,'V'],['B2HV',7.766,2.038,-11.25,.9-e],
 ['B3',12.028,2.32,-11.25],['B4',16.893,2.32,-11.25],['B5',19.384,2.32,-11.25],['B6',22.57,2.32,-11.25],
 ['B7H',31.533,1.02,8.792],['B8V',34.53,1.02,-lambda,'V'],['B9V',hLimit-.5*dl,dl,lambda,'V']];
const psi=-hAngles().reduce((a,m)=>a+(m[4]==='V'?0:m[3]*rad),0);
let lo=0,hi=30;for(let i=0;i<53;i++){
 const p=(lo+hi)*.5;
 if(orbit(hLimit,[0,0,0],psi,hAngles(p)).at(hLimit)[1]>0)hi=p;else lo=p;
}
export const feedTR=backward(hLimit,[0,0,.0205],psi,hAngles(hi));
const brYaw=psi,ex=.022;
const arc=synB.map((x,j)=>['BD'+(j+1),x,2.322,-11.25]);
const br0=orbit(layout.C,[0,0,0],brYaw,arc,true);
export const feedBooster=orbit(layout.C,sub(feedTR.at(0),br0.local(exitS,ex)),brYaw,arc,true);
export const center=mul(add(feedBooster.at(0),feedBooster.at(layout.C/2)),.5);
export const injX=x=>-Math.min(0,x-injS)*Math.tan(.042);
const lbtAngle=feedBooster.heading(layout.inS)-.042;
const lb=[['B1',.536,.463,41.569],['B2',5.956,.472,-57.755],['B3',9.814,.439,-23.337],['SI',12.607,.926,12.25]];
const linacAngle=lbtAngle-lb.reduce((a,m)=>a+m[3]*rad,0);
export const feedLBT=backward(13.070,feedBooster.local(layout.inS,injX(layout.inS)),linacAngle,lb);

// Ideal gradient alpha magnet. du/ds = sin(theta), dtheta/ds = u
// in normalised coordinates, where u is penetration. The two constants
// below close the integrated trace at its entrance for 192 arc slices.
const norm=4.642136334647956,step=norm/192,alphaLength=.446;
const scale=alphaLength/norm;
export const gun={gap:.079,alpha:.592,exit:.592+alphaLength,chop:1.351,slit:1.888,
 c1:2.516,c2:5.955,c3:9.399,len:3.048,end:12.447};
let theta=.860228033546039,u=0;
const alphaSlices=Array.from({length:192},(_,j)=>{
 let w=step*(u+step*sin(theta)*.5);
 for(let i=0;i<4;i++)w=step*(u+step*sin(theta+w*.25)*.5);
 u+=step*sin(w/2)/(w/2)*sin(theta+w/2);theta+=w;
 return ['α',gun.alpha+(j+.5)*step*scale,step*scale,w/rad];
});
export const feedLine=backward(12.956,feedLBT.at(0),linacAngle-alphaSlices.reduce((a,m)=>a+m[3]*rad,0),alphaSlices);
export const gunPort=feedLine.at(0);
export const alphaAt=(u,d=0)=>{
 const o=feedLine.at(gun.alpha);
 return add(o,mul(sub(feedLine.at(gun.alpha+clamp(u)*alphaLength),o),Math.sqrt(1+d)));
};
export const feedDump=orbit(4.279,feedLBT.at(.30),linacAngle);
export const feedEnd={focus:[0,0,.0205],distance:.20,direction:unit([-.24,1,.52])};
