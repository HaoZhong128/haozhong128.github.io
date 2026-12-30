export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{const p=clamp(x);return p*p*(3-2*p);};
export const TAU=2*Math.PI;
export const HIRFL_STAGES=[['source',18],['charge',16],['sfc-injection',18],['sfc',24],['sfc-extraction',18],['transfer',18],['m-injection',20],['accumulation',24],['cooler-gun',18],['cooling',24],['capture',18],['ramp',26],['extraction',20],['production',20],['separation',24],['e-injection',20],['isochronous',24],['foil',20],['mcp',20],['timing',24],['turns',24],['calibration',24],['mass',24]].map(([id,duration])=>({id,duration}));
export const HIRFL_STARTS={};let sum=0;for(const s of HIRFL_STAGES){HIRFL_STARTS[s.id]=sum;sum+=s.duration;}export const HIRFL_DURATION=sum;
export function hirflFrame(time){const t=clamp(time,0,HIRFL_DURATION);let elapsed=0;for(const s of HIRFL_STAGES){if(t<elapsed+s.duration||s===HIRFL_STAGES.at(-1))return {stage:s.id,local:t-elapsed,time:t,duration:s.duration,progress:clamp((t-elapsed)/s.duration)};elapsed+=s.duration;}}
export function kinematics(energyMeVu,A=58,Q=19){const gamma=1+energyMeVu/931.49410242,beta=Math.sqrt(1-1/gamma**2),rigidity=A/Q*Math.sqrt(energyMeVu*(energyMeVu+2*931.49410242))/299.792458;return {energyMeVu,A,Q,gamma,beta,rigidity,revolutionMHz:beta*299.792458/161.0014};}
export function coolingState(local,mismatch=0){const k=kinematics(6.39),p=clamp(local/24),efficiency=Math.exp(-Math.abs(mismatch)*150),shrink=Math.exp(-3.1*p*efficiency),electronKeV=(k.gamma-1)*510.99895,electronBeta=clamp(k.beta+mismatch,0,.99);return {...k,electronKeV,electronBeta,rmsMm:3*shrink,momentumSpread:.0015*shrink,progress:p,matched:Math.abs(mismatch)<.001};}
export function injectionState(local){const t=clamp(local,0,24),pulsePhase=t/5.5-Math.floor(t/5.5),arrivals=[2.86,8.36,13.86,19.36],pulses=arrivals.filter(a=>t>=a).length,incoming=t<19.36&&pulsePhase<.52?1:0;return {...kinematics(6.39),pulses,incoming,pulsePhase,stored:pulses*16,arrivals,bumpMm:12*(1-clamp(t/22)),progress:t/24};}
export function captureState(local){const p=smooth(local/18);return {...kinematics(6.39),harmonic:2,phaseWidth:Math.PI*(1-.88*p),progress:p,rfVoltageKV:7*p};}
export function rampState(local){
 const u=clamp(local/26),turns=8*(.25*u+.75*u*u),turn=Math.floor(turns),phase=turns-turn,halfGap=.17/161.0014;
 // Two h=2 bunches cross the same physical 0.34 m gap half a turn apart.
 // Each displayed pass represents many true turns, but changes occur only
 // inside this geometric gap, separately for each tracked bunch.
 const gainAt=offset=>{let passages=0;for(let k=0;k<=8;k++){const cross=k+offset;if(cross>=0&&cross<=8)passages+=smooth((turns-cross+halfGap)/(2*halfGap));}let start=0,end=0;for(let k=0;k<=8;k++){const c=k+offset;if(c>=0&&c<=8){start+=smooth((-c+halfGap)/(2*halfGap));end+=smooth((8-c+halfGap)/(2*halfGap));}}return (passages-start)/(end-start);};
 const bunches=[0,.5].map(offset=>({offset,inGap:Math.min(((turns+offset)%1+1)%1,1-((turns+offset)%1+1)%1)<=halfGap,energyMeVu:6.39+(440-6.39)*gainAt(offset)}));
 const energyMeVu=(bunches[0].energyMeVu+bunches[1].energyMeVu)/2;
 return {...kinematics(energyMeVu),turn,turns,phase,inGap:bunches.some(b=>b.inGap),bunches,progress:u,rfVoltageKV:7,gapGainMeVu:19*.007*Math.sin(Math.PI/4)/58,displayPassSummarizesTurns:true};
}
export function extractionState(local){const p=clamp(local/20),fired=p>=.2,extracted=p>=.65;return {...kinematics(440),progress:p,fired,circulating:!extracted,extracted,kicker:p>=.2&&p<.23,approach:clamp(p/.2),toSeptum:clamp((p-.2)/.45),routeProgress:clamp((p-.65)/.35)};}
export function sfcState(local){const u=clamp(local/24),turns=9*u,phase=(turns*2)%1,passes=Math.min(18,Math.floor(turns*2)+smooth(phase/.10)),energyMeVu=.006+(6.39-.006)*passes/18,radius=.24+3.05*Math.sqrt(passes/18);return {...kinematics(energyMeVu),turns,phase,radius,inGap:phase<.1,progress:u,gainOnlyAtGaps:true,displayPassSummarizesTurns:true};}
