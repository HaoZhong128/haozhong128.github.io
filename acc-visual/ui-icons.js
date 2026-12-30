// Small, consistent line icons for interface controls; science graphics stay separate.
const paths = {
 play: '<path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
 pause: '<path d="M8 6v12M16 6v12" stroke-width="3"/>',
 reset: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
 focus: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
 collapse: '<path d="M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5"/>',
 settings: '<path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
 layers: '<path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
 search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
 link: '<path d="m10 13 4-4m-6 5-1 1a3.5 3.5 0 0 0 5 5l3-3a3.5 3.5 0 0 0 0-5m1-2 1-1a3.5 3.5 0 0 0-5-5L9 6a3.5 3.5 0 0 0 0 5"/>',
 download: '<path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/>',
 left: '<path d="m14 6-6 6 6 6"/>',
 right: '<path d="m10 6 6 6-6 6"/>',
 down: '<path d="m6 9 6 6 6-6"/>',
 plus: '<path d="M5 12h14M12 5v14"/>',
 minus: '<path d="M5 12h14"/>'
};
export function uiIcon(name) {
 return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.focus}</svg>`;
}
export function principleControlIcons(root) {
 const controls = [
  ['#principle-params-toggle', 'settings', '参数与对照'],
  ['#principle-focus', 'focus', '专注展示'],
  ['#principle-export', 'download', '保存图片'],
  ['#principle-model-reset', 'reset', '复位视角'],
  ['#principle-reset', 'reset', '恢复默认'],
  ['#principle-restart', 'reset', ''],
  ['#principle-prev', 'left', ''],
  ['#principle-next', 'right', '']
 ];
 for (const [selector, icon, label] of controls) {
  const control = root.querySelector(selector);
  if (control) control.innerHTML = uiIcon(icon) + (label ? `<span>${label}</span>` : '');
 }
 const layers = root.querySelector('#principle-layers summary');
 if (layers) layers.innerHTML = '<span>显示内容</span>' + uiIcon('down');
}
