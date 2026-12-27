// Shared training and Android inference features. The model receives no disease identifiers.
window.hcipReranker=function(entries,graph,semantic,cohorts,trees){
 const ancestorCache=new Map(),frequency=new Map()
 function ancestors(id){
  if(!ancestorCache.has(id)){
   const result=new Set()
   for(const p of graph[id]?.[1]||[]){
    result.add(p)
    for(const a of ancestors(p))result.add(a)
   }
   ancestorCache.set(id,result)
  }
  return ancestorCache.get(id)
 }
 for(const [,r] of entries)for(const id of new Set(r[2].map(row=>row[1])))frequency.set(id,(frequency.get(id)||0)+1)
 const info=id=>Math.log((entries.length+1)/(1+(frequency.get(id)||0)))
 function prevalence(value){
  const frac=/^(\d+)\/(\d+)$/.exec(value)
  if(frac)return Math.min(1,(1+Number(frac[1]))/(2+Number(frac[2])))
  return ({'Very rare':.02,Occasional:.17,Frequent:.55,'Very frequent':.89,Obligate:1})[value]??.5
 }
 function features(ids,ranked){
  const input=[...new Set(ids)]
  const terms=input.filter(id=>!input.some(second=>second!==id&&ancestors(second).has(id)))
  const length=terms.length
  const total=terms.reduce((s,id)=>s+info(id),0)||1
  const links=new Map(terms.map(id=>[id,new Map(semantic[id]||[])]))
  return ranked.slice(0,80).map((hit,pos)=>{
   const [key,[,,rows]]=hit.entry
   const direct=new Map(rows.map(([,id,f])=>[id,prevalence(f)]))
   const cohort=cohorts[key]||{}
   let exact=0,weighted=0,peak=0,common=0,rare=0,rel=0,semanticSum=0,semanticMax=0,seen=0,support=0
   for(const id of terms){
    const ic=info(id)
    if(direct.has(id)){
     exact+=ic
     weighted+=ic*direct.get(id)
     peak=Math.max(peak,ic)
     if(direct.get(id)>.6)common++
     if(direct.get(id)<.2)rare++
    }else{
     let near=0,related=false
     for(const k of direct.keys()){
      if(ancestors(id).has(k)||ancestors(k).has(id))related=true
      near=Math.max(near,links.get(id).get(k)||0)
     }
     if(related)rel++
     semanticSum+=near
     semanticMax=Math.max(semanticMax,near)
    }
    if(cohort[id]){seen++;support+=ic*cohort[id]}
   }
   const size=direct.size
   return [hit.score,hit.score/(ranked[0].score||1),pos,hit.n,hit.shared,
    hit.n/length,hit.n/size,hit.n/Math.sqrt(length*size),hit.shared/length,
    exact,exact/total,weighted/total,peak,common/length,rare/length,rel/length,
    semanticSum/length,semanticMax,seen/length,support/total,length,size,
    (hit.n+rel)/length,weighted/(exact||1),hit.score/total]
  })
 }
 function score(row){
  let total=0
  for(const tree of trees){
   let node=tree
   while(Array.isArray(node))node=Math.fround(row[node[0]])<=node[1]?node[2]:node[3]
   total+=node
  }
  return total
 }
 function rerank(ids,ranked){
  if(ranked.length<2)return ranked
  const head=features(ids,ranked).map((row,i)=>({hit:ranked[i],s:score(row)}))
  head.sort((a,b)=>b.s-a.s)
  return head.map(x=>x.hit).concat(ranked.slice(head.length))
 }
 return {features,rerank}
}
