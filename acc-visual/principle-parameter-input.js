// Fine numeric input and coarse slider interaction share one applied value.
export function bindPrincipleParameter({number,range,feedback,definition:c,onChange,signal}){
 let current=c.value,draft=false;
 const bound=value=>Math.min(c.max,Math.max(c.min,value));
 const tidy=value=>Number(value.toPrecision(12));
 const display=value=>String(value)+(c.unit?' '+c.unit:'');
 const read=()=>number.value.trim()===''||number.validity?.badInput?NaN:Number(number.value);
 const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
 function message(text='',invalid=false){feedback.textContent=text;feedback.hidden=!text;number.setAttribute('aria-invalid',String(invalid));}
 function sync(value,preserveDraft=false){
  current=value;range.value=String(value);
  if(!preserveDraft||Number(number.value)!==value)number.value=String(value);
  if(!preserveDraft)draft=false;message();
 }
 function apply(value,preserveDraft=false){sync(value,preserveDraft);onChange(value,preserveDraft);}
 function commit(){
  if(!draft)return;
  const raw=read(),valid=Number.isFinite(raw),next=valid?bound(raw):current;
  if(next!==current)apply(next);else sync(current);
  if(!valid)message('已保留 '+display(current)+'。');
  else if(next!==raw)message('已调整至范围内：'+display(current)+'。');
 }
 number.step='any';range.step='any';
 number.title='可输入范围内精确值；↑ / ↓ 每次调整 '+display(c.step)+'。';
 range.title='拖动按 '+display(c.step)+' 调整；也可在数值框输入精确值。';
 listen(number,'input',()=>{
  draft=true;const value=read();
  if(Number.isFinite(value)&&value>=c.min&&value<=c.max)apply(value,true);
  else if(Number.isFinite(value))message('尚未应用；确认后将调整为 '+display(bound(value))+'。',true);
  else message('尚未应用；确认时保留 '+display(current)+'。',!!number.validity?.badInput);
 });
 listen(number,'change',commit);listen(number,'blur',commit);
 listen(range,'input',()=>{
  const value=Number(range.value);if(Number.isFinite(value))apply(bound(tidy(c.min+Math.round((value-c.min)/c.step)*c.step)));
 });
 function keydown(event,isRange){
  if(event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return;
  if(!isRange&&event.key==='Enter'){if(draft){event.preventDefault();commit();}return;}
  const shifts=isRange?{ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10}:{ArrowUp:1,ArrowDown:-1};
  let next;
  if(Object.hasOwn(shifts,event.key))next=bound(tidy(current+shifts[event.key]*c.step));
  else if(isRange&&event.key==='Home')next=c.min;
  else if(isRange&&event.key==='End')next=c.max;
  else return;
  event.preventDefault();if(next!==current)apply(next);else sync(current);
 }
 listen(number,'keydown',event=>keydown(event,false));listen(range,'keydown',event=>keydown(event,true));
 return {sync};
}
