// Dimensions in metres. The 30.9 m LTB includes BIS and BIK. The graphic
// uses enlarged transverse offsets and fitted turns to join the parent plan.
// Actual hardware angles are stated independently in the readout.
import {openLine} from './facility-orbits.js';
import {BO,lin,LTB} from './diamond-track.js';
import {add,mul,sub,unit,clamp,fraction,lerp,smooth} from './diamond-time.js';
const tau=2*Math.PI,ease=(x,a,b)=>smooth(fraction(x,a,b));
const shpb=.405,pbu={a:1.012,b:1.092,n:4,step:120},fbu={a:1.204,b:1.204+16*.095*4/9,n:16,step:160};
const acc=[2.10,9.80].map(a=>({a,b:a+5.2,n:156,step:120}));
const triplet=[7.87,8.53,9.19],solenoids=[.132,...Array.from({length:30},(_,j)=>.224+.091*j)];
const slit=20,otr=20.91,K=15+LTB.C;
const a=.19612451481033102,b=.10658259839783718,k=.047;
const bends=[[17.25,.62,a],[22,.62,b-a],[41.5,.3,k-b],[K-.15,.3,-k]];
const u=BO.dir(0);
export const injectorLine=openLine(lin(0),Math.atan2(u[2],u[0]),K+.35,bends);
const L=injectorLine;
export const geometry={shpb,pbu,fbu,acc,triplet,solenoids,slit,otr,bends,K};
export const side=([x,,z])=>[z,0,-x];
export const point=(s,x=0,y=0)=>add(add(L.at(s),mul(side(L.dir(s)),x)),[0,y,0]);
export const force=(section,cell,phase)=>Math.cos(tau*section.step*(phase-cell)/360);
// Intermediate gains, packet widths and optical strengths are examples.
// A 1 ns FWHM short-pulse input is velocity-modulated before the drift.
export function packetTiming(s){
 const chirp=ease(s,shpb-.045,shpb+.045);
 const width=1000-818*ease(s,shpb+.046,pbu.a)-71*ease(s,pbu.a,fbu.a)-98*ease(s,fbu.a,fbu.b);
 return {chirp,width};
}
// Synthetic response at WCM2 for two settings, with the observed ~185 ps
// bandwidth-limited FWHM. This is not the longitudinal width of the bunch.
export const wcm=(ps,on)=>{
 const pulse=x=>Math.exp(-4*Math.LN2*(x/185)**2);
 const off=[.1,.34,.59,.72,.59,.34,.1].reduce((sum,w,i)=>sum+w*pulse(ps-(i-3)*1000/3),0);
 return lerp(off,pulse(ps),on);
};
export const energyAt=s=>.09*ease(s,.007,.088)+.12*fraction(s,pbu.a,pbu.b)+
 3.79*fraction(s,fbu.a,fbu.b)+46*fraction(s,acc[0].a,acc[0].b)+50*fraction(s,acc[1].a,acc[1].b);
// Thin lenses separated by drifts. A focusing lens in x defocuses in y.
export function transport(s,plane,x,xp){
 let z=acc[0].b;
 for(let i=0;i<3;i++){
  const e=triplet[i];if(s<e)break;
  x+=xp*(e-z);xp-=plane*[.92,-1.56,.92][i]*x;z=e;
 }
 return [x+xp*(s-z),xp];
}
export function envelope(s,plane){
 const r=plane>0?.94:.68,q=plane>0?.32:.29;
 return Math.hypot(transport(s,plane,r,0)[0],transport(s,plane,0,q)[0]);
}
// 27 cm dispersion was measured at OTR3. Elsewhere this smooth surrogate
// is illustrative. Positive momentum error bends less in D1.
export const accepts=delta=>Math.abs(delta)<=.3;
export function disperse(s,delta){
 const D=.27*ease(s,16.94,otr)*(1-ease(s,otr,29.25));
 const mm=D*10*delta;
 return {D,mm,p:point(s,.04*mm)};
}
// Single short pulse centred on the 380 ns flat top. Fall is 150 ns.
export const kickerField=ns=>1-ease(ns,190,340);
export function offsetAt(s){
 const d=sub(L.at(s),BO.at(2+s-K)),v=side(u);
 return d[0]*v[0]+d[2]*v[2];
}
// Time knots slow each traversal at the component of interest. Adjacent
// intervals share a harmonic-mean velocity and never reverse.
function move(f,start,end,...via){
 const knots=[[0,start],...via,[1,end]];
 const j=Math.max(1,knots.findIndex(([t])=>t>=f)),i=j-1;
 const slope=x=>(knots[x+1][1]-knots[x][1])/(knots[x+1][0]-knots[x][0]);
 const vel=x=>x<=0||x>=knots.length-1||slope(x)*slope(x-1)<=0?0:2/(1/slope(x)+1/slope(x-1));
 const w=knots[j][0]-knots[i][0],t=fraction(f,knots[i][0],knots[j][0]);
 return lerp(knots[i][1],knots[j][1],smooth(t))+w*t*(1-t)*((1-t)*vel(i)-t*vel(j));
}
const bounds={gun:[0,.231],subharmonic:[.231,.777],satellites:[.777,pbu.a],buncher:[pbu.a,acc[0].a],first:[acc[0].a,acc[0].b],
 triplet:[acc[0].b,acc[1].a],second:[acc[1].a,15],dispersionLTB:[15,19.4],slitLTB:[19.4,21.46],match:[21.46,40.67],capture:[40.67,L.C]};
