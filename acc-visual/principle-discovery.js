// Search vocabulary is editorial metadata; it never changes the physical models.
import {t} from './i18n.js';
const aliases={
 'collision-overlap':['collider','luminosity','interaction point','束流重叠','亮度','对撞'],
 'detector-event':['BESIII','detector','DAQ','trigger','事例','探测器','数据获取'],
 'radiation-excitation':['dispersion invariant','H function','photon energy loss','quantum excitation','低发射度','色散不变量','光子能量损失'],
 achromat:['double bend achromat','DBA','dispersion closure','双弯消色差','色散闭合'],
 coupling:['skew quadrupole','transverse coupling','projected emittance','斜四极磁铁','横向耦合','投影发射度'],
 'slip-factor':['momentum compaction','slip factor','transition energy','arrival time','动量压缩因子','相滑移','转变能量'],
 magnet:['dipole','bending magnet','magnetic rigidity','二极磁铁','二极铁'],
 quadrupole:['quadrupole','quad','四极磁铁','四极铁','聚焦散焦'],
 solenoid:['solenoid','Larmor rotation','螺线管聚焦','拉莫尔','磁透镜','轴向磁场'],
 fodo:['alternating gradient','交替梯度聚焦','FODO 晶格'],
 emittance:['geometric emittance','phase space','Twiss','几何发射度','ε α β'],
 matching:['optical matching','beam envelope','mismatch','束流匹配','失配'],
 dispersion:['momentum deviation','energy spread','动量偏差','δ'],
 orbit:['closed orbit','orbit correction','response matrix','ORM','COD','闭轨'],
 tune:['betatron oscillation','betatron tune','β 振荡','Q 工作点'],
 chromaticity:['chromatic correction','sextupole','色品校正','六极磁铁','ξ'],
 'dynamic-aperture':['dynamic aperture','Hénon','DA','非线性共振'],
 rf:['radio frequency','arrival phase','cavity gap','渡越时间因子','射频相位'],
 'rf-bucket':['RF bucket','separatrix','synchrotron oscillation','纵向振荡'],
 bunching:['buncher','bunch compression','bunch length','聚束器','束团压缩'],
 chicane:['magnetic bunch compressor','energy chirp','R56','磁压缩器','能量啁啾','四弯铁','过压缩'],
 injection:['injection kicker','kicker timing','踢轨器','注入时序'],
 undulator:['insertion device','undulator radiation','振荡器','波荡器辐射'],
 'bending-radiation':['bending magnet radiation','synchrotron spectrum','critical photon energy','弯铁辐射','临界光子能量'],
 monochromator:['double crystal monochromator','DCM','Bragg law','silicon 111','布拉格定律','双晶单色器'],
 'slit-diffraction':['single slit','Fraunhofer diffraction','sinc','夫琅禾费','单缝衍射','狭缝开口','明暗条纹'],
 'radiation-damping':['quantum excitation','equilibrium emittance','平衡发射度'],
 bpm:['beam position monitor','BPM','束流位置监测器','束流位置探测器'],
 feedback:['fast orbit feedback','FOFB','轨道反馈系统'],
 'beam-loading':['beam loading','feedforward','generator','束流负载','前馈补偿'],
 cavity:['resonant cavity','radio frequency cavity','quality factor','Q 值','谐振腔'],
 vacuum:['pumping speed','conductance','molecular flow','真空泵','气体流导'],
 wakefield:['wake field','longitudinal wake','wake function','纵向尾场','尾场效应'],
 'space-charge':['space charge','self field','perveance','空间电荷','自场','电斥力','磁吸力']
};
const related={
 'collision-overlap':['detector-event','quadrupole','emittance'],
 'detector-event':['collision-overlap','magnet','solenoid'],
 'radiation-field':['undulator','bending-radiation','magnet'],
 'radiation-excitation':['dispersion','radiation-damping','achromat'],
 achromat:['dispersion','quadrupole','chromaticity'],
 coupling:['quadrupole','emittance','solenoid'],
 'slip-factor':['rf-bucket','dispersion','rf'],
 magnet:['dispersion','orbit','injection'],
 quadrupole:['fodo','matching','emittance'],
 solenoid:['quadrupole','space-charge','emittance'],
 fodo:['quadrupole','tune','matching'],
 emittance:['matching','quadrupole','radiation-damping'],
 matching:['emittance','fodo','injection'],
 dispersion:['magnet','achromat','emittance'],
 orbit:['bpm','feedback','magnet'],
 tune:['fodo','chromaticity','dynamic-aperture'],
 chromaticity:['dispersion','tune','dynamic-aperture'],
 'dynamic-aperture':['tune','chromaticity','injection'],
 rf:['rf-bucket','bunching','cavity'],
 'rf-bucket':['rf','slip-factor','bunching'],
 bunching:['rf','rf-bucket','chicane'],
 chicane:['magnet','bunching','rf'],
 injection:['matching','orbit','dynamic-aperture'],
 undulator:['bending-radiation','monochromator','emittance'],
 'bending-radiation':['magnet','undulator','monochromator'],
 monochromator:['slit-diffraction','undulator','emittance'],
 'slit-diffraction':['monochromator','undulator','emittance'],
 'radiation-damping':['radiation-excitation','emittance','rf'],
 bpm:['orbit','feedback','emittance'],
 feedback:['bpm','orbit','tune'],
 'beam-loading':['cavity','wakefield','rf'],
 cavity:['rf','beam-loading','wakefield'],
 vacuum:['cavity','bpm','undulator'],
 wakefield:['space-charge','bunching','cavity'],
 'space-charge':['solenoid','matching','wakefield']
};
const devices={linac:'直线加速器 linac',booster:'增强器 booster',storage:'储存环 storage ring',beamlines:'光束线 beamline'};
const connectionReasons={
 'collision-overlap':['从束团相遇走向探测信号','最终聚焦怎样压小束斑','束流尺寸与相空间面积的联系'],
 'detector-event':['回到束团发生相遇的区域','用曲率理解动量测量','观察轴向磁场中的带电粒子运动'],
 'radiation-field':['比较周期摆动与波荡器光谱','从场的传播走向弯铁辐射','回到磁场怎样改变电子方向'],
 'radiation-excitation':['先看动量偏差如何移动参考轨道','从单次激发走向阻尼与扩散平衡','比较出口消色差与局部低 H 条件'],
 achromat:['先看动量偏差如何变成位置差','四极铁如何改变已有色散的斜率','消色差与色品校正有何不同'],
 coupling:['先看普通四极铁的独立双平面作用','区分投影发射度与四维体积','比较螺线管中的双平面关联'],
 'slip-factor':['到达时间变化如何产生同步振荡','动量偏差怎样改变轨道长度','到达相位决定单次能量交换'],
 magnet:['不同动量为何走不同的轨道','磁铁偏转误差如何改变闭轨','用瞬时偏转把束团送入环内'],
 quadrupole:['把聚焦与散焦磁铁交替排列','四极铁如何调整束流包络','区分束斑形状与相空间面积'],
 solenoid:['比较双平面共同聚焦与一聚一散','低能电子束还会受到自场膨胀','区分旋转的束斑与相空间面积'],
 fodo:['查看单个四极铁的聚焦作用','从一段晶格走向整圈振荡','把入射束流接到周期晶格'],
 emittance:['相同发射度也可以发生失配','聚焦改变束斑与发散角','阻尼与量子激发决定平衡束流'],
 matching:['看清包络背后的相空间椭圆','比较匹配束流在周期晶格中的传播','失配束流进入储存环后会怎样'],
 dispersion:['从弯转半径理解动量分离','让出口位置差和角度差同时消失','区分色散展宽与本征发射度'],
 orbit:['用位置监测器读取轨道偏移','把位置测量接入反馈校正','从磁铁偏转理解轨道误差'],
 tune:['整圈振荡源于交替梯度聚焦','观察动量变化引起的工作点移动','工作点与非线性共振如何关联'],
 chromaticity:['动量偏差先怎样改变轨道','频率变化在工作点图中如何体现','六极非线性如何限制稳定运动'],
 'dynamic-aperture':['用工作点辨认共振条件','比较色品校正与非线性影响','接受范围如何影响注入束流'],
 rf:['从一次能量交换走向纵向捕获','速度差如何把电子压成束团','提供射频电场的谐振腔'],
 'rf-bucket':['回到电子经过射频间隙的瞬间','路径与速度怎样改变到达时间','比较聚束过程与稳定相位区'],
 bunching:['相位如何决定电子获得的能量','压缩后的束团如何被纵向捕获','比较速度差聚束与路径差磁压缩'],
 chicane:['动量如何决定磁铁中的偏转','比较低能电子的速度聚束','能量啁啾怎样由射频相位产生'],
 injection:['入射束流的形状也需要匹配','观察注入后的轨道偏移','注入振幅能否留在稳定范围内'],
 undulator:['比较弯铁的宽谱辐射','从辐射光中选取所需光子能量','电子束的尺寸与发散角从何而来'],
 'bending-radiation':['先看电子为什么在磁场中弯转','比较周期摆动产生的辐射','把宽谱光送入晶体进行选能'],
 monochromator:['光束限束后如何形成衍射条纹','比较另一种同步辐射光源','追溯入射光源的电子束发散'],
 'slit-diffraction':['单色光如何从宽谱光中选出','光源中的相位叠加怎样形成辐射','区分电子束发散与光的衍射展宽'],
 'radiation-damping':['看光子能量损失怎样激发横向振荡','用相空间面积描述束流品质','损失的平均能量由射频补回'],
 bpm:['多个测点如何描述闭合轨道','从位置读数走向反馈校正','区分束流中心与束流展宽'],
 feedback:['反馈首先依靠位置测量','校正器如何改变整圈闭轨','观察横向振荡的固有频率'],
 'beam-loading':['从空腔充场到有束流时的腔压变化','单个结构如何留下尾场','电子怎样从射频场获取能量'],
 cavity:['电子经过腔体时怎样交换能量','查看束流如何改变腔压','束流经过结构时也会激发场'],
 vacuum:['射频腔同样需要真空环境','位置探测电极位于束流真空管内','电子束在波荡器真空管内传播'],
 wakefield:['比较直接空间电荷与结构尾场','束团长短如何改变集体作用','比较束流激发场与外加射频场'],
 'space-charge':['用螺线管观察外部磁场聚焦','把外部聚焦加入束流包络讨论','比较直接自场与结构激发的尾场']
};
const greek={α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'epsilon',ζ:'zeta',η:'eta',θ:'theta',ι:'iota',κ:'kappa',λ:'lambda',μ:'mu',ν:'nu',ξ:'xi',ο:'omicron',π:'pi',ρ:'rho',ς:'sigma',σ:'sigma',τ:'tau',υ:'upsilon',φ:'phi',χ:'chi',ψ:'psi',ω:'omega'};

