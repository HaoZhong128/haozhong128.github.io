// ALBA I. Lengths in metres, +x to the right, +z down in plan view.
// References and drawing precision: EPAC06 THPLS053 Fig. 2, EPAC08
// WEPC067 / WEPC068, IBIC16 MOPG22 Fig. 8 and IBIC17 MOPCC12 Fig. 1.
// Integrated bends and installed counts are constrained. Local longitudinal
// placements, RF straight in BO and magnified offsets are illustrative.
const PI=Math.PI,TAU=2*PI,deg=PI/180,clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t,wrap=(s,c)=>s-c*Math.floor(s/c);
const smooth=t=>{const x=clamp(t);return x*x*(3-2*x);};
const phase=(f,start,end)=>smooth((f-start)/(end-start));
const unit=a=>[Math.cos(a),0,Math.sin(a)],plus=(p,d,k=1)=>[p[0]+k*d[0],p[1]+k*d[1],p[2]+k*d[2]];
const shift=(p,q,t)=>p.map((x,j)=>mix(x,q[j],t));
function path(start,angle,pieces,periodic=false){
 let p=start,s=0,a=angle;
 for(const e of pieces){
  e.p=p;e.s=s;e.a=a;e.k=(e.angle||0)/e.length;
  p=advance(e,e.length);a+=e.angle||0;s+=e.length;
 }
 function advance(e,l){
  const half=e.k*l/2;
  return plus(e.p,unit(e.a+half),l*(half?Math.sin(half)/half:1));
 }
 function sample(t){
  const v=periodic?wrap(t,s):Math.min(s,Math.max(0,t));
  let lo=0,hi=pieces.length;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(pieces[mid].s<=v)lo=mid;else hi=mid;}
  return [pieces[lo],v-pieces[lo].s];
 }
 function at(t){return advance(...sample(t));}
 function dir(t){const [e,l]=sample(t);return unit(e.a+e.k*l);}
 return {C:s,pieces,at,dir,elements:[],end:p};
}
function ring(C,centres){
 const q=C/4,pieces=[];let s=0;
 for(let i=0;i<4;i++)for(const [center,length,angle] of centres){
  const a=i*q+center-length/2;pieces.push({length:a-s},{length,angle:angle*deg});s=a+length;
 }
 pieces.push({length:C-s});
 const mid=path([0,0,0],0,pieces).at(C/2);
 const R=path([0,0,-mid[2]/2],0,pieces,true);R.C=C;
 return R;
}
function add(r,kind,s,length,attrs={}){
 const id=attrs.id??kind+'-'+r.elements.length;
 const e={id,kind,s,length,p:r.at(s),d:r.dir(s),...attrs};
 r.elements.push(e);return e;
}
const boBends=[[2.98,1,5],...Array.from({length:8},(_,i)=>[31.2+(i-3.5)*6.03,2,10]),[59.42,1,5]];
const srBends=[6.90,11.46,21.46,28.60,38.60,45.74,55.74,60.30].map((s,i)=>[s+(i>=4?.000075:0),1.384,11.25]);
export const BO=ring(249.6,boBends),SR=ring(268.8003,srBends);
const sector=SR.C/4,boQ=BO.C/4;
const sQuad=[[4.12,.2],[4.53,.26],[5.27,.26],[8.29,.26],[8.93,.2],[9.74,.28],[13.27,.5],
 [14.2,.26],[18.72,.26],[19.65,.5],[23.25,.28],[26.8,.28],[30.4,.5],[31.36,.26]];
const sSext=[[4.92,.15],[5.78,.22],[7.89,.15],[8.64,.15],[9.33,.22],[10.23,.22],[12.56,.22],[13.8,.15],
 [19.08,.15],[20.26,.22],[22.69,.22],[23.59,.15],[26.41,.15],[27.36,.22],[30.93,.15]];
