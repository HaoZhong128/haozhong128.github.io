import {albaState,portAngle,experimentBasis,source,lightWorld,experimentWorld} from './alba-layout.js';
import {buildSource} from './alba-source-view.js';
import {buildRings} from './alba-ring-view.js';
import {BO,SR,BTS,stations} from './alba-rings.js';
import {buildLight} from './alba-light-view.js';
import {axis,sample} from './alba-light.js';
import {buildDiffraction} from './alba-diffraction-view.js';
import {add} from './alba-time.js';
function labels(kit){
 const entries=[];
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:stages.split(' '),kind:'hardware'});entries.push(l);return l;
 }
 const lin=(en,zh,s,id,stages)=>mark(en,zh,source.at(s),id,stages);
 lin('Linac · 80 MeV','直线 · 80 MeV',-5.7,'gun','overview');
 lin('Cathode','热阴极',-11.32,'gun');lin('Anode','阳极',-11.04,'gun');
 lin('PB1 · 500 MHz','预聚束器 1 · 500 MHz',-10.21,'prebunch');
 lin('PB2 · 3 GHz','预聚束器 2 · 3 GHz',-9.29,'bunch','prebunch bunch');
 lin('BU · 22 cells','聚束器 · 22 单元',-8.3,'bunch');
 for(const [z,en,zh]of [[-6.6,'KA1 · 23 MW','KA1 · 23 MW'],[-2.16,'KA2 · standby','KA2 · 热备用']]){
  const d=source.dir(z);mark(en,zh,add(source.at(z),[1.6*d[2],.82,-1.6*d[0]]),'power');
 }
 lin('AS1','加速段 AS1',-5.86,'linac','power linac');lin('AS2','加速段 AS2',-1.8,'linac','power linac');
 lin('Q1–3','四极磁铁 Q1–3',.83,'ltb');lin('B1 · 8.75°','弯铁 1 · 8.75°',2.4,'ltb');
 mark('Diagnostic line · off','诊断支线 · 关闭',source.dump.at(2.42),'ltb');
 lin('BPM02', '位置监测器 BPM02',7.22,'dispersion');lin('B2','弯铁 2',8.45,'dispersion');
 lin('Q7–9','四极磁铁 Q7–9',10.48,'septum');lin('Septum','注入切割磁铁',14.3,'septum');
 mark('Injection kicker','注入冲击磁铁',BO.at(63.2),'boInjection','boInjection septum');
 mark('Booster · 249.6 m','增强器 · 249.6 m',BO.at(160),'boRamp','overview boRamp boInjection');
 mark('5-cell RF','五单元射频腔',BO.at(BO.C/2),'boRamp','boRamp');
 mark('QH02','聚焦四极 QH02',BO.at(93.6),'boFocus');
 mark('Extraction','快速引出',BTS.at(.17),'extraction');
 mark('BM10','弯铁 BM10',BTS.at(stations.boBend),'extraction');
 mark('Septum','引出切割磁铁',BTS.at(stations.boSeptum),'extraction transfer');
 mark('BTS · 3 GeV','环间输运 · 3 GeV',BTS.at(stations.b1),'transfer','overview');
 for(const [i,s]of [stations.b1,stations.b2].entries())mark('BTS · B'+(i+1),'输运弯铁 '+(i+1),BTS.at(s),'transfer');
 mark('45°','反射镜 · 45°',stations.monitors[1].mirror,'monitor');
 mark('CCD','CCD 相机',stations.monitors[1].ccd,'monitor');
 for(const [i,s]of stations.kickPos.entries())mark('K'+(i+1),'K'+(i+1),SR.at(s),'bump');
 mark('Injection','注入区',SR.at(.5),'bump','transfer storage');
 mark('Stored orbit','储存轨道',SR.at(3.43),'damping');
 mark('Storage ring · 3 GeV','储存环 · 3 GeV',SR.at(212),'storage','overview storage topup');
 for(const [i,s] of [92.22,159.42,226.62].entries())mark('RF · S'+['06','10','14'][i],'主腔 · S'+['06','10','14'][i],SR.at(s),'rf','storage rf');
 for(const [i,s]of [133.73,135.07].entries())mark('1.5 GHz · '+(i+1),'谐波腔 · '+(i+1),SR.at(s),'harmonic');
 const bl=(en,zh,z,id,stages)=>mark(en,zh,lightWorld(axis(z)),id,stages);
 bl('SCW30','超导扭摆器',0,'wiggler','overview storage wiggler fan');bl('BL04 · MSPD','BL04 · MSPD',17,'aperture','overview');
 bl('Fixed mask','固定掩模',10.6,'aperture');bl('Slits','可调光阑',14,'aperture');
 bl('Diamond windows','金刚石窗',18.8,'aperture');
 bl('White mirror','白光镜',21,'mirror');bl('White slits','白光狭缝',22.9,'mirror');
 bl('Si(111) · 1','第一晶体',24.8,'monochromator');bl('Si(111) · 2','第二晶体',24.951,'monochromator');
 bl('Be','铍窗',28.3,'focus');bl('KB · V','垂直聚焦镜',29.9,'focus');bl('KB · H','水平聚焦镜',30.3,'focus');
 mark('Diamond cell','金刚石对顶砧',experimentWorld([0,0,0]),'anvil','overview anvil powder');
 mark('Beamstop','挡束器',experimentWorld([0,0,.176]),'powder','powder');
 mark('PILATUS4 · CdTe','PILATUS4 · 碲化镉',experimentWorld([.101,.102,.25]),'pixels','powder pixels');
 return s=>{for(const l of entries)l.visible=l.stages.includes(s.stage);};
}
export function buildAlba(kit){
 const T=kit.THREE,sourceView=buildSource(kit,source),rings=buildRings(kit);
 const lightRoot=new T.Group();lightRoot.name='BL04 · MSPD';lightRoot.userData.chapter='wiggler';
 lightRoot.position.fromArray(SR.at(33.6));lightRoot.rotation.y=portAngle;kit.equipment.add(lightRoot);
 const optics=buildLight(kit,lightRoot);
 const detectorRoot=new T.Group();detectorRoot.name='HP / MD';detectorRoot.userData.chapter='anvil';detectorRoot.position.fromArray(sample);
 detectorRoot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...experimentBasis.map(a=>new T.Vector3(...a))));
 lightRoot.add(detectorRoot);
 const detector=buildDiffraction(kit,detectorRoot),annotate=labels(kit);
 const world={lightRoot,detectorRoot,sourceView,rings,optics,detector,state:null,update(frame){
  if(world.state?.stage===frame.stage&&world.state?.local===frame.local)return world.state;
  const {stage,local}=frame,s=albaState(stage,local),f=s.f;s.local=local;
  sourceView.update(stage,f,s.system==='linac'?s:null);rings.update(stage,f,s.system==='rings'?s:null);
  optics.update(stage,f,s.system==='optics'?s:null);detector.update(stage,f,s.system==='experiment'?s:null);
  annotate(s);world.state=s;return s;
 }};
 return world;
}
