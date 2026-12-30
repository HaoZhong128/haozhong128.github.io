// Approximate city locations for the directory illustration, grouped by campus.
// Keep this projection in sync with atlas-land.svg (Natural Earth, 1:110m land).
const locations=[
 [116.6,40.4,'heps bepcii'],[121.5,31.2,'ssrf sxfel'],[117.3,31.9,'hls-ii'],[121,24.8,'tps tls'],
 [134.4,35,'spring-8 sacla'],[140.1,36.1,'pf pf-ar superkekb'],[140.9,38.3,'nanoterasu'],[129.3,36,'pls-ii pal-xfel'],
 [5.7,45.2,'esrf-ebs'],[13.4,52.5,'bessy-ii'],[-1.3,51.6,'diamond isis'],[2.1,48.7,'soleil'],[13.2,55.7,'max-iv-3 max-iv-1p5'],
 [8.2,47.5,'sls-2 swissfel hipa'],[2.1,41.5,'alba'],[-88,41.7,'aps'],[-72.9,40.9,'nsls-ii'],[-122.2,37.4,'ssrl lcls-nc'],
 [-47,-22.8,'sirius'],[-106.6,52.1,'cls'],[145.1,-37.9,'australian-synchrotron'],[75.9,22.7,'indus-2'],[102.1,15,'siam-photon-source'],
 [83,54.9,'vepp-2000 vepp-4m'],[140.6,36.5,'j-parc-mr'],[9.9,53.6,'european-xfel flash'],[13.9,45.6,'fermi'],[113.8,23,'csns'],
 [-84.3,36,'sns'],[-76.5,37.1,'cebaf'],[-84.5,42.7,'frib'],[139.6,35.8,'ribf'],[103.8,36.1,'hirfl-csr'],[18.7,-34,'ithemba-ssc'],[8.7,49.9,'cryring-standalone']
];
export const campuses=locations.map(([lng,lat,ids])=>({x:((lng+180)*1.6).toFixed(1),y:((84-lat)*1.6).toFixed(1),ids:ids.split(' ')}));
export function atlasMap(records){
 const included=new Set(records.map(r=>r.id));
 const sites=campuses.filter(c=>c.ids.some(id=>included.has(id)));
 return `<div class="atlas-map" aria-hidden="true"><svg viewBox="0 0 576 226">
 <image href="./atlas-land.svg" width="576" height="226"/>
 <g fill="#2971ee" fill-opacity=".12">${sites.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="6.5"/>`).join('')}</g>
 <g fill="#1767eb" stroke="white" stroke-width=".9">${sites.map(p=>`<circle data-campuses="${p.ids.join(' ')}" cx="${p.x}" cy="${p.y}" r="3.2"/>`).join('')}</g>
 <g class="atlas-pin" visibility="hidden"><circle r="10" fill="#195eef" opacity=".22"/><circle r="5" fill="#1559e4" stroke="white" stroke-width="2"/></g>
 </svg></div>`;
}
export function bindAtlasPins(host,signal){
 function mark(target){
  const el=target?.closest?.('[data-facility-row]');
  const pin=host.querySelector('.atlas-pin');
  if(!pin)return;
  const point=el&&host.querySelector('[data-campuses~="'+el.dataset.facilityRow+'"]');
  pin.setAttribute('visibility',point?'visible':'hidden');
  if(point)pin.setAttribute('transform','translate('+point.getAttribute('cx')+' '+point.getAttribute('cy')+')');
 }
 for(const event of ['pointerover','focusin'])host.addEventListener(event,e=>mark(e.target),{signal});
 for(const event of ['pointerleave','focusout'])host.addEventListener(event,()=>mark(null),{signal});
}
const symbols={
 light:'<ellipse cx="11" cy="13" rx="8" ry="6" transform="rotate(-28 11 13)"/><path d="M9 7 20 2M15 8l7-2M18 11l4 1"/>',
 collider:'<ellipse cx="9" cy="12" rx="6" ry="9" transform="rotate(35 9 12)"/><ellipse cx="15" cy="12" rx="6" ry="9" transform="rotate(35 15 12)"/>',
 fel:'<path d="M2 12h20M2 12q2.5-10 5 0t5 0 5 0 5 0M4 4h3m5 0h3M9 20h3m5 0h3"/>',
 proton:'<circle cx="12" cy="12" r="4"/><path d="M12 10v4m-2-2h4M3 9a9.5 9.5 0 0 1 18 0M3 15a9.5 9.5 0 0 0 18 0"/>',
 ion:'<circle cx="9" cy="10" r="5"/><circle cx="15" cy="10" r="5"/><circle cx="12" cy="15" r="5"/>',
 electron:'<path d="M2 12h20M5 7v10m4-13v16m5-16v16m4-13v10"/>',
 cube:'<path d="M12 2 3 7v10l9 5 9-5V7L12 2Zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5"/>',
 play:'<path fill="currentColor" d="M7 4.9a.9.9 0 0 1 1.4-.75l11 7.1a.9.9 0 0 1 0 1.5l-11 7.1a.9.9 0 0 1-1.4-.75z"/>',
 sort:'<path d="m7 9 5-5 5 5m-10 6 5 5 5-5"/>',
 asc:'<path d="M12 20V4M5 11l7-7 7 7"/>',
 desc:'<path d="M12 4v16M5 13l7 7 7-7"/>'
};
export function atlasIcon(key){
 return `<svg class="atlas-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[key]||symbols.light}</svg>`;
}