for(let i=0;i<4;i++){
 const u=boQ*i,v=sector*i;
 for(const [x,length,turn] of boBends)add(BO,'bend',u+x,length,{angle:turn*deg,family:length===1?'BM05':'BM10'});
 for(const [x,length,turn] of srBends)add(SR,'bend',v+x,length,{angle:turn*deg,family:'C'});
 for(let j=0;j<9;j++)add(BO,'quad',u+31.2+(j-4)*6.03,.36,{family:'QH02'});
 for(const side of [0,1]){
  const arm=x=>u+(side?boQ-x:x),cell=x=>v+(side?sector-x:x);
  for(const [x,len,family] of [[1.4,.36,'QH01'],[2.05,.2,'QV01'],[4.24,.2,'QV02']])add(BO,'quad',arm(x),len,{family});
  for(const [x,family] of [[4.93,'SV'],[6.64,'SH']])add(BO,'sext',arm(x),.15,{family});
  for(const [x,l] of sQuad)add(SR,'quad',cell(x),l,{family:'Q'+Math.round(l*1000)});
  for(const [x,l] of sSext)add(SR,'sext',cell(x),l,{family:'S'+Math.round(l*1000)});
 }
 for(let j=0;j<11;j++){
  const center=j===0?5.61:j===10?56.79:31.2+(j-5)*6.03+(i===3&&j===6?-.78:.7);
  add(BO,'bpm',u+center,.097);
  add(BO,'corrector',u+center+.266,.17,{vertical:j===0||j===10||j%2===1});
 }
}
add(BO,'cavity',2*boQ,1.65,{family:'PETRA',cells:5});
add(BO,'kicker',63.2,.44,{id:'BO-IN'});
for(const q of [1,2,3])for(const sign of [-1,1])add(SR,'cavity',q*sector+25.02+sign*.575,.5,{sector:4*q+2,family:'DAMPY'});
for(const q of [2,3])for(const sign of [-1,1])add(SR,'harmonic',q*sector+sign*.67,.43,{sector:q*4});
const kickPos=[-2.95,-1.78,1.22,2.39];
for(const [i,s] of kickPos.entries())add(SR,'kicker',wrap(s,SR.C),.7,{id:'K'+(i+1),sign:i===0||i===3?1:-1});
const medium=(n)=>Math.floor(n/4)*sector+[0,16.46,33.6,50.74][n%4];
export const ports=[];
for(const [n,bl,name,family] of [[3,'06','XAIRA','IVU'],[5,'11','NCD-SWEET','IVU'],[6,'13','XALOC','IVU'],
 [7,'15','3Sbar','IVU'],[9,'20','LOREA','EPU'],[10,'22','CLAESS','W'],[11,'24','CIRCE','EPU'],
 [13,'29','BOREAS','EPU'],[14,'31','FAXTOR','W']]){
 const s=medium(n);add(SR,'id',s,family==='W'?1.5:2,{name,family,bl,sector:n});ports.push({type:'ID',s,name,bl});
}
// Ports follow the present sequence of ALBA beamlines. Dipole light exits
// tangentially. The exact intercept along a magnet is not a survey marker.
for(const [q,b,bl,name] of [[0,0,'01','MIRAS'],[1,0,'09','MISTRAL'],[1,6,'16','NOTOS'],[2,6,'25','MINERVA']]){
 ports.push({type:'BM',s:sector*q+srBends[b][0]-(bl==='01'?.32:0),bl,name});
}
for(const port of ports){port.p=SR.at(port.s);port.d=SR.dir(port.s);port.at=x=>plus(port.p,port.d,x);}
const extraction=-24.22,exit=.51;
add(BO,'kicker',BO.C+extraction,.49,{id:'BO-OUT'});
// The kicker perturbs the orbit upstream of BM10. A small additional
// deflection models the gradient at the displaced trajectory. The septum
// deflects the extracted bunch only. Two equal BTS bends and a 9° injection
// septum return the beam parallel to the nominal SR orbit, 22 mm inside it.
// The final separation is drawn at 12× the physical offset for readability.
function buildTransfer(){
 const a=-35*deg,k=-.19*deg,gd=9.87*deg,spt=-4.95*deg;
 const p=BO.at(extraction),goal=plus(SR.at(exit),[0,0,1],.264);
 const d=a+k+gd+spt,d2=(d-9*deg)*.5,d3=-9*deg;
 const bend=-d2-9*deg;
 const kick=.245,boBend=24.22-(31.2-1.5*6.03),boSeptum=4.34;
 const items=[{length:kick,angle:k},{length:boBend-1-kick},{length:2,angle:gd},
  {length:boSeptum-boBend-1-.465},{length:.93,angle:spt},
  {length:0},{length:1.32,angle:bend},{length:2.41},{length:1.32,angle:bend},{length:0},
  {length:1.744,angle:9*deg}];
 // Solve the two remaining drift lengths from the measured ring endpoints.
 let first=items[5],last=items[9];first.length=last.length=1;
 const residual=path(p,a,items).end,dx=goal[0]-residual[0],dz=goal[2]-residual[2],det=Math.sin(d3-d);
 first.length+=(dx*Math.sin(d3)-dz*Math.cos(d3))/det;
 last.length+=(dz*Math.cos(d)-dx*Math.sin(d))/det;
 const R=path(p,a,items),centre=i=>items[i].s+items[i].length/2;
 const b1=centre(6),b2=centre(8),srSeptum=centre(10);
 add(R,'septum',boSeptum,.93,{id:'EX-SEPTUM'});
 add(R,'bend',b1,1.32,{angle:bend});add(R,'bend',b2,1.32,{angle:bend});
 add(R,'septum',srSeptum,1.744,{id:'SR-SEPTUM'});
 for(const x of [boSeptum+4.57,boSeptum+5.76,b1-1.57,b1+1.52,b2-1.23,b2+1.66,b2+2.8])add(R,'quad',x,.26);
 for(const x of [boSeptum+3.8,b1+1.83,srSeptum-3.29])add(R,'corrector',x,.18,{vertical:true});
 for(const x of [boSeptum+4.18,b1-1.15,b2-1.62,srSeptum-1.85])add(R,'bpm',x,.09);
 for(const x of [boSeptum+5.01,b1-2.46,srSeptum-2.36])add(R,'fsotr',x,.15);
 for(const x of [boSeptum+5.34,srSeptum-2.7])add(R,'fct',x,.14);
 const monitors=[boBend,b1,b2].map(s=>{
  const source=R.at(s),d=R.dir(s),mirror=plus(source,d,1.16);
  const lens=plus(mirror,[0,1,0],.34),ccd=plus(mirror,[0,1,0],.79);
  return {s,d,source,mirror,lens,ccd};
 });
 return {R,info:{extraction,boBend,boSeptum,b1,b2,srSeptum,exit,monitors,kickPos}};
}
const transfer=buildTransfer();
export const BTS=transfer.R,stations=transfer.info;
for(const r of [BO,SR,BTS])r.elements.sort((a,b)=>a.s-b.s);