export function normalizePrincipleQuery(value){
 return String(value??'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[α-ω]/g,c=>' '+greek[c]+' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
}

export function searchPrinciples(entries,groups,text){
 const query=normalizePrincipleQuery(text),words=query.split(' ').filter(Boolean);
 if(!words.length)return entries.slice();
 return entries.map((entry,index)=>{
  const group=groups.find(g=>g.id===entry.group);
  const names=[entry.id,entry.title,t(entry.title,'en'),entry.english,...(aliases[entry.id]||[])].map(normalizePrincipleQuery);
  const fields=[...names.map(value=>({value,weight:100})),
   ...entry.keywords.map(value=>({value:normalizePrincipleQuery(value),weight:60})),
   ...entry.controls.map(c=>({value:normalizePrincipleQuery(c.label+' '+t(c.label,'en')),weight:40})),
   {value:normalizePrincipleQuery(entry.summary+' '+t(entry.summary,'en')),weight:20},
   {value:normalizePrincipleQuery([group?.title,group?.en,devices[entry.device]].join(' ')),weight:10}];
  const weights=words.map(word=>Math.max(0,...fields.map(({value,weight})=>value.includes(word)?weight*((' '+value+' ').includes(' '+word+' ')?1.5:1):0)));
  if(weights.some(weight=>!weight))return null;
  // Canonical names/aliases dominate contextual mentions; catalog order breaks ties.
  const nameScore=names.includes(query)?10000:names.some(name=>name.includes(query))?1000:names.some(name=>words.every(word=>name.includes(word)))?500:0;
  return {entry,index,score:nameScore+weights.reduce((a,b)=>a+b,0)/words.length};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.index-b.index).map(match=>match.entry);
}

export function relatedPrinciples(entries,id){
 return [...new Set(related[id]||[])].filter(key=>key!==id).map(key=>entries.find(entry=>entry.id===key)).filter(Boolean).slice(0,3);
}

export function principleConnectionReason(from,to){
 const index=related[from]?.indexOf(to)??-1;
 return connectionReasons[from]?.[index]||'';
}
