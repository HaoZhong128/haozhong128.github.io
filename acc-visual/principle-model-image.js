import {localizedContext} from './i18n.js';
import {wrapImageText} from './principle-image-export.js';

// preserveDrawingBuffer stays disabled during ordinary playback. Refresh and
// copy synchronously, then restore the renderer even if capture fails.
export function capturePrincipleModelImage({renderer,scene,camera,width,height,host,labels=[],leaders=[],createCanvas=()=>document.createElement('canvas'),getStyle=node=>getComputedStyle(node)},targetWidth=1920){
 if(!(width>0&&height>0)||renderer.getContext?.().isContextLost?.())throw new Error('模型尚未准备好，请稍后重试。');
 const canvas=createCanvas(),ctx=localizedContext(canvas.getContext('2d'));if(!ctx)throw new Error('无法保存模型图片。');
 canvas.width=targetWidth;canvas.height=Math.round(targetWidth*height/width);
 const ratio=renderer.getPixelRatio();
 try{
  renderer.setPixelRatio(targetWidth/width);renderer.setSize(width,height,false);renderer.render(scene,camera);
  ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
 }finally{renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);}
 ctx.scale(canvas.width/width,canvas.height/height);
 const origin=host.getBoundingClientRect();
 ctx.strokeStyle='#9eb5cd';ctx.lineWidth=1;
 for(const line of leaders){
  if(line.style.display==='none')continue;
  const [x1,y1,x2,y2]=['x1','y1','x2','y2'].map(key=>Number(line.getAttribute(key)));
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 }
 for(const label of labels){
  if(label.hidden)continue;
  const rect=label.getBoundingClientRect(),style=getStyle(label);if(rect.width<1||rect.height<1||style.display==='none'||style.visibility==='hidden')continue;
  const x=rect.left-origin.left,y=rect.top-origin.top,padding=parseFloat(style.paddingLeft)||5,top=parseFloat(style.paddingTop)||3,lineHeight=parseFloat(style.lineHeight)||16;
  ctx.save();ctx.beginPath();ctx.rect(x,y,rect.width,rect.height);ctx.clip();
  ctx.fillStyle=style.backgroundColor||'#fff';ctx.fillRect(x,y,rect.width,rect.height);ctx.strokeStyle=style.borderColor||'#d7e2ee';ctx.strokeRect(x+.5,y+.5,rect.width-1,rect.height-1);
  ctx.font=style.font||`11px "Microsoft YaHei UI", sans-serif`;ctx.fillStyle=style.color||'#233b58';ctx.textAlign='center';ctx.textBaseline='middle';
  wrapImageText(ctx,label.textContent,Math.max(1,rect.width-padding*2)).forEach((text,i)=>ctx.fillText(text,x+rect.width/2,y+top+lineHeight*(i+.5)));
  ctx.restore();
 }
 return canvas;
}
