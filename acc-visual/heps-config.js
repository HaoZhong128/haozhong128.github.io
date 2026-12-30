// Phase-I inventory. Straight-section IDs are published; display coordinates are schematic.
export const HEPS_SOURCES=Object.freeze([
 {cell:2,name:'生物大分子微晶衍射',types:['IAU']},
 {cell:5,name:'低维结构探针',types:['IVU']},
 {cell:7,name:'工程材料',types:['CPMU','CPMU']},
 {cell:8,name:'粉光小角散射',types:['IAU']},
 {cell:9,name:'硬 X 射线相干散射',types:['IVU']},
 {cell:19,name:'硬 X 射线纳米探针',types:['IVU']},
 {cell:21,name:'硬 X 射线成像',types:['IAW','MANGO','CPMU']},
 {cell:23,name:'结构动力学',types:['CPMU','CPMU']},
 {cell:30,name:'X 射线显微成像',types:['IAU']},
 {cell:31,name:'高压',types:['IVU']},
 {cell:33,name:'高分辨谱学',types:['IVU']},
 {cell:41,name:'高分辨纳米电子结构',types:['APPLE-Knot']},
 {cell:42,name:'光学测试',types:['CPMU','IAW']},
 {cell:46,name:'X 射线吸收谱学',types:['IAU']},
 {cell:44,name:'通用环境谱学',types:[],bend:true}
].map(s=>({...s,id:`${s.bend?'BM':'ID'}${String(s.cell).padStart(2,'0')}`})));
export const HEPS_RF=Object.freeze([
 {cell:35,mhz:499.8,offset:0,role:'harmonic'},
 {cell:36,mhz:166.6,offset:-1.3,role:'fundamental'},
 {cell:36,mhz:166.6,offset:1.3,role:'fundamental'},
 {cell:37,mhz:166.6,offset:-1.3,role:'fundamental'},
 {cell:37,mhz:166.6,offset:1.3,role:'fundamental'},
 {cell:38,mhz:166.6,offset:0,role:'fundamental'},
 {cell:40,mhz:499.8,offset:0,role:'harmonic'}
]);
export const hepsCellAngle=cell=>(21-cell)*Math.PI*2/48;
export const TOUR_SOURCE_INDEX=HEPS_SOURCES.findIndex(s=>s.cell===21);
export const TOUR_SOURCE_TYPE='CPMU';
export function installedSector(angle,padding=0){
 const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 return HEPS_SOURCES.some(s=>{const d=-delta(angle,hepsCellAngle(s.cell))*66;return s.types.length&&d>-s.types.length*2.7-padding&&d<padding;})||HEPS_RF.some(r=>Math.abs(-delta(angle,hepsCellAngle(r.cell))*66-r.offset)<1.05+padding);
}
export const HEPS_EVIDENCE=[
 {title:'IHEP · 插入件配置与分布（2024）',url:'https://conferences.slac.stanford.edu/sites/default/files/2025-05/iwaa-30-Men.pdf'},
 {title:'IHEP · 射频配置与 R35–R40 布局（2025）',url:'https://indico.cells.es/event/1662/contributions/3280/attachments/1957/4364/bunch_lengthening_in_HEPS_by_HaishengXu_submitted.pdf'},
 {title:'HEPS 用户手册（2026）',url:'https://heps.ihep.ac.cn/tz/tzgg/202603/P020260325538386819288.pdf'}
];
