// The T1 frame uses +x along the incident proton beam and +y vertically.
// s is measured along the neutral line from T1. Detector z starts at the FB.
// Distances in m, energies in MeV, time in ns. Electronics are illustrative.
export const KOTO={
 angle:16*Math.PI/180,lead:3.73,first:6.50,sweep:11.4,second:15,exit:20,
 front:21.507,csi:27.655,ibRadius:.86,bhpvZ:12.5,
 piMassMeV:134.9768,kaonMassMeV:497.611,gainMeV:.1,pedestal:50
};
const planeZ=KOTO.csi-KOTO.front,sin=Math.sin(KOTO.angle),cos=Math.cos(KOTO.angle);
const clamp=t=>Math.max(0,Math.min(1,t));
export function kotoPoint(s,x=0,y=0){return [s*cos+x*sin,y,s*sin-x*cos];}

// A schematic symmetric outer packing around the fine crystal square. The
// square beam hole is exactly six fine channels wide and contains no sensors.
export const KOTO_CELLS=[];
function crystal(x,y,size){KOTO_CELLS.push({id:KOTO_CELLS.length,x,y,size});}
for(let i=-24;i<24;i++)for(let j=-24;j<24;j++){
 if(Math.abs(i+.5)<3&&Math.abs(j+.5)<3)continue;
 crystal((i+.5)*.025,(j+.5)*.025,.025);
}
for(const [row,n] of [12,12,10,9,8,5].entries())for(let j=-n;j<n;j++)
 for(const sign of [-1,1]){
  const a=sign*(12.5+row)*.05,b=(j+.5)*.05;
  crystal(a,b,.05);crystal(b,a,.05);
 }

const adjacent=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=(a.size+b.size)/2+1e-8;
// Connected components in channel space, with a time gate. Neither parent
// photon IDs nor injected positions enter the readout or reconstruction.
export function clusterKoto(records){
 const pending=records.map(r=>({cell:KOTO_CELLS[r.channelId],time:r.timeNS,e:(r.adc-KOTO.pedestal)*KOTO.gainMeV}))
  .filter(p=>p.cell&&Number.isFinite(p.time)&&Number.isFinite(p.e)&&p.e>0)
  .sort((a,b)=>a.e-b.e||a.cell.id-b.cell.id);
 const clusters=[];
 while(pending.length){
  const seed=pending.pop(),group=[seed];
  for(let i=0;i<group.length;i++)for(let j=pending.length-1;j>=0;j--){
   const hit=pending[j];
   if(Math.abs(hit.time-seed.time)<1&&adjacent(hit.cell,group[i].cell))group.push(...pending.splice(j,1));
  }
  const energyMeV=group.reduce((sum,p)=>sum+p.e,0);
  const mean=read=>group.reduce((sum,p)=>sum+read(p)*p.e,0)/energyMeV;
  clusters.push({x:mean(p=>p.cell.x),y:mean(p=>p.cell.y),timeNS:mean(p=>p.time),
   energyMeV,channels:group.map(p=>p.cell.id)});
 }
 return clusters.sort((a,b)=>a.x-b.x);
}
// Photon flight distances are measured from a common hypothesized
// on-axis vertex. Use reconstructed centroids and calibrated energies.
export function trialVertex(clusters,z){
 const d=planeZ-z,[a,b]=clusters;
 if(clusters.length!==2||d<=0)return null;
 const path=c=>Math.hypot(c.x,c.y,d);
 const [la,lb]=[path(a),path(b)];
 const cosTheta=(a.x*b.x+a.y*b.y+d*d)/(la*lb);
 const massMeV=Math.sqrt(Math.max(0,2*a.energyMeV*b.energyMeV*(1-cosTheta)));
 const sum=k=>a.energyMeV*a[k]/la+b.energyMeV*b[k]/lb;
 const pxMeV=sum('x'),pyMeV=sum('y'),pTMeV=Math.hypot(pxMeV,pyMeV);
 const deltaNS=(a.timeNS-b.timeNS)-(la-lb)/.299792458;
 return {z,pTMeV,pxMeV,pyMeV,massMeV,deltaNS};
}
function solveVertex(clusters){
 if(clusters.length!==2)return null;
 const [a,b]=clusters;
 const length=(c,d)=>Math.hypot(c.x,c.y,d);
 const residual=d=>{
  const cosine=(a.x*b.x+a.y*b.y+d*d)/(length(a,d)*length(b,d));
  return 2*a.energyMeV*b.energyMeV*(1-cosine)-KOTO.piMassMeV**2;
 };
 // Search upstream to downstream for the first physical on-axis solution.
 // The opening angle need not be monotone for unequal radii.
 let hi=planeZ,lo=hi;
 for(let i=1;i<=128;i++){
  lo=planeZ*(1-i/128);
  if(residual(lo)>=0&&residual(hi)<=0)break;
  hi=lo;
 }
 if(hi===lo)return null;
 for(let i=0;i<48;i++){
  const mid=(lo+hi)/2;
  if(residual(mid)>0)lo=mid;else hi=mid;
 }
 const point=trialVertex(clusters,planeZ-(lo+hi)/2);
 if(!point||Math.abs(point.deltaNS)>1)return null;
 const {z,pTMeV}=point;
 return {...point,inBox:z>3.2&&z<5&&pTMeV>130&&pTMeV<250};
}
export function reconstructKoto(records){return solveVertex(clusterKoto(records));}

