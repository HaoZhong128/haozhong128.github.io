import {clamp,ease,lerp,unit,mix,pose,add} from './indus-time.js';
export const bl04Stages=['bl04Fan','bl04Front','bl04Window','bl04Blades','bl04Slit','bl04White','bl04Crystal','bl04Return','bl04Fixed','bl04Exit','bl04Gate','bl04I0','bl04Pencil','bl04Phantom','bl04Pixel','bl04Pass','bl04Xrf','bl04Line','bl04Row','bl04Raster','bl04Peaks','bl04Contrast','bl04Maps'];
// Metres. The 2021 window/slit stations supersede the earlier layout.
// Remaining inter-device distances and the scanner dimensions are illustrative.
export const B={be:18.5,blade:19,slit:19.5,first:21.6,exit:22.35,gate:22.85,exitBe:23.45,ion:23.85,pencil:24.42,
 sample:24.72,camera:24.936,side:.182,pitch:.0016,out:.025};
export const bl04Entry={focus:[0,0,0],direction:unit([-.3,.67,1]),distance:3.6};
export function dcm(energy){
 const lambda=12.39841984/energy,theta=Math.asin(lambda/(2*3.1356));
 return {lambda,theta,x2:B.first+B.out/Math.tan(2*theta)};
}
// s denotes the projection along +x, including the rising leg.
export function pathAt(energy,white=false){
 const {theta,x2}=dcm(energy);
 return {C:B.camera,at(x){return [x,white?0:B.out*clamp((x-B.first)/(x2-B.first)),0];},
  dir(x){return !white&&x>B.first&&x<x2?[Math.cos(2*theta),Math.sin(2*theta),0]:[1,0,0];}};
}
export const bl04Path=pathAt(24);
export const rows=[
 {symbol:'Mo',line:17.479,edge:20.000,color:'#7653c6',n:6,mu:1.24,gain:151},
 {symbol:'Ni',line:7.478,edge:8.333,color:'#00847e',n:5,mu:.85,gain:137},
 {symbol:'Fe',line:6.404,edge:7.112,color:'#bc4c32',n:6,mu:.72,gain:124},
 {symbol:'Cu',line:8.048,edge:8.979,color:'#ba700c',n:5,mu:.94,gain:143},
 {symbol:'Zn',line:8.639,edge:9.659,color:'#216ac4',n:6,mu:1.06,gain:158}
];
export const NX=30,NY=25;
export const spots=rows.flatMap(({n},i)=>Array.from({length:n},(_,j)=>({u:j*5+2,v:i*5+2,i,j,percent:(6-j)*.1})));
export const identify=channels=>{
 const peak=Math.max(...channels);return peak<4?-1:channels.indexOf(peak);
};
// Synthesise two independent detector channels. Element assignment below
// is blind to the layout of the phantom, including blank pixels.
const Emin=5,bin=.025,channelCount=561;
export const halfROI=.14,inner=.245,outer=.355;
const gaussian=x=>Math.exp(-.5*(x/.083)**2);
const template=rows.map(({line})=>{
 const central=[],wings=[],lineShape=new Float32Array(channelCount);
 let norm=0;
 for(let j=0;j<channelCount;j++){
  const d=Math.abs(Emin+bin*j-line);
  lineShape[j]=gaussian(d);
  if(d<halfROI){central.push(j);norm+=lineShape[j];}
  if(d>=inner&&d<=outer)wings.push(j);
 }
 return {central,wings,norm,lineShape};
});
const sum=(a,idx)=>idx.reduce((s,i)=>s+a[i],0);
export function analyseXRF(data){
 const windows=template.map(({central,wings,norm})=>{
  const background=sum(data,wings)/wings.length;
  return Math.max(0,(sum(data,central)-central.length*background)/norm);
 });
 const element=identify(windows);
 return {windows,element,response:element<0?0:windows[element]/rows[element].gain};
}
const cache=new Map();
export function signalAt(u,v){
 const key=v*NX+u;
 if(cache.has(key))return cache.get(key);
 const col=Math.floor(u/5),row=Math.floor(v/5),r=rows[row],a=Math.hypot(u%5-2,v%5-2);
 const percent=col<r.n&&a<=2.12?(6-col)*.1:0;
 const monitor=10000+Math.round(530*Math.sin(.83*u+.187*v)),dark=13;
 const raw=dark+Math.round(monitor*Math.exp(-.12-r.mu*percent));
 const T=(raw-dark)/monitor,tau=-Math.log(T);
 const data=new Uint8Array(channelCount);
 const shape=template[row].lineShape;
 for(let j=0;j<channelCount;j++){
  const baseline=2.24+.34*Math.cos(j*.115)+.53*Math.sin(j*1.43+key*2.585);
  data[j]=Math.round(baseline+shape[j]*r.gain*percent);
 }
 const pixel={u,v,T,tau,percent,data,monitor,dark,raw,...analyseXRF(data)};
 cache.set(key,pixel);
 return pixel;
}
export const pixels=Array.from({length:NX*NY},(_,i)=>{
 const v=Math.floor(i/NX),u=v%2?NX-1-i%NX:i%NX;
 return signalAt(u,v);
});
export function spectrum(p,E){
 const x=clamp((E-Emin)/bin,0,channelCount-1),k=Math.floor(x);
 return lerp(p.data[k],p.data[k+1]??p.data[k],x-k);
}
const sumData=new Uint32Array(channelCount);
for(const p of pixels)for(let j=0;j<channelCount;j++)sumData[j]+=p.data[j];
export const sumPixel={data:sumData,...analyseXRF(sumData)};
export const hue=p=>p.element<0?'#dbe5ed':rows[p.element].color;
export const blank=[0,0,0];
const up=unit([-.24,.54,1]),front=unit([-.84,.33,.53]),side=unit([-.13,.14,1]),behind=unit([-.3,.57,-1]);
const plate=unit([-1,.17,-1]),top=unit([-.66,1,-.64]),both=unit([-.83,1,-1.1]),nose=unit([-.18,.35,-1]);
const entry=bl04Entry;
const ends=[[entry.distance,entry.direction],[5.9,up],[1.52,up],[.53,front],[.47,front],[1.32,up],
 [3.15,up],[.32,side],[.47,side],[.65,side],[.68,up],[.63,front],[.65,up],[.39,behind],[.155,plate],
 [.135,plate],[.61,both],[.49,both],[.177,plate],[.158,plate],[.161,plate],[.17,plate],[.174,plate],[.78,both]];
