// KEDR interaction frame in metres. +z points downstream for electrons.
// This is one constructed final state, not a catalogued event. The decision
// thresholds and relative DAQ latencies below are illustrative.
export const KEDR=Object.freeze({
 W:9.460402,chargedMass:.13957039,neutralMass:.1349768,field:.6,n:1.05,
 vd:[.057,.068,.079,.090,.101,.112],
 dc:[.155,.210,.265,.320,.375,.430,.485],atc:[.566,.62],tof:.702,lkr:.815,csi:.754
});
const C=.299792458,mag=C*KEDR.field,TAU=2*Math.PI;
const clamp=t=>Math.max(0,Math.min(1,t));
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),scale=(a,k)=>a.map(v=>v*k),len=a=>Math.hypot(...a);
const unit=a=>scale(a,1/len(a)),sum=(a,b)=>a.map((v,i)=>v+b[i]),diff=(a,b)=>sum(a,scale(b,-1));
const polar=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z],rad=p=>Math.hypot(p[0],p[1]),angle=p=>Math.atan2(p[1],p[0]);
const round=(a,step)=>Math.round(a/step)*step;
const charged=(q,momentum)=>({q,momentum,energy:Math.hypot(len(momentum),KEDR.chargedMass)});

export function makeFinalState(){
 // Tune the two photon energies to the pi-zero mass. One photon reaches
 // the endcap through the barrel aperture. The second reaches liquid krypton.
 const theta=.44,opening=.761,phi=-1.05;
 const photons=[.257,KEDR.neutralMass**2/(2*.257*(1-Math.cos(opening)))].map((energy,i)=>{
  const t=theta+opening*i;
  return {q:0,energy,momentum:polar(energy*Math.sin(t),phi,energy*Math.cos(t))};
 });
 const recoil=scale(sum(...photons.map(p=>p.momentum)),-.25);
 function event(k){
  const final=[];
  for(const [a,slope,p]of [[.17,.155,.228],[1.31,-.39,.83*k],[2.67,.51,1.12*k]]){
   for(const q of [-1,1]){
    let v=scale(unit(polar(1,a,slope)),q*p);
    if(p!==.228)v=sum(v,recoil);
    final.push(charged(q,v));
   }
  }
  return final.concat(photons);
 }
 let a=0,b=5;
 for(let i=0;i<55;i++){
  const m=(a+b)/2;if(event(m).reduce((s,p)=>s+p.energy,0)<KEDR.W)a=m;else b=m;
 }
 return event((a+b)/2);
}

