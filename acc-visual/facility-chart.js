const lerp=(a,b,t)=>a+(b-a)*t;
export const blue='#1168bc',teal='#008077',violet='#7544ab',orange='#c0660d',navy='#224862',grey='#d5e2eb',hot='#be4354';
const round=x=>+x.toFixed(2);
export const label=(x,y,t,color=navy,align='middle')=>'<text x="'+round(x)+'" y="'+round(y)+'" text-anchor="'+align+'" style="font-size:14px;fill:'+color+';font-weight:550">'+t+'</text>';
export const line=(pts,c,w=2.4,dash='none')=>'<polyline points="'+pts.map(p=>p.map(round).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
export const dot=(x,y,c,r=5)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'" fill="'+c+'" stroke="#fff" stroke-width="1"/>';
export function chart(xs,ys,xu,yu){
 const X=x=>64+584*(x-xs[0])/(xs.at(-1)-xs[0]),Y=y=>193-149*(y-ys[0])/(ys.at(-1)-ys[0]);
 let svg=label(14,22,yu,navy,'start')+label(692,239,xu,navy,'end');
 for(const x of xs)svg+=label(X(x),216,x);
 for(const y of ys)svg+=line([[64,Y(y)],[648,Y(y)]],grey,1.1)+label(55,Y(y)+5,y,navy,'end');
 const curve=(fn,c,w=2.5,n=157)=>line(Array.from({length:n},(_,i)=>{const v=lerp(xs[0],xs.at(-1),i/(n-1));return [X(v),Y(fn(v))];}),c,w);
 return {X,Y,svg,curve,cursor:(x,y,c=teal)=>line([[X(x),38],[X(x),194]],c,1.3,'4 4')+dot(X(x),Y(y),c,5.6)};
}
