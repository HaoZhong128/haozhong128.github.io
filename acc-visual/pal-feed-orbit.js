import {rad,lerp,clamp,ease,add} from './pal-time.js';
const {sin,cos,tan,asin,atan}=Math;
// X is the projected longitudinal ruler, not path length. Integrate
// d(sin heading)/dx through each uniform bend to keep the four chicanes
// and both achromats tangent to the straight sections at their exits.
export const gunPort=[0,0,0],switchPort=[257,0,0],softPort=[456,0,6],hardPort=[780,0,-.125];
export const kickerX=257,septumX=272;
function compressor(name,x,angle,L,g,mid,sign,R56,inFs,outFs,E){
 const a=angle*rad,step=L+g;
 const bends=[x,x+step,x+step+L+mid,x+2*step+L+mid].map((v,j)=>({
  name:name+' · '+(j+1),family:name,x:v,L,turn:(j===0||j===3?1:-1)*sign*a
 }));
 const end=bends[3].x+L,centre=(x+end)/2;
 return {name,x,start:x,end,centre,bends,L,g,angle,R56,inFs,outFs,E,sign,
   peak:sign*(2*L*tan(a/2)+g*tan(a)),h:(outFs/inFs-1)/(R56*.001)};
}
function bc(name,x,a,L,mid,R,inFs,outFs,E,j=-1){
 return compressor(name,x,a,L,-R*.001/(2*(a*rad)**2)-2*L/3,mid,j,R,inFs,outFs,E);
}
export const heater=compressor('LH',12,2.1,.15,1.35,1.24,-1,-3.9,3000,3000,138);
export const bc1=bc('BC1',39,4.97,.5,1.42,-66.7,3000,565,350);
export const bc2=bc('BC2',201,3,.58,1.68,-36.7,565,100,2500);
export const bcH=bc('BC3H',306,1.6,.6,1.88,-11.6,100,18,3500);
export const bcS=bc('BC3S',370,1.6,.6,1.88,-11.6,100,27,3150,1);
export const compressors=[bc1,bc2,bcS,bcH];
// Fit the second achromat to a 6 m transverse displacement. The first
// bend is the deflecting aperture of the separator. 4 × 3°, + + − −.
const a=3*rad,w=1.0,first=septumX,second=286,g=second-first-w;
const sep=2*w*(cos(a)-cos(2*a))/(sin(2*a)-sin(a))+2*w*tan(a/2);
const third=second+w+(6-2*g*tan(a)-sep)/tan(2*a),fourth=third+second-first;
export const softDBA=[first,second,third,fourth].map((x,j)=>({name:j?'DBA · '+(j+1):'Lambertson',family:'DBA',x,L:w,turn:j<2?a:-a}));
const ah=.5*rad,hd=728,wh=.86;
export const dogleg=[hd,hd+wh+(.125-2*wh*tan(ah/2))/tan(ah)].map((x,j)=>({name:'DL · '+(j+1),family:'DL',x,L:wh,turn:j?ah:-ah}));
const y=x=>x<=257||x>=284?0:x<272?.009*ease(x,257,272):x<=275?.009:.009*(1-ease(x,275,284));
const dy=x=>{
 if(x<=257||x>=284||x>=272&&x<=275)return 0;
 const d=x<272?15:9,t=(x<272?x-257:x-275)/d;
 return (x<272?1:-1)*.009*6*t*(1-t)/d;
};
function path(route,start,end,parts,soft=false){
 let z=0,theta=0,last=start;
 const bends=parts.map(m=>{
  const u=sin(theta),v=sin(theta+m.turn),zt=z+tan(theta)*(m.x-last);
  const row={...m,a:m.x,b:m.x+m.L,s:m.x+m.L/2,z:zt,u,v,theta};
  last=row.b;theta+=m.turn;
  z=zt+m.L*(u+v)/(Math.sqrt(1-u*u)+cos(theta));
  return {...row,exitZ:z,exitAngle:theta};
 });
 const sample=x=>{
  for(const m of bends){
   if(x<m.x)return [m.z+(x-m.x)*tan(m.theta),m.theta];
   if(x<=m.b){
    const d=x-m.x,v=lerp(m.u,m.v,d/m.L),t=asin(v);
    return [m.z+d*(m.u+v)/(cos(m.theta)+cos(t)),t];
   }
  }
  return [z+tan(theta)*(x-last),theta];
 };
 const at=x=>[x,soft?y(x):0,sample(x)[0]];
 const axis=(x,[u,v,w])=>{
  const t=sample(x)[1],c=cos(t),s=sin(t),h=soft?atan(c*dy(x)):0,l=u*cos(h)-v*sin(h);
  return [c*l-s*w,v*cos(h)+u*sin(h),s*l+c*w];
 };
 const dir=x=>axis(x,[1,0,0]);
 const local=(x,z,y=0)=>add(at(x),axis(x,[0,y,z]));
 return {route,start,end,C:end,bends,at,dir,axis,local,heading:x=>sample(x)[1]};
}
export const feedLine=path('common',0,257,[...heater.bends,...bc1.bends,...bc2.bends]);
export const softLine=path('soft',257,456,[...softDBA,...bcS.bends],true);
export const hardLine=path('hard',257,780,[...bcH.bends,...dogleg]);
export const legs=[feedLine,softLine,hardLine];
export const lines=Object.fromEntries(legs.map(v=>[v.route,v]));
export const modules=[],columns=[];
function section(p,id,start,N,M,pitch,initial,final,phase){
 for(let j=0;j<N;j++){
  const name=id+'.'+(j+1),a=start+j*pitch;
  const row={p,name,id,j,a,x:a-1.02,phase,sled:M===4,gain:(final-initial)/N,columns:[],N};
  for(let k=0;k<M;k++){
   const x=a+k*3.33,d=3,e=initial+(final-initial)*(j*M+k)/(M*N);
   const col={p,name:name+' · '+(k+1),id,j,k,a:x,s:x+d/2,b:x+d,L:d,initial:e,final:e+row.gain/M,phase};
   row.columns.push(col);columns.push(col);
  }
  row.end=row.columns.at(-1).b;modules.push(row);
 }
}
section(feedLine,'L0',2,2,1,4,6,138,0);
section(feedLine,'L1',19.8,2,2,7.6,138,370,-11.6);
section(feedLine,'L2',56,10,4,14.2,350,2500,-21.95);
section(feedLine,'L3A',222,2,4,14.2,2500,3000,-8);
section(softLine,'L3S',352,1,4,14.2,3000,3150,-8);
section(hardLine,'L3B',276,2,4,14.2,3000,3500,-8);
section(hardLine,'L4',329,27,4,14.27,3500,8230,1);
export const linearizer={p:feedLine,name:'XLIN',a:35.75,b:36.5,s:36.125,L:.75,initial:370,final:350,phase:-178};
for(const p of legs){
 p.modules=modules.filter(m=>m.p===p);p.columns=columns.filter(m=>m.p===p);
 p.rf=p===feedLine?[...p.columns,linearizer].sort((a,b)=>a.a-b.a):p.columns;
}
export function energy(p,x){
 if(p===feedLine&&x<.079)return 6*ease(x,0,.079);
 let e=p===feedLine?6:3000;
 for(const col of p.rf){
  if(x<=col.a)break;
  e=lerp(col.initial,col.final,clamp((x-col.a)/col.L));
 }
 return e;
}
export const analysers=[[feedLine,10.05,'BAS0',1],[feedLine,54.29,'BAS1',1],[softLine,394.46,'BAS3S',1],[hardLine,327.44,'BAS3H',-1]];
export const deflectors=[[feedLine,52.25,'DF1'],[softLine,392.26,'DF2S'],[hardLine,325.80,'DF2H']];
export const qSwitch=[249.95,253.73,259.14,264.04,267.31,270.44];
export const correctors=[275,284];
