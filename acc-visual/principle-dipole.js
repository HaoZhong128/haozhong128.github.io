export const dipoleControls=[
 {key:'energy',label:'电子动能',min:.5,max:6,step:.05,value:1,unit:'GeV'},
 {key:'field',label:'二极场强',min:.1,max:1.2,step:.02,value:1,unit:'T'},
 {key:'length',label:'有效弧长',min:.2,max:1.8,step:.1,value:1.8,unit:'m'}
];
export function computeDipole(input={}){
 const params=Object.fromEntries(dipoleControls.map(c=>{const raw=input?.[c.key],n=raw==null||raw===''?NaN:Number(raw);return[c.key,Math.max(c.min,Math.min(c.max,Number.isFinite(n)?n:c.value))];}));
 const {energy,field,length}=params,momentum=Math.sqrt(energy*(energy+2*.00051099895)),rigidity=momentum/.299792458,radius=rigidity/field,angle=length/radius;
 const r={params,momentum,rigidity,radius,angle};
 r.path=Array.from({length:121},(_,i)=>dipoleState(r,i/120*24));
 r.sweep=Array.from({length:61},(_,i)=>{const field=.1+1.1*i/60;return {field,angle:field*length/rigidity*1000};});
 r.metrics=[{label:'磁刚度 Bρ',value:rigidity,unit:'T·m'},{label:'弯转半径 ρ',value:radius,unit:'m'},{label:'偏转角 θ',value:angle*1000,unit:'mrad'},{label:'电子动量 p',value:momentum,unit:'GeV/c'}];
 return r;
}
export function dipoleState(r,time=0){
 const u=Math.max(0,Math.min(24,Number.isFinite(time)?time:0))/24,a=u*r.angle;
 return {s:u*r.params.length,x:r.radius*Math.sin(a),y:2*r.radius*Math.sin(a/2)**2,angle:a,tx:Math.cos(a),ty:Math.sin(a)};
}
export const dipoleWorld=p=>[-3+3*p.x,0,3*p.y];
