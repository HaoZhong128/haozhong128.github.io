// SLAC AD_ACCEL-09DEC2026s. Source, branch conventions and row conversion
// are documented in lcls-research.md. s is always arc length from the cathode.
// Local [x,y,z] = [SLAC Z,Y,-X] relative to the cathode, in metres.
const pi=Math.PI,rad=pi/180,gunAngle=35*rad;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),scale=(v,a)=>v.map(x=>a*x);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const blend=(u,a,v,b)=>u.map((x,i)=>x*a+v[i]*b);
export const gunSurvey=[10.9474-.869048*Math.sin(gunAngle),0,2032-14.8125+.0121+.869048*Math.cos(gunAngle)];
export const toSlac=([x,y,z])=>add(gunSurvey,[-z,y,x]);
export const fromSlac=p=>{const [X,Y,Z]=sub(p,gunSurvey);return [Z,Y,-X];};
export const split=1043.791576;
export const limits={split,separatorEnd:1062.619858,CLTSend:1162.988848,
 HXR:{ltu:1209.357085,und:1548.085417,cell:1548.440401,exit:1703.832,face:1749.330635,end:1750.883083},
 SXR:{ltu:1209.361273,und:1551.014128,cell:1553.343620,exit:1703.844,face:1749.342347,end:1750.894795}};
const groups={common:[],HXR:[],SXR:[]};
function record(branch,name,kind,a,L,extra={}){
 const item={branch,name,kind,a,s:a+L/2,b:a+L,L,...extra};
 groups[branch].push(item);return item;
}
function read(branch,kind,rows){
 for(const entry of rows.trim().split(/\s+/)){
  const [name,a,L=0]=entry.split(':');record(branch,name,kind,+a,+L);
 }
}
// Nonperiodic apertures and stations. Entries are name:entrance[:length].
// Zero-length markers are observations, not additional magnets.
read('common','Solenoid',`SOL1BK:0 SOL1:0.09601:0.2 SOL2:1.717`);
read('common','Monitor',`YAG01:0.61362 BPM2:0.8925736 BPM3:1.21666 YAG02:1.38841 YAG03:4.6145386
 BPM5:5.1833096 BPM6:8.4940486 OTRH1:9.5282114 OTRH2:10.211401 BPM8:11.5712442
 BPM9:11.9776442 OTR1:12.3273002 OTR2:14.2410292 BPM10:14.4048599 OTR3:16.1547582
 BPM11:16.3595639 BPM12:16.915386 OTR4:17.7965274 BPM13:18.1766274 BPM14:19.5764029
 BPM15:19.9815699 BPMA11:23.2932879 BPMA12:26.3339679 BPMS11:34.4874209 OTR11:34.8344869
 BL11:38.0832988 BPMM12:38.9698013 BL12:39.1242733 OTR12:41.5115433 BPMM14:44.3378433
 BPM24701:396.3404743 BPMS21:410.0574922 OTR21:410.4045582 BL21:422.2506601 BPM24901:423.3077601
 BL22:458.7138601 OTR_TCAV:523.2066601 P30013:929.4346601 P30014:929.6376601 P30143:943.1696601
 P30144:943.3726601 P30443:980.1996601 P30444:980.4026601 P30543:992.5456601 P30544:992.7566601
 BPMBSYQ1:1036.06656 BPMBSYQ2:1041.991987`);
read('common','Quadrupole',`QA01:4.8009336:0.108 QA02:5.1293096:0.108 QE01:8.4400486:0.108 QE02:8.8415616:0.108 QE03:11.5172442:0.108
 QE04:11.9236442:0.108 QM01:16.3055639:0.108 QM02:16.861386:0.108 QB:18.1232274:0.1068 QM03:19.5224029:0.108
 QM04:19.9275699:0.108 QA11:23.2392879:0.108 QA12:26.2799679:0.108 QM11:31.1503869:0.108 CQ11:31.8355414:0.108
 SQ13:35.534927:0.16 CQ12:37.3642204:0.108 QM12:38.2450238:0.108 QM13:38.9158013:0.108 QM14:44.2838433:0.108
 QM15:44.8486533:0.108 Q24701A:396.0532743:0.1068 Q24701B:396.2870743:0.1068 QM21:397.9169149:0.46092 CQ21:401.2184367:0.108
 CQ22:419.1214978:0.108 QM22:422.4153001:0.46092 Q24901A:423.2543601:0.1068 Q24901B:423.4674601:0.1068 Q50Q1:1035.347436:0.263
 Q50Q2:1041.588536:0.324302`);
