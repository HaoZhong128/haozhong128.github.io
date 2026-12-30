// Two independent electron dump lines. Stations are distances along the
// electron orbit, r is distance on the optical tangent from module 47.
import {hardware,limits,hxr,sxr,photonLine,vectorToWorld} from './lcls-orbit.js';
import {clamp,ease,lerp,mix,unit,TAU,fraction} from './lcls-time.js';

const keys='exit match streak kick bend dispersion screen reference power absorb photon'.split(' ');
export const hardDumpStages=keys.map(k=>'hd-'+k),softDumpStages=keys.filter(k=>k!=='kick').map(k=>'sd-'+k);
// [s, effective R12 from deflector centres, vertical dispersion] in m.
// SLAC Cu Twiss tables 2026-11-10, 8 GeV. For each deflector, R12 is
// sqrt(beta1*beta2)*sin(phi2-phi1). The HXR cavities share the voltage equally.
const optics={
 HXR:[
  [1713.869393,0,0],
  [1714.369393,0.25,0],
  [1715.242393,0.6865,0],
  [1715.742393,1.1865,0],
  [1716.792393,2.247211,0],
  [1717.067393,2.556367,0],
  [1718.092416,3.756323,0],
  [1720.005747,5.996188,0.00003750243241],
  [1720.255747,6.288853,0.00015000239],
  [1721.297638,7.507745,0.004840925246],
  [1722.023653,8.356854,0.01747326694],
  [1722.997614,9.49354,0.04394288284],
  [1723.72363,10.340588,0.07283536559],
  [1724.697591,11.473946,0.1211268213],
  [1725.423606,12.318452,0.1662770565],
  [1726.07351,13.073087,0.210343785],
  [1736.530537,25.215265,0.9193826622],
  [1737.154765,26.032602,0.958295404],
  [1737.369765,26.561652,0.9625890161],
  [1737.679765,27.460864,0.9638052789],
  [1738.204765,29.086266,0.9624042663],
  [1738.419765,30.021268,0.9528861491],
  [1746.602,69.658178,0.4600532778]],
 SXR:[
  [1714.566128,0,0],
  [1715.316128,0.75,0],
  [1716.804104,2.24066,0],
  [1716.935604,2.38044,0],
  [1718.104303,3.648599,0],
  [1720.017458,5.731179,0.00003750052267],
  [1720.267458,6.002382,0.0001500005224],
  [1721.30935,7.131864,0.004840923555],
  [1722.035365,7.918681,0.01747326537],
  [1723.009326,8.971925,0.04394288143],
  [1723.735341,9.756788,0.0728353643],
  [1724.709303,10.806889,0.1211268202],
  [1725.435318,11.58935,0.1662770555],
  [1726.088999,12.292588,0.2105999298],
  [1736.542237,23.5383,0.9193818816],
  [1737.166477,24.296065,0.9583012542],
  [1737.381477,24.787686,0.9626124496],
  [1737.691477,25.623606,0.9638625097],
  [1738.216477,27.134785,0.9625243115],
  [1738.431477,28.004508,0.9530461787],
  [1746.613712,64.878465,0.4619390738]]
};
const initial=unit([-.27,.75,1]),high=unit([-.23,.94,.84]),lateral=unit([-.13,.19,1]);
const readout=unit([-1,.04,.028]),oblique=unit([-.47,.58,1]),c=299792458;
export const deflectorHz=11.424e9;
function line(path,H){
 const ph=photonLine(path),branch=path.branch,devices=H?hardware.hardDump:hardware.softDump;
 const byKind=k=>devices.filter(d=>d.kind===k);
 const cavities=byKind('Crab_Cavity'),bends=byKind('SBend'),quads=byKind('Quadrupole');
 const screen=devices.find(d=>d.name.startsWith('OTRDMP')),face=devices.find(d=>d.name.startsWith('DUMPFACE'));
 const table=optics[branch], [,R12,eta]=table.at(-1);
 const V=H?80:60,energy=8000,charge=180,sigma=10e-6/c*1e15,peak=charge/Math.sqrt(TAU)/sigma;
 const entry={focus:ph.at(0),direction:initial,distance:8};
 const exit={focus:ph.at(65),direction:unit(vectorToWorld(path,ph.origin,initial)),distance:8};
 const centre=unit(vectorToWorld(path,screen.s,readout));
 // End station, view distance, viewing direction and pullback at mid shot.
 const frames=[
  [ph.origin,8,initial],[quads[0].s,2.27,oblique,7.8],
  [cavities[0].a,.84,high,1.6],[cavities[0].b,H?1.29:1.5,high,.46],
  ...(H?[[cavities[1].b,1.5,high,.64]]:[]),
  [bends.at(-1).b,4.3,lateral,3.69],[screen.s-.193,1.04,oblique,7.6],
  [screen.s,.248,centre],[screen.s,.231,centre],[screen.s,.256,centre],
  [path.C,5.8,lateral,1.25],[path.C,8,exit.direction,.21]
 ];
 return {path,H,ph,branch,devices,screen,face,cavities,bends,quads,table,frames,entry,exit,R12,eta,V,energy,charge,peak,sigma,
  start:limits[branch].exit,photonEV:H?8000:480,pulseMJ:H?1:1.2,fwhm:H?40:60,cells:H?113:171,
  shear:R12*V/energy*TAU*deflectorHz*1e-12,stages:H?hardDumpStages:softDumpStages};
}
export const dumpLines={HXR:line(hxr,true),SXR:line(sxr,false)};
export const hardDumpEntry=dumpLines.HXR.entry,softDumpEntry=dumpLines.SXR.entry;
export const hardDumpEnd=dumpLines.HXR.exit,softDumpEnd=dumpLines.SXR.exit;

