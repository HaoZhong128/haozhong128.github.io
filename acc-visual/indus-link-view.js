import {tools,series,colors,sides,frac} from './facility-hardware.js';
import {TAU,ease,clamp,add,mul,sub,unit,mix,lerp} from './indus-time.js';
import {injectorExit,boosterGeometry} from './indus-injector.js';
import {smallRing,smallPort} from './indus-small.js';
import {C,ring} from './indus-orbit.js';
import {big,aux,fork,quads,devices,correctors,pickups,screens,wall,arrival,smallWorld,smallDirection,orbit,aperture,blade,kickers,peak,direction,bump,capture,stored,horizontal,step,dispersion,envelope} from './indus-route.js';
import {linkStages} from './indus-link.js';
const {navy,steel,slate,silver,teal,brass,blue}=colors,scarlet=0xc4483c,white=0xf8fcff,orange=0xea7814,cream=0xefe9d6;
const up=(p,y)=>add(p,[0,y,0]),seq=(a,b,n,fn)=>series(n,t=>fn(lerp(a,b,t)));
export function buildLink(kit,root,mark=()=>{}){
 const {T,group,box,rod,flange,shell,post,trace,channel,pulse,glass}=tools(kit,root);
 const covers=[],kicks=[],magnets=[],switched=[],active=group('Indus · transfer pulses','pair450');
 const tag=(i,en,zh,p,stages=linkStages[i])=>mark(en,zh,p,linkStages[i],stages);
 const part=(id,n,r,s)=>group('Indus · '+n,linkStages[id],r.at(s),r.dir(s));
 const roof=(g,id)=>{const h=group(g.name+' · lid',linkStages[id],[0,0,0],null,g);covers.push(h);return h;};
 function pipe(r,a,b,n,radius){
  const tube=kit.pipe(seq(a,b,n,r.at),radius,silver,root);Object.assign(tube.material,glass(.29));return tube;
 }
 // A common pipe reaches the selecting dipole. Two individual bores
 // emerge downstream. The narrow injection pipe enters a shared chamber.
 pipe(big,0,fork,181,.031);pipe(big,fork,32.9,208,.031);pipe(big,32.9,79.5,318,.031);
 pipe(big,79.5,87.5,109,.031);pipe(big,87.5,89.4,76,.017);
 pipe(big,89.4,90,52,.0032);pipe(aux,fork,aux.C,64,.029);
 for(const q of quads){
  if(q.path==='small')continue; // Part of the Indus-1 line
  const {s,sign,L,id}=q,j=s<5?0:s<15?1:s<30?6:s<40?7:s<73?8:s<80?9:11;
  const g=part(j,id,big,s),cap=roof(g,j);
  post(g,.44,.304,L*.88,-.194);
  for(let i=0;i<4;i++){
   const a=Math.PI*(i+.5)/2,k=group('Pole '+i,linkStages[j],[0,0,0],null,i<2?cap:g);
   k.rotation.z=a;
   box(k,.133,0,0,.052,.143,L,sign>0?scarlet:0x215ea5);
   box(k,.086,0,0,.074,.044,L,slate);
   box(k,.079,0,0,.045,.077,L+.014,brass);
   box(k,.048,0,0,.014,.033,L+.019,silver);
   rod(k,.133,0,0,.009,L+.021,steel,'z');
  }
  for(const k of sides)flange(g,k*(L/2+.044),.044,steel,.005);
 }
 for(const c of correctors){
  const r=c.path==='small'?aux:big,g=part(c.s>16.5?8:0,c.id,r,c.s);
  if(c.id[0]==='V')g.rotation.z=Math.PI/2;
  for(const k of sides){
   box(g,.077*k,0,0,.027,.156,c.L,teal);
   box(g,.054*k,0,0,.016,.076,c.L+.013,brass);
  }
 }
 // Use short chord segments for the poles so the C-yokes follow each
 // sector bend. The downstream face of BM2 spans both possible exits.
 for(const item of devices){
  const {id,L,s}=item,isSwitch=id==='BM2',thin=id==='IS2',thick=id==='IS1',sep=thin||thick;
  const r=isSwitch?aux:big,j=isSwitch?2:thin?14:thick?13:id==='B1'?0:id==='B3'?10:7;
  const g=part(j,id,r,s);magnets.push(g);
  const span=thin?.048:thick?.178:isSwitch?.315:.232;
  if(!thin)post(g,.594,span*1.61,L*.69,-.208);
  const count=thin?7:isSwitch?22:14;
  for(let n=0;n<count;n++){
   const s0=s+L*((n+.5)/count-.5),w=L/count;
   const block=part(j,id+' · sector',r,s0),lid=roof(block,j);
   const opening=thin?.006:thick?.032:.051;
   const offset=thin?.012:thick?.044:0;
   const wid=thin?.032:thick?.162:.263;
   const cross=isSwitch?Math.max(0,(s0-fork)**2*.26):0;
   for(const side of sides){
    const h=side>0?lid:block;
    box(h,offset-cross/2,side*(opening+span*.171),0,wid+cross,span*.34,w*1.04,slate);
    const pole=box(h,offset-cross/2,side*(opening+span*.507),0,wid*1.53+cross,span*.337,w*1.1,sep?teal:isSwitch?0x235694:scarlet);
    for(const sign of sides)box(h,offset+sign*wid*.53-(sign<0?cross:0),side*(opening+span*.31),0,wid*.121,span*.26,w*1.13,brass);
    if(isSwitch)switched.push(pole);
   }
  }
 }
 for(const s of pickups){
  const g=part(s>16?9:1,'Wall-current pickup',big,s);
  for(const k of sides)flange(g,.056*k,.064,steel,.009);
  shell(g,.053,.094,brass,.31);
  for(let j=0;j<8;j++)rod(g,.052*Math.sin(j*TAU/8),.052*Math.cos(j*TAU/8),0,.007,.087,teal,'z');
 }
 for(const s of screens){
  const g=part(6,'Retracted fluorescent screen',big,s);
  rod(g,0,.126,0,.031,.166,steel);rod(g,0,.226,0,.055,.081,navy);
  box(g,0,.074,0,.065,.036,.018,0x009a9a);flange(g,-.067,.052,steel,.006);
 }
 const concrete=part(6,'Shielded passage',big,(wall[1]+wall[0])/2);
 for(const k of sides){
  box(concrete,k*.92,-.011,0,1.49,1.52,wall[1]-wall[0],0xa0b1c2,glass(.29));
  for(let j=0;j<6;j++)box(concrete,k*(.31+j*.232),-.032,0,.009,1.48,wall[1]-wall[0]+.014,0x637f97,glass(.39));
 }
 for(const k of sides)flange(concrete,k*(wall[1]-wall[0])/2,.106,steel,.012);
 const local={at:s=>orbit(s),dir:s=>direction(ring.dir(s))};
 for(const [j,s]of kickers.entries()){
  const g=part(12,'K'+(j+1),local,s),lid=roof(g,12);
  post(g,.589,.245,.215,-.14);
  for(const sign of sides){
   const h=sign>0?lid:g;
   box(h,.012,.102*sign,0,.23,.052,.272,navy);
   box(h,.013,.063*sign,0,.138,.026,.281,steel);
   box(h,.013,.038*sign,0,.125,.012,.283,cream);
   const coil=box(h,.014,.05*sign,0,.12,.01,.274,brass);
   if(sign<0)kicks.push(coil);
  }
  for(const k of sides)flange(g,.148*k,j===1?.078:.053,steel,.004);
 }
 const septum=part(15,'Thin septum · septum sheet',local,-.052);
 box(septum,blade,0,0,.00128,.017,.172,brass);
 const guide=trace(active,seq(-2.4,2.4,46,orbit),steel,.59);
 const ridge=trace(active,seq(-2.4,2.4,181,orbit),blue,.76);
 const injection=trace(active,seq(87.1,90,122,big.at),orange,.85);
 const wcp=channel(active,teal,345,.92,12),field=channel(active,0x009f8e,444,.94,9);
 const first=channel(active,blue,181,1,18),second=channel(active,teal,181,1,19),border=channel(active,white,910,1,14);
 const newBeam=channel(active,orange,163,1,20),oldBeam=channel(active,blue,222,1,17);
 const forks=channel(active,0x6435b2,315,.83,8),wide=channel(active,teal,520,.88,8),narrow=channel(active,0xd45432,520,.92,8);
 const fill=channel(active,blue,1440,.98,16),follower=channel(active,teal,720,1,17);
 const marks=channel(active,0x7792a5,582,.87,9);
 const dynamic=[first,second,newBeam,oldBeam,border,wcp,field,forks,wide,narrow,fill,follower,marks];
 const outlines=[];
 border.name='Bucket outlines';
 function packet(m,p,d,r){
  if(!p)return;
  const n=horizontal(d,1),cloud=series(109,(v,j)=>{
   const a=2.4*j,b=Math.sqrt(v)*r*.90;
   return up(add(add(p,mul(d,Math.sin(22*j)*r*3.48*Math.sqrt(1-v))),mul(n,b*Math.cos(a))),b*Math.sin(a));
  });
  pulse(m,cloud,r*.6);
  if(r>.041)for(let j=-4;j<=4;j++)outlines.push(add(p,mul(d,j*.78*r)));
 }
 function lines(s){
  const {i,f,u,v,points,distance:d}=s,low=i<3,r=low?aux:big;
  for(const [j,p]of points.entries()){
   const t=j?v:u,axis=unit(sub(arrival(t+.001,low),arrival(t-.001,low)));
   packet(j?second:first,p,axis,clamp(d*.0042,.0026,.082));
  }
  if(i===1){
   const t=pickups[1],a=[];
   for(let j=0;j<45;j++){
    const z=u-.16+j*.32/44,h=.037+.037*Math.exp(-(((z-t)/.18)**2));
    for(let k=0;k<6;k++)a.push(up(add(r.at(z),horizontal(r.dir(z),h*Math.cos(k*TAU/6))),h*Math.sin(k*TAU/6)));
   }
   pulse(wcp,a,.0047);
  }
  if(i===2||i===5){
   const alt=i===2?big:aux;
   pulse(forks,seq(fork,fork+2.2,89,alt.at),.005);
   const ps=[];
   if(low)for(let j=0;j<18;j++){
    const p=aux.at(fork+.061+j*.063);
    for(let k=0;k<13;k++)ps.push(up(p,.083*(frac(f*3+k/13)-.5)));
   }
   pulse(field,ps,.0045);
  }
  if(i===7||i===10||i===11){
   for(const sign of sides)pulse(sign>0?wide:narrow,seq(i===7?31.79:79.15,i===7?41.51:90,281,t=>add(big.at(t),horizontal(big.dir(t),sign*.17*dispersion(t)))),clamp(d*.00132,.003,.014));
  }
  if(i===8||i===9||i===6){
   for(const sign of sides){
    const z=clamp(u,42,72.31),R=i===8?.05*envelope(z,sign):.014+.077*Math.abs(Math.cos((u-(i===6?16:73))*.53+sign*.78));
    const bundle=series(164,(w,k)=>{
     const p=u+(w-.5)*.42,r=R*Math.sin(k*2.4);
     return sign===1?add(big.at(p),horizontal(big.dir(p),r)):up(big.at(p),r);
    });
    pulse(sign===1?wide:narrow,bundle,.0066);
   }
  }
 }
 function inject(s){
  const {i,f,amp,u,v,distance:d,turns}=s,t=clamp(u-90,0,Infinity);
  const a=ridge.geometry.attributes.position;
  for(let j=0;j<a.count;j++){const z=-2.4+4.8*j/(a.count-1);a.setXYZ(j,...orbit(z,bump(z)*amp));}a.needsUpdate=true;
  const R=clamp(d*.0034,.00042,.246);
  if(i<16){
   packet(newBeam,s.point,big.dir(u),R);
   packet(second,s.points[1],big.dir(v),R);
   packet(oldBeam,s.stored,local.dir(0),R);
  }else if(i<=17){
   packet(newBeam,s.points[0],local.dir(t),R);
   packet(second,s.points[1],v>90?local.dir(v-90):big.dir(v),R);
   packet(oldBeam,s.stored,local.dir(t),R*.85);
  }else if(i<=19){
   packet(newBeam,s.sample,local.dir(0),Math.min(.00052,R));
   packet(oldBeam,s.stored,local.dir(0),Math.min(.00049,R));
  }
  if(i<=16&&amp>0){
   const ps=[];
   for(const [j,k]of kickers.entries()){
    const sign=j===0||j===3?1:-1;
    for(let n=0;n<27;n++)for(const x of [-.074,0,.074])ps.push(up(orbit(k+x),sign*(frac(3*f+n/27)-.5)*.079*amp));
   }
   pulse(field,ps,.0039);
  }
 }
 function buckets(s){
  const {i,distance:d,slots}=s;
  const moving=i===22?s.motion:0;
  const bank=[],other=[],clock=[];
  if(i===20)for(let j=0;j<291;j++){
   for(const k of [-.14,.14])clock.push(orbit(-j*step+moving,k));
  }
  const stacking=i===22,scale=stacking?s.current/200:0;
  for(const [j,k]of slots.entries()){
   const p=moving-(k-1)*step,buf=i===20&&j===1||i===21&&j%2?other:bank;
   const position=stacking&&s.fresh.length?stored:orbit;
   for(let a=-1;a<=1;a++)outlines.push(position(p+.113*a));
   const L=(d<25?.119:.155)+.031*scale;
   for(let a=-2;a<=2;a++)buf.push(position(p+L*a/2));
  }
  pulse(marks,clock,.059);
  const w=i===20?Math.min(.196,d*.007):stacking?.086+.078*Math.sqrt(scale):.128;
  pulse(fill,bank,w);pulse(follower,other,w);
  if(stacking&&s.fresh.length){
   const u=s.advance;
   const r=.11*(1-ease(s.f,.355,.45));
   if(r>.0001){
    packet(newBeam,s.fresh[0],u<0?big.dir(90+u):local.dir(u),r);
    packet(second,s.fresh[1],u<step*16?big.dir(90+u-step*16):local.dir(u-step*16),r);
   }
   injection.visible=true;
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;
  for(const h of covers)h.visible=!s&&id!=='smallMatch'&&id!=='smallSeptum';
  for(const k of kicks)k.material.emissive.set(teal).multiplyScalar(s?.amp||0);
  for(const x of switched)x.material.emissive.set(i===2?teal:0).multiplyScalar(.73);
  active.visible=!!s;
  for(const m of dynamic){m.visible=false;m.count=0;}outlines.length=0;
  guide.visible=ridge.visible=i>=12&&i<=19;injection.visible=i>=12&&i<=16;
  if(!s)return;
  if(i===3){
   for(let j=0;j<2;j++){
    const z=smallPort.s+smallPort.L+smallRing.C*(2*f-.5*j);
    packet(j?second:first,smallWorld(smallRing.at(z)),smallDirection(smallRing.dir(z)),clamp(s.distance*.0034,.004,.151));
   }
  }else if(i<12)lines(s);else if(i<20)inject(s);else buckets(s);
  const edge=i===21?.256:i===22?.183+.101*s.current/200:clamp(s.distance*.009,.055,.37);
  pulse(border,outlines,edge);
 }
 tag(0,'TL-2','TL-2 共用段',big.at(4.86),'pair450 overview');
 tag(1,'WCP','壁流探头',big.at(14.05));
 tag(2,'BM2 · ON','BM2 · 通电',aux.at(15.86));
 tag(3,'S4','S4 引出',injectorExit);
 tag(4,'B1','首块弯铁 B1',big.at(4.86));
 tag(5,'BM2 · OFF','BM2 · 断电',big.at(15.86));
 tag(6,'5.5 m','5.5 m 漂移',big.at(21.36),'wall overview');
 tag(7,'F · D · F','聚焦 · 散焦 · 聚焦',big.at(36.5));
 tag(8,'TL-3','TL-3 输运线',big.at(56.82),'fodo overview');
 tag(9,'Q7–9','四极 Q7–9',big.at(76));tag(10,'B3','B3',big.at(80.1));tag(11,'Q10–12','四极 Q10–12',big.at(84));
 tag(12,'LS-1','LS-1 注入',orbit(-1.04),'bump overview');
 tag(13,'19°','厚隔板 19°',big.at(88.61));tag(14,'2°','薄隔板 2°',big.at(89.941));
 tag(15,'22 mm','隔板 22 mm',orbit(0,.022));tag(16,'#17','第 17 桶',orbit(0));
 tag(17,'3 μs','3 微秒',orbit(-1.4));tag(18,'Qₓ = 9.2','工作点 9.2',orbit(0));
 tag(19,'LS-1','LS-1',orbit(0));tag(20,'#1','第 1 桶',orbit(0));tag(20,'#17','第 17 桶',orbit(-step*16));
 tag(21,'288 / 291','288 / 291 桶',orbit(.88));tag(22,'200 mA','200 mA',orbit(C/3));
 update('overview',0,null);return {update,active,channels:dynamic,lines:[guide,ridge,injection],kicks,magnets,covers};
}
