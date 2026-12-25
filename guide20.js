;(()=>{
 const byId=id=>document.getElementById(id)
 const buttons=[...byId('guideNav').querySelectorAll('button')]
 const panels=buttons.map(button=>byId(button.getAttribute('aria-controls')))
 let request
 function index(){return Promise.resolve(window.AtlasIndex)}
 async function matrix(){
   const host=byId('matrix20')
   if(host.querySelector('table'))return
   try{
     const data=await index()
     const cities=['TPE','TYO','SIN','LON'].map(id=>data.cities.find(c=>c.id===id))
     const trades=['home-elder-care','senior-daycare','medical-escort','specialty-coffee'].map(id=>data.b.findIndex(b=>b.id===id))
     const table=document.createElement('table')
     table.setAttribute('aria-label','四座城市的收錄狀態')
     const head=table.createTHead().insertRow()
     for(const name of ['生意',...cities.map(c=>c.zh)]){
       const th=document.createElement('th');th.scope='col';th.textContent=name;head.append(th)
     }
     const body=table.createTBody()
     for(const i of trades){
       const row=body.insertRow(),th=document.createElement('th')
       th.scope='row';th.textContent=data.b[i].zh;row.append(th)
       for(const c of cities){
         const a=document.createElement('a'),deep=c.h[i]==='1'
         a.href='explore.html?view=map#city-'+c.id.toLowerCase()+'-'+data.b[i].id
         a.className=deep?'deep20':''
         a.title=c.zh+' · '+data.b[i].zh+' · '+(deep?'有深入卡':'僅有索引')
         a.setAttribute('aria-label',a.title)
         row.insertCell().append(a)
       }
     }
     const key=document.createElement('small')
     key.innerHTML='<i class="deep20"></i>有深入卡<i></i>僅有索引'
     host.replaceChildren(table,key)
   }catch{host.textContent='暫時讀不到收錄狀態，請直接打開完整矩陣。'}
 }
 async function saved(){
   const host=byId('saved20')
   const list=window.AtlasMarks?.read()||[]
   const empty=()=>{host.innerHTML='<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M5 33V5q0-2 2-2h18q2 0 2 2v28L16 25Z"/></svg><strong>從第一筆收藏開始</strong><a href="search.html?v=20&case=care">搜尋居家長照，挑選想留的城市 →</a>'}
   if(!list.length)return empty()
   try{
     const data=await index()
     const valid=list.map(k=>{const [id,b]=k.split('|');return [data.cities.find(c=>c.id===id),data.b.find(t=>t.id===b)]}).filter(([c,t])=>c&&t)
     if(!valid.length)return empty()
     const heading=document.createElement('strong');heading.textContent='已收藏 '+valid.length+' 筆'
     host.replaceChildren(heading)
     for(const [c,b] of valid.slice(0,3)){
       const link=document.createElement('a')
       link.href='explore.html?view=map#city-'+c.id.toLowerCase()+'-'+b.id
       link.textContent=c.zh+' · '+b.zh+' ↗'
       host.append(link)
     }
   }catch{host.textContent='暫時讀不到收藏摘要，請打開我的收藏。'}
 }
 function activate(i){
   buttons.forEach((button,j)=>{button.setAttribute('aria-pressed',String(i===j));panels[j].hidden=i!==j})
   if(i===2)matrix()
   if(i===3)saved()
 }
 buttons.forEach((button,i)=>{
   button.onclick=()=>activate(i)
   button.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.preventDefault()
     const next=(i+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length
     buttons[next].focus();activate(next)
   }
 })
 window.AtlasMarks?.watch(()=>{if(!panels[3].hidden)saved()})
})()
