export const routeNames = ['home','facility','collider','overview','linac','booster','storage','beamlines','endstations','tour','lab','about','heps-about'];
export const DEFAULT_ROUTE='overview';
export const isHepsRoute=route=>['overview','linac','booster','storage','beamlines','endstations','tour','heps-about'].includes(route);
export const DEFAULT_PLAYBACK_SPEED=1;
export const PLAYBACK_BASE_RATE=1.2*1.35*1.2;
export function clamp(value,min,max){return Number.isFinite(Number(value))?Math.min(max,Math.max(min,Number(value))):min;}
export function advanceTime(time,delta,playing,speed=DEFAULT_PLAYBACK_SPEED){return playing?time+clamp(delta,0,1)*PLAYBACK_BASE_RATE*clamp(speed,0.25,2):time;}
export function getTourStep(time){return Math.min(5,Math.floor(Math.max(0,time)/14));}
export function normalizeRoute(hash){
 const key=String(hash??'').replace(/^#\/?/,'').split('?')[0];
 if(!key)return DEFAULT_ROUTE;
 return routeNames.includes(key)?key:'home';
}
export function boosterEnergy(progress){return 0.5+5.5*clamp(progress,0,1);}
