// KEK coordinates in metres. Both rings use these frames for the trajectory,
// component meshes, label anchors and camera. No second drawing at handoff.
import {feedStages,feedState} from './pf-feed.js';
import {feedReading,feedText} from './pf-feed-text.js';
import {feedPlot} from './pf-feed-plots.js';
import {buildFeed} from './pf-feed-view.js';
import {feedLine,modules} from './pf-feed-orbit.js';
import {pair} from './route-clock.js';
import {sub} from './pf-time.js';
export function prepareKek(R,world,dir){
 const feed=feedStages(R);
 const cfg={part:'linac',state:(id,f)=>feedState(id,f,R),reading:feedReading,text:feedText,plot:feedPlot,
  duration:id=>/-(two|three|decel|a|b|c|boost|pfenergy|arenergy|rise|drop|tunnel|sweep|bh2|height|primary|turn)$/.test(id)?34:
   /-(schedule|column|hole|through|pulse|match|achromat|cross|s1|s2|si|sii|first|second|sband|bpfs|final|arkick|pfkick)$/.test(id)?27:21};
 const basis=[[1,0,0],[0,1,0],[0,0,1]].map(R.dir);
 const local=v=>basis.map(axis=>axis.reduce((s,x,i)=>s+x*v[i],0));
 const tr={C:R.tr.C,at:s=>local(sub(R.tr.at(s),R.origin)),dir:s=>local(R.tr.dir(s))};
 return {
  feedGroups:[{...cfg,system:'gun',ids:feed.slice(0,9)},{...cfg,system:'linac',ids:feed.slice(9,28)},
    {...cfg,system:'transfer',ids:feed.slice(28)}],
  systems:{gun:pair('GUN / BUNCHING','电子枪与聚束'),linac:pair('J LINAC','J 形直线加速器'),
   transfer:pair(R.ar?'ARBT · 320 m':'PFBT · 171 m',R.ar?'ARBT · 320 m':'PFBT · 171 m')},
  captions:{gun:pair('Model pulse · time expanded','模拟脉冲 · 时间放大'),linac:pair('Illustrative RF programme','射频设置示例'),transfer:pair('Fitted route · offsets magnified','拟合轨道 · 偏移放大')},
  injector:{system:'linac',build:buildFeed,context:R},
  ring:{system:'ring',world:R.world,dir:R.dir,context:tr},
  optics:{world:p=>R.world(world(p)),dir:v=>R.dir(dir(v))}
 };
}
const base='https://www2.kek.jp/imss/pf/',linac='https://www-linac.kek.jp/';
export const kekRefs=[
 ['KEK · thermionic source, PF and PF-AR charges',linac+'linac-com/report/b2gm/linac-status-yoshida-210621.pdf#page=20'],
 ['KEK · PF / PF-AR',base+'apparatus/acc/'],['Schedule',base+'apparatus/schedule/'],
 ['2026 · Linac',base+'pfnews/44_3/PFNews_44_3.pdf#page=8'],
 ['KEK · Layout',base+'eng/apparatus/bl/202509_tsukuba_bl_en.jpg'],
 ['Sources',linac+'linac-com/report/skb-tdr/11_Linac-201023.pdf#page=69'],
 ['J arc',linac+'linac-paper/2014/ipac14-tanaka-alignmentarc.pdf'],
 ['RF profiles',linac+'linac-com/report/bpac/bpac-linac-furukawa-feb2019.pdf#page=4'],
 ['Bypass',linac+'linac-com/positron/'],['Direct injection','https://proceedings.jacow.org/ipac2017/papers/wepab044.pdf']
];
export function kekPlan({group,rod,box,rail,pin},R){
 const navy=0x234868,steel=0x256d99,copper=0xbe632a,teal=0x00817d,bt=R.tr;
 rail('feed-a',feedLine.at,0,feedLine.C,800,4.7,navy,0,3.8);
 rail(R.ar?'feed-arkick':'feed-pfkick',bt.at,0,bt.C,Math.ceil(bt.C*1.35),3.7,teal,0,3.2);
 const gun=group('200 kV','feed-cathode',feedLine.at(0),feedLine.dir(0));
 rod(gun,0,0,0,6,6,navy,'z');rod(gun,0,0,-4,3.4,2.8,copper,'z');
 const ids=['a','b','c','primary','two','three',R.ar?'boost':'decel',R.ar?'arenergy':'pfenergy'];
 for(const m of modules){
  const s=(m.a+m.b)*.5,id='feed-'+ids['ABC12345'.indexOf(m.sector)];
  const g=group(m.name,id,feedLine.at(s),feedLine.dir(s));
  box(g,0,0,0,7,5.7,8.36,steel);rod(g,0,3.1,0,1.9,8.3,copper,'z');
 }
 for(const p of [feedLine,bt])for(const m of p.bends){
  const b=group(m.name,p===feedLine?'feed-arc':m.family==='septum'?R.ar?'feed-si':'feed-s1':'feed-bpfs',p.at(m.s),p.dir(m.s));
  box(b,0,0,0,6.9,4.48,m.L+1.3,teal);box(b,0,2.7,0,4.6,1.5,m.L+.6,0x4bbec1);
 }
 const turn=group('SY3','feed-sy3',bt.at(0),bt.dir(0));
 rod(turn,0,1,0,5.8,6,navy);rod(turn,0,4.1,0,4.5,1.45,0xffa021);
 pin('200 kV','200 kV',feedLine.at(0),'feed-cathode');
 pin('J · 1.5 GeV','J · 1.5 GeV',feedLine.at(135.76),'feed-arc');
 pin(R.ar?'SY3 · 6.5 GeV':'SY3 · 2.5 GeV',R.ar?'SY3 · 6.5 GeV':'SY3 · 2.5 GeV',bt.at(0),'feed-sy3');
}
