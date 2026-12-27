(()=>{
const sensors=[
 [0x180d,0x2a37,'Heart rate'],[0x1809,0x2a1c,'Thermometer'],
 [0x1822,0x2a5e,'Oximeter · spot'],[0x1822,0x2a5f,'Oximeter · continuous'],
 ['73203c10-58b4-46d3-aed0-82349b36e130','73203c11-58b4-46d3-aed0-82349b36e130','HCIP-Bench · surface + motion'],
 [0x1810,0x2a35,'Blood pressure · cuff']
]
function decimal(raw,bits){
 const mask=(1<<bits)-1,m=raw&mask,limit=1<<(bits-1)
 if(m>=limit-2&&m<=limit+2)throw Error('Sensor reports missing or invalid data.')
 const exponent=bits===12?(raw<<16)>>28:raw>>24
 return (m>=limit?m-2*limit:m)*10**exponent
}
function decode(type,v){
 const flags=v.getUint8(0)
 if(type===4){
  if(v.byteLength!==12||flags!==1||v.getUint8(1)>1)throw Error('Invalid HCIP frame')
  const skin=v.getInt16(4,true)/128
  const axes=[6,8,10].map(i=>v.getInt16(i,true))
  if(skin<0||skin>55||axes.some(x=>Math.abs(x)>2048))throw Error('Outside bench range')
  return {skin,sequence:v.getUint16(2,true),axes:v.getUint8(1)?axes:null}
 }
 if(type===5){
  if(v.byteLength<7||flags&1)throw Error('Expected mmHg cuff reading')
  return {sys:decimal(v.getUint16(1,true),12),dia:decimal(v.getUint16(3,true),12)}
 }
 if(type===0){
  if((flags&6)===4)throw Error('Sensor contact lost.')
  return {hr:flags&1?v.getUint16(1,true):v.getUint8(1)}
 }
 if(type===1){
  const temp=decimal(v.getInt32(1,true),24)
  const site=flags&4?v.getUint8(flags&2?12:5):0
  const c=flags&1?(temp-32)*5/9:temp
  return {[site===2||site===3||site===4||site===5||site===9?'body':'skin']:Number(c.toFixed(2))}
 }
 return {oxygen:decimal(v.getUint16(1,true),12),hr:decimal(v.getUint16(3,true),12)}
}
const fields={body:['Body thermometer °C',20,48],skin:['Skin or unverified site °C',0,55],hr:['Pulse · bpm',1,300],oxygen:['SpO₂ · %',1,100],resp:['Breaths / min',1,100],sys:['Systolic · mmHg',1,350],dia:['Diastolic · mmHg',1,250]}
function validate(values){
 for(const [k,n] of Object.entries(values)){
  const [label,min,max]=fields[k]
  if(!Number.isFinite(n)||n<min||n>max)throw Error('Verify '+label+' and units. No interpretation available. Assess the person directly.')
 }
 if(('sys'in values)!==('dia'in values)||values.sys<=values.dia)throw Error('Check both blood pressure values and their order.')
 return values
}
function interpret(v,rest){
 const notes=[]
 if(v.body<35)notes.push('Possible hypothermia. Activate emergency assessment immediately. Prevent further heat loss.')
 if(v.oxygen<=92)notes.push('Low oxygen estimate. Assess immediately and follow local escalation policy. Confirm with a clinical oximeter alongside assessment. Check prescribed targets and baseline.')
 if(v.oxygen>92&&v.oxygen<95)notes.push('Review oxygen promptly against the prescribed target and trend. Repeat with a clinical device.')
 if(v.body>=38)notes.push('Fever-range temperature. Infection is one possibility. Review symptoms, exposures and recent heat or exertion. Confirm site and repeat with a clinical thermometer. If respiratory infection is suspected, use local precautions and hand hygiene to reduce spread.')
 if('skin'in v)notes.push('Surface or unknown site. Ambient conditions and sensor fit can change this value. Confirm with a body thermometer before assessing fever.')
 if('hr'in v){
  if(!rest)notes.push('Pulse context unknown or active. Check activity and repeat at rest when appropriate.')
  else if(v.hr<60||v.hr>100)notes.push('Outside the usual adult resting pulse range. Verify manually and assess rhythm, symptoms, baseline, fitness, stress and medicines. Investigate persistent changes.')
 }
 if('oxygen'in v)notes.push('Check signal quality, movement, circulation, skin temperature and nail polish. Skin pigmentation can affect accuracy. Symptoms take priority.')
 if('sys'in v||'resp'in v)notes.push('Blood pressure and breathing rate are display only. Check technique and apply the local adult observation protocol.')
 notes.push('Review all readings against baseline and local policy. These checks cannot exclude illness. Prevention depends on the confirmed cause.')
 return notes
}
if(typeof document==='undefined'){module.exports={decode,validate,interpret};return}
const panel=document.createElement('details')
panel.id='wear'
panel.innerHTML=`<style>
#wear{background:white;padding:18px;border-radius:14px;margin:16px 0;color:#153749;line-height:1.5}
#wear summary{cursor:pointer;font-size:18px;font-weight:700;color:#075f5b}
#wear .values{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}
#wear label{display:block;font-size:14px}#wear input:not([type=checkbox]),#wear select{box-sizing:border-box;width:100%;padding:10px;margin:4px 0;border:1px solid #94b6b5;border-radius:7px}
#wear input[type=checkbox]{display:inline;width:auto}#wear .urgent{border-left:4px solid #b33424;background:#fff1eb;padding:10px}#wear p{overflow-wrap:anywhere}#wear button{margin:7px 3px}
</style><summary>Wearable readings · Adult review</summary>
<p>Staff simulation only · Synthetic readings · One observation at a time. No continuous alarms, disease prediction or patient storage.</p>
<p class="urgent">Chest pain, severe breathing difficulty, fainting, new confusion or rapid deterioration? Activate emergency assessment immediately regardless of readings.</p>
<details><summary>Connect or import</summary>
<p>Choose a standard Bluetooth service. Start a new measurement after pairing. Only the first sample is captured. Confirm the time and measurement site on the device.</p>
<select aria-label="Bluetooth service" id="kind">${sensors.map(s=>'<option>'+s[2]+'</option>').join('')}</select>
<button type="button" id="pair">Capture Bluetooth sample</button>
<p id="support"></p>
<label>Import a single observation as JSON<input type="file" accept=".json,application/json"></label>
<p>Use the exact keys and units below. Omit missing values. Use skin for wrist temperatures. Do not enter changes from baseline as absolute values.</p>
<code>{"body":38.2,"hr":106,"oxygen":96,"resp":18,"sys":120,"dia":80}</code>
<label>Or paste a JSON observation<input id="pasteObservation" maxlength="1024" autocomplete="off"></label>
<button type="button" id="useObservation">Use pasted readings</button>
</details>
<p role="status" id="source">Enter an observation or load a simulation.</p>
<div class="values">${Object.entries(fields).map(([k,[label]])=>'<label>'+label+'<input type="number" step="any" data-field="'+k+'"></label>').join('')}</div>
<label><input type="checkbox" id="rest"> Pulse measured at rest</label>
<button type="button" id="review">Review readings</button><button type="button" id="demo">Try simulation</button><button type="button" id="reset">Clear observation</button>
<div id="notes" aria-live="polite"></div>
<small>Reference material · NHS fever, hypothermia and palpitations · FDA pulse oximeter basics · MedlinePlus pulse oximetry · AHA target heart rates · CDC respiratory hygiene. Local clinical protocols take precedence.</small>`
const workspace=document.getElementById('workspace')
if(workspace)workspace.querySelector('nav').after(panel)
else document.querySelector('section').after(panel)
const $=s=>panel.querySelector(s),inputs=[...panel.querySelectorAll('[data-field]')]
let cancel,version=0
const say=s=>$('#source').textContent=s
function reset(){
 version++;cancel?.();cancel=null
 for(const el of inputs)el.value=''
 $('#rest').checked=false;$('#notes').replaceChildren();say('Observation cleared.')
}
function fill(v,label){
 validate(v)
 if(!Object.keys(v).length)throw Error('No measurements found.')
 for(const el of inputs)el.value=v[el.dataset.field]??''
 say(label+' · '+new Date().toLocaleTimeString()+' received locally. Verify before review.')
}
$('#reset').onclick=()=>{reset();$('input[type=file]').value='';$('#pasteObservation').value=''}
$('#demo').onclick=()=>{reset();fill({body:38.2,hr:106,oxygen:96,resp:18,sys:120,dia:80},'Simulated');$('#rest').checked=true}
for(const el of [...inputs,$('#rest')])el.oninput=()=>{version++;cancel?.();$('#notes').replaceChildren();say('Manual or edited observation. Verify all entries.')}
$('#review').onclick=()=>{
 const dest=$('#notes');dest.replaceChildren()
 if(cancel){version++;cancel();cancel=null}
 try{
  if(inputs.some(el=>el.validity.badInput))throw Error('Check numeric entries.')
  const v=validate(Object.fromEntries(inputs.filter(el=>el.value!=='').map(el=>[el.dataset.field,el.valueAsNumber])))
  if(!Object.keys(v).length)throw Error('Add at least one measurement.')
  for(const text of interpret(v,$('#rest').checked)){
   const p=document.createElement('p');p.textContent=text
   if(text.includes('immediately'))p.className='urgent'
   dest.append(p)
  }
 }catch(e){dest.textContent=e.message}
}
function importValues(v){
 if(!v||Array.isArray(v)||typeof v!=='object'||Object.keys(v).some(k=>!Object.prototype.hasOwnProperty.call(fields,k)))throw Error()
 fill(v,'JSON import')
}
$('#useObservation').onclick=()=>{
 reset()
 try{importValues(JSON.parse($('#pasteObservation').value));$('#pasteObservation').value=''}
 catch{say('Import rejected. Check field names, values and units.')}
}
$('input[type=file]').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 reset();const id=version;e.target.value=''
 try{
  if(file.size>16384)throw Error()
  const v=JSON.parse(await file.text())
  if(id!==version)return
  importValues(v)
 }catch{if(id===version)say('Import rejected. Check the example, units, numeric values and field names.')}
}
const native=window.HcipBluetooth||window.webkit?.messageHandlers?.hcipBle
if(!navigator.bluetooth&&!native){$('#pair').disabled=true;$('#support').textContent='Bluetooth capture unavailable here. Use manual entry, a supported file picker or a compatible browser on localhost.'}
function receive(type,value,label){
 const v=decode(type,value)
 if(type===4){
  say('Bench only · sample '+v.sequence+' · surface '+v.skin.toFixed(2)+' °C · '+(v.axes?'X/Y/Z '+v.axes.join(' / ')+' milli-g':'motion absent')+' · '+new Date().toLocaleTimeString()+'. No clinical interpretation.')
  return
 }
 fill(v,label)
}
function uuid(n){return typeof n==='string'?n:'0000'+n.toString(16)+'-0000-1000-8000-00805f9b34fb'}
$('#pair').onclick=async()=>{
 reset();const id=version,type=$('#kind').selectedIndex,[service,characteristic,label]=sensors[type]
 let device,timer
 function stop(){clearTimeout(timer);if(device?.gatt.connected)device.gatt.disconnect()}
 cancel=stop
 try{
  if(native){
   const send=action=>{
    const msg={action,id,service:uuid(service),characteristic:uuid(characteristic)}
    if(window.HcipBluetooth)native.request(JSON.stringify(msg))
    else native.postMessage(msg)
   }
   cancel=()=>{clearTimeout(timer);send('stop')}
   window.hcipSample=(request,encoded)=>{
    if(id!==version||request!==id)return
    version++;cancel();cancel=null
    try{
     if(!encoded)throw Error()
     receive(type,new DataView(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer),label)
    }catch{say('Capture failed. Check Bluetooth, permissions, device and sample format.')}
   }
   say('Scanning for a matching device. Check the device name before connecting.')
   timer=setTimeout(()=>window.hcipSample(id,null),45000)
   send('start');return
  }
  device=await navigator.bluetooth.requestDevice({filters:[{services:[service]}]})
  if(id!==version)return
  timer=setTimeout(()=>{if(id===version){version++;stop();say('No sample received. Check sensor and try again.')}},45000)
  const server=await device.gatt.connect()
  if(id!==version){stop();return}
  const svc=await server.getPrimaryService(service)
  const ch=await svc.getCharacteristic(characteristic)
  if(id!==version)return
  say('Waiting for one sample…')
  ch.addEventListener('characteristicvaluechanged',e=>{
   if(id!==version)return
   version++;stop()
   try{receive(type,e.target.value,label)}
   catch{say('Invalid or incomplete Bluetooth sample. Check sensor contact and repeat.')}
  },{once:true})
  await ch.startNotifications()
 }catch{if(id===version){stop();say('No sample captured. Check permission and device compatibility, or enter readings manually.')}}
}
})()
