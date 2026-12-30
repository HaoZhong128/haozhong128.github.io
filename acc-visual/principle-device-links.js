// These references describe what the local apparatus actually shows. A context
// link locates a system; it does not claim to reproduce the principle's model.
const targets={
 'collision-overlap':['collider',3,'interaction',null,'process','查看 BEPCⅡ 对撞区域','回到双环的唯一物理对撞点，观察最终聚焦与束团穿越。'],
 'detector-event':['collider',21,'detector',null,'process','查看 BESⅢ 与事例记录','回到装置中的探测器位置，观察剖视结构及数据获取顺序。'],
 'radiation-field':['storage',30,'ring','storage-undulator','context','观察波荡轨迹与向前辐射','将自由电子的场线示意与储存环中的波荡器位置对照；本页不采用 HEPS 的实际能量。'],
 'radiation-excitation':['storage',0,'heps','heps-ABF','context','查看弯转元件与低发射度布局','以储存环磁格为位置参照；本页只比较一次光子能量损失处的局部坐标，不计算 HEPS 的自然发射度。'],
 coupling:['storage',6,'lattice',null,'context','查看储存环的聚焦元件','以四极磁铁为位置参照；本页滚转薄透镜是独立原理模型，不表示 HEPS 的实际耦合校正配置。'],
 achromat:['storage',0,'heps','heps-ABF','context','查看 7BA 的弯转与聚焦布局','以储存环磁格为位置参照；双弯薄元件示例不等同于 HEPS 的 7BA 设计。'],
 magnet:['booster',18,'ring','booster-dipoles','process','观察增强器的同步升能','停在升能阶段，观察能量与弯转磁场同步变化。'],
 quadrupole:['storage',6,'lattice',null,'component','观察四极磁铁的双平面作用','进入聚焦原理节选，查看 QF / QD 和两个横向平面的束流包络。'],
 solenoid:['linac',6,'ring',null,'context','回到直线加速器前端','以电子产生后的低能输运为位置参照；此处螺线管是独立理想模型，不表示导览中的实际元件配置。'],
 fodo:['storage',6,'lattice',null,'component','查看 QF / QD 交替聚焦元件','以聚焦原理节选对照四极磁铁的交替作用；这里展示的是概念通道。'],
 emittance:['linac',30,'ring','accelerating-cells','context','查看直线加速器的束流通道','以加速结构为位置参照，讨论束流品质与装置中的输运。'],
 matching:['storage',6,'lattice',null,'component','查看磁铁与束流包络','进入聚焦原理节选，对照四极磁铁和束流包络所在的位置。'],
 dispersion:['storage',0,'heps','heps-ABF','component','定位 7BA 中的反向偏转磁铁','在 7BA 概念展开中定位 ABF，结合色散讨论弯转与光学布局。'],
 orbit:['storage',18,'ring',null,'context','查看储存环的闭合轨道','以整环作为位置参照，观察束流在闭合轨道中循环。'],
 tune:['storage',18,'ring',null,'context','查看储存环的逐圈运行','以整环循环作为位置参照，联系每圈的横向相位变化。'],
 chromaticity:['storage',0,'heps','heps-S','component','定位 7BA 中的六极磁铁','在 7BA 概念展开中查看用于色品校正的六极磁铁。'],
 'dynamic-aperture':['storage',0,'heps','heps-S','component','定位非线性踢对应的六极磁铁','在 7BA 概念展开中定位六极磁铁，作为非线性作用的元件参照。'],
 rf:['linac',30,'ring','accelerating-cells','process','观察直线加速器的射频加速','打开加速结构剖视，观察束团与沿轴传播的电场。'],
 'rf-bucket':['storage',42,'ring','storage-rf-cavity','component','定位储存环的射频腔','查看同步相位下的间隙补能，联系射频系统对束团的作用。'],
 'slip-factor':['storage',18,'ring',null,'context','查看储存环的闭合轨道','以闭合轨道作为周回时间的参照；本页的转变能区和轨道放大不代表 HEPS 参数。'],
 bunching:['linac',18,'ring',null,'process','观察电子聚集成束团','定位聚束单元，观察分散电子经过调制后逐渐聚集。'],
 chicane:['linac',18,'ring',null,'context','对照直线前端的速度聚束','这里返回已有的聚束演示，比较速度差与路径差两种机制；不表示 HEPS 装有本页的四弯铁磁压缩器。'],
 injection:['storage',10.1,'ring','storage-injection-kickers','process','观察储存环的注入脉冲','停在来束经过带状线踢轨器的阶段，观察空桶接收过程。'],
 undulator:['storage',30,'ring','storage-undulator','process','观察波荡轨迹与向前辐射','定位开放磁隙中的电子轨迹，观察光子向前离开。'],
 'radiation-damping':['storage',42,'ring','storage-rf-cavity','context','查看辐射后的射频补能','将辐射损失与补能放回储存环运行过程，作为能量收支的参照。'],
 'bending-radiation':['storage',18,'ring','storage-magnets','component','定位储存环的弯转磁铁','查看弧段磁铁与束流轨道，作为弯铁辐射产生位置的参照。'],
 monochromator:['beamlines',30,'ring','monochromator','process','观察双晶单色器选能','定位两片晶体与窄带光路，可继续调节光子能量。'],
 'slit-diffraction':['beamlines',15,'ring','slit','component','定位光束线的限束狭缝','装置导览展示狭缝的几何限束；这里另用理想相干光模型展示衍射，不表示某条 HEPS 线站的实际配置。'],
 bpm:['storage',18,'ring',null,'context','查看束流监测所处的储存环','以整环循环作为位置参照，联系不同位置的束流监测。'],
 feedback:['storage',18,'ring',null,'context','查看轨道反馈所处的储存环','以整环作为位置参照，联系监测与校正对闭合轨道的作用。'],
 'beam-loading':['storage',42,'ring','storage-rf-cavity','context','查看束流经过的射频腔','将束流与腔场的相互作用放回储存环补能位置。'],
 cavity:['storage',42,'ring','storage-rf-cavity','component','查看射频补能腔的剖视结构','定位腔室、束流孔和间隙电场，作为充场与失谐讨论的元件参照。'],
 vacuum:['storage',18,'ring','storage-vacuum','component','定位闭合真空束流管','查看连接磁铁、波荡器与射频腔的管道，作为压力分布的位置参照。'],
 wakefield:['linac',30,'ring','accelerating-cells','context','查看束团通过的加速腔体','定位束流与腔体相互作用的位置，联系前后电荷之间的影响。'],
 'space-charge':['linac',6,'ring',null,'context','回到直线加速器前端','以电子产生后的低能输运为位置参照；该装置导览不包含这里的空间电荷计算。']
};
const kinds={process:'过程对应',component:'元件对应',context:'位置参照'};
export function principleDeviceReference(id){
 if(!Object.hasOwn(targets,id))return null;
 const [device,time,variant,part,kind,label,description]=targets[id];
 const query=new URLSearchParams({_t:String(time),_from:id});
 if(device==='collider')query.set('view',variant);if(device==='storage')query.set('_view',variant);if(part)query.set('_part',part);
 return {device,time,variant,part,kind,label,description,hash:'#/'+device+'?'+query};
}
export function principleDeviceMarkup(id){
 const ref=principleDeviceReference(id);if(!ref)return '';
 return `<section class="principle-device-reference" aria-label="装置对照"><div><span>装置对照</span><small>${kinds[ref.kind]}</small></div><a href="${ref.hash}">${ref.label}<span aria-hidden="true">↗</span></a><p>${ref.description}</p><small class="principle-device-hint">打开后暂停 · 可继续播放</small></section>`;
}

export function readPrincipleDeviceOrigin(hash){
 if(typeof hash!=='string'||hash.length>4096)return null;
 const separator=hash.indexOf('?');if(separator<0)return null;
 const path=hash.slice(0,separator),query=new URLSearchParams(hash.slice(separator+1)),ids=query.getAll('_from');
 if(ids.length!==1||!Object.hasOwn(targets,ids[0]))return null;
 const id=ids[0],device=targets[id][0];if(path!=='#/'+device)return null;
 return {id,device,hash:'#/lab?view='+id};
}
export function principleDeviceReturnMarkup(hash,entries){
 const origin=readPrincipleDeviceOrigin(hash),entry=origin&&entries.find(entry=>entry.id===origin.id);if(!entry)return '';
 const title=entry.title.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return `<a class="device-principle-return" href="${origin.hash}" aria-label="返回原理：${title}"><span aria-hidden="true">←</span><span><small>返回原理</small><strong>${title}</strong></span></a>`;
}
