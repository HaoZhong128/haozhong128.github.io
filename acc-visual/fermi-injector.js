// Design lengths are in metres. The FERMI double compression optics is
// one 1.32 GeV example. This schematic does not prescribe the FEL settings.
import {openLine} from './facility-orbits.js';
import {clamp,lerp,smooth,fraction,unit} from './fermi-time.js';
const pi=Math.PI,tau=2*pi,rad=pi/180;
export const ids=['cathode','gun','solenoid','l0','heater','spread','chirp','xband','bc1','l2','l3','bc2','sled','k15','diagnose'];
const ease=(x,a,b)=>smooth(fraction(x,a,b));
// Rectangular effective lengths and fixed projected drifts. A larger
// momentum reduces sin(theta), hence shortens this constant-field orbit.
export function arcFor({theta,l,d,D},delta){
 const t=Math.asin(Math.sin(theta)/(1+delta));
 return 4*l*t/Math.sin(t)+2*d/Math.cos(t)+D;
}
const derivative=({theta:t,l,d})=>-4*l*(1/Math.cos(t)-t/Math.sin(t))-2*d*Math.tan(t)**2/Math.cos(t);
const bends=[],chicanes=[];
let extra=0;
function chicane(id,x,l,d,D,R56,ratio){
 const a=x+extra;
 let theta=3.5*rad;
 if(R56){
  let lo=.03,hi=.12;
  for(let j=0;j<48;j++){
   theta=(lo+hi)/2;
   if(derivative({theta,l,d})>R56)lo=theta;else hi=theta;
  }
 }else d=(.03-2*l*Math.tan(theta/2))/Math.tan(theta);
 const arc=l*theta/Math.sin(theta),between=d/Math.cos(theta),v=R56?-theta:theta;
 const m=a+arc/2,sep=arc+between,mid=m+sep+.5*(arc+D),b=2*mid-a;
 const list=[[m,arc,v],[m+sep,arc,-v],[2*mid-m-sep,arc,-v],[2*mid-m,arc,v]];
 const q={id,a,b,mid,d,D,l,bends:list,theta,offset:2*l*Math.tan(v/2)+d*Math.tan(v),
  R56,ratio,h:R56?(1/ratio-1)/R56:0};
 bends.push(...list);chicanes.push(q);extra+=b-a-(4*l+2*d+D);
 return q;
}
const heater=chicane('heater',10.88,.126,0,1.02,0,1);
heater.start=heater.mid-.24;heater.end=heater.mid+.24;
const bc1=chicane('bc1',39.2,.5,2,.5,-.041,4);
const bc2=chicane('bc2',95.1,.5,2,.5,-.035,2.5);
export const injectorLine=openLine([0,0,0],0,174+extra,bends);
const L=injectorLine,acc=[];
// Map an axial construction station in a straight into path length.
const station=x=>x+(x>13?heater.b-heater.a-4*heater.l-2*heater.d-heater.D:0)
 +(x>46?bc1.b-bc1.a-6.5:0)+(x>102?bc2.b-bc2.a-6.5:0);