// Use transverse arc length s, with d(phi)/ds = -0.299792458 q B / pT.
// The tracker samples position, not momentum. Axial wires supply no z estimate.
function helix(pt,pz,q,phi){
 const k=-q*mag/pt,slope=pz/pt;
 const at=s=>polar(2*Math.sin(s*k/2)/k,phi+s*k/2,s*slope);
 return {at,arc:r=>2*Math.asin(r*k/2)/k};
}
const records=[],orbits=[];
const put=(system,layer,t,p,extra={})=>{
 records.push({system,layer,t,p,energy:0,...extra});
};
function shower(system,t,p,e){
 // Five adjacent cells, calibrated in GeV. A charged track has an associated
 // deposit as well, so neutral cluster counting must use track matching.
 const direction=angle(p),z=p[2],r=rad(p),end=system==='CsI';
 for(const [i,[u,v,w]]of [[0,0,.54],[-1,0,.16],[1,0,.16],[0,-1,.07],[0,1,.07]].entries()){
  const pos=polar(r+(end?v*.041:0),direction+u*.039/r,z+(end?0:v*.041));
  put(system,i,t+.078+.109*i,pos.map(x=>round(x,.001)),{energy:round(w*e,.0001)});
 }
}
for(const [index,b] of makeFinalState().entries()){
 const {q,energy,momentum:v}=b,pt=rad(v),beta=len(v)/energy;
 if(!q){
  const d=unit(v),end=d[2]>0&&rad(d)*KEDR.csi/d[2]<.67;
  const path=end?KEDR.csi/d[2]:KEDR.lkr/rad(d),stop=path/C;
  shower(end?'CsI':'LKr',stop,scale(d,path),energy);
  orbits.push({q,stop,at:t=>scale(d,t*C)});
  continue;
 }
 const h=helix(pt,v[2],q,angle(v)),rate=pt/energy*C;
 const point=r=>h.at(h.arc(r)),arrival=r=>h.arc(r)/rate;
 const trackHit=(system,layer,r,stereo=0)=>{
  const t=arrival(r),p=point(r),a=angle(p);
  // A drift coordinate is digitised with a small deterministic uncertainty.
  // Stereo superlayers additionally supply a reconstructed longitudinal point.
  const phi=a+.000048*Math.sin((index+2)*8.372+layer*11.09)/r;
  const pos=polar(r,phi,p[2]);
  put(system,layer,t,pos,{stereo,xy:pos.slice(0,2).map(x=>round(x,.00004)),
    z:stereo?round(pos[2],.001):null});
 };
 KEDR.vd.forEach((r,i)=>trackHit('VD',i,r));
 KEDR.dc.forEach((r,i)=>{
  for(let j=0;j<6;j++)trackHit('DC',i*6+j,r+(j-2.5)*.0045,[0,1,0,-1,0,1,0][i]);
 });
 if(beta*KEDR.n>1)KEDR.atc.forEach((r,i)=>put('ATC',i,arrival(r),point(r)));
 const t=arrival(KEDR.tof);
 put('TOF',0,t,point(KEDR.tof),{stamp:round(t,.05)});
 const stop=arrival(KEDR.lkr);
 orbits.push({q,stop,at:t=>h.at(t*rate)});
 shower('LKr',stop,point(KEDR.lkr),Math.min(energy-KEDR.chargedMass,.092+.041*index));
}
records.sort((a,b)=>a.t-b.t);
const calorimeter=h=>h.system==='LKr'||h.system==='CsI';
const tracker=h=>h.system==='VD'||h.system==='DC';
const source=h=>h.system==='DC'?(h.stereo?'DC-S':'DC-A'):h.system;
export const KEDR_SOURCES=['TOF','VD','DC-A','DC-S','ATC','CsI','LKr','MU'];
const eventNumber=402;
const chunks=KEDR_SOURCES.map((name,i)=>({
 source:name,event:eventNumber,arrival:.448+.067*i,
 records:records.filter(h=>source(h)===name).map(h=>{
  if(tracker(h))return {system:h.system,layer:h.layer,xy:h.xy,z:h.z,stereo:h.stereo};
  return {system:h.system,layer:h.layer,p:h.p,energy:h.energy,stamp:h.stamp};
 })
}));
export function buildEvent(fragments){
 if(fragments.length!==KEDR_SOURCES.length)return null;
 const seen=new Set(),assembled=[],n=fragments[0].event;
 if(!Number.isInteger(n))return null;
 for(const frag of fragments){
  if(frag.event!==n||!KEDR_SOURCES.includes(frag.source)||seen.has(frag.source))return null;
  if(!Array.isArray(frag.records)||!frag.records.every(h=>source(h)===frag.source))return null;
  seen.add(frag.source);assembled.push(...frag.records);
 }
 return assembled;
}

