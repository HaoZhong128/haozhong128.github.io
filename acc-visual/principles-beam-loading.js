import {beamLoadingState} from './principle-cavity-state.js';
import {drawBeamLoading} from './principle-cavity-chart.js';
const control=(key,label,min,max,step,value,unit='')=>({key,label,min,max,step,value,unit});
export const beamLoadingEntries=[{
 id:'beam-loading',group:'longitudinal',title:'束流负载与前馈补偿',english:'Beam loading and feedforward',device:'storage',
 summary:'束团列激发的腔压与驱动场相加，改变加速电压的幅度和相位。',
 explanation:'腔已预先充场。束团列到来后，束流产生一个附加电压，实部使加速电压下降，虚部使相位改变。列车离开后，该电压逐渐衰减。按已知束流同步增加驱动，可抵消这一变化；这叫前馈，不是测量误差后再校正的反馈。',
 formula:'u=t/τ；da/du=−a+g−b；a(0)=1\nb=B exp(iψ)，6≤t<18 μs；其余 b=0\ng=1+cb；c 为前馈比例；a=a_g+a_b\nP入=|g|²；P反=|g−a|²；P壁=|a|²\nP束=2Re(a b*)；P储=2Re[a*(g−b−a)]',
 modelNote:'共振、临界耦合、单模线性腔，τ=4 μs。a 是相对初始值的有效加速电压包络，正实部给同相电子正能量增益；金色电场方向因此与加速电压相反。ψ 是 RF 束流电流相对初始腔压的相位，不等于其他页面的电子到达相位。束团列用平滑 RF 电流谐波近似，示意束包不逐个施加踢动。初始场为 1，驱动与束流在 6、18 μs 开关，腔场连续。理想前馈无延迟，100% 时完全抵消已知束流；不模拟反馈、噪声、失谐或自洽束流运动。功率按初始入射功率归一化；P储 是储能变化率，负值表示放能，P束 可有符号。24 s 动画对应 24 μs，载波另外慢放；不代表 HEPS 腔体参数。',
 keywords:['beam loading','束流负载','前馈','feedforward','谐振腔','束团列','腔压','束流诱导电压'],
 sources:[{title:'CAS Prague 2026 · I. Karpov · Beam loading, feedback, advanced longitudinal dynamics, pp. 9/12/14',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'}],
 controls:[control('loading','归一化束流负载 B',0,.8,.02,.5),control('phase','束流电流相位 ψ',-75,75,5,0,'°'),control('compensation','理想前馈比例 c',0,100,5,0,'%')],
 presets:[{id:'real',label:'同相负载：腔压下降',params:{loading:.5,phase:0,compensation:0}},{id:'reactive',label:'偏相负载：相位改变',params:{loading:.5,phase:60,compensation:0}},{id:'compensated',label:'理想前馈完全补偿',params:{loading:.5,phase:0,compensation:100}},{id:'zero',label:'零束流',params:{loading:0,phase:0,compensation:0}}],
 events:()=>[{id:'prefilled',label:'预先充场',time:0},{id:'beam-on',label:'束团列到来',time:6},{id:'loaded',label:'束流负载建立',time:14},{id:'beam-off',label:'束团列离开',time:18},{id:'recover',label:'腔压恢复',time:24}],
 compute(input={}){const params=Object.fromEntries(this.controls.map(c=>{const raw=input?.[c.key],v=typeof raw==='number'||typeof raw==='string'?Number(raw):NaN;return[c.key,Math.max(c.min,Math.min(c.max,Number.isFinite(v)?v:c.value))];})),r={params},s=beamLoadingState(r,18);return{params,timeConstantUs:4,metrics:[{label:'束团列结束时腔压',value:s.field.toFixed(3),unit:'a.u.'},{label:'束团列结束时相位',value:s.phase.toFixed(1),unit:'°'},{label:'场幅填充常数 τ',value:4,unit:'μs'}]};},
 moment(r,t){const s=beamLoadingState(r,t);return `t = ${s.timeUs.toFixed(2)} μs · |a| = ${s.field.toFixed(3)} · arg(a) = ${s.phase.toFixed(1)}° · ${s.on?'束团列正在通过':'无束流电流'} · P in = ${s.incident.toFixed(3)} · P beam = ${s.beamPower.toFixed(3)}`;},draw:drawBeamLoading
}];
