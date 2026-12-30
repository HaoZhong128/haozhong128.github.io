import {TAU,clamp,unit,lerp,mix,ease,rad,add,mul} from './tps-time.js';
import {layout as P,gun as G,center,injX,outX,injS,ki,kickS,exitS,slit,feedLine as L,feedBooster as R,feedLBT as B,feedTR as H,feedDump as D,feedEnd} from './tps-feed-orbit.js';
export * from './tps-feed-orbit.js';
const {sqrt,cos,sin,PI}=Math,m=.51099895,c=.299792458;
export const beta=E=>sqrt(Math.max(0,1-(m/(E+m))**2));
export const rigidity=E=>sqrt(E*(E+2*m))/299.792458;
export const gateLevel=tau=>ease(tau,-.5,-.371)*(1-ease(tau,.367,.5));
// One finite pulse. Every slice crosses the grid once, within the same 1 ns window.
export function gateSlice(i,u,v=.5){
 const w=.25+.5*v,grid=.00171,head=.00043+.00035*(.5-v),tail=.0036+.00128*(.5-v);
 if(i===0)return head*u;
 if(i===1)return u<w?lerp(head,grid,u/w):lerp(grid,tail,(u-w)/(1-w));
 return lerp(tail,G.gap+.0163*(.5-v),u);
}
export const micro=1000/P.linac;
export const linPhase=dt=>.09+.015*sin(TAU*dt/P.period);
export const arrive=(dt,x)=>dt+clamp(x-G.pre,0,G.pbu-G.pre)/c*(1/beta(linPhase(dt))-1/beta(.09));
export const energy=x=>.09*clamp(x/G.gap)+.21*clamp((x-G.pbu)/G.lp)+2.7*clamp((x-G.fbu)/G.lf)+G.tube.reduce((u,v)=>u+49*clamp((x-v)/G.len),0);
export const run=u=>.5-.5*cos(PI*clamp(u/P.rise));
export const eRamp=u=>150+2850*run(u);
export const turns=u=>Math.round(u*P.br*1e3/P.h);
export const field=E=>rigidity(E)/P.rho;
export const voltage=E=>130+770*clamp((E-150)/2850);
export const loss=E=>88.46*((E+m)/1000)**4/P.rho;
export const gain=u=>1425*PI/P.rise*sin(PI*clamp(u/P.rise))*P.h/P.br;
export const phase=u=>PI-Math.asin((gain(u)+loss(eRamp(u)))/voltage(eRamp(u)));
export const stable=(u,dphi)=>voltage(eRamp(u))*(sin(phase(u)+dphi)-sin(phase(u)));
export const gap=u=>ease(u,-350,0)*(1-ease(u,1000,1350));
export const bucket=(turn,id=0)=>((P.h*turn+id)%P.hr+P.hr)%P.hr;
// Three initial time slices. Positive τ means a late arrival. The RF
// slope is negative at φs above transition. Low-current longitudinal map.
const inject=offset=>{
 let phi=TAU*micro/P.period*offset,dE=0;
 return Array.from({length:301},(_,n)=>{
  const u=n*P.h/P.br/1e3,E=eRamp(u),eta=P.alpha-(m/(m+E))**2;
  const point={dt:phi*P.period/TAU,delta:dE/(E+m),phi,dE};
  dE+=stable(u,phi)/1000;
  phi+=TAU*P.h*eta*dE/((E+m)*beta(E)**2);
  return point;
 });
};
export const capture=[-1,0,1].map(inject);
export function sliceAt(j,n){
 const a=clamp(n,0,300),k=Math.min(299,Math.floor(a)),p=capture[j][k],q=capture[j][k+1];
 return Object.fromEntries(Object.keys(p).map(h=>[h,lerp(p[h],q[h],a-k)]));
}
// Synthetic quadrupole scan at the LTB entrance. A drift of length Ld
// transports (x,x') through a thin lens k. Units mm and mrad.
export const Twiss={eps:.071,beta:4.6,alpha:-.38,Ld:2.374};
export const sigma=(k,s=Twiss.Ld)=>{
 const {alpha:a,beta:b,eps}=Twiss,x=1-k*s;
 return sqrt(eps*(b*x*x-2*a*x*s+(1+a*a)*s*s/b));
};
export const scan=Array.from({length:17},(_,j)=>.05+.0625*j).map(k=>[k,sigma(k)]);
export const invert=points=>{
 const [a,b,c]=[points[0],points[Math.floor(points.length/2)],points.at(-1)];
 const y=[a,b,c].map(([,z])=>z*z),dk=b[0]-a[0],d=Twiss.Ld;
 const q=(y[0]+y[2]-2*y[1])/(2*dk**2),r=(y[2]-y[0])/(2*dk)-2*q*b[0],w=y[1]-q*b[0]**2-r*b[0];
 const xx=q/d**2,xy=(-r/(2*d)-xx)/d,yy=(w-xx-2*d*xy)/d**2;
 const eps=sqrt(xx*yy-xy*xy);
 return {eps,beta:xx/eps,alpha:-xy/eps};
};
export const dispDump=x=>{
 const L=.4466,theta=31*rad,r=L/theta;
 return r*(1-cos(theta*clamp(x/L)))+Math.max(x-L,0)*sin(theta);
};
export const dispLt=x=>1.23*ease(x,4.91,11.19)*(1-ease(x,11.53,20.68));
export const dispTr=x=>.51*ease(x,.42,10.68)*(1-ease(x,10.73,13.75))+.284*ease(x,13.838,16.68)*(1-ease(x,16.85,21.31));
export const accepted=d=>Math.abs(d*dispLt(slit))<.0055;
export const probe=(u,v)=>[1+u/15,1-u/15,1+v/9,1-v/9];
export const read=([r,l,u,d])=>[15*(r-l)/(r+l),9*(u-d)/(u+d)];
export const tracks=[[.36,-.27],[-.68,.34],[.33,-.51],[.15,-.09],[-.24,-.067],[.044,.031]];
export const head=(m,q)=>m.axis(q,[1,0,0]);
const side=[-.145,.33,1],loft=[-.311,.862,1],top=[-.179,1,.219],plan=[-.025,1,.021],eye=[.112,.19,1];
const route=[];
function set(p,key,x,d,v=loft,far=0,wide=false,elapsed=0){
 route.push({p,key,x,d,dir:wide?unit([-.161,1,.402]):unit(p.axis(x,v)),far,wide,elapsed});
}
const l=(...a)=>set(L,...a),b=(...a)=>set(B,...a),r=(...a)=>set(R,...a),h=(...a)=>set(H,...a);
l('start',0,.037,eye);
l('emission',.00043,.022,eye);
l('gate',.0036,.027,side,.045);
l('gun',G.gap,.159,side,.221);
l('wcm',G.ct1,.169,side,.254);
l('focus',.467,.295,loft,.431);
l('shpb',G.pre,.319,eye,.522);
l('velocity',1.015,.222,side,.585);
l('arrival',1.238,.286,side,.419);
l('primary',G.pbu+G.lp,.258,eye,.333);
l('final',G.fbu+.281,.357,side,.709);
l('match',G.fbu+G.lf,.495,loft,.868);
l('guide',G.tube[0],1.164,loft,2.13);
l('cells',G.tube[0]+.173,.174,eye,1.373);
l('sync',G.tube[0]+.674,.348,side,.671);
l('acc1',G.tube[0]+5.2,1.681,loft,5.861);
l('monitor',8.113,.489,side,1.844);
l('acc2',G.tube[1]+5.2,1.934,loft,6.921);
l('acc3',G.tube[2]+5.2,2.251,loft,7.319);
l('train',L.C,.622,side,2.87);
b('current',.817,.399,loft,1.221);
b('thin',1.94,.562,loft,1.664);
b('profile',4.314,.309,top,3.39);
b('area',4.315,.21,side,.422);
b('switch',B.mag[0].a,.777,top,1.165);
set(D,'ltd',.4466,.864,top,1.435);
set(D,'spec',3.157,.374,top,3.711);
set(D,'dump',3.288,.686,loft,.989);
b('back',B.mag[0].a,.778,top,4.888);
b('eleven',B.mag[0].b,.527,top,1.024);
b('disp',8.164,.613,top,3.186);
b('slit',slit,.182,top,4.32);
b('accept',slit+.041,.164,top,.294);
b('restore',14.873,.789,top,4.511);
b('steer',18.138,.431,loft,4.066);
b('charge',20.675,.277,loft,3.574);
b('si',B.C,.221,plan,1.653);
r('incline',-.238,.173,plan,1.162);
r('inject',ki+.25,.201,top,1.011);
r('off',1.11,.878,loft,1.403);
r('straight',3.65,1.012,top,3.449);
r('half',4.92,1.008,top,1.992);
r('bpm',5.75,.308,top,1.472);
r('chrom',10.61,.723,loft,6.871);
r('qf',11.7025,.513,loft,1.831);
r('bd',16.745,1.138,top,5.684);
r('nine',61.2,20.138,top,40.32);
r('petra',P.rf-.592,1.991,loft,26.255);
r('mode',P.rf,.427,eye,2.09);
r('three',P.rf+.55,.714,side,1.251);
const atTurns=n=>n*P.h/P.br/1e3;
r('rotate',P.rf+.587,.611,eye,.729,false,atTurns(15));
r('invert',P.rf+.621,.557,side,.696,false,atTurns(30));
r('capture',P.rf+.655,.598,loft,.711,false,atTurns(300));
r('rings',P.rf+R.C,303,top,303,true,1);
r('sine',P.rf+4*R.C,303,top,303,true,34);
r('rigid',P.rf+7*R.C,303,top,303,true,73);
r('gain',P.rf+10*R.C,303,top,303,true,94);
r('radiate',P.rf+13*R.C+15.945,1.507,top,281,false,122);
r('balance',P.rf+14*R.C,.921,side,277,false,145);
r('top',P.rf+16*R.C,303,top,303,true,P.rise);
r('buckets',P.rf+19*R.C,303,top,303,true,P.rise);
r('gap',19*R.C+kickS[0]-.26,1.169,top,281,false,P.rise);
r('ke1',19*R.C+kickS[0]+.25,.424,plan,1.033,false,P.rise);
r('ke2',19*R.C+kickS[1]+.25,.361,plan,.859,false,P.rise);
r('transport',19*R.C+473.17,.811,top,8.293,false,P.rise);
r('separate',19*R.C+exitS,.165,plan,1.321,false,P.rise);
h('a',.8,.574,top,1.196);
h('c',1.92,.753,top,1.71);
h('check',3.07,.392,loft,1.763);
h('rematch',7.764,.672,loft,5.963);
h('peak',10.76,1.148,top,3.844);
h('first',H.mag[2].b,1.26,top,2.978);
h('reverse',14.07,.594,top,2.188);
h('second',H.mag[3].b,1.278,top,6.349);
h('finalq',20.617,.591,top,1.711);
h('align',21.827,.278,loft,1.811);
h('transmit',22.206,.235,side,.693);
h('b',23.34,.388,top,1.369);
h('knife',23.77,.238,plan,.879);
h('merge',H.C,feedEnd.distance,[-.24,1,.52],.616);
export const feedStages=route.slice(1).map(m=>'feed-'+m.key),allFeedStages=feedStages;
export const feedEntry={focus:L.at(0),distance:route[0].d,direction:route[0].dir};
const zoom=(x,y,t)=>x*(y/x)**t;
export function feedState(id,f){
 const i=feedStages.indexOf(id);if(i<0)return null;
 const a=route[i],b=route[i+1],returning=a.p===D&&b.p===B,p=returning?D:b.p;
 f=clamp(f);const t=ease(f),far=Math.max(b.far,a.d,b.d);
 const up=clamp(.096*Math.log(far/a.d),0,.43),down=clamp(.096*Math.log(far/b.d),0,.43);
 const q=b.wide&&a.wide?t:ease(f,.79*up,1-.79*down);
 const distance=zoom(zoom(a.d,far,up?ease(f,0,up):1),b.d,down?ease(f,1-down,1):0);
 const start=p===a.p?a.x:p===R?injS:0,x=i<3?gateSlice(i,t):lerp(start,returning?0:b.x,q),z=p===R?x%R.C:x;
 const off=p!==R?0:x<2?injX(x):x>=19*R.C?outX(z):0;
 const point=p.local(x,off);
 const pullback=ease(f,.29,.58),approach=ease(f,.42,.71);
 const focus=b.wide?mix(a.wide?center:p.at(start),center,pullback):a.wide?mix(center,p.at(b.x),approach):point;
 const direction=unit(mix(a.dir,b.dir,b.wide?pullback:a.wide?approach:t));
 const elapsed=p===H?P.rise:lerp(a.elapsed,b.elapsed,t);
 const E=p===L?energy(x):eRamp(elapsed);
 return {id,f,i,p,key:b.key,stage:id,x,z,s:x,t,q,point,off,focus,direction,distance,E,energy:E,beta:beta(E),elapsed,
  voltage:voltage(E),loss:loss(E),field:field(E),gain:gain(elapsed),phase:phase(elapsed),heading:p.heading(x)};
}

