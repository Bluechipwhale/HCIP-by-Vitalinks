(()=>{
 const [report,terms,weights]=window.hcipResearch
 const root=document.createElement('section')
 const host=document.querySelector('#workspace')||document.body
 host.append(root)
 function add(parent,tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
 }
 add(root,'h2','Atlas search')
 add(root,'p','Find similar names across '+terms.length.toLocaleString()+' entries. Matches indicate spelling similarity only.')
 const form=add(root,'form','')
 const input=add(form,'input','')
 input.placeholder='Try malria or high blood pressure'
 input.setAttribute('aria-label','Atlas term')
 input.maxLength=100
 add(form,'button','Find terms')
 const results=add(root,'div','')
 results.setAttribute('aria-live','polite')
 const grams=t=>{
  const s='  '+t+'  ',set=new Set()
  for(let i=0;i<s.length-2;i++)set.add(s.slice(i,i+3))
  return set
 }
 form.onsubmit=e=>{
  e.preventDefault()
  results.replaceChildren()
  const query=input.value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  if(query.length<3){results.textContent='Enter at least three characters.';return}
  const alias=/^(low sperms? (count|cout|concentration)|oligozoospermia)$/.test(query)?'Oligospermia':Object.hasOwn(report.aliases,query)?report.aliases[query]:null
  if(alias)add(results,'p','Also searching for '+alias)
  const q=grams(alias?alias.toLowerCase():query)
  let total=0
  for(const g of q)total+=weights[g]||36
  const hits=[]
  for(const [id,name,t] of terms){
   let norm=0,dot=0
   for(const g of grams(t)){norm+=weights[g];if(q.has(g))dot+=weights[g]}
   const score=dot/Math.sqrt(norm*total)
   if(score>=(query.length<8?.35:.42))hits.push({id,name,score})
  }
  hits.sort((a,b)=>b.score-a.score)
  for(const h of hits.slice(0,5))add(results,'p',h.name+' · '+h.id)
  if(!hits.length)results.textContent='No close spelling match.'
 }
 const panel=add(root,'details','')
 add(panel,'summary','Case patterns · research only')
 add(panel,'p','These groups summarize similar records. They do not predict outcomes or define treatment thresholds. Diabetes visits can repeat per person.')
 for(const [label,data] of [['Diabetes visits',report.diabetes],['Heart failure cases',report.heart]]){
  add(panel,'h3',label)
  add(panel,'p',data.training+' records used for clustering, '+data.evaluation+' reserved for evaluation. Group averages follow.')
  data.groups.forEach((g,i)=>add(panel,'p','Group '+(i+1)+' ('+g.count+' records) · '+data.fields.map((f,j)=>f.replace(/_/g,' ')+' '+g.averages[j]).join(' · ')))
 }
 for(const row of report.credits)add(panel,'p',row.join(' · '))
 add(panel,'p','Atlas labels reformatted from Mondo Consortium and Orphanet (CC BY 4.0), Disease Ontology (CC0), and NLM MedlinePlus.')
})()