export function injectorState(stage,f){
 const [a,b]=bounds[stage];
 const pass=(...via)=>move(f,a,b,...via);
 let s=pass(),d=.55,heading=.04,height=.63,look=0,section=null;
 if(stage==='gun'){
  s=pass([.16,0],[.31,.009],[.67,.09]);d=.196+.211*ease(f,.58,.98);
  look=.039-.071*ease(f,.39,.95);height=.47;heading=-.13+.26*smooth(f);
 }else if(stage==='subharmonic'){
  s=pass([.22,.335],[.48,.454],[.76,.64]);
  d=.77+.065*Math.cos(tau*f);look=.088-.135*ease(f,.12,.85);heading=-.08;
 }else if(stage==='satellites'){
  d=.832-.14*ease(f,.18,.82);look=.114-.18*smooth(f);height=.74;
 }else if(stage==='buncher'){
  s=pass([.28,pbu.b],[.48,fbu.a],[.81,fbu.b]);
  d=.427+.356*ease(f,.28,.56);look=.055-.137*ease(f,.52,.93);
  section=s<1.153?pbu:fbu;
 }else if(stage==='first'){
  s=pass([.19,2.218],[.54,2.695],[.85,6.48]);
  d=.53-.173*ease(f,.06,.29)+2.56*ease(f,.46,.8)-1.02*ease(f,.83,1);
  look=.057-.364*ease(f,.45,.87);section=acc[0];heading=.04+.22*smooth(f);
 }else if(stage==='triplet'){
  d=2.47-.43*Math.sin(Math.PI*f)**2;look=.43-.86*smooth(f);heading=.22-.44*smooth(f);height=.82;
 }else if(stage==='second'){
  s=pass([.25,10.46],[.74,14.45]);
  d=2.47+1.55*Math.sin(Math.PI*f)**2;look=.52-.96*smooth(f);section=acc[1];height=.85;
 }else if(stage==='dispersionLTB'){
  s=pass([.21,16.35],[.45,17.24],[.84,19.01]);
  d=3.045+.86*Math.sin(Math.PI*f)**2-1.45*ease(f,.58,.96);look=.47-.69*smooth(f);height=3.1;
 }else if(stage==='slitLTB'){
  s=pass([.31,19.926],[.45,20],[.79,otr]);
  d=1.58-.91*ease(f,.02,.34)+.62*ease(f,.49,.72);
  look=.147-.29*smooth(f);height=3.4-2.33*ease(f,.49,.8);
 }else if(stage==='match'){
  s=pass([.18,22],[.42,25.18],[.65,32.9],[.82,38.8]);
  d=2.7+8.62*ease(f,.08,.42)-7.88*ease(f,.66,.97);look=d*(.081-.18*smooth(f));height=2.15;heading=-.22+.49*smooth(f);
 }else{
  s=pass([.23,41.5],[.49,44.17],[.68,K-.30],[.78,K],[.86,K+.19]);
  d=2.26+1.26*Math.sin(Math.PI*f)**2-1.075*ease(f,.44,.78)-1.54*Math.sin(Math.PI*f)**2*ease(f,.43,.77);
  look=.159-.338*smooth(f);height=3.52;heading=.057;
 }
 const dir=L.dir(s),direction=unit(add(add(mul(side(dir),-1),[0,height,0]),mul(dir,heading)));
 const phase=section?fraction(s,section.a,section.b)*section.n-.5:0;
 const ns=move(f,-190,400,[.68,-.5],[.78,.5],[.83,190],[.963,340]);
 const gate=ease(f,.132,.24)*(1-ease(f,.42,.59));
 const mode=ease(f,.31,.71);
 return {stage,f,s,point:L.at(s),direction,focus:L.at(s+look),distance:d,section,phase,
  cell:section?clamp(1+Math.round(phase),1,section.n):0,energy:energyAt(s),gate,mode,...packetTiming(s),ns,
  pulse:kickerField(ns),offset:stage==='capture'?offsetAt(s):0};
}