read('common','SBend',`BXH1:9.0768921:0.1247604 BXH2:9.3434809:0.1247603 BXH3:10.2992312:0.1247604 BXH4:10.56582:0.1247604 BX01:17.192836:0.203992
 BX02:18.9564269:0.203992 BX11:31.3861879:0.2034969 BX12:34.035284:0.2034969 BX13:35.0689809:0.2034969 BX14:37.718077:0.2034968
 BX21:398.7124743:0.5491251 BX22:409.1285421:0.5491251 BX23:410.7702672:0.5491251 BX24:421.186335:0.5491251 BXKIK:459.3286101:1.0601`);
read('common','Taylor',`LH_UND:9.6211197:0.506263`);
read('common','Crab_Cavity',`TCAV0:10.8134811:0.6680236 TCAV3:445.5419601:2.438`);
read('common','RCollimator',`CE11:34.6518809 CE21:410.2219522 C29096:827.8386601 C29146:842.0826601 C29446:879.1160601
 C29546:891.4606601 C29956:930.5526601 C30146:943.5876601 C30446:980.6086601 C30546:992.9676601`);
read('HXR','Monitor',`BPMCUS:1050.668538 BPMBSYQ3:1097.174356 RFBBSYQ3:1097.174356 BPMBSYQ4:1101.31312 BPMBSYQ5:1136.22966
 BPMBSYQ6:1155.950636 RFBBSYQ6:1156.381096 BPMBSYQA0:1191.775987 BPMVM1:1210.327545 BPMVM2:1211.288465
 BPMVB1:1220.649385 BPMVB2:1225.110305 BPMVB3:1229.571225 BPMVM3:1238.932145 BPMVM4:1239.893065
 BPMDL1:1256.337715 RFBDL1:1256.697715 BPMT12:1274.243282 BPMDL2:1292.148886 BPMT22:1310.054467
 OTR30:1326.825695 BPMDL3:1327.960037 BPMT32:1345.865604 BPMDL4:1363.771186 BPMT42:1381.676746
 BPMEM1:1386.098586 BPMEM2:1390.559506 BPMEM3:1403.020426 BPMEM4:1407.481346 RFBEM4:1407.841346
 BPME31:1418.527683 BPME32:1436.159436 RFBE32:1436.413436 BPME33:1453.791189 YAGPSI:1461.795916
 OTR33:1462.607066 BPME34:1471.422943 RFBE34:1471.676943 BPME35:1489.054696 BPME36:1506.686449
 RFBE36:1506.940449 BPMUM1:1521.482786 BPMUM2:1528.193706 BPMUM3:1536.654626 BPMUM4:1541.115546
 RFB07:1541.873006 BLTOF:1542.62455 RFB08:1544.621101 RFBHX12:1548.227028:0.05 YAGCBX42:1549.46712
 PRCBX40:1551.218226 BODCBX40:1551.223916 DSSCBX11:1581.411467 RFBHX51:1703.724909:0.05 BPMUE1:1709.643785
 BPMUE2:1717.434214 BPMQD:1737.671828 BPMDD:1746.448286 OTRDMP:1746.602 RFBDD:1746.82278`);