function group(id,starts,lengths,n,first,mode,gradient){
 starts.forEach((x,i)=>{
  const l=lengths[i]||lengths[0],a=station(x);
  acc.push({a,b:a+l,n:n[i]||n[0],id,band:'S',mode,klystron:first+(mode==='BTW'?i:Math.floor(i/2)),gain:gradient*l});
 });
}
group('l0',[1.78,5.83],[3.3],[93],2,'FTW',95/6.6);
// The downstream equivalent curvature of all four L1 sections is cancelled
// with one decelerating fourth-harmonic section between the two pairs.
const sGain=185*16/15;
group('chirp',[15.5,21.1,27.45,33.05],[4.5],[135],3,'FTW',sGain/18);
for(const v of acc.slice(-2))v.klystron=5;
const xBand={a:station(26.1),b:station(26.85),n:73,band:'X',id:'xband',mode:'FTW',klystron:4,gain:-sGain/16};
group('l2',[56,61.4,66.8,72.2],[4.5,4.5,4.5,3.2],[135,135,135,96],6,'FTW',185/16.7);
group('l3',[78.2,85.5],[6.4],[160],8,'BTW',160/12.8);
group('sled',[106.7,114.5,122.3,130.1,137.9],[6.4],[160],10,'BTW',540/32);
group('k15',[148.45,152.35],[3],[84],15,'FTW',25);
const cavities=[...acc,xBand].sort((a,b)=>a.a-b.a),bpm=[158.62,164.71,170.06].map(station);
const quads=[9.68,13.79,14.72,20.55,32.55,38.49,47.62,49.47,51.42,53.18,55.08,61.01,66.35,71.72,76.44,85.07,93.53,102.45,103.7,105.6,113.73,121.53,129.33,137.13,145.04,147.63,156.47,159.94,161.73,166.4,167.93,171.63,172.83].map(station);
export const geometry={acc,cavities,heater,bc1,bc2,xBand,chicanes,quads,bpm};
export function energyAt(s){
 const gun=1.94*ease(s,.002,.028)+3.06*ease(s,.031,.079);
 return gun+cavities.reduce((n,c)=>n+c.gain*fraction(s,c.a,c.b),0);
}
export const compression=(q,v)=>1/(1+v*q.h*q.R56);
export const laserSpread=v=>Math.hypot(2.5,10*v);
export const noiseRatio=v=>Math.exp(-.5*(tau*bc1.R56*laserSpread(v)/285000/3.75e-6)**2);
export function envelope(s,active=true){
 const free=.52+5.6*s;
 const lens=active?Math.max(0,s-.23)**2-Math.max(0,s-.45)**2:0;
 return Math.hypot(free-16.15*lens,.56*s);
}
// Quadratic residual relative to the desired tangent, MeV. The 4th
// harmonic's field amplitude is 1/16 as large, but its curvature is equal.
export function linearize(u,level){
 const p=tau*2.998e9*5e-12*u;
 return sGain*(Math.cos(p)-1)-level*sGain/16*(Math.cos(4*p)-1);
}
const wave=(s,q)=>.5*(ease(s,q.bends[0][0],q.bends[1][0])+ease(s,q.bends[2][0],q.bends[3][0]));
export function deflection(s,u){
 const q=s<bc1.mid+7?bc1:bc2;
 return s>q.a&&s<q.b?-L.at(s)[2]*u*(q===bc1?.092:.072):0;
}
export function field(cell,phase,step){return Math.cos((cell-phase)*step*rad);}
export const backward=f=>1-smooth(f);
// First-order, lossy resonator model. Time is in units of the drive
// pulse length. At t=0.68 the drive flips sign but the cavity field
// remains continuous, so the two fields briefly add at the output.
export function storedField(t){
 const charging=u=>1.35*(1-Math.exp(-u/.35));
 return t<.68?charging(t):(charging(.68)+1.35)*Math.exp((.68-t)/.35)-1.35;
}
export const gain=t=>((t<.68?1:-1)-storedField(t))**2;
export function wiggle(s){
 const p=fraction(s,heater.start,heater.end);
 return .0056*Math.sin(24*pi*p)*smooth(Math.min(p,1-p)*24);
}
export const offset=(s,z=0,y=0)=>{
 const d=L.dir(s),p=L.at(s);
 return [p[0]-d[2]*z,p[1]+y,p[2]+d[0]*z];
};
// u is arrival coordinate from -1 (early) to +1 (late). Show the
// chicanes' time ordering and horizontal dispersion at separate scales.
export function particle(s,u,y=0,z=0){
 const t=s.s-u*s.half;
 return offset(t,z+deflection(t,u)+wiggle(t)+deflectionBPM(t),y);
}
function deflectionBPM(s){return .009*ease(s,bpm[0]-.9,bpm[0]-.29)*(1-ease(s,bpm[0]+.32,bpm[1]-.8));}
const h=heater,first=acc[0],b1=bc1,b2=bc2,last=acc.at(-1);
// Keys: normalized time, bunch, look-ahead in m, viewing distance,
// upward tilt and azimuthal bias from the side. Neighbouring shots share
// the same camera endpoint even on an exact seek to a chapter boundary.
const keys=[
 [[0,0,.023,.236,.49,.26],[.4,0,.012,.126,.45,.32],[.49,0,.011,.111,.44,.33],[.8,.0012,.009,.088,.41,.36],[1,.004,.014,.114,.53,.18]],
 [[.34,.023,.009,.148,.55,.13],[.69,.054,0,.185,.54,.18],[1,.108,.034,.437,.62,.18]],
 [[.35,.323,.028,.624,.68,.22],[.7,.691,.103,1.22,.72,.17],[1,first.a,.14,.74,.57,-.14]],
 [[.24,first.a+.32,.024,.34,.53,-.13],[.45,first.a+1.22,.13,1.48,.68,-.1],[.72,5.65,.27,4.18,.79,.14],[1,9.85,.27,3.17,.95,.22]],
 [[.15,h.a,.24,2.65,2.62,.17],[.4,h.start,.071,.93,2.94,.07],[.62,h.mid,.011,.376,2.65,.025],[1,h.end,-.023,.64,2.8,.12]],
 [[.33,h.b,-.15,2.67,2.26,.11],[.76,h.b+.33,-.37,2.96,2.03,.18],[1,acc[2].a,.27,2.12,.74,.1]],
 [[.32,16.42,.137,.68,.58,.02],[.65,20.3,.22,3.63,.72,.22],[1,xBand.a,.053,.566,.71,.15]],
 [[.21,xBand.a+.183,.012,.209,.58,.09],[.42,xBand.b,-.083,.82,.74,.03],[.65,30.11,.23,4.62,.84,.12],[1,b1.a,.27,3.67,2.01,.13]],
 [[.19,b1.bends[0][0],.37,2.71,3.64,.034],[.42,b1.bends[1][0],.16,3.36,4.3,.08],[.57,b1.mid,0,1.86,3.7,.19],[.77,b1.bends[2][0],-.05,2.52,3.2,.15],[1,b1.b,-.31,3.86,3.2,.23]],
 [[.22,52.53,.46,8.84,1.2,.24],[.44,57.36,.15,1.3,.64,.18],[.75,68.5,.12,5.88,.72,.18],[1,acc[10].a,.19,3,.71,-.09]],
 [[.29,acc[10].a+1.57,.26,2.63,.67,-.17],[.68,85.36,.15,7.75,.88,.2],[1,b2.a,.3,4.23,1.64,.13]],
 [[.25,b2.bends[0][0],.3,3.08,3.1,.09],[.5,b2.mid,0,2.2,3.8,.03],[.79,b2.bends[3][0],-.17,3.13,3.2,.09],[1,b2.b,-.23,3.5,2.38,.19]],
 [[.19,acc[12].b-.91,.48,2.96,1.49,.04],[.52,acc[12].b-.41,.19,1.92,1.51,.16],[.79,125.6,.35,12.73,.95,.25],[1,acc[17].a,.35,4.21,1.17,.13]],
 [[.29,acc[17].a+.25,.18,2.54,1.55,.22],[.5,acc[17].a+.97,.035,.489,.58,.08],[.75,last.a+.3,.14,2.08,.8,.16],[1,last.b,-.24,3.15,.74,.1]],
 [[.26,bpm[0],0,1.06,.77,-.08],[.48,bpm[0]+.014,.012,.441,.54,-.09],[.74,bpm[1],0,2.28,.78,.07],[1,L.C,-.24,5.85,1.16,.17]]
];
function sample(i,f){
 const list=keys[i];let a=i?keys[i-1].at(-1):list[0];
 if(i)a=[0,...a.slice(1)];
 for(const b of list){
  if(b[0]&&f<=b[0]){
   const t=smooth(fraction(f,a[0],b[0]));
   return b.slice(1).map((u,k)=>lerp(a[k+1],u,t));
  }
  a=b;
 }
 return a.slice(1);
}
export function injectorState(stage,time){
 const i=ids.indexOf(stage);if(i<0)return null;
 const f=clamp(time),[s,look,distance,tilt,bias]=sample(i,f);
 const c1=wave(s,b1),c2=wave(s,b2),rf=cavities.find(v=>s>=v.a&&s<=v.b);
 const energy=energyAt(s),C=compression(b1,c1)*compression(b2,c2),ps=10/C;
 const modulation=fraction(s,h.start,h.end),mixing=ease(s,h.end,h.b);
 const shape=stage==='cathode'?ease(f,.49,.8):1;
 const half=lerp(.005,.037,ease(s,.008,.17))+.049*ease(s,1,1.7)+.076*ease(s,13.4,15)+.201*ease(s,37,39)-.32*ease(s,46,49)+.39*ease(s,92,95)-.29*ease(s,102,105);
 const phase=rf?(s-rf.a)*rf.n/(rf.b-rf.a):0;
 const arrival=stage==='cathode'?ease(f,.08,.49):1;
 const state={stage,f,s,focus:offset(s+look),direction:unit([bias,tilt,1]),distance,energy,C,current:70*C,ps,
  half:Math.min(half/C,distance*.156,s*.92),phase,rf,c1,c2,modulation,mixing,shape,arrival,
  spread:laserSpread(modulation),damping:noiseRatio(modulation),linear:fraction(s,xBand.a,xBand.b),
  field:envelope(Math.min(s,1.77)),kick:deflectionBPM(s),sledTime:fraction(f,.16,.63)};
 state.point=particle(state,0);
 return state;
}
