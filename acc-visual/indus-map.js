export function indusMap(lang){
 const zh=lang==='zh';
 return '<small>'+(zh?'同一座增强器 · 两个储存环':'One booster · two storage rings')+'</small><div>'+
 '<svg viewBox="0 0 102 96" aria-hidden="true"><g fill="none" stroke-linecap="round"><path stroke="#869eb0" stroke-width="2" d="M9 16L22 36M20 25L46 38L60 53"/><path stroke="#088177" stroke-width="2.4" d="M31 31L40 27"/><path stroke="#126ab3" stroke-width="3" d="M6 16L12 8H21L27 16L22 24H12Z"/><rect x="40" y="14" width="18" height="18" rx="6" stroke="#078777" stroke-width="3"/><circle cx="71" cy="68" r="23" stroke="#18589d" stroke-width="4"/><path d="M78 46L96 51" stroke="#ce8523" stroke-width="2.5"/></g><text x="71" y="72" text-anchor="middle" font-weight="600" font-size="11" fill="#18589d">2.5</text><text x="49" y="27" text-anchor="middle" font-weight="600" font-size="10" fill="#047465">1</text><text x="35" y="49" text-anchor="end" font-size="10.5" fill="#415d77">20 MeV</text></svg>'+
 '<button data-route="route450"><b>Indus-1</b> 450 MeV <span>↗</span></button>'+
 '<button data-route="bump"><b>Indus-2</b> '+(zh?'注入':'Injection')+' <span>↗</span></button>'+
 '<button data-route="bl04Fan"><b>BL04</b> '+(zh?'同步成像':'Imaging')+' <span>↗</span></button></div>';
}
