// BigRIPS measured-signal readouts. Coordinates fixed across all events.
import {PID_AXES,chargeGate,FLIGHT,splitTOF} from './ribf-pid.js';
const value=(v,n=2)=>Number.isFinite(v)?v.toFixed(n):'—';
const ink='#254263',blue='#2764b6',teal='#087b80',red='#cd592c',grey='#c9d5dc';
const line=(x,y,u,v,c=grey,w=1.5)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const dot=(x,y,c,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const title=(x,y,t,c=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" style="fill:'+c+'">'+t+'</text>';

export function flightChart(state){
 if(!state)return '';
 const f=state.f5,t3=state.start.timeNs,t5=state.f5TimeNs,t7=state.stop.timeNs;
 const x=[76,76+536*FLIGHT.l35/(FLIGHT.l35+FLIGHT.l57),612],times=[t3,t5,t7];
 let svg=line(x[0],78,x[1],78,blue,5)+line(x[1],78,x[2],78,teal,5);
 for(const [j,v]of x.entries()){
  const present=Number.isFinite(times[j]),c=present?ink:grey;
  svg+=dot(v,78,c,8)+title(v,30,['F3','F5','F7'][j],c)+title(v,54,present?value(times[j])+' ns':'—');
 }
 svg+=dot(x[0]+536*f.progress,78,red,6.5);
 for(let j=0;j<2;j++){
  const k=(x[j]+x[j+1])*.5,c=j?teal:blue;
  svg+=title(k,115,(j?FLIGHT.l57:FLIGHT.l35).toFixed(3)+' m',c);
  if(Number.isFinite(times[j+1]))svg+=title(k,143,'Δt = '+value(times[j+1]-times[j])+' ns',c);
 }
 svg+=line(76,161,612,161)+title(344,191,'TOF = '+(Number.isFinite(t7)?value(t7-t3)+' ns':'—'),ink);
 return svg;
}
export function solveChart(r){
 const x=a=>50+(a-2.56)/.16*362,y=d=>85-9*d;
 let svg=title(16,18,'Δt / ns',ink,'start')+line(50,27,50,145,ink)+line(50,145,416,145,ink);
 for(const t of [-5,0,5])svg+=title(26,y(t)+4,t)+line(50,y(t),413,y(t),t===0?teal:grey,t===0?2:1);
 for(const a of [2.56,2.6,2.64,2.68,2.72])svg+=title(x(a),169,a.toFixed(2));
 svg+=title(231,194,'A/Q');
 if(r?.trial){
  const b=r.rigidity,fn=aq=>splitTOF(aq,b.before,b.after).total-r.tofNs;
  const pts=Array.from({length:73},(_,i)=>{const q=2.56+.16*i/72;return x(q)+','+y(fn(q));});
  svg+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+blue+'" stroke-width="2.7"/>';
  const q=r.trial;svg+=line(x(q.aq),145,x(q.aq),y(q.residual),red,1.8)+dot(x(q.aq),y(q.residual),red,5);
 }
 const rows=[['Bρ₃₅',value(r?.rigidity?.before,4)+' Tm'],['Bρ₅₇',value(r?.rigidity?.after,4)+' Tm'],
  ['TOF',value(r?.tofNs)+' ns'],['ΔE',value(r?.deltaEMeV)+' MeV'],['Z',value(r?.record?.Z)],['A/Q',value(r?.record?.aq,4)]];
 for(const [i,[k,v]]of rows.entries())svg+=title(462,27+i*31,k,ink,'start')+title(663,27+i*31,v,i>=4?teal:blue,'end');
 return svg;
}
export function recordsChart(r){
 const a=PID_AXES,X=x=>40+(x-a.aqMin)/(a.aqMax-a.aqMin)*350,Y=z=>164-(z-a.zMin)/(a.zMax-a.zMin)*137;
 let svg=title(15,16,'Z')+title(217,205,'A/Q')+line(40,26,40,164,ink)+line(40,164,390,164,ink);
 for(const z of [48,49,50,51,52])svg+=title(20,Y(z)+4,z)+line(40,Y(z),390,Y(z));
 for(const x of [2.54,2.60,2.66,2.72,2.78])svg+=title(X(x),185,x.toFixed(2));
 const counts=Array(31).fill(0);
 const count=q=>{if(Number.isFinite(q)&&q>=.969&&q<=1.031)counts[Math.max(0,Math.min(30,Math.round((q-.97)*500)))]++;};
 svg+='<g opacity=".7">';
 for(const p of r?.points||[]){
  count(p.chargeRatio);
  if(p.aq>=a.aqMin&&p.aq<=a.aqMax&&p.Z>=a.zMin&&p.Z<=a.zMax)svg+=dot(X(p.aq).toFixed(1),Y(p.Z).toFixed(1),teal,1.65);
 }
 svg+='</g>';
 for(const q of r?.chargeRejected||[])count(q);
 const x=q=>466+(q-.97)*(197/.06),y=n=>164-38*Math.log10(1+n);
 svg+=title(560,15,'Q₅₇ / Q₃₅')+line(460,26,460,164,ink)+line(460,164,669,164,ink);
 const l=x(1-chargeGate),h=x(1+chargeGate);
 svg+='<rect x="'+l+'" y="27" width="'+(h-l)+'" height="137" fill="#dcf3f1"/>';
 for(const n of [0,10,100,1000])svg+=line(460,y(n),669,y(n))+title(454,y(n)+4,n,ink,'end');
 for(const [j,n]of counts.entries())if(n){
  const q=.97+.002*j;svg+=line(x(q),164,x(q),y(n),Math.abs(q-1)>chargeGate+.00001?red:teal,4.8);
 }
 for(const q of [.98,1,1.02])svg+=title(x(q),185,q.toFixed(2));
 svg+=title(560,205,'log₁₀(1 + N)');
 return svg;
}
