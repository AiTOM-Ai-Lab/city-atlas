;(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return
 const viewer=new IntersectionObserver(items=>{
  for(const item of items)if(item.isIntersecting){
   item.target.classList.add('page-reveal')
   viewer.unobserve(item.target)
  }
 },{threshold:0,rootMargin:'0px 0px -6% 0px'})
 document.querySelectorAll('.i-head,.i-sec,.i-lead,.atlas-home #changes,.picksHome,.places,.top7,.atlas-decision .top,.atlas-decision section,.atlas-home .copy,.heading,.desk').forEach(e=>viewer.observe(e))
})()
