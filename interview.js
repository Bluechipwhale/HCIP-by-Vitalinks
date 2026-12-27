(()=>{
const [lib,profiles]=window.HCIPLibrary
  const prevention={
    'Malaria':'Use insecticide-treated nets, suitable repellent and protective clothing. Ask about preventive medicines before travel.',
    'Dengue':'Reduce standing water and protect against mosquito bites during the day.',
    'Typhoid fever':'Use safe water, wash hands and discuss typhoid vaccination where indicated.',
    'Lassa fever':'Store food in rodent-proof containers, manage household waste and avoid contact with rodent waste.',
    'Measles':'Review measles vaccination. If measles is suspected, call ahead before visiting a clinic to limit spread.',
    'Tuberculosis':'Improve ventilation and seek evaluation after close exposure. Ask about preventive treatment.',
    'HIV infection':'Discuss confidential testing, condoms, PrEP and sterile injection equipment. Never infer an exposure from symptoms.'
  }
const box=document.createElement('div')
box.id='consult'
box.innerHTML=`<style>
#consult{background:white;padding:18px;border-radius:16px;margin:16px 0;color:#153749;line-height:1.5}
#consult summary{cursor:pointer;font-weight:700;font-size:17px;color:#006658;padding:10px 0}
#consult [hidden]{display:none!important}#consult label{display:block;margin:10px 0}
#consult select,#consult input[type=search]{box-sizing:border-box;width:100%;padding:10px;border:1px solid #b2cdcc;background:white;color:#173344;border-radius:8px;font:inherit}
#consult button{width:auto;padding:9px 14px;margin:4px}
#consult .checks{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:6px;max-height:245px;overflow:auto;padding:5px}
#consult .checks label{background:#edf6f5;border-radius:7px;padding:9px;margin:0;font-size:14px}
#consult input[type=checkbox]{display:inline;width:auto;margin:0 6px 0 0}
#consult .alert{background:#fff0e4;color:#702714;border-left:4px solid #a83919;padding:12px}
#consult article{overflow-wrap:anywhere}#consult .source-note{background:#f2f7f7;border-radius:7px;padding:8px;margin:8px 0;font-size:13px}
#consult .summary{white-space:pre-line;line-height:1.7}
</style>
<details id="interview"><summary>HCIP guided symptom review · adults · research preview</summary>
<p>Use fictional cases only. No name, birth date or contact details. Answers stay in this browser page. HCIP asks structured follow-up questions, then shows local reference material and matching features. It does not diagnose, calculate probabilities or rule out emergencies.</p>
<p class="alert">Severe breathing difficulty, chest pain, confusion, collapse, seizure, a rash that does not fade under pressure or fever with stiff neck? Get emergency help now. Do not wait for a rash or finish the interview.</p>
<label>1 · Are warning signs present or is the person rapidly worsening?
<select id="danger"><option value="">Choose one</option><option>Yes</option><option>Unsure</option><option>No</option></select></label>
<div id="steps">
<label>2 · Adult age range (no date of birth)
<select id="ageBand"><option>Unknown</option><option>18–39 years</option><option>40–59 years</option><option>60–74 years</option><option>75 years or older</option></select></label>
<label>3 · When did the symptoms start?
<select id="onset"><option>Unknown</option><option>Within 24 hours</option><option>1 to 7 days ago</option><option>8 to 28 days ago</option><option>Over 4 weeks ago</option><option>No symptoms</option></select></label>
<label>How severe is the main symptom right now?
<select id="severity"><option>Unknown</option><option>Mild</option><option>Moderate</option><option>Severe</option></select></label>
<label>How has it changed?
<select id="trend"><option>Unknown</option><option>Improving</option><option>About the same</option><option>Getting worse</option><option>Comes and goes</option></select></label>
<details id="sensitiveQuestions"><summary>Optional confidential sexual-health questions</summary>
<p>Skip this section unless relevant and the person agrees. Ask privately and without assumptions.</p>
<label>When was the last possible HIV exposure through sex, shared injection equipment or blood contact?
<select id="risk"><option>Unknown or prefer not to answer</option><option>Within 72 hours, including exactly 72 hours</option><option>More than 72 hours ago</option><option>Possible exposure, time unclear</option><option>None reported</option></select></label>
<div id="pep" aria-live="polite"></div>
<label>Has an HIV test been done since possible exposure?
<select id="tested"><option>Unknown or not tested</option><option>Negative</option><option>Reactive screening result</option><option>Previously confirmed HIV</option></select></label></details>
<p>4 · Describe the main concern and any other symptoms. Ask what appeared first and where it is felt. Select all symptoms that apply; unchecked items are unknown.</p>
<label>Type or paste fictional symptoms only. Check the suggested terms below before continuing.
<textarea rows="3" id="symptomText" style="width:100%;box-sizing:border-box;font:inherit;padding:10px" autocomplete="off" maxlength="2000" placeholder="I have fever, chills and a sore throat"></textarea></label>
<button type="button" id="extract">Find symptom terms</button>
<p id="detected" aria-live="polite"></p>
<input type="search" id="filterFeatures" aria-label="Filter symptoms" placeholder="Filter symptoms, e.g. headache"><div class="checks" id="featureSet"></div>
<p>5 · Ask about relevant exposures without assuming blame.</p><div id="contexts" class="checks"></div>
<p>For clinical review, also ask about current medicines, allergies, pregnancy, immune suppression, previous illness and tests. These details are not collected here.</p>
<button type="button" id="compare">Review this information</button></div>
<button type="button" id="clearCase">Clear interview</button>
<div id="reviewCase" aria-live="polite"></div>
</details>
<details id="catalog"><summary>Health library · 1,017 topics</summary>
<p>HCIP's local library contains 1,017 topic summaries and selected care notes. Source names are shown inside HCIP; reference controls do not open another website.</p>
<input type="search" id="term" placeholder="HIV, sickle cell, malaria…" aria-label="Health library search" maxlength="100" autocomplete="off">
<label><input type="checkbox" id="full">Include words in summaries</label>
<div id="choices"></div><article id="reading"></article></details>`
document.getElementById('wear').before(box)
const $=s=>box.querySelector(s)
function add(parent,tag,text,cls=''){
 const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node
}
function link(parent,title,url){
 if(!url?.startsWith('https://'))return
 let publisher='reference'
 try{publisher=new URL(url).hostname.replace(/^www\./,'')}catch{}
 const d=add(parent,'details','','source-note')
 add(d,'summary','Source')
 add(d,'strong',title)
 add(d,'p','Publisher: '+publisher)
 const topic=Object.values(lib).find(t=>t[1]===url||t[0].toLowerCase()===title.toLowerCase())
 const profile=profiles.find(p=>p.url===url)
 if(topic?.[2]&&parent!==$('#reading'))add(d,'p',topic[2],'summary')
 else if(profile)add(d,'p',profile.context+' '+profile.care)
 else if(!topic)add(d,'p','Only the citation is available for this resource.')
 add(d,'small',url).style.overflowWrap='anywhere'
}
function read(id){
 const [title,url,body,aliases,links]=lib[id],dest=$('#reading')
 dest.replaceChildren()
 add(dest,'h3',title)
 link(dest,'MedlinePlus.gov · '+url,url)
 add(dest,'p',body||'No local summary is available for this topic yet. HCIP will not invent the missing content.', 'summary')
 for(const name of [...new Set(links.map(x=>x[0]))].sort()){
  const d=add(dest,'details','');add(d,'summary',name)
  for(const [k,label,href] of links)if(k===name)link(d,label,href)
 }
 $('#catalog').open=true
 dest.scrollIntoView({block:'start'})
}
function search(){
 const q=fertility($('#term').value.trim().toLowerCase()),full=$('#full').checked,d=$('#choices')
 d.replaceChildren();$('#reading').replaceChildren()
 const matches=[]
 for(const [id,[name,,body,aliases]] of Object.entries(lib)){
  const words=[name,...aliases].map(x=>String(x).toLowerCase())
  const rank=words.includes(q)?0:words[0].startsWith(q)?1:words.some(x=>x.includes(q))?2:full&&body.toLowerCase().includes(q)?3:4
  if(rank<4)matches.push({id,name,rank})
 }
 matches.sort((a,b)=>a.rank-b.rank||a.name.localeCompare(b.name))
 add(d,'p',matches.length?matches.length+' topics · first 15 shown. Type more to narrow results.':'No topic found. Try another spelling or search the atlas.')
 for(const m of matches.slice(0,15))add(d,'button',m.name).onclick=()=>read(m.id)
}
function fertility(q){return /^(low sperms? (count|cout|concentration)|oligozoospermia|oligospermia)$/.test(q)?'male infertility':q}
$('#term').oninput=search;$('#full').onchange=search;search()
const dest=$('#reviewCase'),choice=id=>$(id).selectedIndex
function checks(container,items){
 for(const text of items){
  const label=add(container,'label',''),input=add(label,'input','')
  input.type='checkbox';input.value=text;label.append(text)
 }
}
checks($('#featureSet'),[...new Set(['Fever','Chills','Sore throat','Rash','Headache','Fatigue','Diarrhoea','Mouth sores','Genital sores','Swollen lymph glands','Night sweats','Joint pain','Muscle aches',...profiles.flatMap(p=>p.features).sort()])])
const malaria='Travel or residence in a malaria area',animal='Possible rabies exposure from an animal bite or scratch',tb='Close contact with someone with TB',rodent='Rodent exposure in a Lassa fever area'
checks($('#contexts'),[malaria,animal,tb,rodent])
const selected=()=>new Set([...box.querySelectorAll('#interview input:checked')].map(x=>x.value))
const synonyms={
 'Swollen lymph glands':['swollen glands','swollen lymph nodes','enlarged lymph nodes'],
 'Mouth sores':['mouth ulcers','oral sores','mouth or genital sores'],
 'Genital sores':['genital ulcers'],'Diarrhoea':['diarrhea'],'Headache':['headaches'],
 'Joint pain':['joint aches'],'Muscle aches':['muscle pain','muscle ache'],
 'Neck stiffness':['stiff neck'],'Fatigue':['exhaustion','tiredness'],
 'Shortness of breath':['breathlessness','trouble breathing','difficulty breathing'],
 'Loss of awareness':['fainting','unconscious','collapse'],'Confusion':['confused'],
 'Seizures':['seizure'],'Rash':['rashes'],'Fever':['high temperature','feverish']
}
const filter=$('#filterFeatures')
filter.oninput=()=>{
 const text=filter.value.trim().toLowerCase()
 for(const el of box.querySelectorAll('#featureSet input'))el.parentElement.hidden=!el.checked&&![el.value,...(synonyms[el.value]||[])].some(x=>x.toLowerCase().includes(text))
}
const narrative=$('#symptomText')
const emergencyWords=()=>/\b(cannot breathe|can.t breathe|severe breathlessness|struggling to breathe|severe bleeding|chest pain|new confusion|fainting|unconscious|seizures?|collapse|paralysis)\b/i.test(narrative.value)
let pending=false
narrative.oninput=()=>{
 pending=!!narrative.value.trim()
 $('#detected').textContent=pending?'Use Find symptom terms and verify each item.':''
 for(const el of box.querySelectorAll('#featureSet input'))el.checked=false
 update()
}
$('#extract').onclick=()=>{
 filter.value='';filter.oninput()
 const raw=narrative.value.toLowerCase().replace(/\bfevr\b/g,'fever').replace(/\bheadach[e]?s?\b/g,'headache').replace(/\bchils\b/g,'chills')
 const found=[]
 for(const el of box.querySelectorAll('#featureSet input')){
  const names=el.value==='Pain'?[]:[el.value.toLowerCase(),...(synonyms[el.value]||[])]
  el.checked=raw.split(/[.,;!\n]|\bbut\b/).some(part=>!(/\b(no|not|without|denies|never|don.t)\b/.test(part))&&names.some(n=>new RegExp('\\b'+n+'\\b').test(part)))
  if(el.checked)found.push(el.value)
 }
 pending=false
 $('#detected').textContent=(found.length?'Suggested terms: '+found.join(', ')+'. ':'No clear match. ')+
 'Confirm using the boxes. Wording, especially negatives, can be misunderstood. No unlisted symptoms are assessed.'
 update()
}
function update(){
 dest.replaceChildren();$('#pep').replaceChildren()
 const s=selected()
 const urgent=emergencyWords()||/face droop|facial droop|slurred speech|sudden arm weakness|sudden speech difficulty/i.test(narrative.value)||[1,2].includes(choice('#danger'))||['Chest pain','Confusion','Seizures','Loss of awareness','Paralysis','Sudden facial droop','Sudden arm weakness','Sudden speech difficulty'].some(x=>s.has(x))||(s.has('Fever')&&s.has('Neck stiffness'))
 if(urgent){
  add(dest,'p','Seek emergency clinical assessment now. Do not rely on wearable readings or wait for an interview result.','alert')
  link(dest,'NHS · meningitis warning signs','https://www.nhs.uk/conditions/meningitis/')
 }
 if(s.has(animal)){
  add(dest,'p','Wash wounds immediately with soap and water for at least 15 minutes and seek urgent rabies post-exposure care now. Do not wait for symptoms.','alert')
  link(dest,'WHO · rabies','https://www.who.int/news-room/fact-sheets/detail/rabies')
 }
 if([1,3].includes(choice('#risk'))){
  add($('#pep'),'p','Seek urgent HIV post-exposure prophylaxis (PEP) assessment now. PEP must start within 72 hours and works best when started sooner. Do not wait for symptoms or test results.','alert')
  link($('#pep'),'CDC · emergency HIV prevention','https://www.cdc.gov/hiv/prevention/pep.html')
 }
 if(s.has(malaria)&&s.has('Fever'))add(dest,'p','Seek prompt malaria assessment and testing today. Symptoms cannot confirm malaria.','alert')
 if(s.has(rodent)&&s.has('Fever'))add(dest,'p','Arrange urgent evaluation and alert the receiving team about possible Lassa exposure before arrival. Follow facility infection-control procedures.','alert')
 if(urgent||s.has(animal))dest.scrollIntoView({block:'center'})
 return urgent||s.has(animal)
}
$('#interview').onchange=update
$('#clearCase').onclick=()=>{
 filter.value='';filter.oninput();$('#sensitiveQuestions').open=false
 narrative.value='';pending=false;$('#detected').textContent=''
 box.querySelectorAll('#interview input').forEach(x=>x.checked=false)
 box.querySelectorAll('#interview select').forEach(x=>x.selectedIndex=0)
 $('#reading').replaceChildren();update()
}
$('#compare').onclick=()=>{
 if(update())return
 if(pending){add(dest,'p','Use Find symptom terms first, then verify the selections.');return}
 if(!choice('#danger')){add(dest,'p','Check warning signs first.');return}
 const s=selected(),test=choice('#tested')
 if(choice('#onset')===5&&$('#featureSet input:checked')){add(dest,'p','Check the conflicting symptom and onset selections.');return}
 add(dest,'h3','Questions for clinical review')
  add(dest,'p','Adult age range: '+$('#ageBand').value+'. Onset: '+$('#onset').value+'. Severity: '+$('#severity').value+'. Change: '+$('#trend').value+'. '+(s.size?[...s].join(' · '):'No features selected.'))
 if(!choice('#onset'))add(dest,'p','Clarify when symptoms began and when the last exposure occurred.')
 if(s.has(tb)||s.has('Persistent cough'))add(dest,'p','Ask about cough duration, weight loss, night sweats and prior TB testing. Arrange clinical assessment for possible TB and follow local infection precautions.')
 if(s.has('Genital sores')||s.has('Mouth sores'))add(dest,'p','Ask when the sores appeared and whether they are painful or recurrent. Arrange examination and discuss appropriate testing, including STI tests where relevant.')
 if(test||[1,2,3].includes(choice('#risk'))||s.has('Swollen lymph glands')||s.has('Genital sores')||s.has('Mouth sores')||['Rash','Sore throat','Fever','Night sweats'].filter(x=>s.has(x)).length>=2){
  add(dest,'h3','HIV testing discussion')
  add(dest,'p','Symptoms cannot establish HIV status. Early HIV can cause flu-like symptoms about 2–4 weeks after infection or no symptoms. Other infections can look similar. Ask about the last possible exposure and test type without assuming how it happened.')
  add(dest,'p',['Offer confidential testing and discuss when to repeat it.','A negative test during the window period can miss infection. Ask about test date, type, PrEP or PEP and arrange follow-up testing.','A reactive screen needs confirmatory testing. Link promptly to a testing service.','Review current HIV care with the treating team. Do not change treatment based on this tool.'][test])
  add(dest,'p','Antiretroviral therapy controls HIV. Prevention options include condoms, sterile injection equipment and discussing PrEP with a clinician for ongoing risk.')
  link(dest,'CDC · HIV testing and window periods','https://www.cdc.gov/hiv/testing/index.html')
  link(dest,'MedlinePlus · HIV','https://medlineplus.gov/hiv.html')
 }
 add(dest,'h3','Shared features in the research atlas')
 add(dest,'p','Ordered by shared features. This is a text comparison, not a probability or a complete list of causes. A missing match cannot rule anything out.')
 let count=0
 for(const p of [...profiles].sort((a,b)=>b.features.filter(x=>s.has(x)).length-a.features.filter(x=>s.has(x)).length)){
  const common=p.features.filter(x=>s.has(x))
  if(common.length<2)continue
  count++
  const d=add(dest,'details','')
  add(d,'summary',p.name+' · '+common.join(', '))
  add(d,'p',p.context)
  add(d,'p','General care from the supplied profile · '+p.care)
  if(prevention[p.name])add(d,'p','Prevention · '+prevention[p.name])
  link(d,'WHO reference',p.url)
  if(!prevention[p.name])add(d,'p','Prevention and daily care vary by cause and individual circumstances. The local reference does not contain complete guidance for this topic.')
  if(p.topic)add(d,'button','Read related HCIP topic').onclick=()=>read(p.topic)
 }
 if(!count)add(dest,'p','No profile met this display rule. Seek clinical review for unexplained, persistent or worsening symptoms.')
 dest.scrollIntoView({block:'start'})
}
const [rare,genetics]=window.findingsData
const explorer=add(box,'details','')
explorer.id='explorer'
add(explorer,'summary','Condition explorer · public and clinician views')
add(explorer,'p','Search by condition for public information. Clinicians can compare documented features, including examination and laboratory findings. These are research associations, not probabilities. Records can overlap.')
const mode=add(explorer,'select','');mode.setAttribute('aria-label','Explorer view')
mode.add(new Option('Public · conditions and care','public'));mode.add(new Option('Clinician · compare clinical findings','clinical'))
const useLearned=add(explorer,'label','')
const rankChoice=add(useLearned,'input','')
rankChoice.type='checkbox'
rankChoice.style.width='auto'
rankChoice.checked=true
useLearned.append(' Use experimental 1.6 ranking')
add(useLearned,'small',' Turn off for the 1.5 comparison with the same findings. Neither method is validated for care.')
rankChoice.onchange=()=>{lastKey='';lastResults=[];render()}
const query=add(explorer,'input','');query.type='search';query.placeholder='Condition name or ORPHA code'
const controls=add(explorer,'div',''),result=add(explorer,'div','')
const names=Object.entries({...rare,...window.hcipAssociations})
const atlasTerms=window.hcipResearch?.[1]||[]
const about=add(explorer,'details','')
add(about,'summary','Coverage and sources')
add(about,'p',atlasTerms.length+' atlas entries. '+names.length+' records with clinical findings. Collections overlap and include subtypes. No diagnostic accuracy has been established.')
if(window.hcipLearned){
 add(about,'p','HCIP 1.6 uses a biomedical term index from NeuML BiomedBERT Small Embeddings (Apache 2.0) and a local ranking model trained with public Monarch Phenopacket Store data. See Danis et al., doi.org/10.1016/j.xhgg.2024.100371. The first 80 candidates are reordered using structured findings. The assistant and symptom interview use separate methods.')
 add(about,'p','Rare disease reports may describe highly selected cases. Common conditions, incomplete histories and different populations may produce very different results. No local prevalence or patient history is inferred.')
 add(about,'h3','How often was the first match correct?')
 add(about,'p','The exact disease code ranked first in 335 of 1,649 earlier benchmark patterns (20.3%). In 1,857 additional patterns it ranked first 21 times when test-paper associations were withheld, versus 1,563 times when they were available. The latter comparison shares sources with the catalogue and overstates independent performance.')
 add(about,'p','Hiding associations left 660 test patterns without a usable target profile. Even when a profile exists, the correct code can be missing from the shortlist. Do not use this tool to diagnose or exclude disease.')
}
if(window.hcipAssociations)add(about,'p','HCIP uses the Human Phenotype Ontology and positive disease annotations from the HPO Consortium, version 2026-12-09. Köhler et al., The Human Phenotype Ontology project, doi.org/10.1093/nar/gkt1026. Includes OMIM, Orphanet and DECIPHER identifiers. Ranking uses finding specificity, reported frequencies where available and related concepts. It does not account for age of onset, local prevalence or absent findings.')
let engine,learned,lastKey='',lastResults=[]
function compareFindings(ids){
 if(!window.createComparison||!window.hcipPhenotypes)return rank(ids)
 const key=[...ids].sort().join(',')
 if(key!==lastKey){
  engine=engine||window.createComparison(names,window.hcipPhenotypes)
  lastResults=engine.compare(ids)
  if(rankChoice.checked&&window.hcipLearned&&window.hcipReranker&&window.hcipSemantic){
   learned=learned||window.hcipReranker(names,window.hcipPhenotypes,window.hcipSemantic,window.hcipLearned.cohorts,window.hcipLearned.trees)
   lastResults=learned.rerank(ids,lastResults)
  }
  lastKey=key
 }
 return lastResults
}
const counts=new Map()
for(const [,r] of names)for(const id of new Set(r[2].map(x=>x[1])))counts.set(id,(counts.get(id)||0)+1)
function rank(ids){
 const input=new Set(ids),out=[]
 for(const entry of names){
  const hits=new Set()
  for(const [,id] of entry[1][2])if(input.has(id))hits.add(id)
  if(hits.size<2)continue
  const score=[...hits].reduce((sum,id)=>sum+Math.log((names.length+1)/counts.get(id)),0)
  out.push({entry,n:hits.size,score})
 }
 return out.sort((a,b)=>b.n-a.n||b.score-a.score||a.entry[1][0].localeCompare(b.entry[1][0]))
}
const features=new Map()
for(const [,data] of names)for(const [term,id] of data[2])features.set(id,term)
for(const [id,[term]] of Object.entries(window.hcipPhenotypes||{}))if(!features.has(id))features.set(id,term)
const selectedIds=new Set()
const nlm=new Map(Object.entries(lib).map(([id,[n]])=>[n.toLowerCase(),id]))
function card(parent,name,url,rows=[],id=''){
 const detail=add(parent,'details','')
 const matched=rows.filter(r=>selectedIds.has(r[1]))
 add(detail,'summary',name+(id?' · '+id:'')+(matched.length?' · '+matched.length+' selected findings matched exactly':''))
 detail.ontoggle=()=>{
  if(!detail.open||detail.children.length>1)return
  const g=genetics[name.toLowerCase()]
  const n=nlm.get(name.toLowerCase())
  if(g){add(detail,'h3','MedlinePlus Genetics · description');add(detail,'p',g[2]);if(g[3].length)add(detail,'p','Inheritance patterns · '+g[3].join(', '));link(detail,'Genetics source',g[1])}
  if(rows.length){
   if(matched.length){
    add(detail,'p','Recorded directly · '+matched.map(x=>x[0]).join(', '))
    const others=[...selectedIds].filter(id=>!matched.some(x=>x[1]===id))
    if(others.length)add(detail,'p','No exact entry · '+others.map(id=>features.get(id)).join(', ')+'. A related term may have contributed. This does not establish absence.')
   }
   const f=add(detail,'details','');add(f,'summary','All associated features ('+rows.length+')')
   for(const [term,code,frequency] of rows)add(f,'p',term+' · '+code+' · '+frequency)
  }
   if(n){add(detail,'h3','HCIP local health summary');add(detail,'p',lib[n][2],'summary');add(detail,'button','Read related HCIP topic').onclick=()=>read(n)}
  if(rows.length)link(detail,'Disease record',url)
  if(!rows.length&&!g&&!n)add(detail,'p','Atlas name only. No linked symptom profile is available for comparison.')
  if(!n)add(detail,'p','No exact health-topic match. Cause, therapy, prevention or daily care may be undocumented here. Do not infer that there is no treatment or that lifestyle caused the condition.')
 }
}
function render(){
 useLearned.hidden=mode.value!=='clinical'||!window.hcipLearned
 const q=mode.value==='clinical'?query.value.trim().toLowerCase():fertility(query.value.trim().toLowerCase())
 result.replaceChildren();controls.replaceChildren()
 if(mode.value==='clinical'){
  for(const id of selectedIds)add(controls,'button','Remove '+features.get(id)).onclick=()=>{selectedIds.delete(id);render()}
  if(selectedIds.size)add(controls,'button','Clear findings').onclick=()=>{selectedIds.clear();query.value='';lastKey='';lastResults=[];render()}
  if(q.length>=2){
   let count=0
   for(const [id,name] of features)if(!selectedIds.has(id)&&(name.toLowerCase().includes(q)||id.toLowerCase().includes(q))){
    add(controls,'button',name+' · '+id).onclick=()=>{selectedIds.add(id);query.value='';render();query.focus()}
    if(++count===20)break
   }
   if(!count)add(controls,'p','No matching finding. Try a different spelling.')
  }
  if(selectedIds.size<2){add(result,'p','Select at least two distinct findings. Comparison covers '+names.length+' records.');return}
  const ranked=compareFindings(selectedIds),matches=ranked.map(r=>r.entry)
  if(!matches.length){add(result,'p','Insufficient overlap. Check the terms and consider other causes. No condition can be ruled out here.');return}
  add(result,'h3',learned&&rankChoice.checked?'Research matches · on-device ranking':'Research matches · finding overlap')
  add(result,'p',matches.length+' records compared with overlapping findings. '+(engine?'At least one exact match is required. Related findings may contribute. Broad and specific versions of the same finding count once.':'Only exact terms are compared.')+' The first result is not a diagnosis. Avoid using this ranking for treatment decisions.')
  let limit=0
  function more(){for(const [id,[name,url,rows]] of matches.slice(limit,limit+30))card(result,name,url,rows,id)
   limit+=30;if(limit<matches.length){const b=add(result,'button','Show 30 more');b.onclick=()=>{b.remove();more()}}}
  more();return
 }
 if(q.length<2){add(result,'p','Search '+atlasTerms.length+' atlas entries and '+names.length+' records with clinical findings.');return}
 const all=new Map()
 for(const [id,[n,url,rows]] of names)if((n+' '+id).toLowerCase().includes(q))all.set(n.toLowerCase(),[n,url,rows,id])
 for(const [n,url] of [...Object.values(genetics),...Object.values(lib)])if(n.toLowerCase().includes(q)&&!all.has(n.toLowerCase()))all.set(n.toLowerCase(),[n,url])
 for(const [id,n] of atlasTerms)if((n+' '+id).toLowerCase().includes(q)&&!all.has(n.toLowerCase()))all.set(n.toLowerCase(),[n,'',[],id])
 const sorted=[...all].sort(([a],[b])=>Number(b===q)-Number(a===q)||a.localeCompare(b))
 add(result,'p',sorted.length+' matching names · showing up to 25. Refine the search to narrow results.')
 for(const [,args] of sorted.slice(0,25))card(result,...args)
}
mode.onchange=()=>{selectedIds.clear();query.value='';query.placeholder=mode.value==='clinical'?'Finding or HP code':'Condition name or ORPHA code';render()}
query.oninput=render;render()
const shortcut=document.getElementById('openComparison')
if(shortcut){
 shortcut.onclick=e=>{
  e.preventDefault()
  if(mode.value!=='clinical'){mode.value='clinical';mode.onchange()}
  explorer.open=true
  explorer.scrollIntoView()
 }
 shortcut.hidden=false
}
{
const trends=[
 ['Malaria incidence','cases per 1,000 people at risk','SH.MLR.INCD.P3',[363.36,339.51,316.22,297.83,287.70,283.81,284.83,288.98,291.07,293,304.37,299.27,299,299,294.25]],
 ['Life expectancy at birth','years','SP.DYN.LE00.IN',[51.31,51.49,51.69,51.83,51.94,51.94,52.19,52.40,52.67,53.01,53.07,53.45,54.08,54.46,54.63]],
 ['Under-five mortality','deaths per 1,000 live births','SH.DYN.MORT',[126.3,123.8,121.6,119.9,118.7,117.8,117.4,117.2,117.2,117.4,117.4,117.6,117.5,116.8,115.6]]
]
const slot=document.getElementById('guideSlot')||document.getElementById('assistant')
if(!slot)return
const guide=document.createElement('div')
guide.id='conditionGuide'
slot.prepend(guide)
guide.innerHTML=`<style>
#conditionGuide{background:#fff;color:#143842;border:1px solid #cddfdb;border-radius:18px;overflow:hidden;margin:12px 0 24px;line-height:1.5}
#conditionGuide .lead{padding:20px;background:#0c4046;color:white}
#conditionGuide h2{font-size:25px;margin:0 0 8px;letter-spacing:-.6px;color:inherit}
#conditionGuide input{width:100%;box-sizing:border-box;color:#122f36;background:white;padding:13px;border-radius:10px;font-size:16px;margin:12px 0}
#conditionGuide button{display:inline-block;width:auto;padding:9px 12px;margin:3px;border:1px solid #b5d6cb;border-radius:10px;background:#ecf7f3;color:#004f47;font-size:14px;cursor:pointer}
#conditionGuide .lead button{color:#fff;background:transparent;border-color:#77a7a3}
#conditionGuide .lead button:first-child{background:#b9f4db;color:#073937}
#conditionGuide .content{padding:18px;overflow-wrap:anywhere}
#conditionGuide h3{margin:15px 0 3px;color:#075f57;font-size:17px}
#conditionGuide p{margin:4px 0 12px}
#conditionGuide details{padding:10px 0;border-top:1px solid #d9e7e2;font-size:14px}
#conditionGuide summary{font-weight:600;cursor:pointer}
#conditionGuide small{display:block;font-size:13px;color:#51676d}
#conditionGuide .lead label{font-size:14px;color:#d3ece5}
</style><div class="lead"><h2>Condition guide</h2><label for="conditionName">Enter a disease or ask about a Nigerian health trend</label>
<input type="search" id="conditionName" maxlength="120" autocomplete="off" placeholder="Malaria, low sperm count, HIV…">
<div><button type="button">Show guide</button><button type="button">Malaria</button><button type="button">Nigeria trends</button></div></div>
<div class="content"><div id="conditionAnswer" aria-live="polite"></div><small>Educational use only. These summaries await clinical review. Symptoms alone cannot confirm a diagnosis.</small></div>`
const field=guide.querySelector('input'),answer=guide.querySelector('#conditionAnswer')
const norm=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const names=new Map(profiles.map(p=>[norm(p.name),p]))
names.set('hypertension',{...names.get('high blood pressure'),name:'Hypertension'})
const fertility={name:'Low sperm count',context:'Often there are no obvious symptoms. Difficulty conceiving may lead to testing. A semen analysis measures sperm count, movement and shape.',care:'A repeat test may be needed. Treatment depends on the cause. A fertility specialist can discuss options such as IVF or ICSI.',url:'https://www.nhs.uk/conditions/low-sperm-count/'}
for(const a of ['low sperm count','oligospermia','oligozoospermia'])names.set(a,fertility)
for(const [key,value] of Object.entries({'hiv':'hiv infection','high blood pressure':'hypertension','tb':'tuberculosis','diabetes':'diabetes mellitus','typhoid':'typhoid fever','anemia':'anaemia','flu':'influenza','pcos':'polycystic ovary syndrome','copd':'chronic obstructive pulmonary disease'}))names.set(key,names.get(value))
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i)
 for(const c of a){
  const next=[row[0]+1]
  for(let i=0;i<b.length;i++)next.push(Math.min(next[i]+1,row[i+1]+1,row[i]+Number(c!==b[i])))
  row=next
 }
 return row[b.length]
}
function showTrend(t,year=2024){
 const [title,unit,code,series]=t
 add(answer,'h3',title+' in Nigeria')
 if(year<2010||year>2024){add(answer,'p','Available years are 2010 through 2024.');return}
 add(answer,'p',year+' · '+series[year-2010]+' '+unit)
 const d=add(answer,'details','')
 add(d,'summary','Annual estimates and source')
 series.forEach((n,i)=>add(d,'p',(2010+i)+' · '+n))
 add(d,'small','World Bank · World Development Indicators · Nigeria · rounded estimates\nhttps://data.worldbank.org/indicator/'+code+'?locations=NG')
}
function present(p){
 answer.replaceChildren()
 add(answer,'h2',p.name)
 for(const [label,body] of [['Symptoms and signs',p.context],['Treatment and outlook',p.care],['Prevention and daily habits',prevention[p.name]]]){
  if(body){add(answer,'h3',label);add(answer,'p',body)}
 }
 if(p.name==='Malaria')showTrend(trends[0])
 const d=add(answer,'details','')
 add(d,'summary','Source and review status')
 add(d,'p',p.url)
 add(d,'small','Local summary · independent clinical review pending')
}
function lookup(raw){
 answer.replaceChildren()
 const q=norm(raw)
 if(!q){add(answer,'p','Enter a condition to see its symptoms and care options.');return}
 if(/^(nigeria trends|nigerian health trends)$/.test(q)||(/\bnigeria(n)?\b/.test(q)&&/malaria|life expectancy|mortality/.test(q))){
  const year=Number(q.match(/\b\d{4}\b/)?.[0]||2024)
  const id=/malaria/.test(q)?0:/life expectancy/.test(q)?1:/mortality/.test(q)?2:-1
  if(id===2&&!/under (five|5)/.test(q)){add(answer,'p','Only under-five mortality is available.');return}
  for(const t of id<0?trends:[trends[id]])showTrend(t,year)
  add(answer,'p','National estimates describe populations. They cannot predict an individual outcome.')
  return
 }
 const key=q.replace(/^(what (are|is) (the )?)?(symptoms and (treatment|cure)|symptoms|signs|treatment|cure|care) (for|of) /,'').replace(/^(what is|tell me about) /,'').replace(/ (symptoms|treatment|cure|signs)$/,'')
 if(names.get(key))return present(names.get(key))
 const choices=[...names].filter(([n])=>key.length>=3&&(n.includes(key)||key.length>=4&&distance(key,n)<=Math.floor(key.length/5)+1))
 const matches=[...new Set(choices.sort((a,b)=>distance(key,a[0])-distance(key,b[0])).map(x=>x[1]))].filter(Boolean)
 if(matches.length){
  add(answer,'p','Choose the intended condition')
  for(const p of matches.slice(0,6))add(answer,'button',p.name).onclick=()=>{field.value=p.name;present(p)}
  return
 }
 const found=Object.values(lib).filter(t=>key.length>=3&&norm(t[0]).includes(key)).sort((a,b)=>a[0].length-b[0].length)
 if(found.length){
  const open=t=>{answer.replaceChildren();add(answer,'h2',t[0]);add(answer,'p',t[2]);const d=add(answer,'details','');add(d,'summary','Source');add(d,'p',t[1])}
  const exact=found.find(t=>norm(t[0])===key)
  if(exact)return open(exact)
  for(const t of found.slice(0,6))add(answer,'button',t[0]).onclick=()=>open(t)
 }else add(answer,'p','No matching guide. Try a shorter condition name or check the disease atlas.')
}
field.oninput=()=>answer.replaceChildren()
field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();lookup(field.value)}}
guide.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i)field.value=b.textContent;lookup(field.value)})
if(document.getElementById('guideSlot')){
 const form=document.getElementById('question').form
 form.addEventListener('submit',e=>{
  const text=document.getElementById('question').value
  if(!/nigeria/i.test(text)||!/malaria|life expectancy|mortality|trends/i.test(text))return
  e.preventDefault();e.stopImmediatePropagation()
  field.value=text;lookup(text);guide.scrollIntoView()
  document.querySelector('output').textContent=''
  document.getElementById('status').textContent='See the national estimates in the guide above.'
 },true)
}
}
 add(explorer,'small','Orphanet via Orphadata · CC BY 4.0 · HPO labels grouped by record. Local MedlinePlus and Genetics summaries are shown in HCIP. Source attribution stays in the app; no external page opens.')
})()