read('HXR','Quadrupole',`Q50Q3:1096.796152:0.286508 Q4:1101.08266:0.46092 Q5:1135.9992:0.46092 Q6:1155.720176:0.46092 QA0:1191.545527:0.46092
 QVM1:1210.097085:0.46092 QVM2:1211.058005:0.46092 QVB1:1220.418925:0.46092 QVB2:1224.879845:0.46092 QVB3:1229.340765:0.46092
 QVM3:1238.701685:0.46092 QVM4:1239.662605:0.46092 QDL31:1256.177715:0.32 QT11:1272.551902:0.46092 QT12:1274.012822:0.46092
 QT13:1275.473742:0.46092 QDL32:1291.988886:0.32 QT21:1308.363087:0.46092 QT22:1309.824007:0.46092 QT23:1311.284927:0.46092
 CQ31:1320.906037:0.108 QDL33:1327.800037:0.32 CQ32:1334.906037:0.108 QT31:1344.174224:0.46092 QT32:1345.635144:0.46092
 QT33:1347.096064:0.46092 QDL34:1363.611186:0.32 QT41:1379.985366:0.46092 QT42:1381.446286:0.46092 QT43:1382.907206:0.46092
 QEM1:1385.938586:0.32 QEM2:1390.399506:0.32 QEM3:1402.860426:0.32 QEM3V:1403.953725:0.108 QEM4:1407.321346:0.32
 QE31:1418.473683:0.108 QE32:1436.105436:0.108 QE33:1453.737189:0.108 QE34:1471.368943:0.108 QE35:1489.000696:0.108
 QE36:1506.632449:0.108 QUM1:1521.322786:0.32 QUM2:1528.033706:0.32 QUM3:1536.494626:0.32 QUM4:1540.955546:0.32
 QUE1:1708.726964:0.55 QUE2:1716.517393:0.55 QDMP1:1736.939765:0.43 QDMP2:1737.989765:0.43`);
read('HXR','ECollimator',`PCAPM1:1104.004928:0.1824 PCAPM2:1105.655013:0.1824 PCAPM3:1107.305073:0.1824 PCAPM4:1108.955095:0.1824 PCBSYH:1112.158722:0.45
 PC90:1161.107838:0.453644 PC119:1176.107838:0.453644 PCTDKIK1:1299.371932:0.8128 PCTDKIK2:1300.451429:0.8128 PCTDKIK3:1301.530926:0.8128
 PCTDKIK4:1302.610423:0.8128 PCMUON:1546.712158:1.1684 PCTCX:1712.652393 PCPM0:1718.016416:0.076 PCPM1L:1725.99751:0.076
 PCPM2L:1736.454537:0.076 PCEBD:1746.677965`);
read('HXR','SBend',`BCX311:1185.675527:0.35 BCX312:1186.225527:0.35 BCX313:1186.775527:0.35 BCX314:1187.325527:0.35 BY1:1212.018925:1.025
 BY2:1237.176685:1.025 BX31:1240.623525:2.623008 WIG1H:1258.301957:0.244 WIG2H:1258.672482:0.488 WIG3H:1259.287007:0.244
 BX32:1269.428894:2.623008 BCX321:1277.850062:0.350006 BCX322:1278.400078:0.350006 BCX323:1278.950084:0.350006 BCX324:1279.5001:0.350006
 BYKIK1:1284.348282:1.0601 BYKIK2:1285.566734:1.0601 BCX351:1305.363065:0.350003 BCX352:1305.913073:0.350003 BCX353:1306.463076:0.350003
 BCX354:1307.013084:0.350003 BX35:1312.245847:2.623008 BX36:1341.051216:2.623008 BCX361:1348.327304:0.350003 BCX362:1348.877312:0.350003
 BCX363:1349.427315:0.350003 BCX364:1349.977323:0.350003 BCXCBX11:1548.521004:0.368 BCXCBX12:1549.751354:0.368 BCXCBX13:1550.287117:0.368
 BCXCBX14:1551.517467:0.368 BCXCBX21:1580.622344:0.368 BCXCBX22:1581.852694:0.368 BCXCBX23:1582.388457:0.368 BCXCBX24:1583.618807:0.368
 BCXHS1:1608.7506:0.363601 BCXHS2:1609.7076:0.363601 BCXHS3:1610.6436:0.363601 BCXHS4:1611.6006:0.363601 BYDSH:1719.755747:0.5
 BYD1:1720.571623:1.45203 BYD2:1722.271599:1.452031 BYD3:1723.971576:1.45203`);
read('HXR','RCollimator',`CXQ6:1187.97666:0.06 CEDL1:1257.721957:0.08 CYBX32:1268.558894:0.06 CXQT22:1310.754927:0.06 CEDL3:1329.344279:0.08
 CYBX36:1340.181216:0.06`);
