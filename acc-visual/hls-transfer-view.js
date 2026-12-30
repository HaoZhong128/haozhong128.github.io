import {add,mul,sub,mix,clamp,ease,fraction,TAU,unit} from './hls-time.js';
import {transfer as M,analysis as A,straight as Z,analyzerMagnets,horizontal,vertical,transferQuads,scan,imagePoint,lateral,BPM3,envelope} from './hls-transfer.js';
import {colors,series,sides,tools} from './facility-hardware.js';
const {navy,steel,slate,brass,blue,teal,silver}=colors,red=0xb94140,orange=0xe37619;
export function buildTransfer(kit,mark=()=>{}){
 const {T,group,box,rod,flange,shell,post,pulse,channel,trace,glass}=tools(kit,kit.equipment);
 const root=group('HLS-II · BTS','route'),beam=group('BTS · electrons','route'),covers=[],filters=[];
 const at=(r,s,n,id)=>group(n,id,r.at(s),r.dir(s),root);
 function pipe(r,id,start,end,rad=.023){
  const pts=series(Math.ceil(13*(end-start))+3,u=>r.at(start+(end-start)*u));
  const p=kit.pipe(pts,rad,steel,group(id+' vacuum',id,[0,0,0],null,root));
  Object.assign(p.material,glass(.18));
 }
 pipe(M,'route',0,M.C);pipe(A,'analyse',0,A.C);pipe(Z,'choosePath',0,Z.C);
 function bend(r,[s,L],id,name,vert=false){
  const g=at(r,s,name,id);
  post(g,.34,.435,L*.74,vert?-.315:-.19);
  const w=vert?.43:.49;
  for(const side of sides){
   const pole=group(name+' · pole',id,[0,0,0],null,g);
   if(vert)pole.rotation.z=Math.PI/2;
   if(side===1)covers.push(pole);
   box(pole,0,.129*side,0,w,.123,L*.94,id==='choosePath'?teal:0x164887);
   box(pole,0,.066*side,0,w*.68,.053,L*.96,slate);
   for(const k of sides){
    box(pole,.188*k,.087*side,0,.056,.057,L*.87,brass);
    for(let u=0;u<3;u++)box(pole,.188*k,(.063+u*.023)*side,0,.058,.004,L*.874,0xd69648);
    box(pole,0,.092*side,k*L*.47,w*.89,.064,.065,brass);
   }
  }
  for(const t of sides)flange(g,t*(L*.5+.054),.041,silver,.008);
 }
 ['SM','BM1','BM2'].forEach((n,i)=>bend(M,horizontal[i],['choosePath','disperse','achromat'][i],n));
 for(const [j,b]of analyzerMagnets.slice(1).entries())bend(A,b,'analyse','AM'+(j+1));
 for(const [j,b]of vertical.entries())bend(M,b,'rise','VM'+(j+1),true);
 for(const [r,list]of [[M,transferQuads],[A,[2.33,4.36,7.29]]]){
  for(const [i,s]of list.entries()){
   const id=r===A?'analyse':s<11?'disperse':s>=37?'rise':'match',g=at(r,s,(r===A?'AQ':'TQ')+(i+1),id);
   for(let j=0;j<4;j++){
    const q=group('Quadrupole',id,[0,0,0],null,g);
    q.rotation.z=(j+.5)*TAU/4;
    box(q,0,.123,0,.19,.075,.302,i%2?red:0x2562af);
    box(q,0,.081,0,.096,.064,.26,brass);
    box(q,0,.05,0,.046,.031,.265,navy);
    for(const k of sides)box(q,k*.036,.11,0,.009,.075,.281,silver);
    if(j!==1)covers.push(q);
   }
   for(const k of sides)flange(g,k*.184,.04,steel,.005);
   post(g,.27,.33,.28,-.189);
  }
 }
 for(const s of [1.23,3.25,7.91,9.57,11.62,15,18,19.7,24,28.5,32.8,35.3,39.45,42.33,46.51,48.54,49.98,51.61,53.16]){
  const id=s<12?'route':s<38?'match':s<48?'rise':'approach';
  const q=at(M,s,'BTS · bellows',id);
  for(let k=-4;k<=4;k++)flange(q,.017*k,.032,k%2?steel:silver,.0045);
  post(q,.38,.16,.136,-.048);
 }
 const bpm=at(M,BPM3,'BPM3','threeBPM');
 shell(bpm,.034,.136,steel,.14);
 for(const k of sides){
  flange(bpm,k*.071,.041,navy);
  for(const v of [0,1]){
   const a=group('BPM · button','threeBPM',[0,0,0],null,bpm);a.rotation.z=v*Math.PI/2;
   rod(a,0,k*.047,0,.008,.025,brass);
   const button=rod(a,0,k*.032,0,.011,.006,teal);
   filters.push({button,k,v});
  }
 }
 const foil=at(A,A.C,'OTR foil','otr');
 box(foil,0,0,.003,.171,.111,.005,0x122d4b);
 for(const k of sides){
  box(foil,k*.088,0,0,.006,.12,.014,navy);
  box(foil,0,k*.058,0,.176,.006,.014,navy);
  for(const u of sides)rod(foil,k*.088,.054*u,-.009,.002,.007,brass,'z');
 }
 post(foil,.101,.149,.044,-.066);
 const end=at(Z,Z.C,'Straight exit','choosePath');
 for(let i=0;i<10;i++)rod(end,0,0,i*.064,.146,.058,i%2?navy:brass,'z');
 post(end,.34,.32,.43,-.163);
 const core=channel(beam,blue,235),low=channel(beam,orange,152),high=channel(beam,teal,152);
 const screen=channel(beam,0x38d6cd,scan.length),entrance=group('SM · exits','choosePath',[0,0,0],null,beam);
 for(const [r,c]of [[A,0xad65ca],[M,blue],[Z,steel]])trace(entrance,series(120,u=>r.at(u*5.68)),c,.77);
 const frame=group('Vertical reference','rise',[0,0,0],null,beam);
 trace(frame,series(116,u=>M.at(35+u*16).map((v,i)=>i===1?0:v)),navy,.52);
 for(const m of [38.44,39.7,41.25,42.8,44.35,45.9,47.16,48.2]){
  const p=M.at(m);trace(frame,[p,[p[0],0,p[2]]],teal,.42);
 }
 const label=(en,zh,r,s,id,stages=id)=>mark(en,zh,r.at(s),id,stages);
 label('SM','开关磁铁',M,.36,'choosePath','choosePath route overview');
 label('AM1','分析弯铁 1',A,3.29,'analyse');
 label('AM2','分析弯铁 2',A,6.01,'analyse');
 label('OTR','过渡辐射屏',A,A.C,'otr','otr choosePath overview');
 label('BM1','第一弯铁',M,4.2,'disperse','disperse route');
 label('BPM3','位置探头 3',M,BPM3,'threeBPM','threeBPM disperse achromat');
 label('BM2','第二弯铁',M,10.45,'achromat');
 label('TQ6','输运四极 TQ6',M,21.2,'match','match overview');
 for(const [i,[s]]of vertical.entries())label('VM'+(i+1),'垂直弯铁 '+(i+1),M,s,'rise','rise overview');
 label('800 MeV','入射束 800 MeV',M,52.55,'approach');
 const pixels=scan.map(imagePoint);
 function update(id,f,state){
  beam.visible=!!state;
  for(const m of covers)m.visible=!state;
  if(!state)return;
  const {point,r,s,D,distance:d,i,bpm,count}=state;
  entrance.visible=i===0||i===3;frame.visible=i===8;
  pulse(screen,pixels.slice(0,count),.00148);
  for(const {button,k,v}of filters){
   button.material.emissive.set(0x31aa85).multiplyScalar(i===5&&!v?clamp(.5+k*bpm[2]/8):0);
  }
  if(!point){for(const o of [core,low,high])pulse(o,[],.001);return;}
  const dir=r.dir(s),h=lateral(r,s),env=envelope(s);
  const v=unit(new T.Vector3(...dir).cross(new T.Vector3(...h)).toArray());
  const scale=clamp(d*.0022,.00042,.016);
  const L=Math.min(.42,d*.068);
  const disperse=i===4||i===6;
  for(const [j,g]of [core,low,high].entries()){
   if(!disperse&&j){pulse(g,[],.001);continue;}
   const pts=series(j?102:159,(u,k)=>{
    if(i===2)return mix(add(point,mul(dir,-L*u)),pixels[k],ease(f,.18,.49));
    const phi=k*2.39996,rho=Math.sqrt(u),b=disperse?(j===1?-1:j===2?1:0)*D*clamp(d*.047,.021,.094):0;
    const dx=(i===7?env[0]*scale:scale)*rho*Math.cos(phi),dy=(i===7?env[1]*scale:scale)*rho*Math.sin(phi);
    const p=add(point,mul(dir,L*((k*.6133)%1-.5)));
    return add(p,add(mul(h,dx+b),mul(v,dy)));
   });
   pulse(g,pts,scale*(i===7?.65:.77));
  }
 }
 update('overview',0,null);return {update,core,beam,screen,root};
}
