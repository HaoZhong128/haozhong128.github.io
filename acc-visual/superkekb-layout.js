// KEK SuperKEKB brochure and Ohnishi et al., PASJ 12 (2015), Fig. 2.
// Schematic coordinates, not a survey. Tsukuba and Fuji are opposite straights;
// the Fuji crossing is vertically separated and is NOT a second collision point.
const TAU=2*Math.PI,wrap=u=>((u%1)+1)%1;
export const RING_LENGTH=2*(96+86)-8*30+TAU*30;
export const IP=[0,0,-43],INJECTION_U={electron:.5+13.2/RING_LENGTH,positron:.5-13.2/RING_LENGTH};

const segments=[['line',[0,-43],[18,-43],18],['arc',[18,-13],-Math.PI/2,Math.PI/2*30],['line',[48,-13],[48,13],26],['arc',[18,13],0,Math.PI/2*30],['line',[18,43],[-18,43],36],['arc',[-18,13],Math.PI/2,Math.PI/2*30],['line',[-48,13],[-48,-13],26],['arc',[-18,-13],Math.PI,Math.PI/2*30],['line',[-18,-43],[0,-43],18]];
function center(u){let d=wrap(u)*RING_LENGTH;for(const s of segments){if(d<=s[3]+1e-8){if(s[0]==='line'){const f=d/s[3];return [s[1][0]+(s[2][0]-s[1][0])*f,0,s[1][1]+(s[2][1]-s[1][1])*f];}const a=s[2]+d/30;return [s[1][0]+30*Math.cos(a),0,s[1][1]+30*Math.sin(a)];}d-=s[3];}return [...IP];}
export const sample=(fn,n=128)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x));
export const mix=(a,b,t)=>a.map((x,j)=>x+(b[j]-x)*t),add=(p,t,r=1)=>p.map((v,i)=>v+t[i]*r);
export const direction=(a,b)=>{const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d)||1;return d.map(x=>x/l);};
export const pathTangent=(fn,t)=>direction(fn(sat(t-.00001)),fn(sat(t+.00001)));
export const normal=t=>direction([0,0,0],[-t[2],0,t[0]]);
export const sign=q=>q==='electron'?1:-1;
export function mainRingPoint(q,u){
 u=wrap(u);const p=center(u),n=normal(direction(center(u-.00001),center(u+.00001)));
 const s=RING_LENGTH*Math.min(u,1-u),f=Math.abs(s-RING_LENGTH/2);
 const d0=18*Math.tan(.0415); let d=Math.min(1.3,s*Math.tan(.0415));
 if(s>18&&s<45)d=d0+(1.3-d0)*Math.sin(Math.PI*(s-18)/54);
 if(f<9){d*=Math.sin(Math.PI*f/18);const cross=(1+Math.cos(Math.PI*f/9))/2;p[2]-=2.35*cross;if(sign(q)>0)p[1]=1.65*cross;}
 // Short chicane in the LER at Nikko (TDR §4.4), zero offset and slope at both ends.
 if(q==='positron'&&Math.abs(u-.775)<.009)d+=.47*Math.cos((u-.775)/.009*Math.PI/2)**2;
 return add(p,n,-Math.sign(.5-u)*sign(q)*d);
}
export const mainRingTangent=(q,u)=>direction(mainRingPoint(q,u-sign(q)*1e-6),mainRingPoint(q,u+sign(q)*1e-6));
export const ringAt=(q,s)=>mainRingPoint(q,INJECTION_U[q]+sign(q)*s/RING_LENGTH);
// Horizontal betatron injection. Offsets are enlarged and not engineering clearances.
export function injectionPoint(q,s,z=0){const p=ringAt(q,s);p[2]-=z;return p;}
export function bumpAt(s){return Math.abs(s)<3.32?.294*Math.cos(s/3.32*Math.PI/2)**2:0;}
export const incomingOffset=.515;
export function injectedAt(q,s){return injectionPoint(q,s,bumpAt(s)+(incomingOffset-bumpAt(0))*Math.cos(s*.82)*Math.exp(-Math.max(0,s-1)*.105));}
// BT1/2 topology from N. Iida et al., eeFACT 2025, Fig. 1. Bend totals are
// constrained to 260° / 374°. Individual lengths, slopes and angles are schematic.
const DEG=Math.PI/180,tangent=a=>[Math.cos(a*DEG),0,Math.sin(a*DEG)];
const axis=tangent(-136),side=tangent(-46),scale=.58;
function transferBends(e){
 let heading=-136,s=0,p=[0,0,0];const arcs=[],parts=[];
 function append(length,point){parts.push({s,length,point});s+=length;p=point(1);}
 function drift(l){const a=heading,o=p;append(l*scale,u=>add(o,tangent(a),l*scale*u));}
 function arc(a,r){
  const A=heading,B=a-136,R=r*scale*Math.sign(B-A),o=add(p,tangent(A+90),R),length=R*(B-A)*DEG;
  arcs.push({i:arcs.length,a:A,b:B,s,length});append(length,u=>add(o,tangent(A+(B-A)*u+90),-R));heading=B;
 }
 arc(23,4);drift(13.5);arc(-72,3.5);drift(4);arc(e?-33:-20,2.7);drift(e?3.5:1.6);arc(e?-90:-160,e?4.3:2.35);
 const endAngle=(e?-44:-224)-136,dy=-6.8*scale-p[2]-4*scale*Math.sign(endAngle-heading)*(tangent(heading+90)[2]-tangent(endAngle+90)[2]);
 drift(dy/tangent(heading)[2]/scale);arc(e?-44:-224,4);
 return {arcs,parts,p,s};
}
const hb=transferBends(true),lb=transferBends(false),origin=[-(hb.p[0]+lb.p[0])/2,0,41.7-hb.p[2]];
function finish(q,d){
 const extra=13.2+sign(q)*(origin[0]+d.p[0]),length=d.s+extra;
 d.parts.push({s:d.s,length:extra,point:u=>add(d.p,[-sign(q),0,0],extra*u)});
 const at=u=>{const x=sat(u)*length,part=d.parts.find(y=>y.s+y.length>=x-1e-9)||d.parts.at(-1);
 const p=add(origin,part.point(sat((x-part.s)/part.length)));
 p[1]-=(q==='electron'?3.25:1.52)*ease(x/2.9)*ease((d.s+5.5-x)/5);
 p[2]-=incomingOffset*ease((x-d.s+2)/3.5)*(1-ease((x-length+.93)/.93));
 return p;};
 return {at,arcs:d.arcs,length,extra};
}
export const BT={electron:finish('electron',hb),positron:finish('positron',lb)};
export const transferPoint=(q,t)=>BT[q].at(t);
export function incomingPoint(q,t){const p=transferPoint(q,t);p[2]-=incomingOffset*ease((BT[q].length*(sat(t)-1)+.93)/.93);return p;}
export const linac=(x,y=0,z=0)=>add(add(add(origin,axis,x),side,z),[0,y,0]);
export function injectorPoint(t){
 t=sat(t);
 if(t<.22)return linac(-58-26*t/.22,0,-7);
 if(t<.38){const a=Math.PI*(t-.22)/.16;return linac(-84-3.5*Math.sin(a),0,-3.5-3.5*Math.cos(a));}
 return linac((t-1)*84/.62);
}
export function hotGunPoint(t){return add(injectorPoint(.017+.09*sat(t)),[0,1,0],2.2*(1-ease((t-.12)/.86)));}
export function driverPoint(t){
 const p=injectorPoint(t);return add(p,[0,1,0],.36*ease((t-.472)/.038));
}
export const DR_L=18+8*Math.PI;
// Racetrack. On either straight, extraction and injection tangent into RTL and LTR.
// Legacy topology coordinate reserves 0 and 1/2 for the two interfaces.
export function dampingPoint(u){return drAt(u+9/(2*DR_L)*(1-Math.cos(TAU*u)));}
export function drAt(u){
 let s=wrap(u)*DR_L;
 if(s<=9)return linac(-33,0,-11-s);s-=9;
 if(s<=4*Math.PI)return linac(-37+4*Math.cos(s/4),0,-20-4*Math.sin(s/4));s-=4*Math.PI;
 if(s<=9)return linac(-41,0,-20+s);s-=9;
 return linac(-37-4*Math.cos(s/4),0,-11+4*Math.sin(s/4));
}
const bez=(p,t)=>{const [a,b,c,d]=p,u=1-t;return a.map((x,i)=>x*u**3+3*b[i]*u*u*t+3*c[i]*t*t*u+d[i]*t**3);};
export function drBranchPoint(which,t){
 t=sat(t);const r=which==='in',start=84*(r?-.35:-.22)/.62;
 const a=r?[[start,0],[start+4,0],[-43,-3.5],[-39,-3.5]]:[[-41,-11],[-41,-6.2],[-39.7,-2.75],[-35,-2.75]];
 const b=r?[[-39,-3.5],[-34,-3.5],[-33,-6.2],[-33,-11]]:[[-35,-2.75],[-31.2,-2.75],[start-3,0],[start,0]];
 const [x,z]=t<=.5?bez(a,t*2):bez(b,t*2-1);
 return linac(x,(r?.79:-.79)*Math.sin(Math.PI*t)**2,z);
}
