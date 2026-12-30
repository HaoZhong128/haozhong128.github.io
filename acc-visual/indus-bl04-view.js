import {B,NX,NY,spots,rows,pixels,hue,bl04Stages,bl04State} from './indus-bl04.js';
import {tools,colors,series,frac,sides} from './facility-hardware.js';
import {clamp,lerp,mix,ease,TAU} from './indus-time.js';
const {navy,steel,silver,slate,blue,teal,brass}=colors;
const violet=0x7953ce,amber=0xe28920,water=0x0c9fc3,red=0xc94938;
const xyz=[1,0,0],pi=Math.PI,origin=[0,0,0];
export function buildBL04(kit,root,mark=()=>{}){
 const {T,group,box,rod,shell,flange,glass,pulse,channel}=tools(kit,root);
 const body=group('BL04 · optics and imaging','bl04Front'),active=group('BL04 · photons','bl04Fan');
 const g=(name,id,p,parent=body)=>group(name,id,p,null,parent);
 const local=(name,id,x,y=0)=>g(name,id,[x,y,0]);
 const lids=[],waterPaths=[],blades=[];
 function pipe(a,b,r=.084,y=0){
  const tube=group('BL04 · evacuated tube','bl04Front',[(a+b)/2,y,0],xyz,body);
  const casing=shell(tube,r,b-a,steel,.19);lids.push(casing);
  for(const z of [-1,1])flange(tube,z*((b-a)/2-.007),r,slate,.005);
 }
 function support(parent,w=.19,y=-.105,h=.32,L=.18){
  box(parent,0,y,0,L,.017,w,slate);
  for(const sign of sides){
   box(parent,0,y-h*.5,sign*w*.32,.034,h,.032,navy);
   rod(parent,.012,y-h*.5,sign*w*.42,.005,h,silver);
  }
  box(parent,0,y-h,0,L*1.12,.026,w*1.1,teal);
 }
 for(let j=0;j<7;j++){
  const a=4.5+j*1.98,b=j===6?B.be-.054:a+1.98;
  pipe(a,b,.077);
  const station=local('BL04 · vacuum support','bl04Front',(a+b)/2);
  support(station,.24,-.092,.48,.12);
  for(const u of [-.03,0,.03]){
   const clamp=group('BL04 · coupling','bl04Front',[u,0,0],xyz,station);
   flange(clamp,0,.081,u?steel:brass,.006);
  }
 }
 for(const [a,b]of [[B.be+.047,B.blade-.105],[B.blade+.105,B.slit-.146],[B.slit+.146,B.first-.245],[B.first+.346,B.exit-.134],[B.exit+.134,B.gate-.153],[B.gate+.153,B.exitBe-.055]])pipe(a,b,.084,.0125);
 function cooled(parent,Y,Z,extent){
  const pts=[[-.012,Y,-Z-.038],[-.012,Y,Z],[.012,Y,Z],[.012,Y,-Z-.038]].map(([x,y,z])=>[x,y,z]);
  const coil=kit.pipe(pts,.0033,water,parent);
  coil.material.roughness=.25;
  for(const x of [-.012,.012])rod(parent,x,Y,-Z-.028,.0057,.012,brass,'z');
  waterPaths.push({parent,pts,extent});
 }
 function windowSet(x,exit){
  const parent=local(exit?'BL04 · paired exit foils':'BL04 · entrance foil',exit?'bl04Gate':'bl04Window',x);
  const w=exit?.14:.105;
  const foil=[];
  for(const y of exit?[0,B.out]:[0]){
   foil.push(box(parent,0,y,0,.0004,.015,w,silver,glass(.37)));
   for(const k of sides){
    box(parent,0,y+k*.01,0,.025,.005,w+.022,brass);
    box(parent,0,y,k*(w+.01)*.5,.025,.015,.01,brass);
    for(const q of sides)rod(parent,-.015,y+k*.01,q*(w*.5+.003),.0017,.006,navy,'x');
   }
  }
  for(const k of sides){
   box(parent,0,exit?.0125:0,k*(w/2+.017),.069,.107,.014,steel);
   const y=k*.039+(exit?.0125:0);
   box(parent,0,y,0,.031,.021,w+.02,brass);
   cooled(parent,y+k*.012,w*.5,x);
  }
  support(parent,.22,-.076,.32,.15);
  return foil;
 }
 const incoming=windowSet(B.be,false),outgoing=windowSet(B.exitBe,true);
 const monitor=local('BL04 · four carbon blades','bl04Blades',B.blade);
 for(const k of sides){
  blades.push(box(monitor,0,0,k*.060,.006,.020,.018,navy));
  box(monitor,.013,k*.0125,0,.006,.016,.087,slate);
  rod(monitor,0,0,k*.092,.006,.048,silver,'z');
  rod(monitor,.013,k*.068,0,.0045,.096,silver);
  box(monitor,.013,k*.121,0,.051,.028,.044,blue);
 }
 support(monitor,.19,-.156,.26,.18);
 function slit(name,id,x,y){
  const p=local(name,id,x,y),jaws=[];
  for(const k of sides){
   for(const horizontal of [true,false]){
    const jaw=g(horizontal?'Horizontal blade':'Vertical blade',id,[horizontal?0:.035,0,0],p);
    if(horizontal){
     box(jaw,0,0,k*.035,.018,.040,.07,slate);box(jaw,.01,0,k*.001,.001,.04,.002,teal);
     rod(jaw,0,0,k*.09,.004,.046,silver,'z');
     box(p,0,0,k*.161,.046,.044,.055,blue);
    }else{
     box(jaw,0,k*.022,0,.018,.044,.155,slate);box(jaw,.01,k*.001,0,.001,.002,.144,teal);
     rod(jaw,0,k*.076,0,.005,.065,steel);box(p,.035,k*.127,0,.05,.039,.047,teal);
    }
    jaws.push({jaw,horizontal,k});
   }
   for(let j=0;j<3;j++)for(const q of sides)box(p,-.062-j*.023,q*.036,k*.035,.005,.041,.07,brass);
  }
  support(p,.29,-.167,.25,.18);
  return (w,h,Y=y)=>{p.position.y=Y;for(const {jaw,horizontal,k}of jaws)jaw.position[horizontal?'z':'y']=k*(horizontal?w:h)*.0005;};
 }
 const setEntrance=slit('BL04 · entrance baffles','bl04Slit',B.slit,0),setExit=slit('BL04 · exit aperture','bl04Exit',B.exit,B.out);
 // Crystal origins lie on the reflecting surfaces. The second wafer hangs
 // above the path so its body cannot intercept the outgoing horizontal ray.
 const first=local('BL04 · Si(111) · cooled','bl04Crystal',B.first),second=local('BL04 · Si(111) · return','bl04Return',B.first+.15,B.out);
 for(const [p,k,w,L,h] of [[first,-1,.14,.1,.01],[second,1,.16,.14,.02]]){
  box(p,0,k*h/2,0,L,h,w,k===1?0x6996b7:0x3865a4);
  for(let j=0;j<4;j++)box(p,0,k*(.0005+.0021*j),w/2+.00015,L,.0005,.0004,silver);
  for(const t of sides){
   box(p,0,k*(h+.004),t*w*.42,L*.97,.007,.015,brass);
   rod(p,t*.033,k*(h+.008),-w*.39,.004,.011,navy);
  }
 }
 box(first,0,-.017,0,.094,.006,.116,brass);cooled(first,-.024,.052,B.first);
 for(const k of sides){
  rod(first,0,-.065,.052*k,.006,.076,steel);
  box(first,0,-.105,.052*k,.073,.017,.026,navy);
  rod(second,0,.055,.055*k,.005,.052,silver);
  box(second,0,.081,.055*k,.122,.014,.022,teal);
 }
 const carriage=local('BL04 · fixed exit translation','bl04Fixed',B.first+.085);
 for(const k of sides){
  box(carriage,.026,.119,k*.055,.37,.015,.021,slate);
  box(carriage,0,-.173,k*.089,.494,.018,.023,navy);
  rod(carriage,.041,.132,k*.055,.004,.38,brass,'x');
 }
 for(let i=0;i<=18;i++)box(carriage,-.148+i*.019,.13,.069,.001,.006,.006,steel);
 const housing=group('BL04 · DCM vacuum housing','bl04Fixed',[B.first+.05,0,0],xyz,body);
 lids.push(shell(housing,.193,.59,steel,.16));
 support(carriage,.31,-.20,.24,.46);
 const stop=local('BL04 · tungsten safety shutter','bl04Gate',B.gate,.0125);
 box(stop,0,0,0,.20,.080,.18,navy);box(stop,0,.044,0,.18,.008,.15,brass);
 rod(stop,0,.105,0,.017,.125,steel);
 const actuator=local('BL04 · shutter drive','bl04Gate',B.gate);
 box(actuator,0,.267,0,.1,.094,.105,blue);support(actuator,.25,-.126,.3,.22);
 const ion=local('BL04 · ion chamber','bl04I0',B.ion,B.out);
 for(const k of sides){
  box(ion,0,k*.010,0,.05,.002,.14,brass);
  box(ion,0,k*.021,0,.093,.013,.157,steel);
  box(ion,k*.052,0,0,.0007,.016,.144,teal,glass(.21));
  rod(ion,.018,-.047,k*.059,.0033,.041,teal);
 }
 support(ion,.22,-.080,.36,.12);
 const pencil=local('BL04 · pencil aperture','bl04Pencil',B.pencil,B.out);
 function aperture(w,h){
  const items=[];
  for(const k of sides){
   items.push(box(pencil,0,k*(.009+h/2),0,.011,.018,.04,brass));
   items.push(box(pencil,.014,0,k*(.01+w/2),.01,.033,.02,navy));
  }
  return items;
 }
 const micro=aperture(.0006,.0006);
 rod(pencil,0,-.064,0,.008,.087,steel);support(pencil,.125,-.112,.30,.12);
 const rail=local('BL04 · vibration isolation table','bl04Phantom',B.sample,-.158);
 box(rail,0,0,0,.72,.041,.64,slate);box(rail,0,.024,0,.71,.006,.63,silver);
 for(const k of sides)for(const j of sides)rod(rail,k*.289,-.15,j*.254,.046,.27,navy);
 // The holder is rotated about y. At every address the chosen material
 // coordinate transforms to the same laboratory point in the pencil beam.
 const gantry=local('BL04 · XY sample manipulator','bl04Phantom',B.sample,B.out);gantry.rotation.y=-pi/4;
 const slider=g('BL04 · carriage','bl04Row',origin,gantry);
 const target=g('BL04 · sample plate','bl04Raster',origin,slider);
 const qw=NX*B.pitch,qh=NY*B.pitch;
 box(target,.0006,0,0,.0012,qh+.004,qw+.004,0xbcd4e6,glass(.43));
 for(const k of sides){
  box(target,0,k*(qh/2+.0035),0,.004,.003,qw+.01,navy);
  box(target,0,0,k*(qw/2+.0035),.004,qh+.004,.003,navy);
  for(const j of sides)rod(target,-.0025,k*(qh/2+.0035),j*(qw/2+.002),.00096,.0015,brass,'x');
  rod(slider,.009,-.039,k*.019,.002,.071,silver);
  box(slider,.009,-.079,k*.019,.017,.021,.012,teal);
  rod(gantry,.009,-.095+k*.005,0,.002,.107,steel,'z');
 }
 box(target,.004,-.032,0,.009,.015,.022,steel);
 box(gantry,.009,-.109,0,.048,.012,.122,navy);rod(gantry,.009,-.134,0,.04,.039,steel);
 const faces=spots.map(p=>{
  const disk=rod(target,-.0003,(NY/2-.5-p.v)*B.pitch,(p.u+.5-NX/2)*B.pitch,.00339,.00056,rows[p.i].color,'x');
  disk.material.color.lerp(new T.Color(0xe0e8ed),(.6-p.percent)*1.35);disk.material.metalness=.17;
  return disk;
 });
 const overlay=new T.InstancedMesh(new T.BoxGeometry(.0001,B.pitch*.974,B.pitch*.974),new T.MeshBasicMaterial({transparent:true,opacity:.94}),pixels.length);
 overlay.name='BL04 · acquired element pixels';overlay.frustumCulled=false;target.add(overlay);
 const matrix=new T.Matrix4();
 pixels.forEach((p,j)=>{
  overlay.setMatrixAt(j,matrix.makeTranslation(-.00072,(NY/2-.5-p.v)*B.pitch,(p.u+.5-NX/2)*B.pitch));
  overlay.setColorAt(j,new T.Color(hue(p)).lerp(new T.Color(0xe4edf4),p.element<0?0:clamp((.6-p.response)*1.29)));
 });
 const sensor=local('BL04 · transmission camera','bl04Pass',B.camera,B.out);
 const film=box(sensor,0,0,0,.0008,.045,.052,0x3e968b,glass(.68));
 for(const k of sides){
  box(sensor,.002,k*.025,0,.009,.004,.061,slate);
  box(sensor,.002,0,k*.028,.009,.054,.004,steel);
 }
 const mirror=box(sensor,.043,0,0,.003,.066,.056,silver);mirror.rotation.z=-pi/4;
 for(const [y,r,h,c]of [[.048,.032,.017,steel],[.067,.029,.018,navy],[.084,.025,.016,brass],[.104,.026,.02,navy]])rod(sensor,.043,y,0,r,h,c);
 box(sensor,.043,.157,0,.067,.079,.074,blue);box(sensor,.043,.197,0,.068,.007,.074,navy);
 for(let j=0;j<7;j++)box(sensor,.043,.132+j*.007,.038,.055,.002,.003,steel);
 support(sensor,.149,-.076,.082,.113);
 const side=g('BL04 · 90° energy detector','bl04Xrf',[B.sample,B.out,-B.side]);
 for(const [z,r,L,c]of [[-.011,.017,.019,steel],[-.031,.025,.023,navy],[-.072,.029,.061,silver],[-.116,.034,.027,blue]])rod(side,0,0,z,r,L,c,'z');
 const diode=rod(side,0,0,0,.013,.002,teal,'z');
 for(let i=0;i<7;i++)flange(side,-.05-i*.007,.029,steel,.0018);
 box(side,0,-.053,-.083,.032,.064,.035,steel);box(side,0,-.125,-.083,.063,.079,.076,navy);
 const entries=[
  ['DP-2 · 10°','DP-2 · 10°',1],['BL04','BL04',13],['Be · 0.4 mm','铍窗 · 0.4 mm',B.be],['Blade monitor','刃式测位器',B.blade],
  ['Entrance slit','入口狭缝',B.slit],['White exit','白光出口',B.exitBe],['Si(111) · 1','硅晶体 1',B.first],['Si(111) · 2','硅晶体 2',B.first+.073,B.out],
  ['Fixed exit','固定出口',B.first+.254,B.out],['Exit slit','出射狭缝',B.exit,B.out],['W shutter','钨快门',B.gate,.067],['I₀','电离室 I₀',B.ion,B.out],
  ['Aperture','细束孔径',B.pencil,B.out],['Test pattern','圆斑样品',B.sample,B.out],['I + XRF','同步测量',B.sample,B.out],
  ['Scintillator','闪烁屏',B.camera,B.out],['XRF · 90°','荧光 · 90°',B.sample,B.out,-B.side],['Mo Kα₁','钼 Kα₁',B.sample,B.out],
  ['Mo','钼',B.sample,B.out],['XY','二维扫描',B.sample,B.out],['Kα₁','Kα₁',B.sample,B.out],
  ['Zn','锌',B.sample,B.out],['BL04 · XRF','BL04 · 荧光',B.sample,B.out,-B.side]];
 entries.forEach(([en,zh,x,y=0,z=0],i)=>mark(en,zh,[x,y,z],bl04Stages[i],bl04Stages[i]+(i===1||i===13?' overview':'')));
 const whiteStreams=[amber,blue,violet].map(c=>channel(active,c,340,.82));
 const mono=channel(active,0x007bc1,325,.97),core=channel(active,0xec9117,108,1,15);
 const cool=channel(active,water,170),spark=channel(active,red,104),fluo=channel(active,violet,152),light=channel(active,0x0ba588,122);
 const trace=channel(active,navy,160,.96,14);
 const all=[...whiteStreams,mono,core,cool,spark,fluo,light,trace];
 // Open a sightline through the front faces only. Keep complete solids in
 // the scene so that the same geometry can be checked for beam clearance.
 const solids=[],faded=new Set(),cast=new T.Raycaster();
 body.updateWorldMatrix(true,true);
 const toBody=body.matrixWorld.clone().invert();
 body.traverse(o=>{
  if(o.isMesh&&!o.material.transparent){
   o.userData.bl04Solid=true;
   const centre=new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(toBody);
   solids.push({o,x:centre.x});
  }
 });
 function expose(state){
  const wanted=new Set();
  if(state?.point&&state.i<14){
   const {focus,direction,distance,point}=state;
   body.updateWorldMatrix(true,true);
   const eye=new T.Vector3(...focus).addScaledVector(new T.Vector3(...direction),distance).applyMatrix4(body.matrixWorld);
   const dir=new T.Vector3(...point).applyMatrix4(body.matrixWorld).sub(eye);
   cast.far=dir.length()-.000008;cast.near=.000004;cast.set(eye,dir.normalize());
   const near=solids.filter(item=>Math.abs(item.x-point[0])<.56).map(item=>item.o);
   for(const hit of cast.intersectObjects(near,false))wanted.add(hit.object);
  }
  for(const o of faded)if(!wanted.has(o)){
   Object.assign(o.material,{transparent:false,opacity:1,depthWrite:true});faded.delete(o);
  }
  for(const o of wanted)if(!faded.has(o)){
   Object.assign(o.material,{transparent:true,opacity:.24,depthWrite:false});faded.add(o);
  }
 }
 function update(id,f,state){
  const s=state??bl04State('bl04Maps',1),i=s.i,d=s.distance;
  active.visible=!!state;for(const mesh of lids)mesh.visible=!state||d>1.4;
  first.position.y=-.059*(1-s.lift);first.rotation.z=s.theta;
  second.position.x=s.x2;second.rotation.z=s.theta;
  setEntrance(s.width,s.height);setExit(2+12*s.exitOpen,1+2*s.exitOpen,B.out*s.lift);
  stop.position.y=.0125+.089*s.gate;
  outgoing.forEach((foil,j)=>foil.material.emissive.set(0x158cb5).multiplyScalar(state&&s.beamLimit>=B.exitBe&&(j?s.mono:s.white)?.63:0));
  incoming[0].material.emissive.set(0xd56021).multiplyScalar(i===2?.64*ease(f,.37,.55):0);
  blades.forEach((p,j)=>p.material.emissive.set(j?amber:blue).multiplyScalar(i===3?(j?s.right:s.left):0));
  for(const [j,o]of micro.entries())o.position[j%2?'z':'y']=(j<2?-1:1)*(j%2?.01+.001-.0007*(i<12?0:i===12?ease(f,.08,.88):1):.009+.0005-.0002*(i<12?0:i===12?ease(f,.08,.88):1));
  slider.position.z=state?(NX/2-.5-s.u)*B.pitch:0;
  target.position.y=state?(s.v+.5-NY/2)*B.pitch:0;
  overlay.count=state?s.written:0;
  film.material.emissive.set(0x34bd8e).multiplyScalar(s.exposing?s.pixel.T*.92:0);
  diode.material.emissive.set(hue(s.pixel)).multiplyScalar(s.exposing&&s.line?.8:0);
  expose(state);
  for(const mesh of all){mesh.visible=false;mesh.count=0;}
  if(!state)return;
  const sz=clamp(d*.0018,.00013,.009),t=i+f;
  if(i<14){
   const end=s.beamLimit,start=Math.max(0,end-Math.max(.35,d*.93));
   const stopAt=Math.min(end,s.mono?B.first:end);
   if(start<=stopAt)for(const [j,h]of whiteStreams.entries()){
    const pts=series(275,(u,k)=>{
     const x=lerp(start,stopAt,frac(u+t*1.81+j*.089));
     const a=x>B.slit?s.width*.001:x*.0055,b=x>B.slit?s.height*.001:x*.0005;
     const z=(frac(k*.617+j*.21)-.5)*a+(i===3?s.offset*.009:0);
     return [x,b*(frac(k*.419)-.5),z];
    });
    pulse(h,pts,sz*.83);
   }
   if(s.mono&&end>B.first){
    const a=Math.max(B.first,start),pts=series(260,(u,k)=>{
     const x=lerp(a,end,frac(u+t*2)),p=s.path.at(x);
     const w=x>B.pencil?.0006:x>B.exit?.002+.012*s.exitOpen:.012;
     return [p[0],p[1]+Math.sin(k*2.39)*Math.min(.00082,w*.24),w*(frac(k*.67)-.5)];
    });
    pulse(mono,pts,clamp(sz*.68,.000135,.0017));
   }
   const tail=Math.min(Math.max(.003,d*.039),end);
   pulse(core,series(70,u=>s.path.at(end-u*tail)),sz*1.42);
   if(i===2||i===6){
    const paths=waterPaths.filter(p=>p.extent===(i===2?B.be:B.first));
    const pts=paths.flatMap(({parent,pts})=>series(65,u=>{
     const v=frac(u+f*2)*3,j=Math.floor(v);
     return new T.Vector3(...mix(pts[j],pts[j+1],v-j)).applyEuler(parent.rotation).add(parent.position).toArray();
    }));
    pulse(cool,pts,.00157);
    if(i===2&&f>.37)pulse(spark,series(96,(u,k)=>[B.be-.0002,(k%2?1:-1)*u*.043,.05*Math.sin(k*1.2)]),.0013*ease(f,.37,.6));
   }
   if(i===11)pulse(spark,series(80,(u,k)=>[B.ion+.048*(frac(k*.619)-.5),.009*(k%2?1:-1)*frac(u+f*3),Math.sin(k)*.005]),.00066);
   return;
  }
  if(s.review){
   const y=(s.v-s.pixel.v)*B.pitch,z=(s.pixel.u-s.u)*B.pitch;
   const pts=series(129,u=>new T.Vector3(-.0012,y+.004*Math.cos(TAU*u),z+.004*Math.sin(TAU*u)).applyEuler(gantry.rotation).add(gantry.position).toArray());
   trace.material.color.set(hue(s.pixel));pulse(trace,pts,.00041);return;
  }
  const source=[B.sample,B.out,0],R=clamp(d*.0024,.00023,.0011);
  if(s.moving){
   pulse(mono,series(98,u=>[B.sample-.045-.10*frac(u+t*3),B.out,0]),R);return;
  }
  pulse(mono,series(213,u=>[B.sample-.25*frac(u+3*t),B.out,0]),R*.81);
  const q=i===15||i===16?s.arrival:i===14?s.dwell:1;
  const travel=series(15+Math.round(88*s.pixel.T),u=>[B.sample+(B.camera-B.sample)*q*frac(u+3*t),B.out,0]);
  pulse(core,travel,R*.75);
  if(q>.86)pulse(light,series(111,u=>{
   const a=frac(u+2.33*t);return [B.camera+Math.min(a*4,1)*.043,B.out+Math.max(0,(a-.25)/.75)*.108,0];
  }),R*.75);
  if(s.line){
   fluo.material.color.set(hue(s.pixel));
   const picks=series(25+Math.round(128*s.pixel.response),(u,k)=>{
    const v=frac(u+t*3);
    if(k%4===0&&i===16)return [B.sample+.036*q*v*Math.cos(k*2.43),B.out+.044*q*v*Math.sin(k*2.43),-.02*q*v];
    return [B.sample+.004*v*Math.sin(k),B.out+.005*v*Math.cos(k),-B.side*q*v];
   });
   pulse(fluo,picks,R*.88);
  }
  trace.material.color.set(hue(s.pixel));
  pulse(trace,series(98,u=>[source[0]-.0021*Math.cos(TAU*u)-.00085,B.out+.0021*Math.sin(TAU*u),.0021*Math.cos(TAU*u)-.00085]),R*.61);
 }
 update('overview',0,null);
 return {update,body,active,channels:all,first,second,target,sensor,side,overlay,stop,faces,whiteStreams,mono};
}
