import {routePoint,clamp,mix,smooth} from './xfel-layout.js';

// Illustrative subset of one train. The KS bunch selection precedes the KL
// branch switch, so no bunch follows a partially energised KL into a user line.
// See FEL2019 WEP013 Fig. 1. Times are presentation seconds, not trigger delays.
export const pattern=Object.freeze(['tld','sase1','sase3','tld','sase2','sase2']);
const spacing=2.30,entrance=248,ksEnd=254,klEnd=258;
const pulseTime=age=>age<1?mix(entrance,ksEnd,age):mix(ksEnd,klEnd,(age-1)/.65);
export function trainPosition(target,age){
 if(age<0)return null;
 if(age<=1)return [pulseTime(age),0,0];
 if(target==='tld')return age<=4?routePoint('tld',(age-1)/3):null;
 if(age<=1.65)return [pulseTime(age),0,0];
 if(target==='sase2')return age<=9.5?routePoint('south',(age-1.65)/7.85):null;
 if(age<=6.65)return routePoint('north',(age-1.65)/5);
 if(age<=10.65)return routePoint('t4',(age-6.65)/4);
 if(age<=12.4)return routePoint('northDump',(age-10.65)/1.75);
 return null;
}
export function switchFrame(t){
 const train=pattern.map((target,i)=>{
  const age=t-i*spacing,p=trainPosition(target,age);
  return {target,age,p,id:i+1,dump:target==='tld'?'TLD':target==='sase2'?'T5D':'T4D'};
 });
 const selected=train[Math.max(0,Math.min(train.length-1,Math.floor(t/spacing)))];
 const ks=train.some(b=>b.target==='tld'&&b.age>=0&&b.age<=1);
 const kl=smooth((t-6.94)/1.96);
 return {train,selected,ks,kl};
}

// Hardware lengths and the distances between devices are not to scale.
export function installKickers(kit,parent,label){
 const banks=[];
 for(const [name,start,pitch,count] of [['KS',248.2,.53,10],['KL',254.27,.52,6]]){
  const items=[];
  for(let i=0;i<count;i++){
   const group=new kit.THREE.Group();group.name=name+'-'+(i+1);group.position.x=start+i*pitch;parent.add(group);
   const plates=[-1,1].map(sign=>{
    const plate=kit.box(0,0,sign*.29,.38,.58,.10,name==='KS'?0x247b94:0x805bc2,group);
    plate.material.emissive.setHex(name==='KS'?0xff8b24:0x7c4cdb);return plate;
   });
   kit.box(0,-.45,0,.41,.12,.79,0x5d7995,group);items.push({group,plates});
  }
  banks.push(items);
  const septum=kit.box(name==='KS'?254.9:259.5,0,name==='KS'?-.40:.46,1.08,.68,.07,0xd1985d,parent);
  septum.name=name+'-septum';
 }
 label('KS · 10 / KL · 6','KS · 10 台 / KL · 6 台',[253,4,0],parent,['distribution']);
 return {ks:banks[0],kl:banks[1],update(state){
  for(const [i,bank] of banks.entries())for(const {plates} of bank)for(const plate of plates)plate.material.emissiveIntensity=state?(i?state.kl:state.ks?1:0):0;
 }};
}