read('HXR','Instrument',`DCHIRPV:1361.10092:2 DCHIRPH:1364.441057:2 DUMPFACE:1749.330635 BTMDUMP:1750.883083`);
read('HXR','Crab_Cavity',`TCX01:1713.369393:1 TCX02:1714.742393:1`);
read('SXR','SBend',`BRCUSDC1:1043.791576:0.2691 BKRCUS:1044.412838:1.0601 BRCUSDC2:1045.8251:0.2691 BLRCUS:1061.619844:1.000014 BYCUS1:1110.488299:0.2691
 BYCUS2:1113.851299:0.2691 BRCUS1:1161.988845:1.000003 BCX31B1:1230.405888:0.350014 BCX31B2:1230.955925:0.350014 BCX31B3:1231.505939:0.350013
 BCX31B4:1232.055975:0.350014 BX31B:1232.905989:2.656038 BYKIK1S:1294.673177:1.0601 BYKIK2S:1295.851777:1.0601 BX32B:1334.906142:2.656039
 BCX32B1:1339.157081:0.350013 BCX32B2:1339.707118:0.350013 BCX32B3:1340.257131:0.350014 BCX32B4:1340.807168:0.350013 BY1B:1355.273621:1.025
 BY2B:1372.201423:1.025 BCXXL1:1492.620408:0.364 BCXXL2:1493.666408:0.364 BCXXL3:1494.186408:0.364 BCXXL4:1495.232408:0.364
 BCXSS1:1632.73882:0.363601 BCXSS2:1633.93182:0.363601 BCXSS3:1634.45182:0.363601 BCXSS4:1635.64482:0.363601 BYDSS:1719.767458:0.5
 BYD1B:1720.583335:1.45203 BYD2B:1722.283311:1.45203 BYD3B:1723.983287:1.452031`);
read('SXR','Monitor',`BPMCUS:1050.66854 BPMCUS1:1092.746941 BPMCUS2:1098.143168 BPMCUS3:1101.52331 BPMCUS4:1109.101349
 BPMCUS5:1112.100949 BPMCUS7:1115.507349 BPMCUS8:1122.042161 BPMCUS9:1126.538349 BPMCUS10:1131.935575
 RFBBP33:1172.961213 BPMBP34:1182.990593 BPMDBL1:1210.021273 BPMDBL2:1212.201273 BPMDL11:1226.280073
 BPMDL12:1238.376727 BPMDL13:1252.577117 BPMDL14:1264.530327 BPMDL15:1277.280327 BPMDL16:1291.125824
 BPMDL17:1301.906154 YAGDL18:1314.272027 YAGDL18_OTR:1314.272027 BPMDL18:1315.530327 BPMDL19:1328.280327
 BPMDL20:1338.203681 BPMDL21:1349.637781 BPMDL22:1351.953781 BPMVB1B:1361.846592 BPMVB2B:1364.250022
 BPMVB3B:1366.653453 BPMVM3B:1374.956883 BPMVM4B:1376.917803 BPMEM1B:1386.110298 BPMEM2B:1390.571218
 BPMEM3B:1403.032138 BPMEM4B:1407.493058 RFBEM4B:1407.746458 BPME31B:1418.539395 BPME32B:1436.171148
 RFBE32B:1436.425148 BPME33B:1453.802901 BPME34B:1471.434655 RFBE34B:1471.688655 BPME35B:1489.066408
 BPME36B:1506.698161 RFBE36B:1506.952161 BPMUM1B:1522.994498 BPMUM2B:1528.205418 BPMUM3B:1536.666338
 BPMUM4B:1541.127258 RFBSX14:1546.472128:0.05 RFBSX15:1551.972128:0.05 RFBSX16:1553.07862:0.05 BOD10:1636.437128
 BOD12:1645.607128 RFBSX51:1703.73662:0.05 BPMUE1B:1709.589224 BPMUE2B:1717.382741 BPMQDB:1737.68354
 BPMDDB:1746.459997 OTRDMPB:1746.613712 RFBDDB:1746.834492`);
