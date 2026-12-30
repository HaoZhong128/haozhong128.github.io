import {openLine} from './facility-orbits.js';
import {add,sub,mul,mix,unit,lerp,clamp,smooth,fraction} from './fermi-time.js';
// The intersection of the incoming and outgoing tangents is the reference
// location of each magnet. Replace each corner by an exact circular arc.
const rad=Math.PI/180,east=[1,0,0],dir=a=>[Math.cos(a),0,Math.sin(a)];
function route(p,spec,tail){
 let s=0,deduct=0,a=0;
 const bends=spec.map(([l,length,turn])=>{
  const cut=length/turn*Math.tan(turn/2);
  s+=l-deduct-cut+length;deduct=cut;a+=turn;
  return [s-length/2,length,turn];
 });
 const path=openLine(p,0,s+tail-deduct,bends);
 return {...path,bends};
}
const turn=3*rad,pair=4,start=178,gap=(1-2*pair*Math.sin(turn))/Math.sin(2*turn);
export const spreader=[2,1].map(offset=>{
 const mid=gap+(offset-1)/Math.sin(2*turn);
 const d=204-start-2*pair*Math.cos(turn)-mid*Math.cos(2*turn);
 return route([174,0,0],[[4,.87,-turn],[pair,.87,-turn],[mid,.87,turn],[pair,.87,turn]],d);
});
export const selection=[[0,1,4,5],[0,1,2,3]];
const angle=15.7*rad,dx=1/Math.tan(angle),dz=1/Math.sin(angle);
export const dumps=[0,1].map(i=>route([267,0,i-2],[
 [2.7+i*dx,1.183,angle],[5.14+(1-i)*dz,2.373,2*angle],[6.22,2.373,2*angle]
],6.15));
const bend=(line,i)=>{const [s,L,theta]=line.bends[i];return {line,s,L,theta,point:line.at(s)};};
export const stations={
 split:[bend(spreader[1],0),bend(spreader[1],1),bend(spreader[1],2),bend(spreader[1],3),bend(spreader[0],2),bend(spreader[0],3)],
 dump:[bend(dumps[0],0),bend(dumps[1],0),bend(dumps[1],1),bend(dumps[1],2)],
 dumpEnd:dumps[1].at(dumps[1].C)
};
const [d1,d2]=dumps,b3=d2.bends[1][0],b4=d2.bends[2][0];
const pack=(line,kind,list)=>list.map(s=>({kind,line,s,at:line.at(s)}));
// Fitted clearances, using the inventory of Ferrando and Karantzoulis.
export const armament=[
 ...pack(d1,'Q',[.34,1.04,1.79]),...pack(d2,'Q',[.46,1.33,4.13,5.11]),
 ...pack(d2,'Q',[b3-3.26,b3-2,b3+2.15,b3+2.94,b3+3.78,b4+2.07,b4+3.3]),
 ...pack(d1,'C',[.7,1.47]),...pack(d2,'C',[.94,4.63,b3-2.58,b3+1.64,b4-1.72,b4+2.72])
];
const axis=[-.16,.87,.54],top=[-.063,1,.135],side=[-.16,.87,.69],handover=[-.23,.74,1];
const A=[[173.76,0,0],5.85,[.17,1.16,1]],fork=[[187.5,0,-.9],6.25,top],exit=i=>[[204,0,i-2],2.6,axis],entry=i=>[[267,0,i-2],2.6,axis],
 end=[stations.dumpEnd,3.7,side],bay=[[275,0,-1],2.55,handover],next=[[185.1,0,-.8],26.5,top],div=[d2.at(8.33),6.9,top];
const ease=(f,a=0,b=1)=>smooth(fraction(f,a,b));
function interp(f,keys){
 let i=1;while(i<keys.length-1&&f>keys[i][0])i++;
 const [a,[p,d,u]]=keys[i-1],[b,[q,r,v]]=keys[i],w=ease(f,a,b);
 return {focus:mix(p,q,w),distance:lerp(d,r,w),direction:unit(mix(u,v,w))};
}
function ride(f,line,s,start,end,zoom,look){
 const main=[line.at(Math.min(s+.17,line.C)),zoom,look];
 return interp(f,[[0,start],[.19,main],[.8,main],[1,end]]);
}
export function switchState(stage,f){
 f=clamp(f);const common={stage,f};
 if(stage==='selector'){
  // Interlock: the earlier pulse is already absorbed. The second bunch
  // does not exist here while the magnets are changing excitation.
  const change=ease(f,.68,.88);
  return {...common,line:f<.78?1:2,change,point:null,s:0,
   ...interp(f,[[0,end],[.23,[[271,0,4],44,side]],[.44,[[232,0,0],109,top]],[.68,next],[1,next]])};
 }
 const isSplit=['split','firstLine','secondLine'].includes(stage);
 const i=stage==='split'||stage==='firstLine'||stage==='dump1'?0:1;
 const line=(isSplit?spreader:dumps)[i],j=stage==='split',k=stage==='firstLine',peel=stage==='peel',one=stage==='dump1';
 let s,cam;
 if(isSplit){
  const middle=13.6;
  s=j?middle*f:k?lerp(middle,line.C,f):line.C*ease(f,.045,1);
  cam=ride(f,line,s,j?A:k?fork:next,j?fork:exit(i),j?6.74:k?8.42:9.67,top);
 }else{
  const f1=peel?f:fraction(f,0,one?.876:.60);
  s=one?line.C*ease(f1):peel?8.33*f1:lerp(8.33,line.C,ease(f1));
  const v=ride(f1,line,s,peel||one?entry(i):div,peel?div:end,peel?5.92:9.84,top);
  cam=peel||one||f<=.6?v:interp(f,[[.60,end],[.81,[[279,0,5.6],24,top]],[1,bay]]);
 }
 const angle=line.bends.reduce((a,[b,L,t])=>a+t*fraction(s,b-L/2,b+L/2),0)/rad;
 const point=line.at(s),stopped=!isSplit&&s>=line.C-1e-8;
 const shower=stopped?ease(f,one?.876:.60,one?.987:.69):0;
 return {...common,...cam,s,point,route:line,stopped,shower,line:i+1,angle,change:i,
  travel:s/line.C,photons:isSplit?null:[267+Math.min(s,8),0,i-2]};
}
