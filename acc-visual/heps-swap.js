import {booster,storage,transportAngles as A} from './layout.js';
import {connectorCurves,ringAt} from './beam-routes.js';

// Duan et al., arXiv:2608.16242, §§3–4, Figs. 3–4. The bunches share a
// longitudinal bucket at the merger, but start at different vertical actions.
// The 12:7 mm bump/separation ratio is retained. Both offsets and coherent
// motion are magnified. Display turns and the oscillation phase are schematic.
export const HEPS_SWAP=Object.freeze({
 extraction:2,arrival:14,release:28,brEnd:40,capture:54,
 bumpMm:12,separationMm:7,dampingMs:4.7,dwellMs:16,displaySeparation:1.5
});
const H=HEPS_SWAP,TAU=Math.PI*2,rb=connectorCurves.rb;
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const forward=(start,end)=>((start-end)%TAU+TAU)%TAU;
const firstArc=TAU+forward(A.boosterOut,A.boosterReturn);
const lastArc=TAU+forward(A.boosterReturn,A.boosterOut);
const bucketArc=2*TAU+forward(A.storageOut,A.storageIn);
const flight=H.arrival-H.extraction,rbSpeed=rb.getLength()/flight;
const startAngle=A.storageOut+H.extraction*rbSpeed/storage.r;
const bump=-H.displaySeparation*H.bumpMm/H.separationMm;
const atJoin=rbSpeed/booster.r;
// Ease into the transfer and back out without reversing or pausing the beam.
// The two booster arcs and the end of RB have the same speed at the join.
const arc=(u,span,left,right)=>span*u*u*(3-2*u)+u*(1-u)*(left*(1-u)-right*u);

export function swapPair(t){
 t=Math.max(0,Math.min(H.release,t));
 const inbound=t<H.arrival;
 const u=clamp((t-H.arrival)/(H.release-H.arrival));
 const angle=inbound
  ?A.boosterOut-arc(t/H.arrival,firstArc,1.48*firstArc,atJoin*H.arrival)
  :A.boosterReturn-arc(u,lastArc,atJoin*(H.release-H.arrival),.05*lastArc);
 const fresh=ringAt(booster,angle);
 const localBump=bump*smooth((t-H.arrival+1.24)/1.24)*smooth((H.arrival+.86-t)/.86);
 fresh.y+=localBump;
 let recovered,phase;
 if(t<H.extraction){
  phase='pre-kick';
  recovered=ringAt(storage,startAngle-rbSpeed*t/storage.r);
  const q=t/H.extraction,r=.13*Math.sin(4*Math.PI*q)*Math.sin(Math.PI*q)**2;
  recovered.x+=r*(recovered.x-storage.x)/storage.r;
  recovered.z+=r*(recovered.z-storage.z)/storage.r;
 }else if(inbound){
  phase='recycle';
  recovered=rb.getPointAt((t-H.extraction)/flight);
  // The rolled Lambertson brings the recycled bunch below the reference orbit.
  recovered.y+=(bump-H.displaySeparation)*smooth((t-H.arrival+2.62)/2.62);
 }else{
  phase='damp';
  recovered=fresh.clone();
  // Collapse the residual subpixel separation into the single outgoing packet.
  const envelope=Math.exp(-u*H.dwellMs/H.dampingMs)*(1-smooth((u-.75)/.25));
  recovered.y-=H.displaySeparation*Math.cos(10*Math.PI*u)*envelope;
 }
 return {fresh,recovered,phase,localBump,merge:smooth((u-.36)/.43),dampingMs:H.dwellMs*u};
}

function seconds(f){
 const local=f.modelTime??f.modelFrame?.elapsed;
 const amount=def=>clamp(Number.isFinite(f.progress)?f.progress:def);
 switch(f.shotId){
  case 'booster-return':return H.arrival*amount(0);
  case 'booster-merge':return H.arrival+(H.release-H.arrival)*amount(0);
  case 'booster-out':return H.release+(H.brEnd-H.release)*amount(((local??28)-28)/8);
  case 'storage-in':return H.brEnd+(H.capture-H.brEnd)*amount(((local??2.2)-2.2)/9.8);
  default:return null;
 }
}

// No accumulating animation clock. Direct chapter jumps, pauses and rewinds
// all reconstruct the same positions, including the still-empty SR bucket.
export function hepsSwapFrame(f){
 const t=seconds(f);
 if(t===null)return null;
 const pair=(f.shotId==='booster-return'||f.shotId==='booster-merge')?swapPair(t):null;
 const empty=(t-H.extraction)/(H.capture-H.extraction);
 const angle=A.storageOut-bucketArc*empty;
 const bucket=t>=H.extraction?ringAt(storage,angle):null;
 return {seconds:t,pair,bucket,bucketAngle:bucket?angle:null,returned:t>=H.capture};
}
