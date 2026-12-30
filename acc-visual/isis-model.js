import {C,buildISISHardware,changingLine} from './isis-components.js';
import {buildMuonInstrument} from './isis-muon.js';
import {LINAC_Z,TS2_T,TS1,TS2,ringPoint,ringTangent,injectionPoint,extractionPoint,epbPoint,twoBunches,extractedParticle,linacState,packet,tangent,sample,lerp} from './isis-layout.js';
import {clamp,mix,ringState,ringRFVoltage,distributionState,pulseTiming} from './isis-physics.js';
import {rfqPhaseState,moderationHistory} from './csns-physics.js';
export const isisModeration=moderationHistory();
export function buildISIS(kit){const {THREE}=kit,groups={};for(const name of ['source','rfq','linac','injection','ring','rf','extraction','distribution','ts1','ts2','moderation','pion','muonline','instrument','context']){const g=new THREE.Group();g.name='ISIS '+name;g.userData.chapter=({ring:'acceleration',rf:'capture',instrument:'implantation',context:null})[name]??name;groups[name]=g;kit.equipment.add(g);}const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;};
 const hardware=buildISISHardware(kit,groups,label),instrument=buildMuonInstrument(kit,groups,label),ions=kit.particles(180,.045,C.ion,kit.beam),protons=kit.particles(180,.09,C.proton,kit.beam),electrons=kit.particles(80,.045,C.electron,kit.beam),neutrons=kit.particles(100,.085,C.neutron,kit.beam),recoils=kit.particles(30,.065,0xc19661,kit.beam),tracks=Array.from({length:5},()=>changingLine(kit,C.proton,kit.beam,200,.65));
 const center=[0,1,2].map(k=>(Math.max(...isisModeration.map(h=>h.position[k]))+Math.min(...isisModeration.map(h=>h.position[k])))/2),span=Math.max(...[0,1,2].map(k=>Math.max(...isisModeration.map(h=>h.position[k]))-Math.min(...isisModeration.map(h=>h.position[k])))),moderator=[TS2[0],-1.1,TS2[2]],moderationPoints=isisModeration.map(h=>h.position.map((v,k)=>moderator[k]+(v-center[k])*.85/span));
 const mats=[];for(const [name,g]of Object.entries(groups))if(name!=='instrument')g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])if(!mats.some(x=>x.m===m))mats.push({name,m,cutaway:o.userData.ringCutaway,muonCutaway:o.userData.muonCutaway,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});let lastStage='';
 return {groups,hardware,instrument,ions,protons,electrons,neutrons,update({stage,local:t=0}){
  if(lastStage!==stage){lastStage=stage;const active=stage==='overview'?Object.keys(groups):({capture:['ring','rf'],acceleration:['ring','rf'],injection:['injection','ring'],extraction:['ring','extraction'],distribution:['extraction','distribution','ts1','ts2'],ts1:['ts1','moderation'],ts2:['ts2','moderation'],pion:['pion'],muonline:['pion','muonline'],moderation:['ts2','moderation']})[stage]??[stage];for(const {name,m,cutaway,muonCutaway,opacity,transparent,depthWrite}of mats){const dim=!active.includes(name),cut=(stage==='muonline'&&muonCutaway)||(cutaway&&['injection','capture','acceleration','extraction'].includes(stage));m.opacity=dim?.03:cut?(muonCutaway?.16:.08):opacity;m.transparent=dim||cut||transparent;m.depthWrite=dim||cut?false:depthWrite;m.needsUpdate=true;}}
  let ip=[],pp=[],ep=[],np=[],rp=[];tracks.forEach(l=>{l.set([]);l.mesh.material.color.set(stage==='moderation'?C.neutron:C.proton);});hardware.up.visible=stage==='extraction';hardware.dtlFields.forEach(f=>f.field.visible=stage==='linac');hardware.rf.forEach(q=>q.userData.field.visible=['capture','acceleration'].includes(stage));hardware.rampFields.forEach(a=>{a.visible=stage==='acceleration';a.setLength(.4+ringState(t/24).rigidityRatio*.25,.14,.08);});
  if(stage==='source'){for(let i=0;i<30;i++){const a=i*2.399+t*3;ep.push([-76+.6*Math.sin(i*1.7+t),.17*Math.sin(a),LINAC_Z+.2*Math.cos(a)]);}if(t>4){const x=mix(-76,-68.2,clamp((t-4)/10));ip=packet([x,0,LINAC_Z],[1,0,0],36,.3,.035);ep.push([x,.13,LINAC_Z],[x,-.13,LINAC_Z]);}}
  if(stage==='rfq'){const f=clamp(t/16),x=mix(-68.2,-62.2,f),ps=rfqPhaseState(f);ip=ps.phase.map((a,i)=>[x+a*.4,.035*Math.sin(i*2.4),LINAC_Z+.035*Math.cos(i*2.4)]);}
  if(stage==='linac'){const s=linacState(t);ip=packet([s.x,0,LINAC_Z],[1,0,0],50,.2,.03);for(const a of hardware.dtlFields){const sign=Math.cos(2*Math.PI*(s.x-a.x)/a.pitch);a.field.setDirection(new THREE.Vector3(-Math.sign(sign)||-1,0,0));a.field.visible=a.tank===s.tank&&Math.abs(s.x-a.x)<.90;}}
  if(stage==='injection'){
   if(t<7){
    const u=t/7;ip=packet(injectionPoint(u),tangent(injectionPoint,clamp(u,.001,.999)),40,.35,.035);
   }else{
    const f=clamp((t-7)/11),turn=f*4,n=Math.max(1,Math.floor(100*f));
    for(let i=0;i<n;i++){
     const u=turn-Math.min(turn,1)*i/n,p=ringPoint(u),offset=.09*(1-f)*Math.sin(i*2.4);
     pp.push([p[0]+offset,p[1]+.035*Math.sin(i),p[2]+offset]);
    }
    const foil=ringPoint(0),T=ringTangent(0);
    for(let i=0;i<12;i++){
     const s=((t-7)*.65+i/12)%1;
     if(s<(t-7)*.65&&1-s<(18-t)*.65)ep.push([foil[0]+(.8*T[0]-.7*T[2])*s,-1.5*s,foil[2]+(.8*T[2]+.7*T[0])*s]);
    }
    if(t<17.65)ip=packet(injectionPoint(.81+.19*((t-7)*.7%1)),ringTangent(0),30,.3,.035);
   }
  }
  if(stage==='capture'){const f=clamp(t/16);pp=Array.from({length:100},(_,i)=>{const u=i/100,nearest=Math.round(u*2)/2,delta=u-nearest;return ringPoint(t*.3125+nearest+delta*(1-.988*f));});for(const q of hardware.rf){const v=ringRFVoltage(q.userData.station,t*.3125,0);q.userData.field.setDirection(new THREE.Vector3(Math.sign(v)||1,0,0));q.userData.field.setLength(.15+.3*Math.abs(v),.09,.045);}}
  if(stage==='overview')pp=twoBunches(t*.25);
  if(stage==='acceleration'){const s=ringState(t/24);pp=twoBunches(s.visualTurns);for(const q of hardware.rf){const v=ringRFVoltage(q.userData.station,s.visualTurns,t/24);q.userData.field.setDirection(new THREE.Vector3(Math.sign(v)||1,0,0));q.userData.field.setLength(.15+.3*Math.abs(v),.09,.045);}for(const offset of [0,.5])tracks[offset?1:0].set(sample(u=>ringPoint(s.visualTurns+offset-.035*u),40));}
  if(stage==='extraction'){for(let b=0;b<2;b++){const s=extractedParticle(t,b);if(s)pp.push(...packet(s.position,s.direction,50,.7,.045));}tracks[0].set(sample(extractionPoint,120));}
  if(stage==='distribution'){const s=distributionState(t),f=s.fraction;for(let b=0;b<2;b++){const q=f*1.3-b*.08;if(q>=0&&q<=1){const u=q<.35?q/.35:(q-.35)/.65,fn=q<.35?extractionPoint:(v=>epbPoint(s.branch,v));pp.push(...packet(fn(u),tangent(fn,clamp(u,.001,.999)),45,.6,.04));}}tracks[0].set(sample(extractionPoint,90));tracks[1].set(sample(u=>epbPoint(s.branch,u),100));hardware.switching.filter((_,i)=>i===0||i===3).forEach(q=>q.children.forEach(o=>{if(o.material)o.material.color.set(0x8c9baa).lerp(new THREE.Color(0xdc689c),pulseTiming(t).kick);}));}
  if(stage==='ts1'||stage==='ts2'){
   const target=stage==='ts1'?TS1:TS2,T=stage==='ts1'?[-1,0,0]:TS2_T;
   for(let b=0;b<2;b++){
    const age=t-4-2*b;
    if(age<0){
     if(age>=-4)pp.push(...packet(target.map((v,i)=>v+T[i]*1.25*age),T,50,.8,.052));continue;
    }
    const f=clamp(age/10);
    if(f<1)for(let i=0;i<42;i++){
     const a=i*2.399+b,h=2*(i+.5)/42-1,r=Math.sqrt(1-h*h),d=.15+f*4;
     np.push([target[0]+d*r*Math.cos(a),target[1]+d*h,target[2]+d*r*Math.sin(a)]);
    }
    for(let i=0;i<8;i++)rp.push(target.map((v,k)=>v+.4*f*Math.sin(i*2.4+k*2+b)));
    if(b===1){const p=lerp(target,stage==='ts2'?moderationPoints[0]:[TS1[0]-.8,TS1[1]+1.25,TS1[2]],age/(stage==='ts1'?14:12));
     np.push(p);tracks[2].mesh.material.color.set(C.neutron);tracks[2].set([target,p]);}
   }
  }
  if(stage==='moderation'){const x=clamp(t/16)*(isisModeration.length-1),i=Math.min(isisModeration.length-2,Math.floor(x)),f=x-i,p=lerp(moderationPoints[i],moderationPoints[i+1],f);np=[p];tracks[0].mesh.material.color.set(C.neutron);tracks[0].set([...moderationPoints.slice(0,i+1),p]);if(t>16){np=[lerp(moderationPoints.at(-1),[moderator[0]-4,moderator[1],moderator[2]],clamp((t-16)/4))];tracks[1].mesh.material.color.set(C.neutron);tracks[1].set([moderationPoints.at(-1),np[0]]);}else if(i>0){const v=isisModeration[i].recoil,n=Math.hypot(...v)||1;rp=[moderationPoints[i].map((q,k)=>q+v[k]/n*.3*f)];}}
  kit.setParticles(ions,ip);kit.setParticles(protons,pp);kit.setParticles(electrons,ep);kit.setParticles(neutrons,np);kit.setParticles(recoils,rp);instrument.update(stage,t);kit.labels.forEach(l=>l.visible=!!l.stages?.includes(stage));
 }};
}