const peaks=[[.65,6.52,up],[.48,9.25,up],[.58,.37,front],[.52,.343,front],[.44,.53,front],[.55,4.65,up],
 [.39,.82,side],[.44,.335,side],[.55,.62,side],[.6,.57,front],[.46,1.0,up],[.46,.43,up],[.5,.39,nose],[.47,.61,both],
 [.49,.099,plate],[.54,.29,top],[.5,.26,behind],[.53,.47,both],[.5,.18,plate],[.55,.196,plate],
 [.55,.17,plate],[.53,.15,plate],[.65,.205,plate]];
const sample=[B.sample,B.out,0],sensor=[B.camera,B.out,0],sideHit=[B.sample,B.out,-B.side];
const bench=[B.sample+.053,B.out,-.039];
export function bl04State(stage,value){
 const i=bl04Stages.indexOf(stage);if(i<0)return null;
 const f=clamp(value),w=ease(f),e=(a,b)=>ease(f,a,b);
 const energy=i<8?12:i===8?12+23*e(.04,.55)-11*e(.55,.96):24;
 const {theta,x2,lambda}=dcm(energy);
 const lift=i<6?0:i===6?e(.28,.64):1,white=i===5||i===6&&f<=.035,mono=i>=6&&lift===1;
 const path=pathAt(energy,!mono);
 const gate=i<5?0:i===5?e(.05,.33):i===6?1-e(.045,.24):i<10?0:i===10?e(.15,.56):i<20?1:0;
 const aperture=i<4?1:i===4?1-e(.12,.86):0;
 const exitOpen=i<9?1:i===9?1-e(.25,.9):0;
 const width=lerp(12,105,aperture),height=lerp(2,10,aperture);
 const offset=i===3?Math.sin(2*Math.PI*w)*.72:0;
 const left=(1-offset)/2,right=(1+offset)/2;
 const fly=(a,b)=>lerp(a,b,w);
 const pivot=B.first+.067,xlo=x2+.066;
 let x=[fly(0,4.5),fly(4.5,18.16),fly(18.16,18.7),fly(18.7,19.19),fly(19.19,19.8),lerp(19.8,B.exitBe,e(0,.82)),
  lerp(B.first-.18,B.first,e(.64,1)),fly(B.first,xlo),xlo,fly(xlo,22.62),lerp(22.62,B.exitBe,e(.56,1)),fly(B.exitBe,24.09),
  fly(24.09,24.65),fly(24.65,B.sample)][i]??B.sample;
 const beamLimit=i===6&&f<=.035?B.exitBe:i===6&&f<.64?B.first-.18:x;
 const [a,b]=[ends[i],ends[i+1]],[mid,dist,dir]=peaks[i];
 const view=pose(f,[[0,blank,...a],[mid,blank,dist,dir],[1,blank,...b]]);
 const target=path.at(x);
 let point=target,focus=target;
 if(i===6){
  focus=mix([B.exitBe,0,0],[B.first,0,0],e(0,.56));
  point=f<.5?null:target;
 }
 if(i===7)focus=mix([B.first,0,0],[xlo,B.out,0],w);
 if(i===8)focus=[lerp(xlo,pivot,e(0,.38))-e(.72,1)*(pivot-xlo),B.out,0];
 if(i===10)focus=[lerp(22.62,B.gate,e(0,.3))+e(.56,1)*(B.exitBe-B.gate),B.out,0];
 const arrival=i===15?e(.08,.56):i===16?e(.19,.58):0;
 if(i===15||i===16){
  const receiver=i===15?sensor:sideHit;
  const start=i===15?sample:bench;
  const finish=i===15?bench:sample;
  point=f<.67?mix(sample,receiver,arrival):null;
  focus=mix(mix(start,receiver,arrival),finish,e(.61,1));
 }
 if(i===22)focus=mix(sample,bench,e(.62,1));
 // Leave room for the readout above the sample during the map review.
 if(i>=19)focus=add(focus,[0,.016*(i===19?e(.8,1):i===22?1-e(.62,1):1),0]);
 // The first full stripe is the Mo row, including its five pixel lines.
 const n=NX*NY,ribbon=NX*5;
 const amount=i<18?0:i===18?ribbon*clamp((f-.15)/.85):i===19?lerp(ribbon,n,f):n;
 const written=Math.floor(amount+1e-8),last=pixels[written-1]??null;
 const index=Math.min(n-1,written),p=pixels[index],prev=pixels[Math.max(0,index-1)];
 const step=amount===n?1:ease(amount-written,0,.19);
 const review=i>=20;
 const which=i===20?Math.min(4,Math.floor(f*5)):i===21?4:i===22?Math.min(4,Math.floor(f*5)):0;
 const column=i===21?Math.min(5,Math.floor(6*f)):0;
 const selected=signalAt(2+column*5,2+which*5);
 const pixel=review?selected:i<18?signalAt(2,2):p;
 const u=i<18?2:i===18&&f<.15?2*(1-e(0,.15)):review?pixels.at(-1).u:lerp(prev.u,p.u,step);
 const v=i<18?2:i===18&&f<.15?2*(1-e(0,.15)):review?pixels.at(-1).v:lerp(prev.v,p.v,step);
 const moving=i===18&&f<.15||i>=18&&!review&&step<1&&written>0;
 const exposing=i>=14&&i<20&&!moving;
 const line=pixel.element>=0?rows[pixel.element].line:0;
 const I0=i===11?.93+.056*Math.cos(w*2*Math.PI):i>=14?pixel.monitor/10000:.986;
 const dwell=i===14?w:i>=15?1:0;
 return {stage,f,i,energy,theta,x2,lambda,white,mono,lift,gate,path,x,beamLimit,offset,left,right,width,height,exitOpen,
  I0,dwell,arrival,pixel,line,u,v,exposing,moving,written,last,which,column,review,point,focus,direction:view.direction,distance:view.distance};
}
