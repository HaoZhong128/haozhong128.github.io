import {computeAchromat,achromatControls,achromatState} from './principle-achromat.js';
import {drawAchromat} from './principle-optics-charts.js';
export const achromatEntries=[{
 id:'achromat',group:'transverse',device:'storage',title:'双弯消色差与色散闭合',english:'Double-bend achromat & dispersion closure',
 summary:'两次弯转之间加入四极聚焦，可以让不同动量粒子在出口同时消除位置差和角度差。',
 explanation:'B1 先产生与动量相关的角度差，漂移把它变成位置差。中央四极铁改变已有的色散斜率，使轨迹回拢；B2 再补偿剩余角度差。真正的一阶消色差要求出口 D 与 D′ 同时为零。过强聚焦时，轨迹会提前相交，但仍向不同方向飞行。',
 formula:'D′ 在薄弯铁处增加 θ；D′ 在薄四极处改变 −KD\nD_Q=ℓθ\nD_out=ℓθ(2−Kℓ)，D′_out=θ(2−Kℓ)\nKℓ=2 ⇒ D_out=D′_out=0',
 modelNote:'独立的对称薄元件示例：B1 位于 s=0、Q 位于 2 m、B2 位于 4 m；每次参考弯角 θ=0.08 rad，两段漂移 ℓ=2 m。参考轨道展开为直线，展示的是相对该轨道的水平偏差。三个代表粒子 δ=−|δ|、0、+|δ|，初始横向坐标为零。薄弯近似不含有限长度和边缘聚焦，四极踢只保留一阶；不表示完整稳定储存环，也不计算辐射平衡发射度。消色差不消除动量差或本征发射度。',
 keywords:['achromat','DBA','dispersion','D prime','双弯消色差','色散闭合','位置差','角度差'],
 sources:[{title:'CAS Prague 2026 · P. Raimondi · SR lattice design studies, pp. 3–4',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},{title:'CAS Prague 2026 · F. Tecker · Recap transverse beam dynamics, p. 32',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},{title:'USPAS Graduate Accelerator Physics · Double bend achromat',url:'https://toddsatogata.net/2013-USPAS/hw4.pdf'}],
 controls:achromatControls,compute:computeAchromat,draw:drawAchromat,
 presets:[{id:'off',label:'关闭四极聚焦',params:{strength:0,delta:1}},{id:'matched',label:'位置与角度同时闭合',params:{strength:1,delta:1}},{id:'over',label:'提前相交但仍有角度差',params:{strength:1.5,delta:1}}],
 events(r){const time=s=>(s+1)*4,out=[{id:'start',label:'上游束流',time:0},{id:'bend1',label:'第一次弯转',time:time(0)},{id:'quad',label:'中央四极聚焦',time:time(2)},{id:'bend2',label:'第二次弯转出口',time:time(4)},{id:'downstream',label:'下游漂移',time:24}];if(r.params.strength>1)out.push({id:'cross',label:'位置重合但角度未闭合',time:time(2+2/(2*r.params.strength-1))});return out;},
 moment(r,time){const q=achromatState(r,time);return `s = ${q.s.toFixed(3)} m · D = ${q.d.toFixed(3)} m · D′ = ${q.dp.toFixed(3)} · Δx(±δ) = ${(2*Math.abs(q.d)*r.delta*1000).toFixed(3)} mm · Δx′(±δ) = ${(2*Math.abs(q.dp)*r.delta*1000).toFixed(3)} mrad`;}
}];
