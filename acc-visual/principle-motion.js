// Apparatus coordinates and display seconds shared by 3D, 2D and event seeks.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const RF_MOTION={speed:.68,halfLength:1.2};
export const rfPosition=(r,t)=>(t-r.arrivalTime)*RF_MOTION.speed;
export const INJECTION_MOTION={speed:.58,halfLength:.55,target:4.8};
export const injectionArrival=r=>12+.7*r.params.timingNs;
export const injectionPosition=(r,t)=>(t-injectionArrival(r))*INJECTION_MOTION.speed;
export const injectionPoint=(x,residual,timing)=>[x,x<0?-x*.21:x*residual*.45,x<0?0:timing*Math.min(x/INJECTION_MOTION.target,1)*1.05];
export function bunchMotion(t){const center=-6+t*.5;return {center,fraction:clamp((t-4)/16,0,1)};}
export function undulatorMotion(r,t){
 const length=r.periods*r.params.period*.024,period=length/r.periods,x=-6+t*.5;
 const displacement=Math.abs(x)<=length/2?r.amplitudeUm*Math.sin((x+length/2)/period*2*Math.PI):0;
 return {x,length,period,displacement};
}