read('SXR','Quadrupole',`QCUS1:1092.019858:0.263 QCUS2:1097.416534:0.263 QCUS3:1101.91321:0.263 QCUS4:1109.047949:0.1068 QCUS5:1112.047549:0.1068
 QCUS6:1112.454349:0.1068 QCUS7:1115.453949:0.1068 QCUS8:1122.432488:0.263 QCUS9:1126.929164:0.263 QCUS10:1132.325839:0.263
 QBP33:1172.377013:0.1244 QBP34:1182.406393:0.1244 QDBL1:1209.967873:0.1068 QDBL2:1212.147873:0.1068 QDL11:1225.821773:0.263
 QDL12:1238.572027:0.263 QDL13:1251.322027:0.263 QDL14:1264.072027:0.263 QDL15:1276.822027:0.263 QDL16:1289.572027:0.263
 QDL17:1302.322027:0.263 QDL18:1315.072027:0.263 QDL19:1327.822027:0.263 QDL20:1338.150281:0.1068 QDL21:1349.584381:0.1068
 QDL22:1351.900381:0.1068 QVB1B:1361.793192:0.1068 QVB2B:1364.196622:0.1068 QVB3B:1366.600053:0.1068 QVM3B:1374.796883:0.32
 QVM4B:1376.757803:0.32 QEM1B:1386.056898:0.1068 QEM2B:1390.517818:0.1068 QEM3B:1402.978738:0.1068 QEM3VB:1403.965437:0.108
 QEM4B:1407.439658:0.1068 QE31B:1418.485395:0.108 QFXL1:1423.685679:0.1068 QE32B:1436.117148:0.108 QE33B:1453.748901:0.108
 QE34B:1471.380655:0.108 QE35B:1489.012408:0.108 QFXL2:1500.410008:0.1068 QE36B:1506.644161:0.108 QUM1B:1522.941098:0.1068
 QUM2B:1528.152018:0.1068 QUM3B:1536.612938:0.1068 QUM4B:1541.073858:0.1068 QSXH16:1552.93162:0.084 QUE1B:1708.882175:0.263
 QUE2B:1716.672604:0.263 QDMP1B:1736.951477:0.43 QDMP2B:1738.001477:0.43`);
read('SXR','RCollimator',`CXBP34:1181.346393:0.06 CYBDL:1211.129333:0.06 CEDL13:1252.095027:0.06 CYDL16:1290.645027:0.06 CEDL17:1303.095027:0.06`);
read('SXR','Sextupole',`SDL1:1251.122027:0.1 SDL2:1276.622027:0.1`);
read('SXR','ECollimator',`PCTDKIK1S:1308.645792:0.8128 PCTDKIK2S:1309.725289:0.8128 PCTDKIK3S:1310.804786:0.8128 PCTDKIK4S:1311.884283:0.8128 PCMUONB:1549.584298:1.1684
 PCTCXB:1713.099988 PCPM0B:1718.028303:0.076 PCPM1LB:1726.012999:0.076 PCPM2LB:1736.466237:0.076 PCEBDB:1746.689677`);
read('SXR','Taylor',`UMXL1H:1419.961324:3.33 WIGXLH:1424.306324:2.38 UMXL3H:1496.863408:3.33 UMXL4H:1500.733408:3.33`);
read('SXR','Crab_Cavity',`TCX01B:1713.816128:1.5`);
read('SXR','Instrument',`DUMPFACEB:1749.342347 BTMDUMPB:1750.894795`);

