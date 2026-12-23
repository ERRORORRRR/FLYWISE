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
function updateDispatcherResults(){
 const weather=readWeatherInputs(),wind=readWindComponents();
 const model=aircraft&&aircraft.model?aircraft.model:$('model').value;
 const pohSpeeds=DISPATCH_V_SPEEDS[model];
 if($('pohVx'))$('pohVx').textContent=pohSpeeds?String(pohSpeeds.vx[0]):'—';
 if($('pohVy'))$('pohVy').textContent=pohSpeeds?String(pohSpeeds.vy[0]):'—';
 if($('pohVg'))$('pohVg').textContent=pohSpeeds?String(pohSpeeds.vg):'—';
 const tow=snapshot&&Number.isFinite(snapshot.totalW)?dispWeight(snapshot.totalW)+' '+wLabel():'Complete Load & Trim';
 const head=wind?wind.headwind:NaN,cross=wind?wind.crosswind:NaN;
 const headText=!wind?'—':Math.abs(head)<0.05?'0.0 kt':fmt(Math.abs(head),1)+' kt '+(head>0?'headwind':'tailwind');
 const crossText=!wind?'—':Math.abs(cross)<0.05?'0.0 kt':fmt(Math.abs(cross),1)+' kt · from '+(cross>0?'right':'left');
 const rows=[
  ['Aircraft model',model||'—','Selected in Load & Trim aircraft setup.'],
  ['Take-off weight',tow,'Live total weight from Load & Trim.'],
  ['Vx',pohSpeeds?String(pohSpeeds.vx[0])+' KIAS':'—','Selected-model POH reference at sea level.'],
  ['Vy',pohSpeeds?String(pohSpeeds.vy[0])+' KIAS':'—','Selected-model POH reference at sea level.'],
  ['Vg',pohSpeeds?String(pohSpeeds.vg)+' KIAS':'—','Selected-model POH reference value.'],
  ['Pressure altitude',weather.pressureAltitude===null?'—':Math.round(weather.pressureAltitude).toLocaleString('en-US')+' ft','Field elevation + (1013 − QNH) × 30.'],
  ['Density altitude',weather.densityAltitude===null?'—':Math.round(weather.densityAltitude).toLocaleString('en-US')+' ft','Estimated from pressure altitude and OAT using the worksheet approximation.'],
  ['Estimated cloud base',weather.cloudBaseMsl===null?'—':Math.round(weather.cloudBaseMsl).toLocaleString('en-US')+' ft MSL','Temperature/dew-point spread estimate + field elevation; not a reported ceiling.'],
  ['Headwind component',headText,'Calculated from wind direction, wind speed and runway heading.'],
  ['Crosswind component',crossText,'Calculated from wind direction, wind speed and runway heading.'],
 ];
 const tbody=$('dispatchResultsBody');
 if(tbody)tbody.innerHTML=rows.map(row=>'<tr><td>'+row[0]+'</td><td>'+row[1]+'</td><td>'+row[2]+'</td></tr>').join('');
}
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