// Separate clocks for a one-turn kick, the magnet ramp, transverse damping
// and top-up. A single blue marker can stand for a whole train. Sampling
// betatron phase stroboscopically keeps its sign visible on a long time axis.
export const ringStages=['boInjection','boFocus','boRamp','extraction','transfer','monitor',
 'bump','damping','topup','storage','rf','harmonic'];
const dx=12e-3; // 12× transverse displacements only, in metres per mm
const rf=SR.elements.filter(e=>e.kind==='cavity'),arcs=SR.elements.filter(e=>e.kind==='bend');
const gain=1024/6,burst=400,rev=BO.C/.299792458;
export function rfState(s){
 const srS=Math.max(0,Math.min(SR.C,s));
 let loss=0,kick=0,rfCount=0;
 for(const e of arcs)loss+=32*clamp((srS-e.s)/e.length+.5);
 for(const e of rf){kick+=gain*phase(srS,e.s-.13,e.s+.13);if(srS>=e.s)rfCount++;}
 return {srS,deltaKeV:kick-loss,rfCount};
}
export function profileAt(s){
 // A qualitative envelope, not an optics solution. QF centre = large
 // horizontal beta. The combined-function magnet reverses the preference.
 const c=Math.cos(TAU*(wrap(s,boQ)-31.2)/6.03);
 return {sigmaX:Math.sqrt(.735+.595*c),sigmaY:Math.sqrt(.677-.505*c)};
}
export function closedBump(s){
 let x=wrap(s+SR.C/2,SR.C)-SR.C/2;
 const [k1,k2,k3,k4]=kickPos;
 return -10*Math.min(clamp((x-k1)/(k2-k1)),clamp((k4-x)/(k4-k3)));
}
export function bunchAt(s,bump=0,offset=0){
 const d=SR.dir(s);
 // Negative x in the beam frame points toward the tunnel centre.
 return plus(SR.at(s),[d[2],0,-d[0]],dx*(offset+bump*closedBump(s)));
}
function oscillation(turn,envelope=1){
 const a=turn*TAU*.155,c=Math.cos(a),s=Math.sin(a);
 return {offsetMm:envelope*(-12*c+2*s),slopeMrad:envelope*(1.2*s+.2*c)};
}
const spots=Array.from({length:288},(_,i)=>{
 const v=Math.sqrt(-2*Math.log((i+.5)/288)),phi=TAU*(i*.61803398875);
 return [.2*v*Math.cos(phi),.1*v*Math.sin(phi)];
});
// Use a deterministic permutation so that recording a partial exposure
// does not start with the tails of a Gaussian and work inwards.
const hits=spots.map((_,i)=>spots[(i*113+17)%288]);
function timeMap(t,keys){
 for(let j=1;j<keys.length;j++){
  const [a,x]=keys[j-1],[b,y]=keys[j];
  if(t<=b)return mix(x,y,(t-a)/(b-a));
 }
 return keys.at(-1)[1];
}
// Hold the two passages through the kicker longer than the intervening arc.
// The nanosecond readout is the same clock that advances the bunch.
const injectionClock=[[0,0],[.12,6],[.26,63],[.37,210],[.49,400],[.61,672],[.68,790],[.75,825],[.85,rev],[.91,836],[1,rev+(boQ+18.5-63.2)/.299792458]];
const rfMid=rf[0].s+.575;
const rfClock=[[0,0],[.165,rfMid-1.6],[.51,rfMid+1.6],[.61,rf[2].s-1.1],
 [.73,rf[3].s+1.1],[.83,rf[4].s-1.1],[.95,rf[5].s+1.1],[1,SR.C]];
