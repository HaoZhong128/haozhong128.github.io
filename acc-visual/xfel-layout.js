// Topology is preserved; lengths and fan angles are rescaled for inspection.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export const MODULES=[{id:'A1',count:1,start:5,end:14,y:3,frequency:1.3},{id:'AH1',count:1,start:17,end:23,y:3,frequency:3.9},{id:'L1',count:4,start:48,end:57,y:0,frequency:1.3},{id:'L2',count:12,start:79,end:104,y:0,frequency:1.3},{id:'L3',count:80,start:128,end:248,y:0,frequency:1.3}];
export const BC=[{id:'BC0',start:32,end:44,height:3.2,energy:.13},{id:'BC1',start:61,end:74,height:3.2,energy:.7},{id:'BC2',start:109,end:122,height:3.2,energy:2.4}];
export const UNDULATORS=[{id:'sase1',start:290,end:332,z:0,segments:35,periodMM:40,afterburners:0},{id:'sase2',start:290,end:332,z:34,segments:35,periodMM:40,afterburners:0},{id:'sase3',start:358,end:383.2,z:-34,segments:21,periodMM:68,afterburners:4}];
export const EXPERIMENT={mirror1:411,mirror2:418,sample:436,detector:445,halfSize:3,hole:.24};
export function chicanePath(bc,u,delta=0){
 u=clamp(u);const bend=.08,integral=x=>x<=0?0:x>=bend?x-bend/2:x/2-bend*Math.sin(Math.PI*x/bend)/(2*Math.PI);
 const shape=(integral(u)-integral(u-.24)-integral(u-.68)+integral(u-.92))/.24;
 return [mix(bc.start,bc.end,u),u===0||u===1?0:-bc.height*shape/(1+delta),0];
}
export function linacPoint(x){if(x<24)return [x,3,0];if(x<30)return [x,3*(1-smooth((x-24)/6)),0];for(const bc of BC)if(x>=bc.start&&x<=bc.end)return chicanePath(bc,(x-bc.start)/(bc.end-bc.start));return [x,0,0];}
export const sample=(fn,n=120)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function tangent(fn,u){const a=fn(clamp(u-.0001)),b=fn(clamp(u+.0001)),d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);return d.map(v=>v/(len||1));}
export function arcTable(fn,n=400){const points=sample(fn,n),lengths=[0];for(let i=1;i<=n;i++)lengths.push(lengths[i-1]+Math.hypot(...points[i].map((v,k)=>v-points[i-1][k])));return {points,lengths,length:lengths[n]};}
export function pointAtDistance(tab,s){if(s<0)return [tab.points[0][0]+s,...tab.points[0].slice(1)];if(s>tab.length)return [tab.points.at(-1)[0]+s-tab.length,...tab.points.at(-1).slice(1)];let lo=0,hi=tab.lengths.length-1;while(hi-lo>1){const m=(hi+lo)>>1;if(tab.lengths[m]<s)lo=m;else hi=m;}const f=(s-tab.lengths[lo])/(tab.lengths[hi]-tab.lengths[lo]||1);return tab.points[lo].map((v,k)=>mix(v,tab.points[hi][k],f));}
const nominalBC=arcTable(u=>chicanePath(BC[0],u)),derivative=(arcTable(u=>chicanePath(BC[0],u,.001)).length-arcTable(u=>chicanePath(BC[0],u,-.001)).length)/.002;
export const COMPRESSION_CHIRP=.72/(-derivative);
export const RF_PHASE=.32;
export function harmonicVoltage(phase,harmonic=true){return Math.cos(phase+RF_PHASE)-(harmonic?Math.cos(RF_PHASE)*Math.cos(3*phase)/9:0);}
export function chirpDelta(initial){const phase=initial*.12;return COMPRESSION_CHIRP*(harmonicVoltage(phase)-harmonicVoltage(0))/(Math.sin(RF_PHASE)*.12);}
const compressionPaths=Array.from({length:72},(_,i)=>{const initial=(i/71-.5)*2.8,delta=chirpDelta(initial);return {initial,delta,tab:arcTable(u=>chicanePath(BC[0],u,delta))};});
export function compressionPacket(f){const s=mix(-3,nominalBC.length+4,clamp(f));return compressionPaths.map(({initial,tab},i)=>{const p=pointAtDistance(tab,s+initial);p[2]+=.07*Math.sin(i*2.4);return p;});}
export function compressionEnergy(i){return compressionPaths[i%72].delta;}
function curve(a,b,t){const f=smooth(t);return [mix(a[0],b[0],t),mix(a[1],b[1],f),mix(a[2],b[2],f)];}
export function routePoint(name,u){u=clamp(u);
 switch(name){
 case 'north':return [mix(258,334,u),0,0];
 case 'south':{const x=mix(258,354,u);return x<288?curve([258,0,0],[288,0,34],(x-258)/30):x<=334?[x,0,34]:curve([334,0,34],[354,-5,48],(x-334)/20);}
 case 't4':{const x=mix(334,389,u);return x<355?curve([334,0,0],[355,0,-34],(x-334)/21):[x,0,-34];}
 case 'northDump':return curve([389,0,-34],[407,-5,-48],u);
 case 'tld':return curve([254,0,0],[280,-5,-14],u);
 case 'photon1':return [mix(334,410,u),0,0];
 case 'photon2':return [mix(334,444,u),0,34];
 case 'photon3':return [mix(389,444,u),0,-34];
 default:throw new Error('Unknown XFEL route '+name);
 }
}
export const ROUTES=['north','south','t4','northDump','tld'];
// Paraxial KB construction in two orthogonal planes. Grazing angles are magnified.
export const KB_SLOPE=.3,KB_FOCUS=[436,7.5,5.4];
export function kbParabola(i){const xm=i===0?EXPERIMENT.mirror1:EXPERIMENT.mirror2,d=EXPERIMENT.sample-xm,transverse=KB_FOCUS[i+1],f=(Math.hypot(d,transverse)-d)/2;return {xm,f,transverse};}
export function kbSurface(i,x){const {f,transverse}=kbParabola(i);return transverse-2*Math.sqrt(f*(EXPERIMENT.sample+f-x));}
export function kbIntersections(y=0,z=0){const s=EXPERIMENT.sample,a=kbParabola(0),b=kbParabola(1),x1=s+a.f-(y-a.transverse)**2/(4*a.f),x2=s+b.f-(z-b.transverse)**2/(4*b.f);return [[x1,y,z],[x2,mix(y,KB_FOCUS[1],(x2-x1)/(s-x1)),z]];}
export function opticalPoint(x,y=0,z=0){const [a,b]=kbIntersections(y,z),s=EXPERIMENT.sample;return [x,x<a[0]?y:mix(y,KB_FOCUS[1],(x-a[0])/(s-a[0])),x<b[0]?z:mix(z,KB_FOCUS[2],(x-b[0])/(s-b[0]))];}
const norm=Math.hypot(1,KB_SLOPE,KB_SLOPE);export const EXPERIMENT_AXIS=[1/norm,KB_SLOPE/norm,KB_SLOPE/norm];
const ny=Math.hypot(1,KB_SLOPE),ey=[-KB_SLOPE/ny,1/ny,0],ez=[-EXPERIMENT_AXIS[2]*ey[1],EXPERIMENT_AXIS[2]*ey[0],EXPERIMENT_AXIS[0]*ey[1]-EXPERIMENT_AXIS[1]*ey[0]];
export function experimentPoint(x,y=0,z=0){const base=opticalPoint(EXPERIMENT.sample);return base.map((v,i)=>v+x*EXPERIMENT_AXIS[i]+y*ey[i]+z*ez[i]);}
export function packet(center,n=48,length=.7,radius=.08){return Array.from({length:n},(_,i)=>[center[0]+(i/(n-1)-.5)*length,center[1]+radius*Math.sin(i*2.4),center[2]+radius*Math.cos(i*2.4)]);}

// Longitudinal separation in the moving frame, measured along the reference
// curve. Projecting raw x would fake a change in bunch length at every bend.
const rms=xs=>{const mean=xs.reduce((a,b)=>a+b,0)/xs.length;return Math.sqrt(xs.reduce((a,b)=>a+(b-mean)**2,0)/xs.length);};
const inputRms=rms(compressionPaths.map(p=>p.initial));
export function bunchProfile(f){
 const reference=pointAtDistance(nominalBC,mix(-3,nominalBC.length+4,clamp(f)));
 const u=(reference[0]-BC[0].start)/(BC[0].end-BC[0].start);
 const part=clamp(u)*(nominalBC.lengths.length-1),k=Math.min(nominalBC.lengths.length-2,Math.floor(part));
 const length=tab=>mix(tab.lengths[k],tab.lengths[k+1],part-k);
 const samples=compressionPaths.map(({initial,tab,delta})=>({s:initial+length(nominalBC)-length(tab),delta}));
 return {samples,ratio:rms(samples.map(p=>p.s))/inputRms};
}
