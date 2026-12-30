import {clamp,mix,decaySignal,acquisitionAt,PID,pidTimeline} from './frib-physics.js';
export {pidTimeline};
import {DETECTOR,DET_T,PATHS,detectorPoint,gammaCrystalPoint,add,norm,lerp,sample} from './frib-layout.js';
import {frame,C,changingLine,beamPipe} from './frib-components.js';
const {start,stop,pin1,pin2}=PID;
export const PLANES=[
 [start,'ARIS',0x80aab8,null],[stop,'FDSi',0x80aab8,2],
 [pin1,'PIN1',0xcca56b,.5],[pin2,'PIN2',0xcca56b,.5],
 [-.65,'veto-in',0x89baa9,2],[.65,'veto-out',0x89baa9,5]
];
const coordinate=i=>(i+.5)/40-.6;
export function buildFRIBExperiment(kit,parent,label){const {THREE}=kit,g=frame(kit,parent,DETECTOR,DET_T),pins=[],ge=[],labr=[],scintillators=[],geCrystals=[];beamPipe(kit,parent,PATHS.experiment);
 const planes=PLANES.map(([x,name,color,mm])=>{
  const width=mm===.5?.055:mm===5?.12:.075;
  const m=kit.box(x,0,0,width,1.25,1.25,color,g,{transparent:true,opacity:.27,depthWrite:false});
  m.userData={...m.userData,plane:name,thicknessMM:mm};
  (name.startsWith('PIN')?pins:scintillators).push(m);
  const rails=[-.72,.72].map(z=>kit.box(x,0,z,.18,1.5,.08,0x9dadba,g));
  const light=kit.box(x,.82,0,.15,.065,1.45,color,g,{emissive:0x0fa18c,emissiveIntensity:1.7});
  return {m,light,x,name,color,rails};
 });
 // The line joins the two physical timing marks. Its moving front follows the ion.
 const clock=changingLine(kit,0x1678be,g,4,.95);
 kit.line([[start,.98,0],[stop,.98,0]],0x55869d,g,.25);
 for(const x of [start,stop])kit.line([[x,.87,0],[x,1.1,0]],0x13638f,g,.75);
 const implant=kit.box(0,0,0,.16,1.2,1.2,0x89c6ab,g,{transparent:true,opacity:.5,depthWrite:false});for(let i=0;i<=48;i++){const a=-.6+i/40;kit.line([[.085,a,-.6],[.085,a,.6]],0x689e8b,g,.24);kit.line([[.085,-.6,a],[.085,.6,a]],0x689e8b,g,.24);}const pixel=kit.box(.095,.0125,.0125,.018,.025,.025,0xf0bc51,g,{emissive:0xf0bc51,emissiveIntensity:2});
 implant.userData.thicknessMM=5;
 const crosshair=[kit.box(.108,.0125,0,.011,.012,1.2,0xf19531,g),kit.box(.108,0,.0125,.011,1.2,.012,0xf19531,g)];
 const decayLight=kit.particles(24,.016,C.photon,kit.beam),pixelMap=kit.particles(80,.023,0x128986,kit.beam);
 const stopPoint=detectorPoint(0,.0125,.0125);
 for(let i=0;i<11;i++){const a=(-65+130*i/10)*Math.PI/180,e=i%2?.25:-.18,d=norm([Math.sin(a),e,-Math.cos(a)]),p=d.map(v=>v*2.8),q=frame(kit,g,p,d);q.userData.direction=d;for(const y of [-.23,.23])for(const z of [-.23,.23]){const crystal=kit.cylinder(0,y,z,.205,.85,0xa8b3b9,q,'x',{transparent:true,opacity:.6,depthWrite:false});crystal.userData.crystal=true;geCrystals.push(crystal);}kit.box(.62,0,0,.35,1.1,1.1,0x889aaa,q);for(const y of [-.6,.6])kit.box(0,y,0,1.15,.07,1.15,0xa8b6c2,q);ge.push(q);}
 for(let i=0;i<15;i++){const a=(-75+150*i/14)*Math.PI/180,d=norm([Math.sin(a),i%2?.75:-.75,-Math.cos(a)]),q=frame(kit,g,d.map(v=>v*3.9),d);kit.cylinder(0,0,0,.17,.7,0xbfae93,q,'x');kit.cylinder(.65,0,0,.21,.5,0x8d9aa8,q,'x');labr.push(q);}
 const neutronBars=[];for(let i=0;i<12;i++){const a=(-65+130*i/11)*Math.PI/180,p=[4.7*Math.sin(a),0,4.7*Math.cos(a)],bar=kit.box(...p,.25,1.8,.22,0x98acc0,g);neutronBars.push(bar);}
 kit.box(1.6,-1.25,0,1.3,.65,2.5,0xb5c3cd,g);const electronics=kit.box(4,-.7,-2,1.2,2,1.2,0x91a5b7,g),screen=kit.box(4.62,-.3,-2,.035,.7,.8,0x254d67,g);kit.line([[0,-.6,0],[1.6,-1,0],[4,-1,-2]],0x879ead,g,.55);
 kit.root.updateMatrixWorld(true);const gammaHit=gammaCrystalPoint(),gammaNear=gammaCrystalPoint(-.4),gammaFar=gammaCrystalPoint(.4);
 const ions=kit.particles(45,.05,C.mg,kit.beam),electrons=kit.particles(40,.057,0x1466c1,kit.beam),photons=kit.particles(40,.062,0xffac0c,kit.beam),carriers=kit.particles(40,.027,0x3d87ce,kit.beam),holes=kit.particles(40,.027,0xe48d78,kit.beam),track=changingLine(kit,C.photon,kit.beam,40,.8),betaTrack=changingLine(kit,C.electron,kit.beam,30,.8);
 label('FDSi · isotope → decay data','FDSi · 同位素 → 衰变数据',detectorPoint(0,3,0),parent,['overview','implantation','records']);label('ARIS · START','ARIS · 起点',detectorPoint(start,1.25,0),parent,['identification']);
 label('FDSi · STOP','FDSi · 终点',detectorPoint(stop,1.25,0),parent,['identification']);
 label('PIN 1 · PIN 2','硅 PIN 1 · PIN 2',detectorPoint(pin2,-1,0),parent,['identification']);
 label('YSO · 48 × 48 pixels','YSO · 48 × 48 像素',detectorPoint(0,1.1,0),parent,['implantation']);label('HPGe clover · γ energy','高纯锗四叶草 · γ 能量',add(gammaHit,[0,1,0],.85),parent,['decay']);label('VANDLE · neutron branch','VANDLE · 中子分支',detectorPoint(0,0,4.7),parent,['records']);
 const cloverMaterials=[];ge.forEach((q,index)=>q.traverse(o=>{if(o.material)cloverMaterials.push({m:o.material,opacity:o.material.opacity,transparent:o.material.transparent,depthWrite:o.material.depthWrite,struck:index===0&&o.userData.crystal&&o.position.y>0&&o.position.z>0});}));
 const recordHits=kit.particles(40,.055,0x52829a,kit.beam);label('Electronics · recorded events','电子学 · 已记录事件',detectorPoint(4,1,-2),parent,['records']);
 let recorded=false;
 return {g,planes,pixelMap,clock,decayLight,pins,ge,labr,implant,pixel,gammaHit,ions,electrons,photons,recordHits,carriers,holes,scintillators,neutronBars,get recorded(){return recorded;},update(stage,t){let lp=[],mp=[],ip=[],ep=[],pp=[],cp=[],hp=[],rp=[];recorded=false;pixel.visible=false;track.set([]);betaTrack.set([]);screen.material.color.set(0x254d67);const active=['identification','implantation','decay','records'].includes(stage);g.visible=stage==='overview'||active;
  const status=stage==='identification'?pidTimeline(t):null;
  clock.set(status?.startHit?[[start,.98,0],[Math.min(stop,status.x),.98,0]]:[]);
  for(const {m,light,x,name,color,rails} of planes){
   const reveal=stage==='decay'&&t>=7;
   for(const rail of rails){
    const mat=rail.material;
    if(mat.transparent!==reveal){mat.transparent=reveal;mat.depthWrite=!reveal;mat.needsUpdate=true;}
    mat.opacity=reveal?.085:1;
   }
   const isHit=status&&x<=pin2&&status.x>=x||stage==='implantation'&&name==='veto-in'&&t>=8*(1+.65/PID.exit)||stage==='decay'&&name==='veto-in'&&t>=12;
   light.visible=!!isHit;m.material.color.set(isHit?0x16b398:color);m.material.opacity=reveal?(isHit?.18:.06):isHit?.52:.27;
  }
  for(const q of crosshair)q.visible=(stage==='implantation'&&t>=8)||(stage==='decay'&&t<12);
  pixel.position.set(.095,.0125,.0125);
  ge.forEach(q=>q.visible=['overview','decay','records'].includes(stage));labr.forEach(q=>q.visible=['overview','records'].includes(stage));neutronBars.forEach(q=>q.visible=['overview','records'].includes(stage));
  implant.material.opacity=stage==='decay'?.25:.5;
  const reveal=stage==='decay'?clamp((t-13)/3):0;for(const a of cloverMaterials){a.m.opacity=a.opacity*(1-reveal*(a.struck?.65:.96));const transparent=reveal>0||a.transparent;if(a.m.transparent!==transparent){a.m.transparent=transparent;a.m.needsUpdate=true;}a.m.depthWrite=reveal>0?false:a.depthWrite;}
  if(stage==='identification'){const s=status;ip=[detectorPoint(s.x)];for(const [x,hit]of [[pin1,12],[pin2,14]])if(t>=hit&&t<20){const f=clamp((t-hit)/(20-hit));for(let i=0;i<18;i++){const a=i*2.399;cp.push(detectorPoint(x-.025*f,.35*f*Math.cos(a),.35*f*Math.sin(a)));hp.push(detectorPoint(x+.025*f,.35*f*Math.cos(a),.35*f*Math.sin(a)));}}recorded=s.recorded;}
  if(stage==='implantation'){
   const f=clamp(t/8);
   if(t<8)ip=[detectorPoint(mix(PID.exit,0,f),.0125*f,.0125*f)];
   pixel.visible=t>=8;
   if(t>=8&&t<13)for(let i=0;i<18;i++){
    const a=i*2.399,r=(t-8)/5*.45;
    pp.push(detectorPoint(.08,.0125+r*Math.cos(a),.0125+r*Math.sin(a)));
   }
  }
  if(stage==='decay'){
   const s=decaySignal(t),betaEnd=detectorPoint(-.65,.4,.4);
   pixel.visible=true;
   if(t>=8&&t<12){
    const p=lerp(stopPoint,betaEnd,s.beta);ep=[p];betaTrack.set([stopPoint,p]);
    for(let i=0;i<20;i++){const r=.28*clamp(s.beta*2-i/44),a=i*2.4;lp.push(detectorPoint(-.075,.0125+r*Math.cos(a),.0125+r*Math.sin(a)));}
   }
   if(t>=12)betaTrack.set([stopPoint,betaEnd]);
   if(t>=12&&t<16){const p=lerp(stopPoint,gammaHit,s.gamma);pp=[p];track.set([stopPoint,p]);}
   if(t>=16){
    track.set([stopPoint,gammaHit]);
    if(t<20)for(let i=0;i<18;i++){
     const f=clamp(s.charge+(i/18-.5)*.12);
     cp.push(lerp(gammaHit,gammaNear,f));hp.push(lerp(gammaHit,gammaFar,f));
    }
   }
   recorded=s.recorded;
  }
  if(stage==='records'){
   const s=acquisitionAt(t),{timeMS}=s;recorded=s.decays.length>0;
   const recent=s.decays.filter(e=>timeMS-e.recordMS<.7).slice(-10);
   for(const e of recent)rp.push(detectorPoint(4.65,-.3+(e.id%3-1)*.16,-2+(e.id%5-2)*.14));
   for(const e of s.ions.slice(-48))if(timeMS-e.implantMS<.35)mp.push(detectorPoint(.105,coordinate(e.pixel[0]),coordinate(e.pixel[1])));
   if(recent.length){
    const [i,j]=recent.at(-1).pixel;pixel.visible=true;
    pixel.position.set(.095,coordinate(i),coordinate(j));
   }
  }
  kit.setParticles(decayLight,lp);kit.setParticles(pixelMap,mp);
  if(recorded)screen.material.color.set(0x39b39c);kit.setParticles(ions,ip);kit.setParticles(electrons,ep);kit.setParticles(photons,pp);kit.setParticles(recordHits,rp);kit.setParticles(carriers,cp);kit.setParticles(holes,hp);
 }};
}