function digitize(hits){
 const records=[];
 for(const h of hits){
  const active=[];
  for(const c of KOTO_CELLS){
   const d=Math.hypot(c.x-h.x,c.y-h.y);
   if(d<.077)active.push({c,weight:Math.exp(-.5*(d/.023)**2)});
  }
  const sum=active.reduce((a,p)=>a+p.weight,0);
  for(const {c,weight} of active){
   const counts=Math.round(h.energyMeV*weight/sum/KOTO.gainMeV);
   if(!counts)continue;
   const timeNS=Math.round((h.timeNS+.12*Math.sin(c.id*2.7))*10)/10;
   records.push({channelId:c.id,adc:KOTO.pedestal+counts,timeNS});
  }
 }
 return records.sort((a,b)=>b.adc-a.adc||a.channelId-b.channelId);
}
function synthetic(background){
 const z=background?3.83:4,x=background?.292:.30,y=background?.382:.37;
 const d=planeZ-z,len=Math.hypot(x,y,d),energyMeV=KOTO.piMassMeV*len/(2*x);
 const showers=[-x,x].map(x=>({x,y,energyMeV,timeNS:len/.299792458}));
 const records=digitize(showers),clusters=clusterKoto(records),fit=solveVertex(clusters);
 const origin=kotoPoint(KOTO.front+z);
 const rays=showers.map(h=>({x:h.x,y:h.y,z:planeZ,distance:len,energyMeV,kind:'CsI'}));
 if(background){
  // K_L → π⁰π⁰. Solve the kaon boost from the first pion, then choose
  // one photon of the other pion on axis. Its partner must hit the IB.
  const m=KOTO.piMassMeV,M=KOTO.kaonMassMeV,pt=m*y/x,pz=m*d/x,mt=Math.hypot(m,pt);
  const boost=Math.asinh(pz/mt)-Math.acosh(M/(2*mt));
  const e2=M*Math.cosh(boost)-2*energyMeV,z2=M*Math.sinh(boost)-pz;
  const forward=m*m/(2*(e2-z2)),dz=KOTO.ibRadius*(z2-forward)/pt;
  rays.push({x:0,y:-KOTO.ibRadius,z:z+dz,distance:Math.hypot(KOTO.ibRadius,dz),energyMeV:e2-forward,kind:'IB'},
   {x:0,y:0,z:KOTO.bhpvZ,distance:KOTO.bhpvZ-z,energyMeV:forward,kind:'BHPV'});
 }
 for(const ray of rays)ray.end=kotoPoint(KOTO.front+ray.z,ray.x,ray.y);
 return {z,origin,rays,showers,records,clusters,fit};
}
const candidate=synthetic(false),background=synthetic(true);
function beam(s){
 const particles=[];
 const add=(kind,x,y=0)=>particles.push({kind,p:kotoPoint(s,x,y)});
 add('kl',0);
 add('neutron',.0013*s,-.00095*s);
 add('gamma',-.0011*s,.0012*s);
 if(s<KOTO.lead)add('gamma',.002*s,.002*s);
 if(s<KOTO.first)add('halo',-.007*s,-.002*s);
 // A grazing particle clears C1 but misses the narrower angular acceptance of C2.
 if(s<KOTO.second)add('halo',.0031*s);
 if(s<14.8){
  const u=Math.max(0,s-KOTO.sweep);
  const bend=u<=1.5?.082*u*u:.082*1.5**2+.246*(u-1.5);
  for(const sign of [-1,1])add(sign>0?'charged+':'charged-',sign*(bend+.0004*s),-.00045*s);
 }
 return particles;
}
function state(stage,f){
 return {stage,progress:f,s:0,head:[0,0,0],particles:[],deposits:[],records:[],clusters:[],fit:null,
  vetoHits:[],background:stage==='veto',rejected:false};
}
export function kotoState(stage,progress){
 const f=clamp(Number.isFinite(progress)?progress:0),out=state(stage,f);
 if(stage==='target'){
  const primary=[f<.4?-.7*(1-f/.4):2*(f-.4)/.6,0,0];
  out.particles.push({kind:'proton',p:primary});
  if(f<.4){out.head=primary;return out;}
  out.s=primary[0];out.head=kotoPoint(out.s);out.particles.push(...beam(out.s));
  return out;
 }
 if(stage==='neutral'){
  out.s=2+18*f;out.head=kotoPoint(out.s);out.particles=beam(out.s);return out;
 }
 if(!['decay','clusters','vertex','veto'].includes(stage))return out;
 const bg=out.background,e=bg?background:candidate;
 const emission=bg?.12:.55,start=bg?KOTO.front+2.55:KOTO.exit;
 if((stage==='decay'||bg)&&f<emission){
  out.s=start+(KOTO.front+e.z-start)*f/emission;
  out.head=kotoPoint(out.s);out.particles=[{kind:'kl',p:out.head}];return out;
 }
 const travel=bg?(f-emission)/.088:stage==='decay'?e.rays[0].distance*clamp((f-emission)/(1-emission)):Infinity;
 const ratio=clamp(travel/e.rays[0].distance);
 out.s=KOTO.front+e.z+ratio*(planeZ-e.z);
 out.head=kotoPoint(out.s,0,e.showers[0].y*ratio);
 out.origin=e.origin;
 for(const [i,r] of e.rays.entries()){
  const u=clamp(travel/r.distance);
  if(u<1)out.particles.push({kind:'gamma',p:e.origin.map((v,k)=>v+(r.end[k]-v)*u),from:e.origin});
  else if(r.kind==='CsI')out.deposits.push(e.showers[i]);
  else if(f>=emission+.088*r.distance+.025)out.vetoHits.push({kind:r.kind,p:r.end,timeNS:r.distance/.299792458,energyMeV:r.energyMeV});
 }
 out.rejected=out.vetoHits.length>0;
 if(stage==='decay')return out;
 const readout=stage==='vertex'?1:bg?clamp((f-.39)/.27):clamp((f-.08)/.55);
 out.records=e.records.slice(0,Math.floor(readout*e.records.length));
 if(readout===1&&(stage==='vertex'||f>=(bg?.72:.75)))out.clusters=e.clusters;
 if(stage==='vertex'&&e.fit){
  const u=clamp(f/.55);
  out.trial=trialVertex(out.clusters,2+(e.fit.z-2)*u);
 }
 if((stage==='vertex'&&f>=.55)||(bg&&f>=.81))out.fit=e.fit;
 return out;
}
