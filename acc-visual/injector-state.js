// The coordinates and clock below are teaching scales, not metres or electron
// transit times. In particular, display velocity is never labelled as m/s or c.
export const INJECTOR_AXIS_Y=8.3;
export const GUN_PARTICLE_COUNT=18;
export const BUNCH_PARTICLE_COUNT=15;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const localTime=n=>clamp(Number.isFinite(n)?n:0,0,12);
const smooth=n=>{const x=clamp(n,0,1);return x*x*(3-2*x);};

export function gunFrame(seconds){
 const time=localTime(seconds),cathode=-100.6,anode=-88;
 // A qualitative electrostatic trajectory: the displacement grows quadratically
 // in the accelerating gap, then linearly in the field-free outlet. This is a
 // diagram of the force and energy gain, not a relativistic transit calculation.
 const initialVelocity=.28,acceleration=1.55;
 const gapTime=(-initialVelocity+Math.sqrt(initialVelocity**2+2*acceleration*(anode-cathode)))/acceleration;
 const exitVelocity=initialVelocity+acceleration*gapTime;
 const particles=Array.from({length:GUN_PARTICLE_COUNT},(_,i)=>{
  const release=1.8+i*.15,age=time-release;
  const ring=i%3,angle=(i/3)*Math.PI*2/6+.24*ring;
  const radius=.24+ring*.36;
  const y=INJECTOR_AXIS_Y+Math.sin(angle)*radius,z=Math.cos(angle)*radius;
  let x=cathode,velocity=0,stage='bound';
  if(age>=0){
   if(age<=gapTime){x=cathode+initialVelocity*age+.5*acceleration*age*age;velocity=initialVelocity+acceleration*age;stage='accelerating';}
   else{x=anode+exitVelocity*(age-gapTime);velocity=exitVelocity;stage=x<=-80?'extracted':'gone';}
  }
  return {id:`gun-e${String(i+1).padStart(2,'0')}`,x,y,z,velocity,stage,visible:stage!=='gone',emitted:age>=0,group:i%3,energyGain:clamp((x-cathode)/(anode-cathode),0,1)};
 });
 return {time,heat:.22+.78*smooth(time/1.8),gridOpen:time>=1.8&&time<=4.8,phase:time<1.8?'warming':time<4.8?'emitting':time<8?'accelerating':'extracting',particles};
}

function passage(r){
 const initialX=-76+4*r,initialVelocity=4.7;
 const velocity1=initialVelocity-.85*r,velocity2=5-.18*r,velocity3=5.6;
 const at1=(-67-initialX)/initialVelocity;
 const at2=at1+13/velocity1;
 const at3=at2+13/velocity2;
 return {initialX,initialVelocity,velocity1,velocity2,velocity3,at1,at2,at3};
}

function gapField(clock,gap,x){
 const head=passage(1)[gap],tail=passage(-1)[gap];
 // Match the field to the velocity kick of the particle crossing this gap.
 // The second gap reduces the chirp; its phase is consequently different.
 let lo=-1,hi=1;
 for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(passage(mid)[gap]>clock)lo=mid;else hi=mid;}
 const particle=passage((lo+hi)/2);
 const kick=gap==='at1'?particle.velocity1-particle.initialVelocity:particle.velocity2-particle.velocity1;
 const active=clock>=head-.2&&clock<=tail+.2;
 const electricField=active?-kick/.85:0;
 return {x,active,electricField,electronForce:-electricField};
}

export function bunchingFrame(seconds){
 const time=localTime(seconds),clock=time*.8;
 // Thin RF gaps give a linear head/tail velocity chirp. Between the gaps,
 // x=x_gap+v*(t-t_gap): the packet compresses by free longitudinal drift.
 // SHB2 reduces the chirp, and the PB/TW group captures the shorter packet.
 // These are qualitative phase-space dynamics, not a HEPS tracking solution.
 const particles=Array.from({length:BUNCH_PARTICLE_COUNT},(_,i)=>{
  const r=i/(BUNCH_PARTICLE_COUNT-1)*2-1,p=passage(r);
  let x=p.initialX+p.initialVelocity*clock,velocity=p.initialVelocity,stage='entry';
  if(clock>=p.at1){x=-67+p.velocity1*(clock-p.at1);velocity=p.velocity1;stage='drift1';}
  if(clock>=p.at2){x=-54+p.velocity2*(clock-p.at2);velocity=p.velocity2;stage='drift2';}
  if(clock>=p.at3){x=-41+p.velocity3*(clock-p.at3);velocity=p.velocity3;stage='captured';}
  return {id:`bunch-e${String(i+1).padStart(2,'0')}`,x,y:INJECTOR_AXIS_Y+(i%3-1)*.18,z:(Math.floor(i/3)%3-1)*.21,velocity,stage,visible:true,group:r<-.28?'tail':r>.28?'head':'center',longitudinalOrder:r};
 });
 const spread=particles.at(-1).x-particles[0].x;
 const phase=clock<passage(1).at1?'entering':clock<passage(-1).at1?'modulating':clock<passage(1).at2?'drifting':clock<passage(-1).at3?'refining':'captured';
 return {time,phase,particles,spread,initialSpread:8,compression:8/spread,fields:[gapField(clock,'at1',-67),gapField(clock,'at2',-54)]};
}

export function injectorReadout(frame={step:0,progress:0}){
 const step=frame.step??0,progress=clamp(Number.isFinite(frame.progress)?frame.progress:0,0,1),time=progress*12;
 if(step===0){
  const state=gunFrame(time),titles={warming:'加热阴极',emitting:'栅极开门 · 发射电子',accelerating:'电势差加速电子',extracting:'电子束离开电子枪'};
  const text={warming:'橙色阴极逐渐升温；表面青点是尚未释放的电子。',emitting:'栅极放行后，电子依次从同一阴极表面出发。',accelerating:'电子受力与电场方向相反，在阴极和阳极之间逐渐加速。',extracting:'电子穿过阳极孔进入出口；这一脉冲离开后不会凭空重生。'};
  return {step,phase:state.phase,title:titles[state.phase],text:text[state.phase],detail:'青箭头：电子受力；紫箭头：电场。位置与时间均为教学示意。',emitted:state.particles.filter(p=>p.emitted).length,total:GUN_PARTICLE_COUNT};
 }
 if(step===1){
  const state=bunchingFrame(time),titles={entering:'同一段电子束进入聚束段',modulating:'RF 调速：前慢后快',drifting:'漂移：后面的电子追上前面',refining:'第二次调速 · 继续压缩',captured:'预聚束与行波段接收短束团'};
  return {step,phase:state.phase,title:titles[state.phase],text:'浅青是束头，深青是束尾；颜色和粒子编号始终不变。先改变纵向速度，再利用漂移缩短束长。',detail:'横向位置不变；虚线标尺是初始束长。SHB / PB / TW 的距离、速度与时间为原理示意。',compression:state.compression,remainingLength:state.spread/state.initialSpread,headVelocity:state.particles.at(-1).velocity,tailVelocity:state.particles[0].velocity};
 }
 return {step,phase:'downstream',title:'束团进入直线加速结构',text:'电子枪与聚束段保留为上下游位置参考。',detail:'青色亮点代表电子；模型不按实际比例。'};
}
