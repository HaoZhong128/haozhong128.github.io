const clock=t=>Math.max(0,Math.min(24,Number.isFinite(t)?t:0));
function observed(time,re,im,g,b){
 const wall=re*re+im*im,incident=g[0]**2+g[1]**2,reflectedFraction=(g[0]-re)**2+(g[1]-im)**2;
 const beamPower=2*(re*b[0]+im*b[1]),storage=2*(re*(g[0]-b[0]-re)+im*(g[1]-b[1]-im));
 return {time,re,im,field:Math.hypot(re,im),phase:Math.atan2(im,re)*180/Math.PI,carrier:re*Math.cos(time*2.4)-im*Math.sin(time*2.4),wall,incident,reflectedFraction,beamPower,storage,drive:g,current:b};
}
export function cavityEnvelope(r,t){
 const time=clock(t),timeUs=time*40/24,u=timeUs/r.timeConstantUs,d=r.detuning,e=Math.exp(-u),a=d*u,nr=1-e*Math.cos(a),ni=e*Math.sin(a);
 const re=(nr+d*ni)/(1+d*d),im=(ni-d*nr)/(1+d*d);
 return {...observed(time,re,im,[1,0],[0,0]),u,timeUs,reflectedKW:r.params.powerKW*((1-re)**2+im**2),probeX:-5+10*time/24,generator:[re,im],beam:[0,0]};
}
export function beamLoadingState(r,t){
 const time=clock(t),{loading,phase,compensation}=r.params,a=phase*Math.PI/180,c=compensation/100,on=loading>0&&time>=6&&time<18;
 const b=[loading*Math.cos(a),loading*Math.sin(a)],f=time<6?0:time<18?-Math.expm1(-(time-6)/4):-Math.expm1(-3)*Math.exp(-(time-18)/4);
 const generator=[1+c*b[0]*f,c*b[1]*f],beam=[-b[0]*f,-b[1]*f],g=on?[1+c*b[0],c*b[1]]:[1,0],current=on?b:[0,0];
 return {...observed(time,generator[0]+beam[0],generator[1]+beam[1],g,current),timeUs:time,u:time/4,generator,beam,on};
}