// Delay in fs from bunch centre, energy relative to 8 GeV in MeV,
// current in kA, horizontal and vertical positions in mm, power in GW.
export function sliceAt(d,t){
 const kick=d.V/d.energy*Math.sin(TAU*deflectorHz*t*1e-15);
 const x=kick*d.R12*1000,current=d.peak*Math.exp(-.5*(t/d.sigma)**2);
 const width=d.fwhm/Math.sqrt(8*Math.log(2));
 const loss=d.pulseMJ*1000/(width*Math.sqrt(TAU)*d.peak)*Math.exp(-.5*t*t*(1/width**2-1/d.sigma**2));
 const off=.033*t,on=off-loss,y=d.eta*on/8;
 return {t,kick,current,x,y,on,off,loss,power:current*(off-on)};
}
export function screenImage(d,on=true){
 const points=[];
 for(let j=-48;j<=48;j++){
  const a=sliceAt(d,j*1.5);
  const n=Math.max(1,Math.round(a.current/d.peak*7));
  for(let k=0;k<n;k++){
   const b=(2*k+1-n)/n;
   points.push({t:a.t,x:a.x+.047*Math.sin(73*j+51*k),
    intensity:a.current*1.5/n,y:d.eta*(on?a.on:a.off)/8+b*(.069+(on?.13*a.loss/11:0))});
  }
 }
 return points;
}
// Recover an independent trace from horizontal positions, vertical
// positions and calibrated spot weights (pC). No generated t or loss labels
// enter the estimator. The kernel is a display choice, not a measured PSF.
export const screenSigma=2.35;
export function invertScreen(d,on,off){
 const omega=TAU*deflectorHz*1e-15,mm=d.R12*d.V/d.energy*1000;
 const convert=image=>image.map(({x,y,intensity})=>({
  time:Math.asin(clamp(x/mm,-1,1))/omega,y,intensity
 }));
 const blue=convert(on),violet=convert(off);
 function sample(data,t){
  let mass=0,moment=0;
  for(const p of data){
   const dx=(p.time-t)/screenSigma;
   if(Math.abs(dx)>6)continue;
   const w=p.intensity*Math.exp(-.5*dx*dx);
   mass+=w;moment+=w*p.y;
  }
  return {current:mass/(Math.sqrt(TAU)*screenSigma),y:mass?moment/mass:0};
 }
 const data=Array.from({length:301},(_,i)=>{
  const t=.5*i-75,signal=sample(blue,t),base=sample(violet,t);
  const x=mm*Math.sin(t*omega),on=signal.y*8/d.eta,off=base.y*8/d.eta;
  const {current,y}=signal,loss=off-on;
  return {t,x,current,on,off,loss,y,power:current*loss};
 });
 const peak=data.reduce((best,p)=>best.power>p.power?best:p);
 const half=peak.power/2,crossings=[];let mJ=0;
 for(let i=1;i<data.length;i++){
  const a=data[i-1],b=data[i];
  mJ+=(a.power+b.power)*(b.t-a.t)/2000;
  if((a.power-half)*(b.power-half)<0)crossings.push(lerp(a.t,b.t,(half-a.power)/(b.power-a.power)));
 }
 const left=crossings.at(0)??0,right=crossings.at(-1)??0;
 const at=t=>{
  const k=clamp(2*(t+75),0,data.length-1),j=Math.min(data.length-2,Math.floor(k)),p={};
  for(const key of Object.keys(data[j]))p[key]=lerp(data[j][key],data[j+1][key],k-j);
  return p;
 };
 return {data,peak,half,left,right,mJ,fwhm:right-left,at};
}
const records=new Map();
export function observed(d){
 if(!records.has(d))records.set(d,invertScreen(d,screenImage(d,true),screenImage(d,false)));
 return records.get(d);
}
export function linearOptics(d,s){
 const t=d.table,k=t.findIndex(r=>r[0]>=s);
 if(k<0)return [d.R12,d.eta];
 if(!k)return [0,0];
 const [a,x,y]=t[k-1],[b,z,w]=t[k],u=fraction(s,a,b);
 return [lerp(x,z,u),s<d.bends[0].a?0:lerp(y,w,u)];
}
export function dumpState(id,f){
 const d=id.startsWith('hd-')?dumpLines.HXR:dumpLines.SXR,i=d.stages.indexOf(id);
 if(i<0)return null;
 const key=id.slice(3),{path,ph,screen,face,frames}=d;
 f=clamp(f);
 const u=ease(f),A=frames[i],B=frames[i+1],fly=key==='photon',stop=key==='absorb';
 // Stop the centroid at the sampling plane before revealing the image.
 const step=key==='screen'?ease(f,0,.67):u;
 const s=lerp(A[0],B[0],step),r=fly?lerp(path.C-ph.origin,65,u):s-ph.origin;
 const electron=path.at(s),photon=ph.at(r),depth=fraction(s,face.s,path.C);
 const [lever,dispersion]=linearOptics(d,s);
 const advance=d.cavities.reduce((a,q)=>a+fraction(s,q.a,q.b),0)/d.cavities.length;
 const angle=d.bends.reduce((a,b)=>a+b.angle*fraction(s,b.a,b.b),0);
 const sweep=key==='streak'||key==='kick',review=key==='reference'||key==='power';
 const scan=review?lerp(-68,68,u):sweep?lerp(-50,50,u):0;
 const slice=review?observed(d).at(scan):sliceAt(d,scan),image=key==='screen'?ease(f,.67,.97):review?1:stop?1-ease(s,screen.s,screen.s+.24):0;
 const separation=Math.max(0,ph.at(s-ph.origin)[1]-electron[1]);
 const focus=mix(electron,photon,fly?lerp(.40,1,u):stop?.40*ease(depth):0);
 const direction=unit(mix(A[2],B[2],u));
 const distance=lerp(A[1],B[1],u)+(B[3]||0)*4*u*(1-u);
 return {stage:id,i,f,u,key,s,r,electron,photon,focus,direction,distance,branch:d.branch,separation,
  depth,angle,advance,lever,dispersion,slice,image,scan,survival:1-ease(depth),point:fly?photon:electron};
}
