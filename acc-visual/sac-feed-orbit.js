import {add,mul,sub,rad,unit,clamp,lerp} from './sac-time.js';
const {sin,cos,tan,asin,atan}=Math;
// Each station is indexed by its projected x coordinate in metres. In a
// sector magnet, sin(heading) is affine in x. This preserves curvature and
// tangent continuity without interpolating across the ends of a dipole.
function route(name,lo,hi,turns,z0=0){
 let u=lo,z=z0,ang=0,len=0;
 const yaw=(h,[x,y,v])=>[cos(h)*x-sin(h)*v,y,sin(h)*x+cos(h)*v];
 const bends=turns.map(([label,s,L,turn,section])=>{
  const a=s-L/2,b=s+L/2,h=ang+turn;
  z+=tan(ang)*(a-u);len+=(a-u)/cos(ang);
  const m={label,name:label,section,s,L,turn,a,b,h0:ang,h1:h,z,start:len};
  z+=L*tan((ang+h)/2);len+=L*turn/(sin(h)-sin(ang));u=b;ang=h;
  return m;
 });
 const total=len+(hi-u)/cos(ang);
 function frame(x){
  for(const m of bends){
   if(x<=m.b){
    const d=x-m.a,f=clamp(d/m.L),q=sin(m.h1)-sin(m.h0),h=asin(sin(m.h0)+f*q);
    return {z:m.z+d*tan((m.h0+h)/2),h,length:m.start+(d>0?m.L*(h-m.h0)/q:d/cos(h))};
   }
  }
  return {z:z+(x-u)*tan(ang),h:ang,length:len+(x-u)/cos(ang)};
 }
 const at=x=>[x,0,frame(x).z],axis=(x,v)=>yaw(frame(x).h,v);
 return {name,lo,hi,C:hi-lo,total,bends,at,axis,heading:x=>frame(x).h,
  dir:x=>axis(x,[1,0,0]),local:(x,z,y=0)=>add(at(x),axis(x,[0,y,z])),path:x=>frame(x).length};
}
function four(name,a,L,angle,R,gap,dist=0){
 const w=angle*rad,d=dist||(.001*Math.abs(R)/(2*w*w)+L/3)*cos(w);
 const s=[a+L/2,a+L/2+d,a+L/2+d+gap,a+L/2+2*d+gap];
 return {name,a,b:s[3]+L/2,mid:(s[1]+s[2])/2,L,s,R,w,
  turns:s.map((x,j)=>[name+' · B'+(j+1),x,L,j===1||j===2?-w:w,name])};
}
export const BC1=four('BC1',13.05,.33,7.45,-41,1.28);
export const BC2=four('BC2',50.1,.48,3.13,-37,2.33);
export const BC3=four('BC3',120.1,.45,1.41,-7.5,2.24);
export const mid=four('3 GeV',193.33,.36,.16,0,1.77,2.68);
export const BC4=four('BL3',402.04,.58,-.362,-.75,3.24);
export const compressors=[BC1,BC2,BC3];
export const feedLine=route('SACLA',0,382,[BC1,BC2,BC3,mid].flatMap(c=>c.turns));
const theta=1.5*rad,Ld=1.10,wing=11.505;
const wingZ=Ld*(tan(theta/2)+tan(1.5*theta))+(wing-Ld)*tan(theta);
const middle=(3-2*wingZ)/tan(2*theta);
const doglegEnd=382+2*wing+2*Ld+middle;
export const dogleg=[382+Ld/2,382+wing+Ld/2,doglegEnd-wing-Ld/2,doglegEnd-Ld/2];
export const doglegQ=[6.32,13.24,17.46,21.84,26.23,30.6,34.99,39.37,43.77,48.15,52.56,56.85,63.66].map(x=>x+382);
export const bl2Line=route('BL2',382,480,dogleg.map((s,j)=>[j?'DBA · DC'+j:'Kicker',s,Ld,j<2?theta:-theta,'DBA']));
export const bl3Line=route('BL3',382,460,BC4.turns);
export const xsbt=route('XSBT',382,406,[['Kicker',dogleg[0],Ld,-theta,'XSBT'],['DC · XSBT',dogleg[1],Ld,-theta,'XSBT']]);
export const bl1First=four('SCSS+ 1',399.35,.31,5.2,0,1.56,1.36);
export const bl1Second=four('SCSS+ 2',418.93,.36,2.2,0,1.66,2.13);
export const bl1Line=route('SCSS+ · BL1',387,617,[...bl1First.turns,...bl1Second.turns],6);
const cam=focus=>({focus,direction:unit([-.27,.75,1]),distance:2.2});
export const switchEntry=cam([382,0,0]),bl2Entry=cam([480,0,3]),bl3Entry=cam([460,0,0]);
export const gun={diameter:.003,anode:.047,chopper:.615,aperture:.881,shb:1.398,boost:2.99,
 lcor:3.48,aps:[5.68,8.68],ccor:10.43,batm:12.09};
export const slits=[BC1.mid,BC2.mid,BC3.mid,mid.mid,BC4.mid];
export const modules=[],columns=[],softModules=[];
function rfSeries(prefix,n,x,pitch,L,host=modules){
 for(let j=0;j<n;j++){
  const a=x+pitch*j,band=prefix[0],id=host.length;
  const m={a,b:a+2*L+.14,s:a+L+.07,band,id,name:prefix+(1+j),L,cols:[]};
  for(const k of [0,1]){
   const q=a+k*(L+.14),col={a:q,b:q+L,s:q+L/2,L,k,id,band};
   m.cols.push(col);if(host===modules)columns.push(col);
  }
  host.push(m);
 }
}
rfSeries('S',4,20.8,7.11,3);
rfSeries('CB-A',12,66.28,4.45,1.8);
rfSeries('CB-B',12,141.34,4.31,1.8);
rfSeries('CB-C',40,201.82,4.41,1.8);
rfSeries('S',1,392.54,6.65,3,softModules);
rfSeries('CB1',3,404.29,4.63,1.8,softModules);
rfSeries('CB2',2,426.07,4.63,1.8,softModules);
export const scssU=[581.3,586.92,592.54];
export const paths={main:feedLine,bl1:bl1Line,bl2:bl2Line,bl3:bl3Line,xsbt};
export const gunPort=feedLine.at(0);
