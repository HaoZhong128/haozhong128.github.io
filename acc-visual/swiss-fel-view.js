import {ATHOS,ARAMIS,athosDump,aramisDump,athosWorld,aramisWorld,chicane,delay,switchEntry,detour,pathPoint,scale} from './swiss-fel-orbit.js';
import {streak,screenOff,screenOn,streakScale,magnify,slicesOnScreen,aramisEta,energies} from './swiss-fel-physics.js';
import {felStages,felState} from './swiss-fel.js';
import {add,sub,mul,unit,ease,lerp,mix,TAU,clamp} from './swiss-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7348ab,copper=0xb76527,red=0xc64353,light=0xe69300,orange=0xe6671b,deep=0x055eaa,green=0x008871;
const range=(a,b,n,fn)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'swiss-'+k,forward=[1,0,0];
export function buildFel(kit,root,mark=()=>{}){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SwissFEL · Athos + Aramis',null),active=group('Shot noise · bunching · diagnostics',null);
 const mount=(B,z,name,key)=>group(name,ch(key),B.axis(z),forward,body);

 const units=[],gaps=[],dumpLines=[],roofs=[],chicaneBends=[],monitors=[],blocks=[],screens=[],delays=[];
 const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({metalness:.375,roughness:.451});
 const paint=new T.Color(),part=new T.Object3D();
 function batch(g,list,geo=cube){
  const m=new T.InstancedMesh(geo,metal,list.length);
  list.forEach(([x,y,z,w,h,l,c,roll=0,heading=0],i)=>{
   part.position.set(x,y,z);part.scale.set(w,h,l);part.rotation.set(0,heading,roll,'YXZ');part.updateMatrix();
   m.setMatrixAt(i,part.matrix);m.setColorAt(i,paint.setHex(c));
  });
  g.add(m);return m;
 }
 function cover(m,B,x,d=.1){roofs.push({m,B,x,d});return m;}
 function tube(p,r,a=.16,c=steel){
  const m=kit.pipe(p,r,c,body);Object.assign(m.material,glass(a));return m;
 }
 function quad(g,bodyLength,colour){
  const list=[];
  for(let j=0;j<4;j++){
   const a=Math.PI*(.25+j*.5),p=Math.cos(a),q=Math.sin(a);
   for(const [r,u,v,c] of [[.059,.066,.046,colour],[.098,.033,.086,copper],[.139,.043,.18,slate]])
    list.push([p*r,q*r,0,u,v,bodyLength*.99,c,a]);
  }
  for(const n of sides){
   list.push([n*.154,0,0,.028,.313,bodyLength,steel],[0,n*.163,0,.321,.027,bodyLength,navy]);
  }
  batch(g,list);post(g,.276,.359,bodyLength*.966,-.192);
 }
 for(const B of [ATHOS,ARAMIS]){
  const h=B.hard,name=B.name;
  for(const m of B.ids){
   const key=h?'u15':m.vertical?'vertical':'apple';
   const g=mount(B,m.c,name+' · '+(h?'U15 ':'APPLE-X ')+m.i,key);
   const hardware=[],banks=[],L=B.body;
   shell(g,.014,L,steel,.158).scale.y=h?.52:1;
   for(const n of sides){
    for(const side of h?[0]:sides){
     const rows=[],w=B.period*.5;
     for(let j=0;j<2*B.periods;j++){
      const z=m.start-m.c+(j+.5)*w;
      const pole=((j%2===0)===(n>0))!==!!(m.vertical&&side*n===1);
      rows.push([side*.029,n*(h?.022:.029),z,h?.082:.044,h?.036:.044,w*.932,pole?red:blue]);
      rows.push([side*.029,n*(h?.0047:.006),z,h?.064:.041,.00123,w*.435,j%2?silver:brass]);
     }
     if(h){
      rows.push([0,n*.058,0,.157,.028,L,slate],[0,n*.094,0,.184,.034,L,teal]);
      for(let j=0;j<16;j++)rows.push([0,n*.126,(j-7.5)*.25,.25,.027,.16,j%2?navy:steel]);
     }else{
      rows.push([side*.041,n*.068,0,.076,.03,L,steel],[side*.076,n*.091,0,.098,.035,L-.016,teal]);
      for(let j=0;j<8;j++)rows.push([side*.103,n*.118,(j-3.5)*.25,.117,.04,.086,j%2?navy:brass]);
     }
     const row=batch(g,rows);banks.push(row);if(n>0)cover(row,B,m.c,L/2);
    }
    hardware.push([n*.166,-.534,0,.079,.106,L-.041,slate]);
    flange(g,n*(L/2-.005),.019,slate,.003);
   }
   const posts=h?4:3;
   for(let j=0;j<posts;j++){
    const z=(L-.51)*(j/(posts-1)-.5);
    hardware.push([-.321,-.113,z,.137,.788,.224,navy],[-.112,-.255,z,.531,.102,.24,steel],
     [-.092,-.379,z,.468,.145,.154,teal],[0,-.66,z,.531,.079,.394,navy],
     [0,-.574,z,.127,.205,.227,silver]);
    const top=batch(g,[[-.107,.243,z,.509,.107,.253,steel],[0,.316,z,.187,.081,.141,h?0x2c70a9:0x138885],
     [0,.361,z,.156,.017,.155,brass],[-.203,.163,z,.063,.266,.104,slate]]);
    cover(top,B,m.c,L/2);
    for(const n of sides)cover(rod(g,-.176,n*.162,z+.11,.014,.205,brass),B,m.c,L/2);
   }
   if(h){
    const vessel=shell(g,.124,L-.013,steel,.117);vessel.scale.x=1.267;vessel.scale.y=.853;
   }
   cover(batch(g,hardware),B,m.c,L/2);units.push({B,m,g,banks});
  }
  for(const a of B.gaps){tube([B.axis(a),B.axis(a+B.gap)],.011);gaps.push({B,a});}
  const dump=h?aramisDump:athosDump;
  for(const m of B.equipment){
   const {id,type,l,ref}=m,x=m.x+(ref===0?.5*l:0),down=id.includes('BD02');
   if(['UE38','U15','AFSS','AFD1'].includes(type)||id.includes('SDMP'))continue;
   const g=down?group(id,ch(h?'dispersion':'screen'),dump.at(dump.station(m)+(ref===0?l/2:0)),dump.dir(dump.end),body):
    mount(B,x,id,type==='X-BAND-TDS'?'tds':type==='DECHIRPER-H'?h?'wake':'tailpipe':h?'monitor':'pickup');
   if(type.startsWith('QF')){
    if(type.length>3)for(const k of sides)box(g,0,k*.046,0,.118,.042,l,slate);
    else quad(g,l,teal);
   }else if(type.startsWith('SF')){
    for(const k of sides)box(g,k*.046,0,0,.039,.079,l,navy);
   }else if(type.startsWith('DBPM')||type.startsWith('DBAM')||type.startsWith('DICT')){
    shell(g,.041,l,brass,.497);
    for(const n of sides){
     flange(g,n*l*.422,.047,slate,.005);
     rod(g,n*.057,0,0,.009,.038,teal,'x');rod(g,0,n*.057,0,.009,.038,teal);
    }
    monitors.push(g);
   }else if(type==='U15-PS'||type==='UE38-DELAY'){
    const count=h?3:4;
    for(const n of sides){
     const rows=[];
     for(let j=0;j<count;j++){
      const z=l*((j+.5)/count-.5);
      rows.push([0,n*.042,z,.105,.052,l/count*.831,(j===0||j===count-1)===(n>0)?red:blue]);
     }
     rows.push([0,n*.083,0,.137,.026,l,steel]);
     const q=batch(g,rows);if(n>0)cover(q,B,x,l*.5);
    }
    delays.push({B,g,x});
   }else if(type==='DECHIRPER-H'){
    const rows=[];
    for(const k of sides){
     rows.push([k*.052,0,0,.066,.122,l,steel]);
     for(let j=0;j<71;j++)rows.push([k*.014,0,l*((j+.5)/71-.5),.013,.098,l/99,copper]);
    }
    batch(g,rows);post(g,.28,.227,.316,-.125);
   }else if(type==='X-BAND-TDS'){
    const rows=[];
    for(const k of sides){
     for(let j=0;j<52;j++)rows.push([0,k*.036,l*((j+.5)/52-.5),.127,.039,l/57,j%2?copper:brass]);
     flange(g,k*.56,.071,navy,.026);
     box(g,k*.139,0,k*.452,.147,.094,.105,steel);
    }
    batch(g,rows);post(g,.288,.215,.27,-.139);
   }else if(type==='SHIELD-FE'){
    for(const k of sides){
     box(g,0,.326*k,0,.956,.388,l,slate);box(g,.321*k,0,0,.327,.26,l,navy);
    }
   }else if(type==='AFP1'){
    for(const k of sides)box(g,.126*k,0,0,.126,.233,l,teal);
   }else{
    shell(g,.059,l,steel,.26);
    for(const k of sides)flange(g,k*l*.41,.07,navy,.009);
    if(id.includes('DSCR')){
     if(down)g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(Math.sin(dump.angle),Math.cos(dump.angle),0),new T.Vector3(...dump.dir(dump.screen))));
     const arm=rod(g,0,.156,0,.012,.112,steel);
     const panel=box(g,0,.069,0,.091,.063,.012,down?navy:green);screens.push({panel,id,arm});
    }
   }
  }
 }
 const base=mount(ATHOS,delay.c,'ATHOS · delay section','bridge');
 for(const n of sides){
  box(base,n*.163,-.247,0,.117,.118,delay.l,slate);
  for(const k of sides)box(base,n*.16,-.466,k*.687,.098,.361,.27,teal);
 }
 tube([ATHOS.axis(delay.a),ATHOS.axis(delay.b)],.026,.185);
 for(const [j,m] of chicane.entries()){
  const x=(m.a+m.b)*.5,g=mount(ATHOS,x,'ATHOS · C'+(j+1),'dipole');
  for(const n of sides){
   const bank=batch(g,[[0,n*.056,0,.301,.066,.293,m.n>0?teal:blue],[0,n*.112,0,.323,.047,.263,brass],
    [0,n*.164,0,.377,.059,.291,slate],[-.187,n*.093,0,.051,.186,.279,navy]]);
   if(n>0)cover(bank,ATHOS,x,.162);
  }
  chicaneBends.push(g);
 }
 
 for(const dump of [athosDump,aramisDump]){
  const {B,a,L,end}=dump;
  const key=B.hard?'deflect':'split';
  const pipe=tube([B.exit,B.axis(B.length+(B.hard?33.2:38.71))],.016,.212);
  tube(range(a,end+.063,212,dump.at),.038,.22);
  const bend=mount(B,B.length+a+L*.5,B.name+' · 8°',key);
  // Two pole faces flank the vertical deflection plane.
  for(const n of sides){
   const rows=[];
   for(let j=0;j<42;j++){
    const v=a+L*(j+.5)/42,p=dump.local(v),z=p[0]-(a+L*.5),y=p[1];
    rows.push([n*.116,y,z,.126,.444,L/42,blue],[n*.214,y,z,.07,.476,L/42,brass],[n*.317,y,z,.142,.616,L/42,slate]);
   }
   const m=batch(bend,rows);if(n<0)cover(m,B,B.length+a+L*.5,L*.52);
  }
  const skin=group(B.name+' · shield',ch(B.hard?'shield':'copper'),dump.at(end-3.77),dump.dir(end),body);
  for(const n of sides){
   const panel=box(skin,n*.534,0,0,.281,1.184,9.084,slate);
   const plate=box(skin,0,n*.438,.455,.808,.439,8.117,n>0?steel:navy);
   if(n<0)cover(panel,B,B.length+end-3.77,4.63);
   if(n>0)cover(plate,B,B.length+end-3.77,4.63);
  }
  const block=group(B.name+' · Cu',ch(B.hard?'stop':'copper'),dump.at(end),dump.dir(end),body);
  const chunks=[];
  for(let j=0;j<15;j++)chunks.push([0,0,.0275+.059*j,.427,.376,.055,j%2?0xb35f3a:0xd58a4d]);
  const absorber=batch(block,chunks);blocks.push(absorber);
  box(block,0,0,1.052,1.251,1.231,.39,slate);
  dumpLines.push({dump,B,bend,block,absorber});
 }
 const e=channel(active,deep,413,.949,15),xr=channel(active,light,746,.947,13),axis=channel(active,teal,219,.841,13),
   gain=channel(active,orange,297,.944,15),loss=channel(active,violet,297,.958,15),delta=channel(active,red,290,.904,16);
 const readout=[0x11539b,0x08c4b8,0xffb13b,0xff6544].map(c=>channel(active,c,1260,.959,18));
 const channels=[e,xr,axis,gain,loss,delta,...readout];
 const traces=[ATHOS,ARAMIS].map(B=>{
  const dump=B.hard?aramisDump:athosDump;
  return {B,line:trace(active,[B.entry,B.exit],deep,.64),beam:trace(active,[B.exit,B.axis(B.length+(B.hard?33.2:38.71))],light,.783),
   electron:trace(active,range(0,dump.end,147,dump.at),deep,.874)};
 });
 const compare=trace(active,range(delay.a,delay.b,213,x=>add(ATHOS.axis(x),[0,0,detour(x).z])),violet,.91);
 const scatter=series(174,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.028+.967*frac(j*.381966+.331))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=s=>clamp(.00409*s.distance,.000177,.145);
 function through(s){
  const {x,u,i,distance:d,seg,B,preview}=s,w=width(s),a=[],b=[],c=[],l=[],g=[],r=[];
  const h=clamp(.043*d,.0017,.241);
  const base=preview?x=>add(B.axis(x),[0,0,detour(x).z]):q=>pathPoint(B,q,scale(B));
  const magnified=[5,11,12,20,23,38,44,45,46].includes(i);
  const near=seg&&d<1.9;
  if(near)for(let j=0;j<=211;j++){
   const t=j/211,q=lerp(x-.354*d,x+.38*d,t);
   c.push(base(q));
  }
  if(magnified){
   // Replicate one numerical radiation slice axially to show local
   // charge peaks. Colour is the sign of scaled energy offset.
   const span=Math.min(.086,.592*d);
   for(let j=0;j<s.gain.phase.length;j++){
    const v=s.gain.p[j],t=frac(s.gain.phase[j]/TAU+.18*u);
    for(let k=0;k<2;k++){
     const q=x+span*((k+t)*.5-.5),p=base(q);
     const slice=!B.hard?(q<delay.a?-1:1):0;
     (v>0?g:l).push(add(p,[.097*span*slice,.00072*v,.0012*scatter[j][1]]));
    }
   }
  }else{
   for(const [a1,a2,a3]of scatter){
    const q=x+h*a3,p=base(q);
    a.push(add(p,[0,w*.306*a1,w*.469*a2]));
   }
  }
  if([8,9,41,42].includes(i)){
   for(const k of sides)for(let j=0;j<79;j++){
    const t=frac(u+j*.006);
    r.push(add(B.axis(x),[0,k*t*.063,.0017*Math.sin(t*TAU*4)]));
   }
  }
  if(i===7||i===40)for(let j=0;j<155;j++){
   const t=j/154,q=x+(t-.5)*(i===7?.2:.06),z=.008*Math.sin(Math.PI*t)**2;
   r.push(add(B.axis(q),[0,0,z]));b.push(B.axis(q));
  }
  if(preview)for(let j=0;j<201;j++){
   const z=x+(.614*j/200-.308)*d;
   b.push(B.axis(z));r.push(base(z));
  }
  else if(i>=3&&i<26||i>=36){
   const strength=clamp(.245+.68*Math.sqrt(s.gain.power)),phase=TAU*u;
   for(let j=0;j<197;j++){
    const t=j/196,z=x+d*(.473*t-.083);
    if(i===3||i===36){
     const slope=Math.sin(TAU*(x-(seg?.start||0))/B.period)*s.active.K/B.gamma;
     b.push(add(base(x),[d*.379*t,0,d*.379*t*slope*553]));
    }else{
     const y=clamp((s.active.vertical?.058:.032)*d,.00036,.011)*(s.active.vertical?Math.max(.68,strength):strength)*Math.cos(4*TAU*t-phase);
     if(s.active.vertical){
      b.push(add(B.axis(z+.079*d),[0,0,.008*Math.sin(4*TAU*t-phase+.42)]));
      r.push(add(B.axis(z),[0,y,0]));
     }else b.push(add(B.axis(z),[0,0,y]));
     b.push(B.axis(z));
    }
   }
  }
  pulse(e,a,w*.831);pulse(xr,b,w*.615);pulse(axis,c,w*.51);pulse(gain,g,w*.679);pulse(loss,l,w*.679);pulse(delta,r,w*.798);
 }
 function image(s){
  const {dump,i,column,energyBin}=s,q=add(dump.at(dump.screen-.0072),mul([Math.sin(dump.angle),Math.cos(dump.angle),0],.069*(1-s.insertion)));
  const point=(x,y)=>add(q,[magnify*y*Math.sin(dump.angle),magnify*y*Math.cos(dump.angle),magnify*x]);
  const bins=readout.map(()=>[]);
  if(i===58){
   // With no horizontal streak, every arrival contributes to one spectrum.
   for(const b of energies)for(let k=-10;k<=10;k++){
    const v=b.intensity*Math.exp(-.5*(k/3.1)**2);
    if(v>.017)bins[Math.min(3,Math.floor(Math.sqrt(v)*4))].push(point(k*.00006,b.y));
   }
   pulse(axis,range(-.0014,.0014,71,x=>point(x,energyBin.y)),.00042);
  }else{
   const data=i===30?screenOff:screenOn;
   for(const col of data)for(const v of col.values)if(v.count>39)bins[Math.min(3,Math.floor(Math.sqrt((v.count-18)/3600)*4))].push(point(col.x,v.y));
   pulse(axis,range(-.00117,.00117,73,y=>point(streakScale*column.t,y)),.00043);
   if(i===31){
    // The orange reference is the identical entrance beam with lasing disabled.
    pulse(gain,slicesOnScreen.map(r=>point(streakScale*r.t,r.y)),.00059);
    pulse(delta,range(column.y,column.yLasing,25,y=>point(streakScale*column.t,y)),.00068);
   }
  }
  bins.forEach((p,k)=>pulse(readout[k],p,.00061));
 }
 function separate(s){
  const {dump,B,dx,i,u,distance:d}=s,w=width(s),a=[],p=[],b=[],r=[];
  if(s.retract&&s.insertion>0){image({...s,i:i-1,column:slicesOnScreen.at(-1),energyBin:energies.at(-1)});return;}
  if(s.insertion===1&&Math.abs(dx-dump.screen)<.00001){image(s);return;}
  const x=dump.local(dx)[0],stretched=i>=27&&i<=31||i===58;
  const view=i===30||i===31||i===58;
  for(const [a1,a2,a3] of scatter){
   const z=clamp(dx+.043*d*a3-.016*d,0,dump.end-.022);
   const t=-a3*20,delta=B.hard?.00054*a2-.00032:.00029*a2+t*9e-6;
   const q=streak(t,delta),f=stretched?magnify*(B.hard?1:ease(dx,12.4,15.1)):0;
   const p0=dump.at(view?Math.min(z,dump.screen-.0072):z);
   const y=f*ease(dx,dump.a,dump.screen)*(B.hard?delta*aramisEta:q.y);
   a.push(add(p0,[Math.sin(dump.theta(dx))*y,.461*w*a1+Math.cos(dump.theta(dx))*y,.409*w*a2+(B.hard?0:q.x*f)]));
  }
  for(let j=0;j<174;j++){
   const off=lerp(-.331*d,.432*d,j/173);
   p.push(B.axis(B.length+x+off));
   if(i===27||i===28){
    const y=TAU*(j/173-u),z=.039*Math.sin(y);
    b.push(add(B.axis(B.length+dx+off),[0,0,z]));
   }
   if(i===52||i===53){
    r.push(add(B.axis(B.length+dx+off),[.001,.022*Math.sin(2*TAU*(j/173-u))*Math.exp(-j/181),0]));
   }
  }
  pulse(e,a,w*.817);if(dx<dump.screen-.2)pulse(xr,p,w*.574);
  pulse(axis,b,w*.54);pulse(delta,r,w*.64);
 }
 function diagnostic(s){
  const {B,u}=s,w=width(s),p=[];
  pulse(e,scatter.map(([r,t,q])=>add(s.dump.at(s.dump.end-.12),[q*w,w*t,w*r])),w*.717);
  for(let j=0;j<401;j++)p.push(B.axis(B.length+33.2*frac(u*.983+j/401)));
  pulse(xr,p,w*.685);
 }
 function back(s){
  const u=s.f,w=width(s);
  if(u<.63){
   const p=ATHOS.axis(ATHOS.length+38.092+.211*u);
   pulse(xr,scatter.map(([a,b,c])=>add(p,[c*.029,w*b,w*a])),w*.844);
   pulse(gain,scatter.map(([a,b,c])=>add(athosDump.at(athosDump.end-.117),[.03*c,w*b,w*a])),w*.616);
  }
  if(u>.351){
   const p=add(switchEntry.focus,[-.125*(1-ease(u,.46,1)),0,0]);
   pulse(e,scatter.map(([a,b,c])=>add(p,[.056*c,w*.67*b,w*.67*a])),w*.851);
  }
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,B,x,d} of roofs)m.visible=!s||s.B!==B||s.distance>13.1||Math.abs(s.x-x)>d+.86*s.distance;
  for(const c of channels){c.visible=false;c.count=0;}
  for(const m of screens)if(m.id.includes('BD02')){
   const q=s&&m.id.startsWith(s.hard?'SAR':'SAT')?s.insertion:0;
   m.panel.position.y=.069*(1-q);m.arm.position.y=.156-.069*q;
  }
  if(!s)return;
  for(const t of traces){
   const local=s.B===t.B&&!s.back;
   t.line.visible=local&&s.type==='und';
   t.beam.visible=local&&(s.type==='dump'||s.type==='out');
   t.electron.visible=local&&s.type==='dump';
  }
  compare.visible=s.preview;
  if(s.back)back(s);
  else if(s.type==='dump')separate(s);
  else if(s.type==='out')diagnostic(s);
  else through(s);
 }
 const names=['APPLE-X','U38','38 mm','K / γ','λ','δn','SASE','CHIC','BPM','QFF','U2','ΔE','b₁','U6','531 eV','SATUN14','D1','Δs','D3','100 fs','U9','Eᵥ','405 eV','δn','|A|²','531 / 405','UDCP','PolariX','φ = 0','8°','DSCR','t / δ','Cu','100 Hz','U15','9 keV','K / γ','15 mm','δn','U1','UPHS','BPM','QFF','Δφ','b₁','e⁻ → γ','λ','U8','SASE','δI','U13','50 fs','UDCP1','UDCP2','BAM','ICT','AFD1','8°','DSCR','Fe','Cu','Bernina'];
 felStages.forEach((id,i)=>{const s=felState(id,1);mark(names[i],names[i],add(s.focus,[0,clamp(s.distance*.086,.007,.14),0]),id,id);});
 update('',0,null);
 return {update,body,active,channels,units,gaps,dumpLines,monitors,chicaneBends,blocks,delays,screens};
}
