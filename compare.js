// Offline retrieval. The inputs are positive HPO terms only. Missing terms are unknown.
window.createComparison=function(entries,graph){
 const ancestors=new Map(),postings=new Map(),direct=new Map(),labels=new Map()
 const add=(map,key,index)=>{
  if(!map.has(key))map.set(key,[])
  map.get(key).push(index)
 }
 function lineage(id){
  if(ancestors.has(id))return ancestors.get(id)
  const all=new Set([id])
  for(const p of graph[id]?.[1]||[])for(const k of lineage(p))all.add(k)
  ancestors.set(id,all)
  return all
 }
 function frequency(f){
  const m=/^(\d+)\/(\d+)$/.exec(f)
  if(m)return Math.min(1,(Number(m[1])+1)/(Number(m[2])+2))
  return ({'Very rare':.02,Occasional:.17,Frequent:.55,'Very frequent':.89,Obligate:1})[f]??.5
 }
 const sizes=entries.map(([,data],i)=>{
  const above=new Set(),own=new Map()
  for(const [label,id,f] of data[2]){
   labels.set(id,label)
   own.set(id,frequency(f))
   for(const p of lineage(id))above.add(p)
  }
  for(const k of above)add(postings,k,i)
  for(const [k,f] of own)add(direct,k,[i,f])
  return own.size
 })
 const ic=id=>Math.log((entries.length+1)/(1+(postings.get(id)?.length||0)))
 // Match broader terms conservatively. A single finding contributes at most once per record.
 function compare(ids,config={}){
  const {legacy=false,boost=.3,penalty=.25,broad=.68,related=.34,power=1,offset=10}=config
  const list=[...new Set(ids)]
  const unique=legacy?list:list.filter(id=>!list.some(x=>x!==id&&lineage(x).has(id)))
  if(unique.length<2)return []
  const n=entries.length,weights=new Float64Array(n),hits=new Uint16Array(n),exact=new Uint16Array(n)
  const best=new Float64Array(n),touched=[]
  for(const id of unique){
   const put=(i,value)=>{
    if(value<=best[i])return
    if(!best[i])touched.push(i)
    best[i]=value
   }
   if(!legacy){
    for(const p of lineage(id)){
     const info=ic(p)
     if(p!==id&&info<2.2)continue
     if(p!==id)for(const [i] of direct.get(p)||[])put(i,info*broad)
     if(info>=2.8||p===id)for(const i of postings.get(p)||[])put(i,info*(p===id?broad:related))
    }
   }
   const df=direct.get(id)||[]
   for(const [i,f] of df){
    exact[i]++
    put(i,legacy?Math.log((n+1)/df.length):(.5+ic(id))*(1+boost*(f-.5)))
   }
   for(const i of touched){
    hits[i]++
    weights[i]+=Math.pow(best[i],power)
    best[i]=0
   }
   touched.length=0
  }
  const out=[]
  for(let i=0;i<n;i++){
   if(hits[i]<2||!exact[i]||sizes[i]<2)continue
   const score=legacy?weights[i]:Math.pow(weights[i],1/power)/Math.pow(1+sizes[i]/offset,penalty)
   out.push({entry:entries[i],n:exact[i],shared:hits[i],score})
  }
  return out.sort((a,b)=>(legacy?b.n-a.n:0)||b.score-a.score||a.entry[1][0].localeCompare(b.entry[1][0]))
 }
 return {compare,labels}
}
