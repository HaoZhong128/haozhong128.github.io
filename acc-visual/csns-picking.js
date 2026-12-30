export function csnsPickChapter(object){if(!object?.isMesh||object.material?.opacity<.1)return null;let chapter=null;for(let o=object;o;o=o.parent){if(!o.visible)return null;chapter??=o.userData.chapter||null;}return chapter;}
export function csnsIsTap(start,event){return !!start&&start.id===event.pointerId&&Math.hypot(start.x-event.clientX,start.y-event.clientY)<5;}