// One common longitudinal coordinate for arriving bunches and their target RF buckets.
// Compress the interval between injections but match both speeds throughout capture.
export const spacing=SR.C/448;
export function refillState(f){
 const d=f<.8?BTS.C*(f-.8)*10:spacing*(f-.8)*200;
 const target=exit+d,lead=BTS.C+d,buckets=Math.min(40,Math.max(0,Math.floor(d/spacing+1e-8)+1));
 return {lead,buckets,target};
}
export function refillAt(delta){
 if(delta<=0)return BTS.at(BTS.C+delta);
 // Continue along the blade exit and compress the capture time in this full-ring view.
 return bunchAt(exit+delta,1-phase(delta,.32,3.25),-12*(1-phase(delta,.62,4.6)));
}
export function ringState(stage,progress){
 const f=clamp(progress||0);
 const a={stage,f,focus:[0,0,0],distance:133,azimuth:0,elevation:1.16,beam:[0,0,0],boS:0,srS:0,
  energyMeV:3000,fieldT:.873,timeNs:0,kick:0,turn:0,rampMs:0,btsM:0,station:2,
  monitorHits:[],monitorSigma:[.20,.10],monitorTheta:45,offsetMm:0,bumpMm:0,slopeMrad:0,
  dampingMs:0,currentMA:250,buckets:0,topupMin:0,deltaKeV:0,rfCount:0,harmonic:0,peak:1,spread:1};
 function camera(focus,distance,azimuth=0,elevation=1.03){Object.assign(a,{focus,distance,azimuth,elevation});}
 if(stage==='boInjection'){
  a.timeNs=timeMap(f,injectionClock);
  a.kick=1-phase(a.timeNs,burst*.67,burst);
  a.turn=a.timeNs/rev;a.boS=wrap(63.2+BO.C*a.turn,BO.C);
  a.beam=BO.at(a.boS);a.energyMeV=80;
  const zoom=phase(f,.11,.305)*(1-phase(f,.58,.78)),depart=phase(f,.84,.945);
  const local=shift(BO.at(63.2),a.beam,.48+.52*depart);
  camera(shift(local,[0,0,0],zoom),mix(5.5+5*depart,130,zoom),mix(-PI/2,-.89,zoom)-.49*depart,mix(.9,1.22,zoom));
 }else if(stage==='boFocus'){
  a.energyMeV=80;a.boS=boQ+18.5+19.3*f;a.beam=BO.at(a.boS);
  Object.assign(a,profileAt(a.boS));
  camera(a.beam,9.3,-Math.atan2(BO.dir(a.boS)[2],BO.dir(a.boS)[0])+.14,.71);
 }else if(stage==='boRamp'){
  a.rampMs=150*f;a.energyMeV=80+2920*(1-Math.cos(PI*f))/2;
  a.turn=f*(7+(BO.C+extraction-boQ-37.8)/BO.C);
  a.boS=wrap(boQ+37.8+a.turn*BO.C,BO.C);a.beam=BO.at(a.boS);
  camera([0,0,0],130,-.31,1.19);
 }else if(stage==='extraction'||stage==='transfer'){
  const first=stage==='extraction',end=stations.boSeptum+1.35;
  a.btsM=first?end*f:mix(end,BTS.C,f);
  a.boS=BO.C+extraction+a.btsM;a.beam=BTS.at(a.btsM);
  // The illustrated train crosses the whole transfer in under 90 ns, within the 400 ns pulse.
  a.kick=1;
  a.timeNs=a.btsM/.299792458;
  camera(first?BTS.at(2.84):a.beam,first?7.2:10.7,.39,1.2);
 }else if(stage==='monitor'){
  const {s,source,mirror,lens,ccd}=stations.monitors[1];
  a.btsM=s-1.05+4.4*clamp(f/.52);a.beam=BTS.at(a.btsM);
  const x=clamp((f-.125)/.44)*1.95;
  a.ray=x<1.16?shift(source,mirror,x/1.16):shift(mirror,ccd,(x-1.16)/.79);
  a.photonProgress=clamp((f-.125)/.44);a.monitorHits=hits.slice(0,Math.floor(hits.length*clamp((f-.565)/.415)));
  const zoom=phase(f,.42,.89);
  camera(shift(shift(source,lens,.62),ccd,zoom),mix(4.5,1.28,zoom),.39,mix(.51,1.24,zoom));
 }else if(stage==='bump'){
  a.timeNs=f*5500;a.kick=Math.sin(f*PI);a.bumpMm=-10*a.kick;
  a.turn=Math.max(0,(a.timeNs-2750)/896.62);
  Object.assign(a,oscillation(a.turn));
  a.btsM=Math.min(BTS.C,BTS.C+8.8*(f-.5));a.srS=exit+5.14*Math.max(0,f-.5);
  a.beam=f<.5?BTS.at(a.btsM):bunchAt(a.srS,a.kick,a.offsetMm);
  a.stored=bunchAt(f<.5?-3.64+8.3*f:a.srS,a.kick);
  camera(SR.at(-.12),8.35,0,1.31);
 }else if(stage==='damping'){
  a.dampingMs=14*f;a.turn=a.dampingMs*1e6/896.62;
  // Actual damping clock, decimated phase snapshots. The pulse is over.
  a.sampleTurns=2750/896.62+16*f;
  Object.assign(a,oscillation(a.sampleTurns,Math.exp(-a.dampingMs/3.2)));
  a.srS=3.08;a.beam=bunchAt(a.srS,0,a.offsetMm);a.stored=SR.at(a.srS);
  camera(a.stored,2.38,.13,1.17);
 }else if(stage==='topup'){
  Object.assign(a,refillState(f));
  a.topupMin=20*Math.min(1,f/.8);
  a.currentMA=250-.12*a.topupMin+2.4*a.buckets/40;
  const before=exit-BTS.C;
  a.srS=wrap(f<.7?mix(before-2*SR.C,before,f/.7):a.target,SR.C);a.beam=SR.at(a.srS);
  camera([0,0,0],137);
 }else if(stage==='storage'){
  a.turn=4*f;a.srS=wrap(a.turn*SR.C,SR.C);a.beam=SR.at(a.srS);
  camera([0,0,0],137);
 }else if(stage==='rf'){
  Object.assign(a,rfState(timeMap(f,rfClock)));a.beam=SR.at(a.srS);
  const zoom=phase(f,.073,.201)*(1-phase(f,.49,.59));
  camera(shift([0,0,0],SR.at(rfMid),zoom),mix(137,4.6,zoom),-3*PI/4*zoom,mix(1.17,.71,zoom));
 }else if(stage==='harmonic'){
  // Linear synchrotron approximation for an adiabatic change at fixed
  // longitudinal emittance. This is not an equilibrium bunch length prediction.
  a.harmonic=phase(f,.12,.92);a.spread=(1-.87*a.harmonic)**(-.25);a.peak=1/a.spread;
  a.srS=2*sector+mix(-1.72,1.72,f);a.beam=SR.at(a.srS);
  camera(SR.at(2*sector),4.56,-PI,.82);
 }
 a.fieldT=.873*a.energyMeV/3000;
 return a;
}
