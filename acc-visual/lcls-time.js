export const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,Number(x)||0)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),fraction=(x,a,b)=>clamp((x-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
export const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,m)=>a.map(v=>v*m),mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),unit=a=>mul(a,1/(Math.hypot(...a)||1));
export const rad=Math.PI/180,TAU=2*Math.PI,ease=(x,a=0,b=1)=>smooth(fraction(x,a,b));
export function pose(t,keys){
 let i=1;while(i+1<keys.length&&t>keys[i][0])i++;
 const [a,p,d,u]=keys[i-1],[b,q,r,v]=keys[i],w=ease(t,a,b);
 return {focus:mix(p,q,w),distance:lerp(d,r,w),direction:unit(mix(u,v,w))};
}
export const yaw=(a,[x,y,z])=>[Math.cos(a)*x-Math.sin(a)*z,y,Math.sin(a)*x+Math.cos(a)*z];

