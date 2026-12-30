import {add,sub,mul,mix,clamp,ease,unit,TAU} from './hls-time.js';
import {ring,outside,C,kickPositions} from './hls-orbit.js';
import {stored,shifted,incoming as arrival,bucketAt,pattern,slot,step,xAmplitude} from './hls-injection.js';
import {series,tools,sides,colors} from './facility-hardware.js';
const {steel,silver,navy,slate,blue,teal,brass}=colors,orange=0xe37111,cream=0xebe3cc;
export function buildInjection(kit,root,mark=()=>{}){
 const {T,box,group,rod,flange,shell,post,trace,pulse,channel,glass}=tools(kit,root);
 const covers=[],kickers=[],beam=group('HLS-II · accumulation','bump');
 const up=[0,1,0],dir=ring.dir(0),normal=outside(0);
 for(const [j,k] of kickPositions.entries()){
  const g=group('K'+(j+1)+' · ceramic aperture','bump',ring.at(k),ring.dir(k));
  post(g,.46,.264,.23,-.179);
  for(const sign of sides){
   const yoke=group('Kicker ferrite','bump',[0,0,0],null,g);
   box(yoke,0,sign*.116,0,.24,.069,.18,0x194e76);
   box(yoke,0,sign*.071,0,.159,.038,.18,steel);
   for(const k of sides)box(yoke,k*.084,sign*.061,0,.043,.081,.172,brass);
   box(yoke,0,sign*.036,0,.114,.012,.198,cream);
   if(sign>0)covers.push(yoke);
   const ring=flange(g,.135*sign,.05,silver,.006);ring.scale.x=1.23;ring.scale.y=.75;
   box(g,.060*sign,0,0,.011,.065,.236,cream,glass(.28));
  }
  const coil=box(g,0,-.052,0,.113,.009,.199,0xc7802c);
  kickers.push(coil);
  for(const sign of sides)rod(g,sign*.091,.01,.069,.012,.246,steel);
 }
 const tank=group('SEP · pulsed septum','septum',ring.at(0),dir);
 post(tank,.41,.315,.393,-.125);
 const hood=group('Septum tank · cover','septum',[0,0,0],null,tank);
 box(hood,.032,.083,0,.232,.024,.47,steel);covers.push(hood);
 box(tank,.032,-.084,0,.232,.028,.47,steel);
 for(const i of sides){
  box(tank,i*.107+.032,0,0,.017,.165,.462,navy,glass(.26));
  for(let j=0;j<7;j++)rod(hood,i*.099+.032,.103,(j-3)*.066,.006,.017,silver);
 }
 rod(tank,.04,-.173,.03,.072,.117,navy);
 const screen=box(tank,.029,0,0,.0016,.02,.405,brass);
 for(let j=0;j<16;j++){
  const d=(j+.5)*.025,p=arrival(d),axis=unit(sub(arrival(d+.0125),arrival(d-.0125)));
  const core=group('SEP · C core','septum',p,axis);
  box(core,.033,0,0,.019,.056,.0246,navy);
  for(const sign of sides){
   const pole=group('SEP · pole','septum',[0,0,0],null,core);
   if(sign>0)covers.push(pole);
   box(pole,.012,.016*sign,0,.031,.017,.0246,slate);
   box(pole,.019,.028*sign,0,.012,.008,.0246,brass);
  }
 }
 const branch=series(82,u=>arrival(.4*u));
 const throat=kit.pipe(branch,.0046,silver,tank.parent);Object.assign(throat.material,glass(.18));
 const cavity=shell(tank,.021,.45,brass,.11);cavity.position.x=.003;
 // A thin marker at each RF time slot makes a deliberately empty slot
 // distinguishable from a missing rendered bunch.
 const markers=group('RF clock · 45 buckets','buckets',[0,0,0],null,beam);
 const guide=trace(markers,series(260,u=>ring.at(C*u)),0x718eac,.48);
 const rings=pattern.map((_,j)=>{
  const m=new T.Mesh(new T.TorusGeometry(.267,.027,6,24),new T.MeshBasicMaterial({color:j===slot?orange:0x829ab3,...glass(.76),depthTest:false}));
  markers.add(m);m.renderOrder=7;return m;
 });
 const base=trace(beam,series(178,u=>ring.at(-6+12*u)),0x5f7a90,.56);
 const ridge=trace(beam,series(178,u=>stored(-6+12*u,1)),blue,.7);
 const injections=trace(beam,series(126,u=>arrival(-2.45+2.85*u)),orange,.68);
 const coast=trace(beam,series(232,u=>ring.at(u*C)),blue,.32);
 const cloud=channel(beam,blue,287,1,15),incoming=channel(beam,orange,243,1,16);
 const train=channel(beam,blue,1200,.96,12),single=channel(beam,teal,146,.94,14),target=channel(beam,0xe87915,58,1,19);
 const outline=channel(beam,0xf8fdff,37*7,1,9);
 const witness=channel(beam,orange,63,1,13);
 // About 14 representative electrons per 0.18 nC captured. Keep the older
 // deposits in the same bunch while the next packet crosses the septum.
 const layers=[0x008b96,0x356cbd,0x7a56b8].map((c,i)=>{
  const m=channel(beam,c,22,1,18);m.name='Captured pulse '+(i+1);return m;
 });
 const field=channel(beam,0x00a897,321,.94,10);
 const line=trace(beam,[shifted(.2,.024),shifted(.2,.034)],brass,.87);
 const halo=trace(beam,[shifted(.2,-.01),shifted(.2,.01)],0xe6852c,.7);
 const pin=new T.Vector3(0,0,1),vec=p=>new T.Vector3(...p);
 const view={update,stored:cloud,incoming,kickers,beam,outline,layers,lit:0};
 function bunch(mesh,p,u,r,l,n){
  if(!p){pulse(mesh,[],.001);return;}
  const a=ring.dir(u),b=outside(u);
  const ps=series(n,(t,j)=>{
   const v=Math.sqrt(t)*r*1.26;
   return add(p,add(mul(a,Math.sin(j*1.3)*l*Math.sqrt(1-t)),add(mul(b,v*Math.cos(2.39996*j)),[0,v*Math.sin(2.39996*j),0])));
  });
  pulse(mesh,ps,r*.56);
 }
 function update(id,f,state){
  const i=state?.i??-1,cut=i>=0&&i<=6||i===9||i===10;
  for(const g of covers)g.visible=!cut;
  beam.visible=!!state;
  if(!state){for(const c of kickers)c.material.emissive.set(0);return;}
  const {old,fresh,s,amp,distance:d,turns,bunches,q}=state;
  const active=i===0||i===1||i===2||i===3||i===4||i===10;
  for(const c of kickers)c.material.emissive.set(teal).multiplyScalar(amp*.93);
  base.visible=ridge.visible=active;
  if(active){
   const arr=ridge.geometry.attributes.position;
   for(let j=0;j<arr.count;j++)arr.setXYZ(j,...stored(-6+12*j/(arr.count-1),amp));
   arr.needsUpdate=true;
  }
  coast.visible=i===4||i===5&&f<.3;
  injections.visible=active&&i!==4;line.visible=i===3;
  halo.visible=i===5||i===6;
  const env=halo.geometry.attributes.position;
  if(halo.visible){for(const j of [0,1])env.setXYZ(j,...shifted(.2,(2*j-1)*xAmplitude(turns)));env.needsUpdate=true;}
  const size=clamp(d*.00335,.00048,.099);
  const radius=i===6?Math.min(size,.00058):size;
  bunch(cloud,old,s,radius,radius*4.5,i===10?193:214);
  bunch(incoming,fresh,s,radius*.92,radius*4.6,i===10?14:188);
  for(const [j,m] of layers.entries()){
   if(i!==10||state.added<=j){pulse(m,[],.001);continue;}
   const points=series(14,(u,k)=>{
    const a=j*TAU/3+k*.112,r=radius*(1.7+.4*Math.cos(k*2.17));
    return add(old,add(mul(dir,(u-.5)*radius*7),add(mul(normal,r*Math.cos(a)),[0,r*Math.sin(a),0])));
   });
   pulse(m,points,radius*.72);
  }
  if(active&&amp>0) {
   const p=[];
   for(const [j,k]of kickPositions.entries())for(const a of [-1,0,1]){
    const sign=j===1||j===2?-1:1;
    for(let n=0;n<18;n++)p.push(add(ring.at(k+a*.052),[0,sign*((f*3+n/18)%1-.5)*.071*amp,0]));
   }
   pulse(field,p,.00166);
  }else pulse(field,[],.001);
  markers.visible=i>=7;view.lit=0;
  const stream=[],mini=[],picked=[],halos=[];
  if(markers.visible){
   const t=i===7||i===9||i===11?turns:0;
   let count=0;
   for(const [j,m]of rings.entries()){
    const w=bucketAt(j,t),b=stored(w,amp),ax=ring.dir(w);
    m.position.fromArray(b);m.quaternion.setFromUnitVectors(pin,vec(ax));
    m.visible=d>2.7;
    if(!pattern[j])continue;
    const on=i===7?j===slot:count<bunches;count++;
    if(!on)continue;
    view.lit++;
    const selected=j===slot&&(i===9||i===10);
    if(selected&&i===10)continue;
    if(d>2.7)for(let u=-3;u<=3;u++)halos.push(add(b,mul(ax,u*.098)));
    const buf=selected?picked:j>=39?mini:stream;
    const n=Math.round(25*q[j]/3);
    for(let k=0;k<n;k++){
     const x=(k/(n-1)-.5)*.62;
     buf.push(add(add(b,mul(ax,x)),[0,.052*Math.sin(k*2.4),.048*Math.cos(k*2.4)]));
    }
   }
  }
  pulse(outline,halos,.251);
  pulse(train,stream,.113);pulse(single,mini,.127);pulse(target,picked,.145);
  const glow=i===10&&state.p>.89?Math.min(.079,d*.205)*(.25+ease(state.p,.89,.996))*(1-ease(state.p,.971,1)):0;
  pulse(witness,glow?series(48,t=>add(old,add(mul(normal,Math.sin(t*TAU)*.188*glow),mul(dir,Math.cos(t*TAU)*.347*glow)))):[],Math.min(.019,d*.004));
 }
 for(const [i,s]of kickPositions.entries())mark('K'+(i+1),'K'+(i+1),ring.at(s),'bump','bump bumpPeak kickerFall');
 mark('24 mm','凸轨 24 mm',stored(-.68,1),'bumpPeak','bumpPeak');
 mark('SEP','注入隔板',arrival(.18),'septum','septum overview');
 mark('10 mm','相隔 10 mm',shifted(.2,.029),'separate');
 mark('Qₓ = 4.44','水平工作点 4.44',ring.at(.2),'betatron');
 mark('19.9 ms','阻尼时间 19.9 ms',ring.at(.2),'damping');
 mark('h = 45','谐波数 45',ring.at(.2),'buckets');
 mark('35 + 2','35 ＋ 2',ring.at(bucketAt(40)),'pattern');
 mark('Bucket 40','第 40 个桶',ring.at(.2),'select','select topup');
 mark('500 mA','500 mA',ring.at(19),'equilibrium');
 update('overview',0,null);return view;
}