// Pattern recognition for this sparse example. Grow chains radially by the
// nearest measured azimuth. Fit a circle constrained to the interaction point.
function findTracks(hits){
 const chains=[];
 for(const a of hits.filter(tracker).sort((a,b)=>rad(a.xy)-rad(b.xy))){
  const phi=angle(a.xy);
  const c=chains.find(group=>Math.cos(angle(group.at(-1).xy)-phi)>.99);
  if(c)c.push(a);else chains.push([a]);
 }
 const tracks=[];
 for(const group of chains){
  const stereo=group.filter(h=>h.z!=null);
  if(stereo.length<3||group.length<12)continue;
  let xx=0,yy=0,xy=0,xb=0,yb=0;
  for(const {xy:[x,y]}of group){
   const b=(x*x+y*y)/2;
   xx+=x*x;xy+=x*y;yy+=y*y;xb+=x*b;yb+=y*b;
  }
  const det=xx*yy-xy*xy;
  if(det<1e-14)continue;
  const cx=(xb*yy-yb*xy)/det,cy=(yb*xx-xb*xy)/det;
  const [x0,y0]=group[0].xy,[x1,y1]=group.at(-1).xy;
  const q=-Math.sign(x0*y1-y0*x1),pt=mag*Math.hypot(cx,cy),phi=Math.atan2(q*cx,-q*cy);
  if(!q||2*pt<mag*KEDR.lkr)continue;
  const {arc}=helix(pt,0,q,phi);
  let sz=0,ss=0;
  for(const h of stereo){const s=arc(rad(h.xy));sz+=s*h.z;ss+=s*s;}
  const pz=pt*sz/ss,p=Math.hypot(pt,pz),curve=helix(pt,pz,q,phi);
  const points=Array.from({length:51},(_,i)=>curve.at(arc(KEDR.lkr)*i/50));
  tracks.push({q,pt,pz,p,phi,hits:group.length,points});
 }
 return tracks;
}
function findPhotons(hits,tracks){
 const cells=new Set(hits.filter(calorimeter)),clusters=[];
 while(cells.size){
  const group=[cells.values().next().value];cells.delete(group[0]);
  for(const h of group)for(const other of cells){
   if(other.system===h.system&&len(diff(h.p,other.p))<.055){group.push(other);cells.delete(other);}
  }
  const energy=group.reduce((a,h)=>a+h.energy,0);
  if(energy<=0)continue;
  const p=group.reduce((a,h)=>sum(a,scale(h.p,h.energy/energy)),[0,0,0]);
  if(tracks.some(b=>len(diff(b.points.at(-1),p))<.07))continue;
  clusters.push({system:group[0].system,p,energy,cells:group.length});
 }
 return clusters;
}
export function reconstructKedr(event){
 const fits=findTracks(event),clusters=findPhotons(event,fits);
 const [a,b]=clusters;
 const pi0Mass=clusters.length===2?Math.sqrt(Math.max(0,2*a.energy*b.energy*(1-dot(unit(a.p),unit(b.p))))):null;
 const visibleEnergy=fits.reduce((e,t)=>e+Math.hypot(t.p,KEDR.chargedMass),0)+clusters.reduce((e,h)=>e+h.energy,0);
 // A pedagogical multihadron selection, not the experiment's offline cuts.
 const candidate=fits.length>=4&&event.filter(h=>h.system==='TOF').length>=2&&visibleEnergy>3;
 return {fits,clusters,pi0Mass,visibleEnergy,candidate};
}
const completed=reconstructKedr(buildEvent(chunks));
const flight={collision:[0,.43],tracking:[.43,2.4],showers:[2.4,6.2],trigger:[6.2,6.2],reconstruction:[6.2,6.2]};
export function kedrState(stage,progress=0){
 const f=clamp(progress);
 const state={stage,progress:f,timeNS:0,tracks:[],hits:[],trackerHits:[],photons:[],calo:[],fragments:[],
  primary:false,triggered:false,built:false,fits:[],clusters:[],candidate:false,visibleEnergy:null,pi0Mass:null};
 if(!flight[stage])return state;
 const [t0,t1]=flight[stage],t=state.timeNS=t0+(t1-t0)*f;
 for(const {q,stop,at}of orbits){
  const end=Math.min(t,stop),points=Array.from({length:37},(_,i)=>at(end*i/36));
  const b={q,head:points.at(-1),points,arrived:t>=stop,stop};
  state.tracks.push(b);if(!q)state.photons.push(b);
 }
 state.hits=records.filter(h=>h.t<=t);
 state.trackerHits=state.hits.filter(tracker);state.calo=state.hits.filter(calorimeter);
 if(stage!=='trigger'&&stage!=='reconstruction')return state;
 const u=stage==='trigger'?f:1;
 const timing=state.hits.filter(h=>h.system==='TOF').map(h=>h.stamp);
 const coincident=timing.some(a=>timing.filter(b=>Math.abs(a-b)<.65).length>=2);
 state.primary=u>=.18&&coincident;
 state.triggered=state.primary&&u>=.38&&state.trackerHits.length>=24&&state.calo.reduce((e,h)=>e+h.energy,0)>.2;
 if(state.triggered)state.fragments=chunks.filter(h=>u>=h.arrival);
 state.built=u>=.92&&!!buildEvent(state.fragments);
 if(state.built&&stage==='reconstruction'){
  state.fits=completed.fits.slice(0,Math.floor(clamp(f/.64)*completed.fits.length));
  state.clusters=completed.clusters.slice(0,Math.floor(clamp((f-.64)/.24)*completed.clusters.length));
  if(f>=.93)Object.assign(state,completed);
 }
 return state;
}
