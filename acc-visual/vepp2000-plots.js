import {bepRamp,roundBeam,colliderTiming,trackPoint,wrap,clamp} from './vepp2000-physics.js';
import {cmdTurn} from './vepp2000-layout.js';
import {CMD3,SND,decodeDrift} from './vepp2000-detector.js';

const blue='#176acc',orange='#d66712',teal='#007989',red='#c72355',gray='#5c788e',navy='#214964';
const fmt=(n,d=1)=>Number.isFinite(n)?n.toFixed(d):'—';
const tidy=n=>+n.toFixed(2);
const xy=p=>p.map(tidy).join(',');
function text(x,y,value,anchor='start',color=gray,size=14,bold=false){
 return '<text x="'+tidy(x)+'" y="'+tidy(y)+'" text-anchor="'+anchor+'" style="fill:'+color+';font-size:'+size+'px;font-weight:'+(bold?600:400)+'">'+value+'</text>';
}
function line(points,color='#dce6ed',width=1,dash=''){
 return '<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-dasharray="'+(dash||'none')+'" points="'+points.map(xy).join(' ')+'"/>';
}
function dot(x,y,c,r=3.6,ring=false){
 return '<circle cx="'+tidy(x)+'" cy="'+tidy(y)+'" r="'+tidy(r)+'" fill="'+(ring?'none':c)+'" stroke="'+(ring?c:'#fff')+'" stroke-width="'+(ring?1.35:.65)+'"/>';
}
function rect(x,y,w,h,c,round=3){
 return '<rect x="'+tidy(x)+'" y="'+tidy(y)+'" width="'+tidy(w)+'" height="'+tidy(h)+'" rx="'+round+'" fill="'+c+'"/>';
}
const sample=(fn,limit=1)=>Array.from({length:65},(_,i)=>fn(i*limit/64));

