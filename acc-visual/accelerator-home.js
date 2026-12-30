import {directoryMarkup} from './atlas-ui.js';
import {facilityById,local} from './atlas-catalog.js';
import {readBepcView} from './bepc-content.js';
import {devices} from './content.js';
import {getLanguage,t} from './i18n.js';
import {readPrincipleRoute} from './principles-catalog.js';
import {normalizeRoute} from './state.js';

export function pageTitle(hash,locale=getLanguage()){
 const route=normalizeRoute(hash);
 const sections={home:'装置目录',overview:'HEPS 光源',tour:'HEPS 运行导览','heps-about':'认识 HEPS',about:'关于本站'};
 let name;
 if(route==='facility'){
  const query=new URLSearchParams(hash.split('?')[1]);
  const record=facilityById(query.get('id'));
  name=record?local(record.name,locale):t('加速器装置资料',locale);
 }else if(route==='collider'){
  name='BEPCⅡ · '+t(readBepcView(hash).title,locale);
 }else if(route==='lab'){
  name=t(readPrincipleRoute(hash).entry.title,locale)+' · '+t('原理可视化',locale);
 }else{
  name=t(sections[route]||devices.find(d=>d.id===route)?.name,locale);
 }
 return name+' · '+t('加速器可视化',locale);
}

export function homeMarkup(){return directoryMarkup(undefined,getLanguage());}
export function aboutMarkup(){return `<div class="portal-shell portal-about"><span class="eyebrow">关于本站</span><h1>加速器，<br><em>从装置到原理。</em></h1><p class="about-lead">一个用于展示、探索与讨论的个人可视化项目。</p><div class="portal-about-grid"><section><span>01</span><h2>全球加速器与对撞机</h2><p>目录收录运行中的加速器与对撞机。选择装置后，可以查阅机构、所在地、尺寸、能量和资料来源，探索三维模型，或跟随束流观看运行导览。原理可视化可独立查阅。</p><a href="#/home">返回装置目录 ↗</a></section><section><span>02</span><h2>模型与真实装置</h2><p>模型依据公开资料，连接关系和物理过程经过核对；空间、时间、粒子尺寸和设备结构经过示意简化，不是工程 CAD，也没有连接实时控制系统。</p><p>BEPCⅡ / BESⅢ 采用原始设计版本；目录另列已核实的当前运行参数。探测事例均为合成演示，不用于物理测量或性能估计。</p><a href="#/facility?id=superkekb">SuperKEKB / Belle II ↗</a></section></div><div class="portal-history"><span class="eyebrow">HEPS-light-explorer</span><p>本站原名 HEPS-light-explorer，最初展示高能同步辐射光源（HEPS）的运行过程。现在，你还可以在装置目录中探索世界各地的加速器与对撞机。</p><p>本站非任何装置或机构的官方网站。当前版本仍存在较多错误与不准确之处，欢迎指正。</p><span translate="no">zhonghao@ihep.ac.cn</span></div></div>`;}
