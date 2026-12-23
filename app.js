(()=>{'use strict';
const $=id=>document.getElementById(id), STORE='skytrim_single_aircraft_v2', LB=2.2046226218, CM=2.54;
let aircraft=read(STORE,null), unit='lb', lengthUnit='in', snapshot=null;
function read(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
function persist(){localStorage.setItem(STORE,JSON.stringify(aircraft))}
function num(id){const n=Number($(id).value);return Number.isFinite(n)?n:0}
function val(id){return $(id).value.trim()}
function fmt(n,d=1){return Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:d}):'—'}
function wLabel(){return unit==='lb'?'lb':'kg'} function aLabel(){return lengthUnit==='in'?'in':'cm'}
function dispWeight(lb){return fmt(unit==='lb'?lb:lb/LB,1)} function dispArm(i){return fmt(lengthUnit==='in'?i:i*CM,2)} function dispMoment(m){return fmt(m*(unit==='kg'?1/LB:1)*(lengthUnit==='cm'?CM:1),1)}
function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600)}
function showSetup(){ $('setupView').hidden=false; $('calcView').hidden=false; }
function showCalc(){ $('calcView').hidden=false; if(aircraft){$('payloadRemovable').value=String(unit==='lb'?aircraft.removable:aircraft.removable/LB);calculate();}}
function setupLabels(){const wu=$('profileWeightUnit').value,lu=$('profileLengthUnit').value;unit=wu;lengthUnit=lu;$('bewUnitLabel').textContent=wu;$('armUnitLabel').textContent=lu;const tableArmLabel=$('tableArmUnitLabel');if(tableArmLabel)tableArmLabel.textContent=lu;document.querySelectorAll('.profileWeightUnitLabel').forEach(e=>e.textContent=wu);document.querySelectorAll('.profileLengthUnitLabel').forEach(e=>e.textContent=lu);document.querySelectorAll('.personUnitLabel').forEach(e=>e.textContent=wu);if(aircraft)calculate()}
function loadSetupForm(){if(!aircraft)return;const wu=aircraft.profileWeightUnit||'lb',lu=aircraft.profileLengthUnit||'in';$('model').value=aircraft.model;$('profileWeightUnit').value=wu;$('profileLengthUnit').value=lu;$('bew').value=wu==='kg'?aircraft.bew/LB:aircraft.bew;$('bewArm').value=lu==='cm'?aircraft.bewArm*CM:aircraft.bewArm;$('removable').value=wu==='kg'?aircraft.removable/LB:aircraft.removable;$('remArm').value=lu==='cm'?aircraft.remArm*CM:aircraft.remArm;$('cgForwardInput').value=aircraft.cgForward==null?'':(lu==='cm'?Number(aircraft.cgForward)*CM:aircraft.cgForward);$('cgAftInput').value=aircraft.cgAft==null?'':(lu==='cm'?Number(aircraft.cgAft)*CM:aircraft.cgAft);setupLabels()}
function submitSetup(e,quiet=false){if(e&&e.preventDefault)e.preventDefault();const wu=$('profileWeightUnit').value,lu=$('profileLengthUnit').value;const bewRaw=num('bew'),armRaw=num('bewArm'),remRaw=num('removable'),remArmRaw=num('remArm');if(bewRaw<=0){toast('Enter a valid basic empty weight.');return}if(!val('bewArm')||!val('remArm')){toast('Enter basic empty weight arm and removable equipment arm.');return}const w=n=>wu==='kg'?n*LB:n,a=n=>lu==='cm'?n/CM:n;aircraft={model:$('model').value,profileWeightUnit:wu,profileLengthUnit:lu,bew:w(bewRaw),bewArm:a(armRaw),removable:w(remRaw),remArm:a(remArmRaw),frontArm:37,rearArm:73,baggageArm:95,fuelArm:48,mtow:0,cgForward:val('cgForwardInput')===''?'':a(num('cgForwardInput')),cgAft:val('cgAftInput')===''?'':a(num('cgAftInput')),pohRef:'Verify aircraft-specific data against POH/AFM',removableDisplay:remRaw};persist();showCalc();if(!quiet)toast('Aircraft details saved on this device.') }
function pounds(id,sourceUnit){const n=num(id);return sourceUnit==='kg'?n*LB:n}
function fuelLb(){const n=num('fuel'),u=$('fuelUnit').value;return u==='litres'?n*.72*LB:u==='kg'?n*LB:n*6}
function calculate(){if(!aircraft)return;const p=aircraft;const entries=[['Basic empty weight',p.bew,p.bewArm],['Removable equipment',pounds('payloadRemovable',unit),p.remArm],['Pilot',pounds('front1',unit),p.frontArm],['Co-pilot',pounds('front2',unit),p.frontArm],['Rear passengers',pounds('rearPassenger',unit),p.rearArm],['Baggage area',pounds('baggage',unit),p.baggageArm],['Usable fuel',fuelLb(),p.fuelArm]];const rows=entries.map(([name,w,a])=>({name,w,a,m:w*a})),totalW=rows.reduce((s,r)=>s+r.w,0),totalM=rows.reduce((s,r)=>s+r.m,0),cg=totalW?totalM/totalW:NaN,payload=rows.slice(1).reduce((s,r)=>s+r.w,0);
$('totalWeight').textContent=dispWeight(totalW)+' '+wLabel();$('cgMain').textContent=Number.isFinite(cg)?dispArm(cg)+' '+aLabel():'—';$('totalMoment').textContent=dispMoment(totalM);$('cgUnitLabel').textContent=aLabel();$('armUnitLabel').textContent=aLabel();const tableArmLabel=$('tableArmUnitLabel');if(tableArmLabel)tableArmLabel.textContent=aLabel();/* useful load metric removed */$('tableBody').innerHTML=rows.map(r=>'<tr><td>'+r.name+'</td><td>'+dispWeight(r.w)+'</td><td>'+dispArm(r.a)+'</td><td>'+dispMoment(r.m)+'</td></tr>').join('');$('tableFoot').innerHTML='<tr><td>TOTAL / LOADED CG</td><td>'+dispWeight(totalW)+'</td><td>'+(Number.isFinite(cg)?dispArm(cg):'—')+'</td><td>'+dispMoment(totalM)+'</td></tr>';
document.querySelectorAll('.unitLabel').forEach(e=>e.textContent=wLabel());document.querySelectorAll('.personUnitLabel').forEach(e=>e.textContent=unit);$('baggageUnitLabel').textContent=wLabel();$('fuelUnitLabel').textContent=$('fuelUnit').value==='litres'?'L':$('fuelUnit').value==='kg'?'kg':'US gal';$('fuelHint').textContent=$('fuelUnit').value==='litres'?'Litres × 0.72 = fuel weight in kg, then converted to lb.':$('fuelUnit').value==='kg'?'Fuel mass in kg; converted to lb.':'US gallons × 6 lb/gal.';
const marker=$('cgMarker'),f=p.cgForward===''||p.cgForward==null?NaN:Number(p.cgForward),a=p.cgAft===''||p.cgAft==null?NaN:Number(p.cgAft),limitsValid=Number.isFinite(f)&&Number.isFinite(a)&&a>f,scaleMin=limitsValid?f:30,scaleMax=limitsValid?a:50;$('cgMin').textContent=dispArm(scaleMin)+' '+aLabel();$('cgMax').textContent=dispArm(scaleMax)+' '+aLabel();$('cgStatusText').className='cg-status-text';if(Number.isFinite(cg)){marker.style.left=Math.max(0,Math.min(100,(cg-scaleMin)/(scaleMax-scaleMin)*100))+'%';$('cgBand').style.left=limitsValid?'0%':'25%';$('cgBand').style.width=limitsValid?'100%':'50%';if(limitsValid){const within=cg>=f&&cg<=a;$('cgStatus').className='state-pill '+(within?'good':'bad');$('cgStatus').textContent=within?'CG WITHIN LIMITS':'CG OUTSIDE LIMITS';$('cgStatusText').textContent=within?'Calculated CG is within the entered forward and aft limits.':'Calculated CG is outside the entered limits. Do not dispatch until corrected and verified.';$('cgStatusText').style.color=within?'#8ce4bb':'#ffadb5'}else{$('cgStatus').className='state-pill neutral';$('cgStatus').textContent='CALCULATED CG';$('cgStatusText').textContent='Marker shows calculated CG on a reference scale. Enter aircraft-specific limits from the POH/AFM to verify dispatch eligibility.';$('cgStatusText').style.color='#b8c7d9'}}else{marker.style.left='50%';$('cgStatus').className='state-pill neutral';$('cgStatus').textContent='AWAITING LOAD';$('cgStatusText').textContent='Enter loading values to display the calculated CG.';$('cgStatusText').style.color='#b8c7d9'}snapshot={p:{...p},rows,totalW,totalM,cg};updateDispatcherResults()}
function resetPayload(){['front1','front2','rearPassenger','baggage','fuel'].forEach(id=>$(id).value='');$('payloadRemovable').value=String(aircraft?(unit==='lb'?aircraft.removable:aircraft.removable/LB):0);calculate()}
function tableTSV(){if(!snapshot)return '';return [['ITEM','WEIGHT ('+wLabel()+')','ARM ('+aLabel()+')','MOMENT ('+wLabel()+'·'+aLabel()+')'],...snapshot.rows.map(r=>[r.name,dispWeight(r.w),dispArm(r.a),dispMoment(r.m)]),['TOTAL / LOADED CG',dispWeight(snapshot.totalW),Number.isFinite(snapshot.cg)?dispArm(snapshot.cg):'—',dispMoment(snapshot.totalM)]].map(r=>r.join('\t')).join('\n')}
async function copyTable(){const t=tableTSV();if(!t)return;try{await navigator.clipboard.writeText(t);toast('Calculation table copied.')}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();toast('Calculation table copied.')}}
function printSheet(){if(!aircraft){toast('Enter aircraft details first.');return}window.print()}
function switchMainSection(section){
 const load=section==='load',dispatch=section==='dispatch';
 $('loadTrimSection').hidden=!load;$('flightDispatchView').hidden=!dispatch;
 $('loadTrimTab').classList.toggle('active',load);$('flightDispatchTab').classList.toggle('active',dispatch);
 $('loadTrimTab').setAttribute('aria-pressed',String(load));$('flightDispatchTab').setAttribute('aria-pressed',String(dispatch));
 if(dispatch)updateDispatcherResults();
}
function readWeatherInputs(){
 const elevationText=val('cloudElevation'),qnhText=val('qnh'),oatText=val('cloudOat'),dewText=val('cloudDew');
 let pressureAltitude=null,densityAltitude=null,cloudBaseMsl=null,oatC=null;
 const elevation=Number(elevationText),qnhRaw=Number(qnhText),qnhUnit=$('qnhUnit').value,qnh=qnhUnit==='inhg'?qnhRaw*33.8638866667:qnhRaw;
 if(elevationText!==''&&qnhText!==''&&Number.isFinite(elevation)&&Number.isFinite(qnh)&&elevation>=0&&qnh>=800&&qnh<=1100){
  pressureAltitude=elevation+(1013-qnh)*30;
  if(oatText!==''&&Number.isFinite(Number(oatText))){
   const oat=Number(oatText);oatC=$('cloudTempUnit').value==='F'?(oat-32)/1.8:oat;
   const isaC=15-(1.98*(pressureAltitude/1000));
   densityAltitude=pressureAltitude+120*(oatC-isaC);
  }
 }
 if(elevationText!==''&&Number.isFinite(elevation)&&elevation>=0&&oatText!==''&&dewText!==''&&Number.isFinite(Number(oatText))&&Number.isFinite(Number(dewText))){
  const oat=Number(oatText),dew=Number(dewText),oatInC=$('cloudTempUnit').value==='F'?(oat-32)/1.8:oat,dewInC=$('cloudTempUnit').value==='F'?(dew-32)/1.8:dew;
  if(oatInC>=dewInC)cloudBaseMsl=elevation+((oatInC-dewInC)*400);
 }
 return {elevation,qnh,pressureAltitude,densityAltitude,cloudBaseMsl,oatC};
}
function readWindComponents(){
 const wdText=val('windDirection'),wsText=val('windSpeed'),rwyText=val('runwayHeading');
 if(!wdText||!wsText||!rwyText)return null;
 const wd=Number(wdText),ws=Number(wsText),rwy=Number(rwyText);
 if(!Number.isFinite(wd)||!Number.isFinite(ws)||!Number.isFinite(rwy)||wd<0||wd>360||rwy<0||rwy>360||ws<0)return null;
 const angle=((wd-rwy+540)%360)-180,rad=angle*Math.PI/180;
 return {headwind:ws*Math.cos(rad),crosswind:ws*Math.sin(rad)};
}
const DISPATCH_V_SPEEDS={
 'Cessna 172S':{vx:[62,67],vy:[74,72],vg:68,maxGross:2550},
 'Cessna 172R':{vx:[60,65],vy:[79,71],vg:65,maxGross:2450}
};
function speedResults(model,pressureAltitude,currentWeight){ /* retained for reference; V-speed rows are not displayed. */
 const data=DISPATCH_V_SPEEDS[model];
 if(!data)return null;
 const climbValid=Number.isFinite(pressureAltitude)&&pressureAltitude>=0&&pressureAltitude<=10000;
 const fraction=climbValid?pressureAltitude/10000:0;
 const weightValid=Number.isFinite(currentWeight)&&currentWeight>0;
 const overloaded=weightValid&&currentWeight>data.maxGross;
 const vg=weightValid?data.vg*Math.sqrt(currentWeight/data.maxGross):null;
 return {
  vx:climbValid?Math.round(data.vx[0]+(data.vx[1]-data.vx[0])*fraction):null,
  vy:climbValid?Math.round(data.vy[0]+(data.vy[1]-data.vy[0])*fraction):null,
  vg:weightValid&&!overloaded?Math.round(vg):null,
  vgOverloaded:overloaded,
  detail:'Vg estimate: '+data.vg+' × √('+fmt(currentWeight,1)+' / '+data.maxGross+') = '+(weightValid?Math.round(vg)+' KIAS':'—')+'. Reference Vg and max gross weight are model-specific POH values; verify against the applicable\'s current POH/AFM. This weight scaling is an estimate, not an approved substitute for published procedures.',
  climbDetail:'POH endpoints: sea level Vx '+data.vx[0]+' / Vy '+data.vy[0]+' KIAS; 10,000 ft Vx '+data.vx[1]+' / Vy '+data.vy[1]+' KIAS. Intermediate value linearly interpolated.'
 };
}
function windAdjustedGroundRoll(baseText,headwind){ /* retained for reference; no ground-roll chart inputs are displayed. */
 if(!baseText||!Number.isFinite(Number(baseText))||Number(baseText)<=0)return {value:'—',detail:'Enter the zero-wind ground roll from the matching approved POH chart.'};
 if(!Number.isFinite(headwind))return {value:'—',detail:'Enter wind direction, wind speed and runway heading.'};
 if(headwind< -10)return {value:'NOT APPLICABLE',detail:'Tailwind exceeds 10 kt; the POH tailwind correction note only covers up to 10 kt.'};
 let correction=0,description='';
 if(headwind>=0){correction=(headwind/9)*0.10;description=fmt(correction*100,1)+'% decrease using 10% per 9 kt headwind.'}
 else{correction=((Math.abs(headwind))/2)*0.10;description=fmt(correction*100,1)+'% increase using 10% per 2 kt tailwind (within the POH 10 kt note).'}
 const factor=headwind>=0?1-correction:1+correction;
 if(factor<=0)return {value:'NOT APPLICABLE',detail:'Wind correction is outside a usable range.'};
 return {value:Math.round(Number(baseText)*factor).toLocaleString('en-US')+' ft',detail:'Zero-wind POH ground roll '+fmt(Number(baseText),0)+' ft × '+fmt(factor,3)+' = '+Math.round(Number(baseText)*factor).toLocaleString('en-US')+' ft. '+description};
}
const PERFORMANCE_CHARTS={
  'Cessna 172R':{
    takeoff:{weights:[2450],tables:{2450:[
      [845,1510,910,1625,980,1745,1055,1875,1135,2015],
      [925,1660,1000,1790,1075,1925,1160,2070,1245,2220],
      [1015,1830,1095,1970,1185,2125,1275,2290,1365,2455],
      [1115,2020,1205,2185,1305,2360,1400,2540,1505,2730],
      [1230,2245,1330,2430,1435,2630,1545,2830,1655,3045],
      [1355,2500,1470,2715,1585,2945,1705,3175,1830,3430],
      [1500,2805,1625,3060,1750,3315,1880,3590,2020,3895],
      [1660,3170,1795,3470,1935,3770,2085,4105,2240,4485],
      [1840,3620,1995,3975,2150,4345,2315,4775,null,null]
    ]}},
    landing:{weights:[2450],tables:{2450:[
      [525,1250,540,1280,560,1310,580,1340,600,1370],
      [545,1280,560,1310,580,1345,600,1375,620,1405],
      [565,1310,585,1345,605,1375,625,1410,645,1440],
      [585,1345,605,1380,625,1415,650,1445,670,1480],
      [605,1380,630,1415,650,1450,670,1485,695,1520],
      [630,1415,650,1455,675,1490,700,1525,720,1560],
      [655,1455,675,1490,700,1530,725,1565,750,1605],
      [680,1495,705,1535,730,1570,755,1610,775,1650],
      [705,1535,730,1575,755,1615,780,1655,810,1695]
    ]}}
  },
  'Cessna 172S':{
    takeoff:{weights:[2200,2400,2550],tables:{
      2200:[
        [610,1055,655,1130,705,1205,760,1290,815,1380],
        [665,1145,720,1230,770,1315,830,1410,890,1505],
        [725,1250,785,1340,845,1435,905,1540,975,1650],
        [795,1365,860,1465,925,1570,995,1685,1065,1805],
        [870,1490,940,1605,1010,1725,1090,1855,1165,1975],
        [955,1635,1030,1765,1110,1900,1195,2035,1275,2175],
        [1050,1800,1130,1940,1220,2090,1310,2240,1400,2395],
        [1150,1985,1245,2145,1340,2305,1435,2475,1540,2650],
        [1270,2195,1370,2375,1475,2555,1580,2745,1695,2950]
      ],
      2400:[
        [745,1275,800,1370,860,1470,925,1570,995,1685],
        [810,1390,875,1495,940,1605,1010,1720,1085,1845],
        [885,1520,955,1635,1030,1760,1110,1890,1190,2030],
        [970,1665,1050,1795,1130,1930,1215,2080,1305,2230],
        [1065,1830,1150,1975,1240,2130,1335,2295,1430,2455],
        [1170,2015,1265,2180,1360,2355,1465,2530,1570,2715],
        [1285,2230,1390,2410,1500,2610,1610,2805,1725,3015],
        [1415,2470,1530,2685,1650,2900,1770,3125,1900,3370],
        [1560,2755,1690,3000,1815,3240,1950,3500,2095,3790]
      ],
      2550:[
        [860,1465,925,1575,995,1690,1070,1810,1150,1945],
        [940,1600,1010,1720,1090,1850,1170,1990,1260,2135],
        [1025,1755,1110,1890,1195,2035,1285,2190,1380,2355],
        [1125,1925,1215,2080,1310,2240,1410,2420,1515,2605],
        [1235,2120,1335,2295,1440,2480,1550,2685,1660,2880],
        [1355,2345,1465,2545,1585,2755,1705,2975,1825,3205],
        [1495,2605,1615,2830,1745,3075,1875,3320,2010,3585],
        [1645,2910,1785,3170,1920,3440,2065,3730,2215,4045],
        [1820,3265,1970,3575,2120,3880,2280,4225,2450,4615]
      ]
    }},
    landing:{weights:[2550],tables:{2550:[
      [545,1290,565,1320,585,1350,605,1380,625,1415],
      [565,1320,585,1350,605,1385,625,1420,650,1450],
      [585,1355,610,1385,630,1420,650,1455,670,1490],
      [610,1385,630,1425,655,1460,675,1495,695,1530],
      [630,1425,655,1460,675,1495,700,1535,725,1570],
      [655,1460,680,1500,705,1535,725,1575,750,1615],
      [680,1500,705,1540,730,1580,755,1620,780,1660],
      [705,1545,730,1585,760,1625,785,1665,810,1705],
      [735,1585,760,1630,790,1670,815,1715,840,1755]
    ]}}
  }
};
const PERF_ALTITUDES=[0,1000,2000,3000,4000,5000,6000,7000,8000],PERF_TEMPS=[0,10,20,30,40];
function interpolateChart(chart,altitude,temp,weight){
 const {weights,tables}=chart;
 if(altitude<0||altitude>8000||temp<0||temp>40||weight<weights[0]||weight>weights[weights.length-1])return null;
 const bracket=(axis,v)=>{let i=0;while(i<axis.length-2&&v>axis[i+1])i++;return [i,(v-axis[i])/(axis[i+1]-axis[i])]};
 const [ai,af]=bracket(PERF_ALTITUDES,altitude),[ti,tf]=bracket(PERF_TEMPS,temp);
 const atWeight=w=>{
  const rows=tables[w],read=(a,t,k)=>rows[a][t*2+k],lerp=(a,b,f)=>f===0?a:f===1?b:(a==null||b==null?null:a+(b-a)*f);
  const sample=k=>lerp(lerp(read(ai,ti,k),read(ai,ti+1,k),tf),lerp(read(ai+1,ti,k),read(ai+1,ti+1,k),tf),af);
  return [sample(0),sample(1)];
 };
 if(weights.length===1)return atWeight(weights[0]);
 const hi=weights.findIndex(w=>w>=weight),lo=Math.max(0,hi-1);
 if(hi<0)return null;if(weights[hi]===weight)return atWeight(weights[hi]);
 const a=atWeight(weights[lo]),b=atWeight(weights[hi]);if(!a||!b||a.some(v=>v==null)||b.some(v=>v==null))return null;
 const f=(weight-weights[lo])/(weights[hi]-weights[lo]);return a.map((v,i)=>v+(b[i]-v)*f);
}
function applyPohWind(distance,headwind){
 if(!Number.isFinite(headwind))return {distance,detail:'Zero-wind chart value; wind not entered.'};
 if(headwind< -10)return {distance:null,detail:'Tailwind exceeds the chart note limit of 10 kt.'};
 const factor=headwind>=0?1-headwind/90:1+Math.abs(headwind)/20;
 if(factor<=0)return {distance:null,detail:'Wind correction is outside the usable chart-note range.'};
 return {distance:distance*factor,detail:(headwind>=0?'10% decrease per 9 kt headwind':'10% increase per 2 kt tailwind')+'; factor '+fmt(factor,3)+'.'};
}
function updateDispatcherResults(){
 const weather=readWeatherInputs(),wind=readWindComponents();
 const model=aircraft&&aircraft.model?aircraft.model:$('model').value;
 const pohSpeeds=DISPATCH_V_SPEEDS[model];
 if($('pohVx'))$('pohVx').textContent=pohSpeeds?String(pohSpeeds.vx[0]):'—';
 if($('pohVy'))$('pohVy').textContent=pohSpeeds?String(pohSpeeds.vy[0]):'—';
 if($('pohVg'))$('pohVg').textContent=pohSpeeds?String(pohSpeeds.vg):'—';
 const hasWeight=snapshot&&Number.isFinite(snapshot.totalW)&&snapshot.totalW>0;
 const weight=hasWeight?snapshot.totalW:null;
 const tow=hasWeight?dispWeight(weight)+' '+wLabel():'Complete Load & Trim';
 const head=wind?wind.headwind:NaN,cross=wind?wind.crosswind:NaN;
 const headText=!wind?'—':Math.abs(head)<0.05?'0.0 kt':fmt(Math.abs(head),1)+' kt '+(head>0?'headwind':'tailwind');
 const crossText=!wind?'—':Math.abs(cross)<0.05?'0.0 kt':fmt(Math.abs(cross),1)+' kt · from '+(cross>0?'right':'left');
 const chart=PERFORMANCE_CHARTS[model],pa=weather.pressureAltitude,temp=weather.oatC;
 const conditionsReady=Number.isFinite(pa)&&Number.isFinite(temp);
 const chartPoint=(kind)=>{
  if(!chart||!chart[kind])return {value:'NOT IN PROVIDED CHARTS',detail:'No chart for this aircraft variant.'};
  if(!hasWeight)return {value:'—',detail:'Complete the Load & Trim calculation to provide the actual aircraft weight.'};
  if(!conditionsReady)return {value:'—',detail:'Enter field elevation, QNH and outside-air temperature to read the POH chart.'};
  if(pa<0||pa>8000||temp<0||temp>40)return {value:'OUTSIDE CHART RANGE',detail:'The supplied chart covers pressure altitude 0–8,000 ft and OAT 0–40°C only. No extrapolation is made.'};
  const chartReferenceWeight=Math.max(...chart[kind].weights);
  const chartMinimumWeight=Math.min(...chart[kind].weights);
  const fixedReferenceChart=chart[kind].weights.length===1;
  const c172sTakeoffBelowMinimum=kind==='takeoff'&&model==='Cessna 172S'&&weight<chartMinimumWeight;
  const c172sTakeoffAboveMaximum=kind==='takeoff'&&model==='Cessna 172S'&&weight>chartReferenceWeight;
  const useReferenceChart=(kind==='landing'||fixedReferenceChart)&&weight<=chartReferenceWeight;
  const interpolationWeight=c172sTakeoffBelowMinimum?chartMinimumWeight:weight;
  const result=(kind==='landing'||fixedReferenceChart)
   ?(useReferenceChart?interpolateChart(chart[kind],pa,temp,chartReferenceWeight):null)
   :interpolateChart(chart[kind],pa,temp,interpolationWeight);
  if(!result){
   const failure=c172sTakeoffAboveMaximum
    ?'Current C172S take-off weight '+fmt(weight,1)+' lb exceeds the highest published POH take-off chart weight of '+chartReferenceWeight+' lb. No extrapolation is made; take-off distance is unavailable.'
    :(kind==='landing'||fixedReferenceChart)&&weight>chartReferenceWeight
     ?'Current Load & Trim weight '+fmt(weight,1)+' lb exceeds the published '+(kind==='landing'?'landing':'take-off')+' chart reference / maximum weight of '+chartReferenceWeight+' lb. No distance result is provided.'
     :'The supplied chart does not cover this aircraft weight/condition; no cross-variant substitution or extrapolation is made.';
   return {value:'NOT IN PROVIDED CHARTS',detail:failure};
  }
  const corrected=result.map(d=>applyPohWind(d,wind?head:NaN));
  const weightNote=c172sTakeoffBelowMinimum
   ?'Conservative estimate — based on the next higher published POH weight of 2,200 lb. '
   :(kind==='landing'||fixedReferenceChart)
    ?'Conservative basis: published '+(kind==='landing'?'landing':'take-off')+' chart at '+chartReferenceWeight+' lb used for current Load & Trim weight '+fmt(weight,1)+' lb; no downward weight adjustment is applied. '
    :chart[kind].weights.length>1?'Weight interpolated between the supplied '+chart[kind].weights.join(', ')+' lb charts. ':'Published chart weight '+chart[kind].weights[0]+' lb. ';
  const altNote='Chart conditions: pressure altitude '+fmt(pa,0)+' ft and outside-air temperature '+fmt(temp,1)+'°C. Values are read by interpolating between the supplied altitude and temperature entries. ';
  const procedure=kind==='takeoff'?'Short-field take-off procedure: flaps 10°, full throttle before brake release. ':'Short-field landing procedure: full flaps, power idle and maximum braking. ';
  const windNote=corrected[0].detail;
  const chartRead='At these conditions, the chart gives '+fmt(result[0],0)+' ft ground roll and '+fmt(result[1],0)+' ft total distance over a 50 ft obstacle. ';
  const correctionNote='Wind adjustment: '+windNote+' Corrected results are '+fmt(corrected[0].distance,0)+' ft ground roll and '+fmt(corrected[1].distance,0)+' ft over 50 ft. ';
  return {ground:corrected[0].distance,total:corrected[1].distance,detail:procedure+'Assumed runway: paved, level and dry. '+weightNote+altNote+chartRead+correctionNote};
 };
 const takeoff=chartPoint('takeoff'),landing=chartPoint('landing');
 const distanceRows=(name,result)=>{
  if(result.ground!==undefined)return [
   [name+' · ground roll',result.ground==null?'NOT APPLICABLE':Math.round(result.ground).toLocaleString('en-US')+' ft',result.detail],
   [name+' · total over 50 ft',result.total==null?'NOT APPLICABLE':Math.round(result.total).toLocaleString('en-US')+' ft',result.detail]
  ];
  return [[name+' · ground roll','—',result.detail],[name+' · total over 50 ft','—',result.detail]];
 };
 const isaTemp=Number.isFinite(pa)?15-(1.98*(pa/1000)):null;
 const oatRaw=val('cloudOat'),dewRaw=val('cloudDew');
 const cloudOatC=oatRaw===''?NaN:($('cloudTempUnit').value==='F'?(Number(oatRaw)-32)/1.8:Number(oatRaw));
 const cloudDewC=dewRaw===''?NaN:($('cloudTempUnit').value==='F'?(Number(dewRaw)-32)/1.8:Number(dewRaw));
 const cloudBaseDetail=weather.cloudBaseMsl===null
  ?'Enter field elevation, outside-air temperature and dew point. The estimate uses field elevation + 400 × (temperature − dew point) in °C.'
  :'Estimate = field elevation '+fmt(weather.elevation,0)+' ft + 400 × ('+fmt(cloudOatC,1)+' − '+fmt(cloudDewC,1)+') °C = '+fmt(weather.cloudBaseMsl,0)+' ft MSL. This is an approximation, not a reported cloud ceiling.';
 const paDetail=pa===null
  ?'Enter field elevation and QNH. Pressure altitude = field elevation + (1013 − QNH in hPa) × 30 ft.'
  :'Pressure altitude = '+fmt(weather.elevation,0)+' + (1013 − '+fmt(weather.qnh,1)+') × 30 = '+fmt(pa,0)+' ft. QNH is converted to hPa first when entered in inHg.';
 const densityDetail=weather.densityAltitude===null
  ?'Enter field elevation, QNH and outside-air temperature. The worksheet estimates density altitude from pressure altitude and ISA temperature.'
  :'ISA temperature at '+fmt(pa,0)+' ft = 15 − (1.98 × '+fmt(pa/1000,2)+') = '+fmt(isaTemp,1)+'°C. Estimated density altitude = pressure altitude + 120 × (OAT − ISA temperature) = '+fmt(weather.densityAltitude,0)+' ft. This is a worksheet approximation.';
 const windDetail=wind
  ?'Wind/runway angle = wind direction '+val('windDirection')+'° − runway heading '+val('runwayHeading')+'°. Headwind and crosswind are resolved using the cosine and sine of that angle; positive headwind is shown as headwind.'
  :'Enter wind direction, wind speed and runway heading. The wind vector is resolved into headwind and crosswind components using the angle between wind direction and runway heading.';
 const rows=[
  ['Aircraft model',model||'—','Selected in Load & Trim. This selects the model-specific performance charts and speed references used in this results panel.'],
  ['Take-off weight',tow,'Calculated loaded weight: basic empty weight + removable equipment + pilot + co-pilot + rear passengers + baggage + usable fuel. The value is taken live from Load & Trim.'],
  ['Pressure altitude',pa===null?'—':Math.round(pa).toLocaleString('en-US')+' ft',paDetail],
  ['Density altitude',weather.densityAltitude===null?'—':Math.round(weather.densityAltitude).toLocaleString('en-US')+' ft',densityDetail],
  ['Estimated cloud base',weather.cloudBaseMsl===null?'—':Math.round(weather.cloudBaseMsl).toLocaleString('en-US')+' ft MSL',cloudBaseDetail],
  ['Headwind component',headText,windDetail],
  ['Crosswind component',crossText,windDetail],
  ...distanceRows('Take-off distance',takeoff),
  ...distanceRows('Landing distance',landing),
  ['Vx',pohSpeeds?String(pohSpeeds.vx[0])+' KIAS':'—',pohSpeeds?'Selected '+model+' reference Vx at sea level: '+pohSpeeds.vx[0]+' KIAS. Confirm the applicable POH speed schedule and operating conditions before use.':'No Vx reference is configured for this model.'],
  ['Vy',pohSpeeds?String(pohSpeeds.vy[0])+' KIAS':'—',pohSpeeds?'Selected '+model+' reference Vy at sea level: '+pohSpeeds.vy[0]+' KIAS. Confirm the applicable POH speed schedule and operating conditions before use.':'No Vy reference is configured for this model.'],
  ['Vg',pohSpeeds?String(pohSpeeds.vg)+' KIAS':'—',pohSpeeds?'Selected '+model+' reference glide speed (Vg): '+pohSpeeds.vg+' KIAS. Verify the aircraft-specific approved reference before flight.':'No Vg reference is configured for this model.']
 ];
 const escHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const tbody=$('dispatchResultsBody');
 if(tbody)tbody.innerHTML=rows.map(row=>'<tr><td>'+escHtml(row[0])+'</td><td>'+escHtml(row[1])+'</td><td><button type="button" class="dispatch-info-button" data-info-title="'+escHtml(row[0])+'" data-info-value="'+escHtml(row[1])+'" data-info-detail="'+escHtml(row[2])+'" aria-label="Explain '+escHtml(row[0])+'" title="Explain this result">i</button></td></tr>').join('');
}
const dispatchInfoModal=$('dispatchInfoModal');
function closeDispatchInfo(){if(dispatchInfoModal)dispatchInfoModal.hidden=true}
$('dispatchResultsBody').addEventListener('click',event=>{
 const button=event.target.closest('.dispatch-info-button');
 if(!button)return;
 $('dispatchInfoTitle').textContent=button.dataset.infoTitle||'Calculation details';
 $('dispatchInfoValue').textContent=button.dataset.infoValue||'—';
 $('dispatchInfoText').textContent=button.dataset.infoDetail||'No additional explanation is available.';
 dispatchInfoModal.hidden=false;
 $('dispatchInfoClose').focus();
});
$('dispatchInfoClose').addEventListener('click',closeDispatchInfo);
dispatchInfoModal.addEventListener('click',event=>{if(event.target===dispatchInfoModal)closeDispatchInfo()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&dispatchInfoModal&&!dispatchInfoModal.hidden)closeDispatchInfo()});
function calculateWeather(){updateDispatcherResults()}
$('loadTrimTab').onclick=()=>switchMainSection('load');
$('flightDispatchTab').onclick=()=>switchMainSection('dispatch');
['cloudOat','cloudDew','cloudElevation','qnh','windDirection','windSpeed','runwayHeading'].forEach(id=>$(id).addEventListener('input',updateDispatcherResults));
$('qnhUnit').onchange=()=>{const input=$('qnh'),next=$('qnhUnit').value,previous=next==='inhg'?'hpa':'inhg';if(input.value.trim()!==''){const value=Number(input.value);input.value=String(previous==='hpa'?value/33.8638866667:value*33.8638866667)}if(next==='inhg'){input.min='23.62';input.max='32.48';input.step='0.01';input.placeholder='e.g. 29.92'}else{input.min='800';input.max='1100';input.step='any';input.placeholder='e.g. 1013'}updateDispatcherResults()};
$('cloudTempUnit').onchange=updateDispatcherResults;
$('setupForm').onsubmit=submitSetup;$('profileWeightUnit').onchange=changeProfileWeightUnit;$('profileLengthUnit').onchange=changeProfileLengthUnit;['model','bew','bewArm','removable','remArm','cgForwardInput','cgAftInput'].forEach(id=>$(id).addEventListener('input',autoSaveSetup));$('model').addEventListener('change',()=>{autoSaveSetup();updateDispatcherResults()});$('fuelUnit').onchange=calculate;$('resetBtn').onclick=resetPayload;
/* Display unit toolbar removed; calculations display lb/in. */
['payloadRemovable','front1','front2','rearPassenger','baggage','fuel'].forEach(id=>$(id).addEventListener('input',calculate));document.querySelectorAll('input[type="number"]').forEach(el=>el.addEventListener('focus',()=>el.select()));
function convertInputs(ids,factor){ids.forEach(id=>{const el=$(id);if(el&&el.value.trim()!=='')el.value=String(Number(el.value)*factor)})}
function changeProfileWeightUnit(){const next=$('profileWeightUnit').value;if(next!==unit){const factor=next==='kg'?1/LB:LB;convertInputs(['bew','removable','payloadRemovable','front1','front2','rearPassenger','baggage'],factor)}setupLabels();autoSaveSetup()}
function changeProfileLengthUnit(){const next=$('profileLengthUnit').value;if(next!==lengthUnit){const factor=next==='cm'?CM:1/CM;convertInputs(['bewArm','remArm','cgForwardInput','cgAftInput'],factor)}setupLabels();autoSaveSetup()}
function autoSaveSetup(){if(num('bew')>0&&val('bewArm')!==''&&val('remArm')!=='')submitSetup(null,true)}
if(aircraft){aircraft.frontArm=37;aircraft.rearArm=73;aircraft.baggageArm=95;aircraft.fuelArm=48;aircraft.mtow=0;persist();loadSetupForm();showCalc()}else showSetup();
})();