// Read both legacy key sets without changing them. Write only after an explicit toggle.
window.AtlasMarks=(()=>{
 let transient
 const valid=k=>typeof k==='string'&&/^[A-Z]{3}\|[a-z0-9-]+$/.test(k)
 function read(){
  if(transient)return transient.slice()
  let list=[]
  for(const key of ['citytest.favs100','citytest.pins100'])try{
   const entries=JSON.parse(localStorage.getItem(key)||'[]')
   if(Array.isArray(entries))list.push(...entries.filter(valid))
  }catch{}
  return Array.from(new Set(list))
 }
 function toggle(k,on){
  let list=read().filter(x=>x!==k)
  if(on&&valid(k))list.unshift(k)
  try{
   localStorage.setItem('citytest.favs100',JSON.stringify(list))
   localStorage.setItem('citytest.pins100',JSON.stringify(list))
   transient=null
   return true
  }catch{transient=list;return false}
 }
 function watch(fn){
  addEventListener('pageshow',e=>{if(e.persisted)fn()})
  addEventListener('storage',e=>{if(!e.key||['citytest.favs100','citytest.pins100'].includes(e.key))fn()})
 }
 return {read,toggle,watch}
})()