// The Twiss integrator subdivides the same physical copper structure. Merge
// those pieces. For LI21-30 retain missing stations, short tubes and idle RF.
const rf=[];
function cavity(name,a,L,Ein,Eout){
 rf.push(record('common',name,'Lcavity',a,L,{Ein,Eout,frequency:name==='L1X'?11424:2856}));
}
cavity('L0A',1.459,3.095244,6,64);
cavity('L0B',5.3031976,3.095244,64,135);
cavity('K21_1B',20.3332179,2.8692,135,177.238687);
cavity('K21_1C',23.3773179,2.8692,177.238687,207.1059491);
cavity('K21_1D',26.4214179,3.0441,207.1059491,238.7938524);
cavity('L1X',29.7588869,.5948,238.7938524,220);
const absent=new Set('25_1C 25_2D 25_3D 27_6D 28_1D 28_4D 28_5D 28_7D 29_1D 29_4D 29_5D 30_8D'.split(' '));
const sectorStart=n=>n<25?118.9206743+(n-22)*101.6:423.7346601+(n-25)*101.6;
const scaled2=4780/(110+Math.SQRT2),scaled3=3000/(58+3*Math.SQRT2);
let energy=220;
for(let n=21;n<=30;n++){
 const base=sectorStart(n);
 for(let j=1;j<=8;j++)for(const [k,c]of [...'ABCD'].entries()){
  const id=n+'_'+j+c;
  if(n===21&&(j<3||id==='21_3A')||n===24&&j>6||absent.has(id))continue;
  const L=['29_7D','30_6D','30_7D'].includes(id)?2.8692:['30_1D','30_3D','30_4D','30_5D'].includes(id)?2.1694:3.0441;
  const gain=n<=24?scaled2:n<=26?scaled3:0;
  const next=energy+gain*(['21_3B','25_1D','25_2C','25_3C'].includes(id)?Math.SQRT2:1);
  cavity('K'+id,base+(j-1)*12.3444+k*3.0441,L,energy,next);energy=next;
 }
 for(let j=2;j<=(n===24?6:n===30?8:9);j++){
  const name=n+''+j+'01';
  let s=base+(j-1)*12.3444-.0804;
  if(j===9)s+=n>=25&&n<29?.2406:.3191;
  if(n===21&&j<4)s=j===2?30.7320969:43.1818693;
  if(n===30&&j>=6)s=[993.1746601,1005.53466,1017.86466][j-6];
  record('common','Q'+name,'Quadrupole',s-.0534,.1068);
  record('common','BPM'+name,'Monitor',s,0);
 }
}
// Nominal 8 GeV optics. The reference's initial energy of 6 MeV describes
// the gun exit. A cathode-to-gun animation must supply its own acceleration.
export function referenceEnergy(s){
 let lo=0,hi=rf.length;
 while(lo<hi){const j=(lo+hi)>>1;if(rf[j].b<s)lo=j+1;else hi=j;}
 const d=rf[lo];return d?d.Ein+(d.Eout-d.Ein)*Math.max(0,(s-d.a)/d.L):8000;
}
export const undulators={HXR:[],SXR:[]},cells={HXR:[],SXR:[]};
for(const H of [true,false]){
 const branch=H?'HXR':'SXR',start=H?13:17,pitch=H?4.01266666666667:4.4;
 for(let cell=start;cell<=47;cell++){
  const a=limits[branch].cell+pitch*(cell-start),cb=H&&(cell===13||cell===21);
  const service=cb?'CBXFEL':cell===(H?28:35)?branch+'SS':null;
  const place=(prefix,type,offset,L,extra={})=>record(branch,prefix+cell,type,a+offset-L/2,L,{cell,...extra});
  const qShift=cell===13?.133428:cell===21?.133435:0;
  const q=place(H?'QHXH':'QSXH','Quadrupole',H?3.557+qShift:4.03,.084);
  const bpm=place(H?'RFBHX':'RFBSX','Monitor',H?3.687+qShift-(cb?.000176:0):4.16,.05);
  let undulator=null,phase=null;
  if(!service){
   const period=H?.026:.056,periods=H?129:60;
   undulator=place(H?'UMAHXH':'UMASXH','Taylor',H?1.727:1.83,period*periods,{period,periods,polarization:H?'vertical':'horizontal'});
   undulators[branch].push(undulator);
   if(cell!==47)phase=place(H?'PSHXH':'PSSXH','Taylor',H?3.8145:3.724004,H?.0495:.1073);
  }
  cells[branch].push({branch,cell,a,b:a+pitch,s:a+pitch/2,L:pitch,service,q,bpm,undulator,phase});
 }
}
const byS=(a,b)=>a.s-b.s;
for(const arr of Object.values(groups))arr.sort(byS);
export const allDevices=Object.values(groups).flat();
const lookup=Object.fromEntries(Object.entries(groups).map(([b,arr])=>[b,new Map(arr.map(d=>[d.name,d]))]));
export function station(name,branch='HXR'){
 return lookup.common.get(name)||lookup[branch]?.get(name)||lookup.HXR.get(name)||lookup.SXR.get(name);
}
const hardwareGroups={shared:groups.common,splitter:[],hard:[],soft:[],hardDump:[],softDump:[]};
for(const branch of ['HXR','SXR'])for(const d of groups[branch]){
 const area=branch==='HXR'?'hard':'soft';
 const key=d.s<=limits.separatorEnd?'splitter':d.s>=limits[branch].exit?area+'Dump':area;
 hardwareGroups[key].push(d);
}
hardwareGroups.splitter.sort(byS);
export const hardware=hardwareGroups;
const rolls=new Map();
function deflect(name,angle,roll=0){
 const d=station(name);if(!d)throw new Error('Unknown SLAC magnet '+name);
 d.angle=angle;d.roll=roll;
}
for(const d of allDevices)if(d.kind==='SBend'){d.angle=0;d.roll=0;}
function chicane(prefix,angle){[1,-1,-1,1].forEach((m,k)=>deflect(prefix+(k+1),angle*m));}
chicane('BXH',-.131709391614);chicane('BX1',-.093575352547);chicane('BX2',-.036971323962);
for(const id of ['BX01','BX02'])deflect(id,-gunAngle/2);
const roll=-.673868825333;
deflect('BKRCUS',-.00087326308078,pi/2+roll);
deflect('BLRCUS',.00911077773379,roll);
deflect('BYCUS1',.0004,pi/2);deflect('BYCUS2',-.0004,pi/2);
deflect('BRCUS1',-.00911077773379-.0000417540592574,-.769423721099);
// Two small SLAC coordinate patches keep downstream magnet rolls consistent.
rolls.set('BLRCUS',-.0000249098811997);rolls.set('BRCUS1',.0000209318005136);
const pitch=(-.00476+Math.asin(583/(6372508.025+77.64368)))/2;
for(const suffix of ['','B']){
 for(const n of [1,2])deflect('BY'+n+suffix,pitch,pi/2);
 deflect(suffix?'BYDSS':'BYDSH',.0006,pi/2);
 for(const n of [1,2,3])deflect('BYD'+n+suffix,.02240073511,pi/2);
}
for(const [id,k]of [['BX31',1],['BX32',1],['BX35',-1],['BX36',-1]])deflect(id,k*.499999821952*rad);
deflect('BX31B',-.018633330237);deflect('BX32B',.018633330237);
for(const [name,B]of [['BCX32',2.3628*Math.SQRT2],['BCX35',2.3628],['BCX36',2.3628],['BCX31B',5.045],['BCX32B',5.045]]){
 chicane(name,Math.asin(.35*B*1.15/4*299792458/1e10));
}
// Exact circular propagation in the local bending plane. Positive Bmad
// angle bends toward -X. A pi/2 reference tilt bends the ray toward -Y.
function sweep(frame,length,angle=0,roll=0){
 const {p,t,up,lateral}=frame;
 if(!angle)return {p:add(p,scale(t,length)),t,up,lateral};
 const co=Math.cos(roll),si=Math.sin(roll),normal=blend(lateral,co,up,-si);
 const c=Math.cos(angle),s=Math.sin(angle),a=angle/2;
 const shift=blend(t,length*s/angle,normal,length*2*Math.sin(a)**2/angle);
 const change=blend(t,-s,normal,c-1);
 return {p:add(p,shift),t:blend(t,c,normal,s),up:add(up,scale(change,-si)),lateral:add(lateral,scale(change,co))};
}
function rolled(frame,r){
 const {up,lateral}=frame,c=Math.cos(r),s=Math.sin(r);
 return {...frame,up:blend(up,c,lateral,s),lateral:blend(lateral,c,up,-s)};
}
const startFrame={p:[0,0,0],t:[Math.cos(gunAngle),0,Math.sin(gunAngle)],up:[0,1,0],lateral:[-Math.sin(gunAngle),0,Math.cos(gunAngle)]};
function route(branch,C,prev=null){
 const devices=groups[branch],bends=devices.filter(d=>d.angle),segments=[];
 let current=prev?prev.frame(prev.C):startFrame,u=prev?prev.C:0;
 const emit=(s,d=null)=>{
  if(s<u-1e-7)throw new Error('Overlapping bends at '+s);
  if(s<=u)return;
  const length=s-u,angle=d?.angle||0,roll=d?.roll||0;
  segments.push({s:u,start:current,k:angle/length,roll});
  current=sweep(current,length,angle,roll);u=s;
 };
 for(const d of bends){
  emit(d.a);
  if(d.name==='BRCUS1')current=rolled(current,rolls.get(d.name));
  emit(d.b,d);
  if(d.name==='BLRCUS')current=rolled(current,rolls.get(d.name));
 }
 emit(C);
 function frame(s){
  if(prev&&s<=prev.C)return prev.frame(s);
  if(s>=C)return sweep(current,s-C);
  let lo=0,hi=segments.length;
  while(lo+1<hi){const j=(lo+hi)>>1;if(segments[j].s<=s)lo=j;else hi=j;}
  const a=segments[lo],ds=s-a.s;return sweep(a.start,ds,ds*a.k,a.roll);
 }
 return {branch,C,frame,at:s=>frame(s).p,dir:s=>frame(s).t,bends:prev?[...prev.bends,...bends]:bends,
  devices:prev?[...prev.devices,...devices]:devices};
}
export const cu=route('common',split),hxr=route('HXR',limits.HXR.end,cu),sxr=route('SXR',limits.SXR.end,cu);
export const devicesOn=path=>path.devices;
export function basis(path,s){const {t,up,lateral}=path.frame(s);return {forward:t,up,lateral};}
export function vectorToWorld(path,s,[x,y,z]){
 const {t,up,lateral}=path.frame(s);return add(blend(t,x,up,y),scale(lateral,z));
}
export const localToWorld=(path,s,p)=>add(path.at(s),vectorToWorld(path,s,p));
export function worldToLocal(path,s,p){
 const {t,up,lateral,p:o}=path.frame(s),d=sub(p,o);return [dot(d,t),dot(d,up),dot(d,lateral)];
}
export function photonLine(path){
 const x=undulators[path.branch].at(-1).b,origin=path.stationToArc?.(x)??x,start=path.frame(origin);
 const frame=d=>sweep(start,d);
 return {origin,frame,at:d=>frame(d).p,dir:()=>start.t};
}
// UND.bmad, sethxrss=1. Map fixed longitudinal SASE stations to the longer
// trajectory; actual magnetic housings and the photon line stay in place.
function hardSeedBypass(){
 const theta=.00302786616797,magnets=[1,2,3,4].map(n=>station('BCXHS'+n));
 const a=magnets[0].a,last=magnets.at(-1).b,crystalS=(a+last)/2,parts=[];
 let x=a,u=a,alpha=0,start=hxr.frame(a);
 function append(y,beta){
  if(y<=x)return;
  const k=(Math.sin(beta)-Math.sin(alpha))/(y-x);
  const length=k?(beta-alpha)/k:(y-x)/Math.cos(alpha);
  parts.push({x,y,u,end:u+length,alpha,k,start});
  start=sweep(start,length,beta-alpha);alpha=beta;x=y;u+=length;
 }
 magnets.forEach((m,i)=>{append(m.a,alpha);append(m.b,[theta,0,-theta,0][i]);});
 const delay=u-last,b=u;
 function stationToArc(s){
  if(s<=a)return s;if(s>=last)return s+delay;
  const p=parts.find(t=>s<=t.y),d=s-p.x;
  return p.u+(p.k?(Math.asin(Math.sin(p.alpha)+p.k*d)-p.alpha)/p.k:d/Math.cos(p.alpha));
 }
 function frame(s){
  if(s<=a)return hxr.frame(s);if(s>=b)return hxr.frame(s-delay);
  const p=parts.find(t=>s<=t.end),d=s-p.u;
  return sweep(p.start,d,p.k*d);
 }
 const centre=stationToArc(crystalS),crystal=hxr.at(crystalS),offset=worldToLocal(hxr,crystalS,frame(centre).p)[2];
 return {a,b,centre,crystal,offset,delay,delayFs:delay*1e15/299792458,stationToArc,
  branch:'HXR',C:hxr.C+delay,at:s=>frame(s).p,dir:s=>frame(s).t,frame,devices:hxr.devices};
}
export const seededHxr=hardSeedBypass();

