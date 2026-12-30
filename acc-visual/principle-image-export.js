import {t,localizedContext} from './i18n.js';
import {getPrincipleMoment} from './principle-interactions.js';

const font='"Microsoft YaHei UI", "PingFang SC", sans-serif';
const number=value=>Number.isFinite(value)?(Math.abs(value)>=1e5||Math.abs(value)>0&&Math.abs(value)<.001?value.toExponential(3):String(Number(value.toPrecision(5)))):String(value??'—');

export function principleImageData(entry,view,time,{layout='both',trails=true,caption='',readouts=[],hiddenLayers=[]}={}){
 const states=view.secondary?[["A",view.primary],["B",view.secondary]]:[[view.mode==='b'?'B':view.mode==='a'?'A':'当前',view.primary]];
 return {title:entry.title,english:entry.english,summary:entry.summary,modelNote:entry.modelNote,comparisonNote:entry.comparisonNote,layout,time,caption,readouts:readouts.filter(r=>r.text),
  display:[{both:'模型与曲线',model:'元件模型',chart:'曲线与相空间'}[layout],trails?'轨迹开启':'轨迹关闭',...(layout!=='chart'&&hiddenLayers.length?['隐藏图层：'+hiddenLayers.join('、')]:[])].join(' · '),
  groups:states.map(([label,result])=>({label,parameters:entry.controls.map(c=>`${c.label} ${number(result.params[c.key])}${c.unit?' '+c.unit:''}`).join('　｜　'),moment:getPrincipleMoment(entry,result,time)})),
  filename:`HEPS-${entry.id}-${view.mode}-${layout}-${time.toFixed(2).replace('.', '-')}s.png`};
}

// Lay out in logical pixels first, then draw at twice the resolution. Text and
// physics plots share the same scale regardless of the browser's window size.
export function composePrincipleImage(data,{modelImage,drawChart,createCanvas=()=>document.createElement('canvas')}={}){
 const includeModel=data.layout!=='chart',includeChart=data.layout!=='model';
 if(includeModel&&!(modelImage?.width>0&&modelImage?.height>0))throw new Error('模型尚未准备好，请稍后重试或切换到曲线。');
 if(includeChart&&typeof drawChart!=='function')throw new Error('曲线尚未准备好，请稍后重试。');
 const canvas=createCanvas(),ctx=localizedContext(canvas.getContext('2d'));if(!ctx)throw new Error('无法创建图片。');
 const width=1024,pad=44,inner=width-pad*2,commands=[];let y=38;
 const colors={A:'#00858e',B:'#8350bc','当前':'#335c91'};
 function paragraph(text,{size=14,line=23,color='#596e87',weight=400,gap=10}={}){
  if(!text)return;
  const textFont=`${weight} ${size}px ${font}`;ctx.font=textFont;
  const lines=wrapImageText(ctx,t(text),inner);
  for(const text of lines){const baseline=y+size;commands.push(()=>{ctx.font=textFont;ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText(text,pad,baseline);});y+=line;}
  y+=gap;
 }
 function divider(){const top=y;commands.push(()=>{ctx.fillStyle='#e1e8f1';ctx.fillRect(pad,top,inner,1);});y+=22;}
 paragraph('HEPS  /  原理可视化',{size:12,line:18,color:'#55759b',weight:600,gap:13});
 paragraph(data.title,{size:29,line:40,color:'#172e4c',weight:600,gap:2});
 paragraph(data.english,{size:13,line:21,color:'#74859b',gap:14});
 paragraph(data.summary,{size:15,line:25,gap:16});
 paragraph(`演示时刻 ${data.time.toFixed(2)} s  ·  ${data.display}`,{size:12,line:21,color:'#486887',gap:7});
 paragraph('演示时间已缩放，不代表装置真实运行时间。',{size:11,line:18,color:'#7b8b9f',gap:16});
 divider();
 for(const group of data.groups)paragraph(`${group.label}  ·  ${group.parameters}`,{size:13,line:23,color:colors[group.label],weight:500,gap:10});
 if(data.groups.length>1)paragraph('A 青色 · B 紫色'+(includeModel?' · '+(data.comparisonNote||'叠加模型的元件采用 A 设置'):'')+'。',{size:11,line:19,gap:8});
 y+=8;
 if(includeModel){
  paragraph('元件与束流',{size:15,line:24,color:'#213e60',weight:600,gap:9});
  const scale=Math.min(inner/modelImage.width,600/modelImage.height),w=modelImage.width*scale,h=modelImage.height*scale,top=y;
  commands.push(()=>{ctx.fillStyle='#f5f8fc';ctx.fillRect(pad,top,inner,h);ctx.drawImage(modelImage,pad+(inner-w)/2,top,w,h);});y+=h+16;
  for(const r of data.readouts)paragraph(`${r.label}  ·  ${r.text}`,{size:13,line:23,color:colors[r.label]||'#526d8b',gap:7});
  paragraph(data.caption,{size:11,line:19,gap:16});
 }
 if(includeChart){
  paragraph('曲线与相空间',{size:15,line:24,color:'#213e60',weight:600,gap:10});
  const top=y,h=430;commands.push(()=>{ctx.save();ctx.translate(pad,top);ctx.beginPath();ctx.rect(0,0,inner,h);ctx.clip();drawChart(ctx,inner,h);ctx.restore();});y+=h+16;
 }
 for(const group of data.groups)paragraph(`${group.label}  ·  ${group.moment}`,{size:13,line:23,color:colors[group.label],gap:10});
 y+=8;divider();
 paragraph(data.modelNote,{size:11,line:19,color:'#718298',gap:10});
 paragraph('HEPS 追光之旅 · 原理示意',{size:11,line:18,color:'#8494a8',gap:0});
 canvas.width=width*2;canvas.height=Math.ceil(y+30)*2;ctx.scale(2,2);ctx.fillStyle='#fff';ctx.fillRect(0,0,width,canvas.height/2);
 for(const draw of commands)draw();return canvas;
}

export function wrapImageText(ctx,text,width){
 const result=[];
 for(const paragraph of String(text??'').split('\n')){
  let line='';
  const words=!/[\u3400-\u9fff]/u.test(paragraph);
  for(const char of paragraph){
   const candidate=line+char;
   if(line&&ctx.measureText(candidate).width>width){
    const space=words?candidate.lastIndexOf(' '):-1;
    if(space>0){result.push(candidate.slice(0,space).trimEnd());line=candidate.slice(space+1);}
    else{result.push(line.trimEnd());line=char.trimStart();}
   }else line=candidate;
  }
  result.push(line);
 }
 return result;
}

export function encodePNG(canvas){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('图片生成未完成，请重试。')),'image/png'));}

export function createImageExportAction({capture,download,onStatus=()=>{},onBusy=()=>{},signal}){
 let busy=false;
 return async()=>{
  if(busy||signal?.aborted)return;
  busy=true;onBusy(true);onStatus('正在生成图片…');
  try{const result=await capture();if(signal?.aborted)return;await download(result);if(!signal?.aborted)onStatus('已生成图片，画面已暂停。');}
  catch(error){if(!signal?.aborted)onStatus('保存未完成：'+(error?.message||'请重试。'));}
  finally{busy=false;if(!signal?.aborted)onBusy(false);}
 };
}

export function downloadPrincipleImage({blob,filename}){
 const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;link.hidden=true;document.body.append(link);
 try{link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
}
