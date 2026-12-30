import {waveletPoint,undulatorShape,presetState} from './radiation-field-physics.js';

export function fieldViewport(width,height){
 const scale=Math.max(1,Math.min(width/7.6,height/4.8),Math.hypot(width/2,height/2)/12);
 return {scale,x:width/2,y:height/2,toWorld:(x,y)=>({x:(x-width/2)/scale,y:(y-height/2)/scale})};
}
export function fieldRenderHistory(simulation,width,height){
 const {state,params}=simulation,extent=Math.hypot(width/2,height/2)/fieldViewport(width,height).scale;
 const cutoff=state.time-extent-(params.mode===0?4:2),index=simulation.history.findIndex(s=>s.time>=cutoff);
 const history=simulation.history.slice(Math.max(0,index-1));
 if(params.mode===3){
  // A straight incoming trajectory exists for all earlier times. Keep every
  // bend back to the entry, then extend that exact uniform-motion tail far
  // enough that even its compressed forward field reaches beyond the frame.
  const vx=presetState(params,0).vx,entry=1.35/vx,spacing=.025/vx,extra=[];
  for(let t=history[0].time-spacing;t>entry-spacing;t-=spacing)extra.push(presetState(params,t));
  if(extra.length)history.unshift(...extra.reverse());
  if(history[0].time>entry)history.unshift(presetState(params,entry-spacing));
  const tail=Math.min(history[0].time-1,state.time-(extent+Math.abs(state.x)+3)/(1-vx));
  history.unshift(presetState(params,tail));
 }
 return history;
}
export function drawRadiationField(ctx,width,height,simulation,{lines=true,waves=true,path=true}={}){
 const {state,params}=simulation,history=fieldRenderHistory(simulation,width,height),{scale,x:cx,y:cy}=fieldViewport(width,height),time=state.time;
 const X=x=>cx+x*scale,Y=y=>cy+y*scale;
 ctx.clearRect(0,0,width,height);ctx.fillStyle='#fbfdff';ctx.fillRect(0,0,width,height);
 ctx.save();ctx.strokeStyle='#eaf0f6';ctx.lineWidth=1;
 for(let x=cx% (scale*.5);x<width;x+=scale*.5){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,height);ctx.stroke();}
 for(let y=cy% (scale*.5);y<height;y+=scale*.5){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke();}
 // Apparatus is a light contextual layer, leaving the retarded field legible.
 if(params.mode===3){
  for(let i=0;i<16;i++)for(const side of [-1,1]){
   const x=-2+i*.25,isN=(i+(side>0?1:0))%2===0;
   ctx.fillStyle=isN?'#deeafb':'#f6e4e7';ctx.strokeStyle=isN?'#b9cfe9':'#e3c4ca';
   ctx.fillRect(X(x),Y(side>0?.39:-.65),scale*.21,scale*.26);ctx.strokeRect(X(x),Y(side>0?.39:-.65),scale*.21,scale*.26);
   ctx.fillStyle=isN?'#6a88af':'#aa7984';ctx.font='9px system-ui';ctx.textAlign='center';ctx.fillText(isN?'N':'S',X(x+.105),Y(side>0?.55:-.49));
  }
 }
 if(path){
  ctx.strokeStyle='#8a9db7';ctx.lineWidth=1.5;ctx.setLineDash([4,5]);ctx.beginPath();
  if(params.mode===1)ctx.arc(cx,cy,.72*scale,0,2*Math.PI);
  else if(params.mode===2){ctx.arc(X(-.75),cy,1.1*scale,-Math.PI/4,Math.PI/4);}
  else if(params.mode===3){for(let i=0;i<=240;i++){const x=-3.35+6.7*i/240,y=undulatorShape(x,params.strength).y;i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y));}}
  else for(let i=0;i<history.length;i++){const s=history[i];i?ctx.lineTo(X(s.x),Y(s.y)):ctx.moveTo(X(s.x),Y(s.y));}
  ctx.stroke();ctx.setLineDash([]);
  if(params.mode===2){ctx.strokeStyle='#bac9d8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(-.75+1.1/Math.sqrt(2)),Y(-1.1/Math.sqrt(2)));ctx.lineTo(X(-.75),cy);ctx.lineTo(X(-.75+1.1/Math.sqrt(2)),Y(1.1/Math.sqrt(2)));ctx.stroke();ctx.fillStyle='#6e839b';ctx.font='11px system-ui';ctx.textAlign='left';ctx.fillText('90°',X(-.65),cy+4);}
 }
 if(waves){
  ctx.lineWidth=1;ctx.strokeStyle='rgba(199,142,54,.23)';
  for(const s of history){const age=time-s.time;if(age<.03||Math.abs(s.time*2-Math.round(s.time*2))>.001)continue;ctx.beginPath();ctx.arc(X(s.x),Y(s.y),age*scale,0,2*Math.PI);ctx.stroke();}
 }
 if(lines){
  const samples=history.at(-1)?.time===time?history:[...history,state];
  for(let line=0;line<72;line++){
   const a=2*Math.PI*line/72,ux=Math.cos(a),uy=Math.sin(a);
   ctx.strokeStyle=line%6===0?'rgba(30,105,187,.75)':'rgba(46,125,190,.38)';ctx.lineWidth=line%6===0?1.15:.8;ctx.beginPath();
   for(let i=0;i<samples.length;i++){const p=waveletPoint(samples[i],ux,uy,time);i?ctx.lineTo(X(p.x),Y(p.y)):ctx.moveTo(X(p.x),Y(p.y));}
   ctx.stroke();
  }
 }
 const px=X(state.x),py=Y(state.y),speed=Math.hypot(state.vx,state.vy);
 if(speed>.015){
  const dx=state.vx/speed,dy=state.vy/speed,length=24+speed*20,tx=px+dx*length,ty=py+dy*length;
  ctx.strokeStyle='#d75c80';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(tx,ty);ctx.stroke();ctx.fillStyle='#d75c80';ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx-dx*7-dy*4,ty-dy*7+dx*4);ctx.lineTo(tx-dx*7+dy*4,ty-dy*7-dx*4);ctx.fill();
 }
 if(params.mode===0&&simulation.targetPoint){
  const target=simulation.targetPoint;
  if(Math.hypot(target.x-state.x,target.y-state.y)>.08){ctx.strokeStyle='#cc7591';ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(X(target.x),Y(target.y));ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(X(target.x),Y(target.y),5,0,2*Math.PI);ctx.stroke();}
 }
 ctx.fillStyle='rgba(221,80,122,.12)';ctx.beginPath();ctx.arc(px,py,17,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#d94877';ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(px,py,7.5,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('−',px,py+4);
 ctx.strokeStyle='#9baec4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(20,height-24);ctx.lineTo(20+scale,height-24);ctx.moveTo(20,height-28);ctx.lineTo(20,height-20);ctx.moveTo(20+scale,height-28);ctx.lineTo(20+scale,height-20);ctx.stroke();ctx.fillStyle='#6c819a';ctx.font='10px system-ui';ctx.textAlign='left';ctx.fillText('c · Δt = 1',20,height-34);
 ctx.restore();
}
export function fieldPreview(params,time=0){
 const t=params.mode===3?Math.min(time,5):time;
 return {params,state:presetState(params,t),history:Array.from({length:1201},(_,i)=>presetState(params,t-20+i/60))};
}
