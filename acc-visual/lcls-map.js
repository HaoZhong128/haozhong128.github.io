export function lclsMap(lang){
 const l=(en,zh)=>lang==='zh'?zh:en;
 return '<small>'+l('Alternate pulses · 120 Hz','交替分配 · 120 Hz')+'</small><div><svg viewBox="0 0 98 90" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="4"><path stroke="#ac622c" d="M7 44H33"/><path stroke="#1469b0" d="M33 44L48 65H86"/><path stroke="#018575" d="M33 44L48 23H86"/></g><g font-size="12" text-anchor="middle" font-weight="600"><text x="67" y="83" fill="#1469b0">8 keV</text><text x="66" y="15" fill="#018575">480 eV</text><text x="17" y="36" fill="#91522a">Cu</text></g></svg>'+
 '<button data-route="cu-uv"><b>Cu</b> '+l('Injector','注入器')+'</button><button data-route="h-pass"><b>HXR</b> · CXI</button><button data-route="s-kick"><b>SXR</b> · TMO</button></div>';
}