// Fixed scales are specified by chapter, including the empty event state.
function axes(xt,yt,xLabel,yLabel,{left=59,right=449,top=34,bottom=192,labels=[]}={}){
 const x=u=>left+(right-left)*(u-xt[0])/(xt.at(-1)-xt[0]);
 const y=v=>bottom-(bottom-top)*(v-yt[0])/(yt.at(-1)-yt[0]);
 let svg=text(left,20,yLabel,'start',navy,14,true)+text((left+right)/2,237,xLabel,'middle',navy);
 for(const [i,t] of xt.entries()){
  svg+=line([[x(t),top],[x(t),bottom]],t===0?'#abbece':'#e2eaf0');
  if(labels[i]!==null)svg+=text(x(t),213,labels[i]??t,'middle');
 }
 for(const t of yt){
  svg+=line([[left,y(t)],[right,y(t)]],t===0?'#abbece':'#dce6ed');
  svg+=text(left-10,y(t)+5,t,'end');
 }
 return {x,y,svg};
}
function readout(items){
 let svg=rect(482,9,214,224,'#eaf2f7',10);
 items.forEach(([label,value,c],i)=>{
  const y=34+i*72;
  if(i)svg+=line([[500,y-18],[678,y-18]],'#cfdee8');
  svg+=text(500,y,label,'start',gray,13)+text(500,y+27,value,'start',c||navy,18,true);
 });
 return svg;
}
function result(title,description,note,plot,rows){
 return {title,description,note,svg:'<g class="vepp2000-plot">'+plot+readout(rows)+'</g>'};
}
const rampCurve=sample(f=>[100*f,bepRamp(f).energyGeV*1000]);
const envelope=sample(f=>{const z=2.5*f-1.25;return [z,1000*roundBeam(z).sigmaX];});
const clock=colliderTiming();
export function veppPlot(stage,s,lang='en'){
 const w=(en,zh)=>lang==='zh'?zh:en;
 const model=w('Fixed axes · illustrative optics','固定坐标 · 光学示意');
 const synthetic=w('Synthetic event · fixed axes','合成事例 · 固定坐标');
 const f=clamp(s.progress);
 if(stage==='damping'){
  const d=s.damping,range=[-.4,-.2,0,.2,.4];
  const {x,y,svg}=axes(range,range,w('Position x · relative','横向位置 x · 相对量'),w('Transverse momentum · relative','横向动量 · 相对量'));
  return result(w('Damping ring phase space','阻尼环相空间'),
   w('Follow the same 40 points as the bunch contracts.','观察同一组 40 个粒子在相空间内逐渐聚拢。'),model,
   svg+d.particles.map(p=>dot(x(p.x),y(p.px),teal,4.1)).join(''),
   [[w('Mean energy','平均能量'),d.meanMeV+' MeV'],['σx',fmt(d.sigmaX,3),teal],['σδ',fmt(d.sigmaDelta,3),blue]]);
 }
 if(stage==='bep-ramp'){
  const {x,y,svg}=axes([0,25,50,75,100],[430,450,470,490,500],w('Ramp progress / %','升能进度 / %'),w('Beam energy / MeV','束流能量 / MeV'));
  const r=s.ramp,current=[x(f*100),y(r.energyGeV*1000)];
  return result(w('Booster energy ramp','增强器升能'),
   w('The dipole field rises to hold the bending radius fixed.','弯铁磁场随能量上升，使弯转半径保持不变。'),
   w('BEP · 1.28 m bend radius','BEP · 弯转半径 1.28 m'),
   svg+line(rampCurve.map(([u,e])=>[x(u),y(e)]),'#9ab7c8',2,'5 4')+
    line([...rampCurve.filter(([u])=>u<=100*f).map(([u,e])=>[x(u),y(e)]),current],blue,3)+dot(...current,orange,5.5),
   [[w('Energy','能量'),fmt(r.energyGeV*1000)+' MeV',blue],[w('Dipole field','弯铁磁场'),fmt(r.dipoleT,3)+' T'],['Bρ',fmt(r.rigidityTm,3)+' T·m']]);
 }
 if(stage==='round-beams'){
  const {x,y,svg}=axes([-1.25,-.625,0,.625,1.25],[-1.8,-.9,0,.9,1.8],w('Distance from IP / m','距对撞点的纵向距离 / m'),w('Beam envelope ±σ / mm','束流包络 ±σ / mm'));
  const z=1.25*(2*f-1),mm=1000*s.round.sigmaX;
  let chart=svg+line([[x(z),y(-1.8)],[x(z),y(1.8)]],gray,1.2,'3 4');
  for(const sign of [-1,1])chart+=line(envelope.map(([u,r])=>[x(u),y(sign*r)]),teal,2.4)+dot(x(z),y(sign*mm),orange,5);
  return result(w('Round beam waist','圆束腰斑'),
   w('Equal horizontal and vertical sizes reach a minimum at the IP.','水平和竖直束宽相等，在对撞点同时达到最小值。'),
   w('1 GeV design example','1 GeV 设计参数示例'),chart,
   [['σx',fmt(mm,3)+' mm',teal],['σy',fmt(1000*s.round.sigmaY,3)+' mm',teal],['β(z)',fmt(s.round.betaM,3)+' m']]);
 }
 if(stage==='encounters'){
  const {x,y,svg}=axes([0,.25,.5,.75,1],[0,.5,1],w('Time from CMD-3 / ns','自 CMD-3 交会起的时间 / ns'),
   w('Orbit position / turn','轨道位置 / 圈'),{labels:[0,null,fmt(clock.ipSeparationNS,2),null,fmt(clock.turnNS,2)]});
  const u=wrap(s.beams[0].turn-cmdTurn);
  const chart=svg+line([[x(0),y(0)],[x(1),y(1)]],blue,2.5)+line([[x(0),y(1)],[x(1),y(0)]],orange,2.5)+
   line([[x(u),y(0)],[x(u),y(1)]],gray,1,'4 3')+dot(x(u),y(u),blue,6)+dot(x(u),y(1-u),orange,4.3)+
   text(x(.5),y(.5)-14,'SND','middle',navy,14,true)+text(x(0)+6,y(0)-23,'CMD-3','start',navy,13,true);
  return result(w('Two meeting points','两处束团交会'),
   w('The two bunches meet twice per turn. Only some encounters produce an event.','两个束团每圈交会两次，其中少数交会产生可记录的事例。'),
   w('Blue e⁻ · Orange e⁺','电子为蓝色 · 正电子为橙色'),chart,
   [[w('Elapsed this turn','本圈已过'),fmt(u*clock.turnNS,2)+' ns',blue],[w('Between IPs','两处对撞点间隔'),fmt(clock.ipSeparationNS,2)+' ns'],[w('One turn','周回周期'),fmt(clock.turnNS,2)+' ns']]);
 }
 if(stage==='snd'){
  const {x,y,svg}=axes([0,1,2,3],[0,125,250,375,500],w('NaI(Tl) clusters','NaI(Tl) 能簇'),w('Calibrated energy / MeV','标定能量 / MeV'),{labels:[null,'γ₁','γ₂',null]});
  let chart=svg;
  const {records,clusters,massGeV}=s.snd;
  const colors=['#5aa5bd','#177f83','#de823f'];
  clusters.forEach((c,i)=>{
   let total=0;
   for(const r of records.filter(r=>c.channels.includes(r.channelId)).sort((a,b)=>a.layer-b.layer)){
    const energy=1000*SND.gainGeV*(r.adc-SND.pedestal);
    chart+=rect(x(i+1)-37,y(total+energy),74,y(total)-y(total+energy),colors[r.layer],1);
    chart+=text(x(i+1),y(total+energy*.5)+5,fmt(energy,0),'middle','#fff',14,true);
    total+=energy;
   }
  });
  return result(w('Three layers of NaI(Tl)','三层 NaI(Tl) 晶体'),
   w('Each bar adds signals from one photon direction, from the inner layer out.','每根柱从下到上依次叠加同一光子方向的三层信号。'),synthetic,chart,
   [['Eγ₁',clusters[0]?fmt(clusters[0].energyGeV*1000,0)+' MeV':'—',teal],
    ['Eγ₂',clusters[1]?fmt(clusters[1].energyGeV*1000,0)+' MeV':'—',teal],
    ['mγγ',records.length===6?fmt(massGeV,4)+' GeV/c²':'—']]);
 }
 if(!['annihilation','drift','transverse-fit','longitudinal','calorimeter','event'].includes(stage))return null;
 const a=s.acquisition,fit=s.fit?.ready?s.fit:null;
 const records=a?.records??[],dc=records.filter(r=>r.kind==='dc');
 const elapsed=[w('Since collision','碰撞后时间'),fmt(a?.timeNS,2)+' ns',blue];
 if(stage==='annihilation'){
  const {x,y,svg}=axes([0,.65,1.3,1.95,2.6],[0,150,300,450,600,750],w('Time after collision / ns','碰撞后时间 / ns'),w('Distance from beam axis / mm','距束轴半径 / mm'));
  const mark=(h,c,r)=>dot(x(h.flightNS),y(1000*Math.hypot(h.truePoint[0],h.truePoint[1])),c,r);
  const chart=svg+a.ionized.map(h=>mark(h,teal,3.8)).join('')+a.deposits.map(h=>mark(h,orange,5)).join('');
  return result(w('Pion flight','π 介子飞行'),
   w('Teal marks gas ionization. Orange marks energy deposited farther out.','青色点表示气体电离，橙色点表示外层探测器中的能量沉积。'),
   w('Equal-radius pairs overlap','同半径的成对命中会重叠'),chart,
   [f<.32?[w('Beam state','束团状态'),w('Approaching','正在接近')]:elapsed,[w('Ionizations','电离点数'),a.ionized.length,teal],[w('Outer deposits','外层沉积数'),a.deposits.length,orange]]);
 }
 if(stage==='drift'){
  const {x,y,svg}=axes([0,50,100,150,200],[0,2,4,6,8,10],w('Recorded TDC time / ns','TDC 记录时间 / ns'),w('Drift distance / mm','漂移距离 / mm'));
  return result(w('Drift time to distance','从漂移时间到距离'),
   w('A point appears only after the wire signal is digitized.','只有丝信号完成数字化后，图上才会出现对应的数据点。'),
   w('Offset and flight time removed','已扣除时间零点和飞行时间'),
   svg+dc.map(r=>dot(x(r.tdcNS),y(decodeDrift(r).driftM*1000),teal,4.5)).join(''),
   [elapsed,[w('Avalanches','雪崩次数'),a.avalanches.length,orange],[w('DC records','漂移室记录数'),dc.length,teal]]);
 }

 if(stage==='transverse-fit'||stage==='longitudinal'){
  const longitudinal=stage==='longitudinal';
  const {x,y,svg}=longitudinal
   ?axes([0,75,150,225,300],[-100,-50,0,50,100],w('Arc length / mm','横向弧长 / mm'),'z / mm')
   :axes([-320,-160,0,160,320],[-200,-100,0,100,200],'x / mm','y / mm',{left:121,right:377,top:32});
  let chart=svg;
  const arcLengths=new Map((fit?.tracks??[]).flatMap(t=>t.coordinates.map(p=>[p.wireId,p.s])));
  for(const record of dc){
   const p=decodeDrift(record);
   if(longitudinal){if(arcLengths.has(record.wireId))chart+=dot(x(1000*arcLengths.get(record.wireId)),y(1000*p.z),gray,3.8);}
   else chart+=dot(x(1000*p.x),y(1000*p.y),gray,Math.max(.5,x(1000*p.driftM)-x(0)),true);
  }
  for(const t of fit?.tracks??[]){
   const measured={...t,fieldT:CMD3.fieldT,vertex:[0,0,t.z0]};
   chart+=line(sample(u=>{
    const [a,b,z]=trackPoint(measured,.3*u);
    return longitudinal?[x(300*u),y(1000*z)]:[x(1000*a),y(1000*b)];
   }),t.charge>0?red:teal,2.4);
  }
  const fitted=q=>fit?.tracks.find(t=>t.charge===q);
  const momenta=[1,-1].map(q=>{
   const t=fitted(q);
   return [(longitudinal?'pz':'pT')+(q>0?' · π⁺':' · π⁻'),t?fmt(1000*(longitudinal?t.pZGeV:t.pTGeV))+' MeV/c':'—',q>0?red:teal];
  });
  return longitudinal?
   result(w('Charge division','电荷分配测量'),
    w('Two end charges give z. The slopes of the tracks determine longitudinal momentum.','两端电荷确定纵向坐标 z，再由径迹斜率求纵向动量。'),
    w('Wire length · 800 mm','信号丝长度 · 800 mm'),chart,
    [[w('End charges A / B','两端电荷 A / B'),dc.length?dc[0].adcA+' / '+dc[0].adcB:'—'],...momenta]):
   result(w('Transverse fit','横向径迹拟合'),
    w('The fitted arcs pass tangent to the drift circles. Their curvature gives pT.','拟合圆弧与各漂移圆相切，曲率给出横向动量。'),
    w('Equal x and y scales','x、y 轴等比例'),chart,
    [[w('Recorded wires','已读出的信号丝'),dc.length],...momenta]);
 }
 if(stage==='calorimeter'){
  const {x,y,svg}=axes([0,1,2,3,4],[0,25,50,75,100],w('Barrel channels','桶部通道'),w('Energy after calibration / MeV','标定能量 / MeV'),{labels:[null,'LXe','TOF','CsI',null]});
  let chart=svg;
  const external=records.filter(r=>r.kind!=='dc');
  for(const [i,k] of ['lxe','tof','csi'].entries()){
   const deposits=a.deposits.filter(h=>h.kind===k);
   for(const [j,h] of deposits.entries()){
    const bx=x(i+1)+(j?21:-21);
    const r=external.find(r=>r.kind===k&&r.channelId===h.channelId);
    if(!r){
     chart+=text(bx,y(0)-7,'○','middle',orange,18,true);
     continue;
    }
    const energy=1000*(r.adc-CMD3.adcPedestal)*CMD3.adcGeVPerCount;
    const c=j?teal:red;
    chart+=rect(bx-15,y(energy),30,y(0)-y(energy),c,1)+text(bx,y(energy)-7,fmt(energy),'middle',c,13,true);
   }
  }
  return result(w('Barrel readout','桶部探测器读出'),
   w('Open circles await electronics. Bars show calibrated signals from the two pions.','空心圆表示等待电子学读出，柱高表示两条径迹对应的标定信号。'),
   w('TOF times the crossing','TOF 提供穿越时刻'),chart,
   [elapsed,[w('Deposits','能量沉积数'),a.deposits.length,orange],[w('Digitized','已数字化'),external.length,teal]]);
 }
 const {x,y,svg}=axes([0,1,2,3],[0,125,250,375,500,550],w('Reconstructed tracks','重建径迹'),w('Energy / MeV','能量 / MeV'),{labels:[null,'π⁺','π⁻',null]});
 let chart=svg;
 if(fit)fit.tracks.forEach((t,i)=>{
  const center=x(t.charge>0?1:2);
  const energies=[t.energyGeV,fit.clusters[i].energyGeV];
  energies.forEach((v,j)=>{
   const bx=center+(j?25:-25),c=j?orange:blue,e=v*1000;
   chart+=rect(bx-18,y(e),36,y(0)-y(e),c)+text(bx,y(e)-6,fmt(e),'middle',c,13,true);
  });
 });
 return result(w('Reconstructed event','重建事例'),
  w('Blue shows pion energy from momentum and mass. Orange shows only the LXe and CsI deposits.','蓝柱表示用动量和质量求出的 π 介子能量，橙柱只计入 LXe 和 CsI 的沉积。'),
  synthetic,chart,[
   ['mππ',fit?fmt(fit.massGeV,4)+' GeV/c²':'—',blue],
   [w('Vertex z','顶点 z'),fit?fmt(fit.vertexZ*1000,3)+' mm':'—'],
   [w('LXe + CsI total','LXe + CsI 合计'),fit?fmt(1000*fit.clusters.reduce((sum,c)=>sum+c.energyGeV,0),0)+' MeV':'—',orange]]);
}
