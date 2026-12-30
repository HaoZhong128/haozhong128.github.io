import {PLAYBACK_BASE_RATE} from './state.js';

// Dimensionless laboratory coordinates: c = 1. Independent implementation of
// Shintake's wavelet/field-line construction, LINAC 2002, TH426 (Eq. 4).
// The fixed angular labels belong to Cartesian rest-frame directions; rotating
// them with the velocity would introduce a fictitious twist in the field.
// Twenty units cover all causal sources in the bounded display (radius <= 12)
// and drag domain (radius < 4), even after resizing the canvas.
const STEP=1/120,AGE=20;
const finite=(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function fieldParams(values={}){
 return {mode:Math.round(clamp(finite(values.mode,0),0,3)),beta:clamp(finite(values.beta,.8),.25,.95),strength:clamp(finite(values.strength,.16),.06,.25)};
}
export function aberrate(ux,uy,bx,by){
 const g=1/Math.sqrt(1-bx*bx-by*by),dot=bx*ux+by*uy,f=1+g/(g+1)*dot;
 return {x:(ux/g+bx*f)/(1+dot),y:(uy/g+by*f)/(1+dot)};
}
export function waveletPoint(sample,ux,uy,time){
 const n=aberrate(ux,uy,sample.vx,sample.vy),age=Math.max(0,time-sample.time);
 return {x:sample.x+age*n.x,y:sample.y+age*n.y};
}
export function undulatorShape(x,strength){
 if(x<=-2||x>=2)return {y:0,slope:0};
 const z=(x+2)/4,e=Math.sin(Math.PI*z)**2,k=8*Math.PI*z;
 return {y:strength*e*Math.sin(k),slope:strength*(Math.PI/4*Math.sin(2*Math.PI*z)*Math.sin(k)+2*Math.PI*e*Math.cos(k))};
}
export function presetState(params,time){
 const {mode,beta,strength}=fieldParams(params);
 if(mode===1){const radius=.72,a=beta/radius*time;return {time,x:radius*Math.cos(a),y:radius*Math.sin(a),vx:-beta*Math.sin(a),vy:beta*Math.cos(a)};}
 if(mode===2){const radius=1.1,amplitude=Math.PI/4,w=beta/(radius*amplitude),a=amplitude*Math.sin(w*time),adot=amplitude*w*Math.cos(w*time);return {time,x:-.75+radius*Math.cos(a),y:radius*Math.sin(a),vx:-radius*Math.sin(a)*adot,vy:radius*Math.cos(a)*adot};}
 if(mode===3){const vx=beta/Math.sqrt(1+(strength*2.25*Math.PI)**2),x=-3.35+vx*time,shape=undulatorShape(x,strength);return {time,x,y:shape.y,vx,vy:vx*shape.slope};}
 return {time,x:0,y:0,vx:0,vy:0};
}
export function createFieldSimulation(values={},saved=null){
 let params=fieldParams(values),state,history=[],tick=0,accumulator=0,pass=1,target={x:0,y:0};
 function seed(){
  tick=0;state={...presetState(params,0),pass};target={x:state.x,y:state.y};history=[];
  for(let i=-AGE*60;i<=0;i++)history.push({...presetState(params,i/60),pass});
 }
 function reset(next=params){params=fieldParams(next);pass=1;accumulator=0;seed();}
 function step(){
  const time=(++tick)*STEP;
  if(params.mode===0){
   const dx=target.x-state.x,dy=target.y-state.y,d=Math.hypot(dx,dy),speed=Math.min(params.beta,4*d),factor=d>1e-12?speed/d:0;
   let vx=state.vx+(dx*factor-state.vx)*8*STEP,vy=state.vy+(dy*factor-state.vy)*8*STEP;
   const v=Math.hypot(vx,vy);if(v>params.beta){vx*=params.beta/v;vy*=params.beta/v;}
   state={time,x:state.x+vx*STEP,y:state.y+vy*STEP,vx,vy,pass};
  }else state={...presetState(params,time),pass};
  if(params.mode===3&&state.x>3.35){pass++;seed();return;}
  if(tick%2===0){history.push({...state});while(history.length&&state.time-history[0].time>AGE+STEP)history.shift();}
 }
 reset();
 if(saved&&JSON.stringify(fieldParams(saved.params))===JSON.stringify(params)){
  state={...saved.state};history=saved.history.map(s=>({...s}));tick=saved.tick;accumulator=saved.accumulator;pass=saved.pass;target={...saved.target};
 }
 return {
  get params(){return {...params};},get state(){return {...state};},get history(){return history;},get pass(){return pass;},get targetPoint(){return {...target};},
  target(x,y){if(Number.isFinite(x)&&Number.isFinite(y))target={x:clamp(x,-3.15,3.15),y:clamp(y,-2.1,2.1)};},
  advance(dt,playing,speed=1){
   if(!playing)return state.time;
   accumulator+=clamp(finite(dt,0),0,.1)*PLAYBACK_BASE_RATE*clamp(finite(speed,1),.5,2);
   while(accumulator+1e-12>=STEP){accumulator-=STEP;step();}
   return state.time;
  },
  step(){step();return state.time;},reset,
  snapshot(){return {params:{...params},state:{...state},history:history.map(s=>({...s})),tick,accumulator,pass,target:{...target}};}
 };
}
