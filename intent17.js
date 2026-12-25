window.AtlasSearch=(()=>{
const {cities:C,b:B,vocab}=window.AtlasIndex
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/台/g,'臺').replace(/[\s·，,、。？?！!「」]/g,'')
const words=s=>s.split('|').map(norm)
const countries={
'臺灣|taiwan':'TPE TYU RMQ KHH TNN','日本|japan':'TYO OSA FUK','韓國|南韓|korea':'SEL PUS','中國大陸|中國|大陸|china':'BJS SHA SZX HGH CAN CTU SZV','印尼|印度尼西亞':'JKT SUB','泰國':'BKK','馬來西亞|大馬':'KUL PEN','越南':'SGN HAN DAD','菲律賓':'MNL CEB','柬埔寨':'PNH','印度':'BLR DEL BOM HYD PNQ MAA','孟加拉':'DAC','巴基斯坦':'KHI','以色列':'TLV','阿聯':'DXB AUH','沙烏地':'RUH','土耳其':'IST','卡達':'DOH','哈薩克':'ALA','烏茲別克':'TAS','英國|英格蘭':'LON MAN','法國':'PAR','德國':'BER MUC HAM','荷蘭':'AMS','瑞典':'STO','瑞士':'ZRH','西班牙':'MAD BCN','葡萄牙':'LIS','愛爾蘭':'DUB','丹麥':'CPH','芬蘭':'HEL','愛沙尼亞':'TLL','波蘭':'WAW','義大利|意大利':'MIL','奧地利':'VIE','捷克':'PRG','奈及利亞|尼日利亞':'LOS','肯亞':'NBO','埃及':'CAI','南非':'CPT JNB','摩洛哥':'CAS','迦納':'ACC','盧安達':'KGL','塞內加爾':'DKR','衣索比亞':'ADD','美國|usa':'SFO NYC BOS LAX SEA AUS CHI MIA WAS DFW PHL','加拿大':'YTO YVR YMQ','巴西':'SAO','墨西哥':'MEX MTY','哥倫比亞':'BOG MDE','阿根廷':'BUE','智利':'SCL','秘魯':'LIM','澳洲|澳大利亞|australia':'SYD MEL'
}
const extra={SFO:'舊金山|矽谷|三藩市|sanfrancisco',SGN:'胡志明|西貢',NYC:'nyc',CEB:'宿霧',PEN:'檳城|喬治市',WAS:'華盛頓',BLR:'班加羅爾|bangalore',SYD:'悉尼',SEL:'漢城',KHH:'高雄市',BKK:'曼谷',SZX:'深圳'}
const regions=[...new Set(C.map(c=>c.region))]
const places=[]
for(const c of C)for(const term of [c.zh,c.en,...(extra[c.id]||'').split('|')].filter(Boolean))places.push({term:norm(term),name:c.zh,city:c})
for(const [names,ids] of Object.entries(countries))for(const term of words(names))places.push({term,name:names.split('|')[0],ids:ids.split(' ')})
for(const r of [...regions,'亞洲','歐美','東協','拉美','中東','中亞','美洲','南美洲','南美','東北亞','歐盟']){
 let rs=({'亞洲':regions.slice(0,4),'歐美':['北美','歐洲'],'東協':['東南亞'],'拉美':['拉丁美洲'],'中東':['中東與中亞'],'中亞':['中東與中亞'],'美洲':['北美','拉丁美洲'],'南美洲':['拉丁美洲'],'南美':['拉丁美洲'],'東北亞':['東亞']})[r]||[r]
 if(r==='歐盟')continue
 let list=C.filter(c=>rs.includes(c.region))
 if(r.startsWith('南美'))list=list.filter(c=>!['MEX','MTY'].includes(c.id))
 if(r==='中亞'||r==='中東')list=list.filter(c=>['ALA','TAS'].includes(c.id)===(r==='中亞'))
 if(r==='東北亞')list=list.filter(c=>['TYO','OSA','FUK','PUS','SEL'].includes(c.id))
 places.push({term:r,name:r,ids:list.map(c=>c.id)})
}
places.sort((a,b)=>b.term.length-a.term.length)
const aliases=[
'咖啡|咖啡廳|coffee|cafe','手搖|奶茶|飲料店|珍奶|茶飲|bubbletea','雲端廚房|外送餐廳','健康餐|餐盒|健身餐|減脂餐|送便當','異國料理|餐廳|台菜','酒吧|精釀|啤酒','烘焙|麵包|蛋糕店','餐車','素食|植物肉|蔬食','共享廚房',
'二手精品|奢侈品','二手衣|古著','跨境電商|跨境銷售|品牌出海|dtc','無人商店|自助商店','寵物用品|貓糧|狗糧','單車|腳踏車|自行車','超市|進口食品','直播帶貨|直播電商','家具|家居','寵物旅館|寵物寄宿|寵物美容|狗旅館',
'洗衣|洗衣店','打掃|家事|清潔|清掃','理髮|美髮|剪髮','美甲|美睫','健身房|健身教練|瑜伽','搬家','婚禮|婚顧','水電|修繕','居服|居家照護|長照|照服員|照顧老人|居家照顧|到府照顧|居家養老|eldercare','日照中心|日間照顧|日托',
'牙醫|牙科','醫美','復健|物理治療','遠距醫療|視訊看診','心理健康|心理諮商|心理諮詢','藥局|保健品','無障礙|輔具','語言學校|英語教室','補習|安親','程式課|ai培訓|ai教學|ai課程|ai教育|ai內訓',
'保母|托嬰|托育|幼兒園','才藝班|steam','線上課程|線上學習','樂齡學習|長者社交','遊學|留學','技職|證照','精品旅館|飯店|酒店|旅館','青旅|青年旅館','短租|民宿|airbnb','導覽|導遊|在地體驗',
'露營','潛水|戶外運動','密室逃脫|沉浸式','溫泉|療癒','會展|活動企劃','攝影|拍片','網紅|創作者經紀','品牌諮詢|品牌策略顧問|品牌設計|設計公司|品牌顧問|品牌策略|平面設計|品牌工作室|branding','遊戲|game','音樂|演唱會',
'手作|工藝','特效|動畫','ai影音|ai影片|ai內容|ai創作','記帳|會計軟體','it代管|it外包','資安|網路安全','ai導入|導入ai|ai轉型|ai顧問|人工智慧導入|流程自動化|企業ai|ai自動化|ai代理','網站|網頁設計|app開發','行動支付|金流|電子支付|手機支付','資料中心|機房',
'手機維修|3c維修','招募|獵頭','無人機','太陽能|光電','電動車|充電樁|充電站','儲能','回收|再製','省電|節能|綠建築','垂直農場|水耕','零廢棄|補充站',
'碳盤查|esg|減碳顧問','淨水|水處理','外送|最後一哩|快遞','冷鏈|冷藏配送','國際物流|國際貨運|海運','小量代工|打樣|代工廠','3d列印','派遣','團膳','公司設立|外商落地',
'共同工作|共享辦公','迷你倉|倉儲','共居','學生宿舍','銀髮住宅|老人住宅','物業','停車','陪診|陪病|陪同就醫|陪長輩看醫生|陪爸媽去醫院|陪長輩去醫院|陪老人去醫院|陪家人看病|陪老人看病|陪父母看病|陪老人就醫','ai家教'
]
aliases.splice(90,0,'設備維修|設備保養|工業維修')
if(aliases.length!==B.length)throw Error('需要同步生意別名')
const exact=[]
B.forEach((b,i)=>{for(const term of [norm(b.zh),norm(b.id.replaceAll('-',' ')),...words(aliases[i])])exact.push({term,i})})
exact.sort((a,b)=>b.term.length-a.term.length)
const themes=[
 ['銀髮|高齡|老人|養老|長輩|樂齡|老年|老齡',[28,29,36,43,95,98]],['寵物|毛孩|貓狗',[14,19]],['照護|醫療|醫療保健|健康產業',[28,29,30,31,32,33,34,35,36,98]],['親子|兒童|小朋友|小孩',[38,40,41,99]],['餐飲|美食|飲食|餐食',[0,1,2,3,4,5,6,7,8,9,88]],['教育|培訓|教學',[37,38,39,40,41,42,43,44,45,99]],['物流|運輸',[82,83,84]],['製造|工廠|工業|工廠服務',[85,86,90]],['電商|網購|網店',[12,17]],['旅遊|觀光|旅行',[46,47,48,49,50,51,52,53]],['住宿',[46,47,48]],['ai|人工智慧|人工智能|生成式',[39,62,66,99]],['能源|綠能',[73,74,75,77]],['品牌|設計',[57]],['創意|文創',[54,55,56,57,58,59,60,61,62]],['科技|數位服務',[63,64,65,66,67,68,69,70,71,72]],['綠色|永續|環保',[73,74,75,76,77,78,79,80,81]],['不動產|房地產',[91,92,93,94,95,96,97]],['零售',[10,11,12,13,14,15,16,17,18]],['b2b|企業服務',[63,64,65,66,67,80,83,84,85,86,87,88,89,90]]
]
function classify(text){
 const hit=new Set(),terms=[]
 for(const {term,i} of exact)if(text.includes(term)){hit.add(i);text=text.replaceAll(term,' ')}
 if(hit.size)return {ids:[...hit],terms}
 for(const [ns,list] of themes){
   const keyword=words(ns).find(k=>text.includes(k))
   if(keyword){terms.push(keyword==='ai'?'AI':keyword);list.forEach(i=>hit.add(i));text=text.replaceAll(keyword,' ')}
 }
 if(hit.size)return {ids:[...hit],terms}
 const scores=new Map()
 for(const term of text.match(/[\u3400-\u9fff]+|[a-z]+/g)||[]){
   for(let j=0;j<term.length;j++)for(let k=Math.min(4,term.length-j);k>=2;k--){
    const word=term.slice(j,j+k),vec=vocab[word]
    if(!Array.isArray(vec)||terms.includes(word))continue
    terms.push(word)
    for(let a=0;a<vec.length;a+=2)scores.set(vec[a],(scores.get(vec[a])||0)+vec[a+1]*(k/2))
    j+=k-1;break
   }
 }
 const ranked=[...scores].sort((a,b)=>b[1]-a[1])
 return {ids:ranked.filter(v=>v[1]>=21&&v[1]>=ranked[0][1]*.68).slice(0,3).map(v=>v[0]),terms,inferred:!!ranked.length}
}

function translate(v){
 const pairs=[
 [/\bsouth[ -]?east asia\b/gi,'東南亞'],[/\bnorth america\b/gi,'北美'],[/\beurope\b/gi,'歐洲'],[/\bafrica\b/gi,'非洲'],[/\bunited states\b/gi,'美國'],[/\b(uk|united kingdom)\b/gi,'英國'],[/\b(germany|france|spain|italy|india|indonesia|thailand|vietnam|malaysia|canada|brazil)\b/gi,k=>({germany:'德國',france:'法國',spain:'西班牙',italy:'義大利',india:'印度',indonesia:'印尼',thailand:'泰國',vietnam:'越南',malaysia:'馬來西亞',canada:'加拿大',brazil:'巴西'})[k.toLowerCase()]],
 [/\b(exclude|excluding|except|without)\b/gi,'排除'],[/\b(compare|versus|vs\.?|and|with|in|between|or|for|the|a|an|of|what|are|is)\b/gi,' '],
 [/\b(home care|elderly care|elder care|senior care|long[ -]term care)\b/gi,'長照'],[/\b(coffee shops?|cafés?|cafes?)\b/gi,'咖啡'],[/\b(boba|bubble tea)\b/gi,'手搖飲'],[/\b(ai adoption|ai consulting|ai automation)\b/gi,'AI導入'],[/\bchildcare\b/gi,'托育'],[/\blow (cost|budget|capital)\b/gi,'小本'],[/\brisks?\b/gi,'風險'],[/\b(costs?|pricing|prices?)\b/gi,'成本'],[/\bcompetition\b/gi,'競爭'],[/\b(demand|customers?)\b/gi,'需求'],[/\b(laws?|regulations?)\b/gi,'法規'],[/\b(trends?|growth|latest)\b/gi,'趨勢'],[/\bKyoto\b/gi,'京都'],[/\bAuckland\b/gi,'奧克蘭'],
 [/台北市|臺北市/g,'臺北'],[/铲屎官|毛小孩/g,'寵物'],[/托兒|托幼/g,'托育'],[/照顧失能家人|居家照顾|居家养老|到宅照顧|长护/g,'長照'],[/上班族午餐|健身便當/g,'健康餐盒'],[/手摇饮|珍珠奶茶/g,'手搖飲'],[/比较|對照/g,'比較'],[/创业/g,'創業'],[/亚洲/g,'亞洲'],[/东南亚/g,'東南亞'],[/不看|去掉|剔除/g,'排除'],[/日本東京/g,'東京']]
 for(const [a,b] of pairs)v=v.replace(a,b)
 return v
}
function parse(str,opt={}){
 str=str.replace(/\b[a-zA-Z]{3}\b/g,word=>C.find(c=>c.id===word.toUpperCase()&&(str.trim()===word||word===word.toUpperCase()&&/[\u3400-\u9fff]|\bvs\b/i.test(str)))?.zh||word)
 let text=norm(translate(str)).replace(/(排除|不含|不要|避開|除了)日本東京/g,'排除東京').replace(/长照/g,'長照').replace(/風險|风险/g,'風險').replace(/竞争/g,'競爭').replace(/法规/g,'法規').replace(/预算/g,'預算').replace(/台湾|臺湾/g,'臺灣').replace(/东京/g,'東京').replace(/人工智能|人工智慧/g,'ai').replace(/护理/g,'照護').replace(/电商/g,'電商')
 text=text.replace(/陪.{0,6}(?:就醫|看醫生|看病|去醫院)/g,'陪診')
 text=text.replace(/小本生意|小額創業|小錢創業|少少的錢|資金少|少資本/g,'小本').replace(/AI落地|工廠用ai|導入生成式ai|ai落地|智慧工廠|工廠自動化/g,'導入ai').replace(/老人照顧|居家照顧老人|在家照護|照顧長輩|照顧爸媽|照顧父母/g,'長照').replace(/(?:父母|爸媽|長輩).{0,5}(?:就醫|看診|看病|看醫生)/g,'陪診')
 const picked=[],excluded=[]
 let origin=text.match(/(?:把|從|將)([^\s]{2,4}?)(?:的|出發).*?(?:帶到|銷往|拓展到|進入|到|打入|賣到)/)
 if(origin&&places.some(p=>p.term===origin[1]))text=text.replace(origin[1],' ')
 const dest=text.match(/(?:打入|銷往|賣到|帶到|進軍|出海到|拓展到|出口到)(.+)/)?.[1]
 if(dest&&places.some(p=>dest.includes(p.term))){
  const cut=text.length-dest.length
  let intro=text.slice(0,cut)
  for(const p of places)intro=intro.replaceAll(p.term,' ')
  text=intro+dest
 }
 for(const p of places){
   const ix=text.indexOf(p.term)
   if(ix<0)continue
   const neg=['不要','不含','排除','除了','避開'].some(k=>text.includes(k+p.term))||text.includes(p.term+'除外')||text.includes(p.term+'以外')
   ;(neg?excluded:picked).push(p)
   text=text.replaceAll(p.term,' ')
 }
 if(!picked.length&&!excluded.length)for(const c of C)if(new RegExp('(?:^|[^a-zA-Z])'+c.id+'(?:$|[^a-zA-Z])').test(str))picked.push({city:c,name:c.zh})
 picked.sort((a,b)=>norm(translate(str)).indexOf(a.term)-norm(translate(str)).indexOf(b.term));const specific=picked.filter(p=>p.city),geo=picked.filter(p=>p.city||!specific.some(c=>p.ids.includes(c.city.id)))
 const ids=geo.flatMap(p=>p.ids||[p.city.id]),omit=excluded.flatMap(p=>p.ids||[p.city.id])
 const cap=opt.cap||(/低資本|資本低|小本|低成本|低預算|預算有限|資金有限|資金不多|輕資產|低門檻|小資創業|少量資金|本錢少|成本低|預算不高/.test(text)?'低':/中資本|中等資本/.test(text)?'中':/高資本|重資產/.test(text)?'高':'')
 const {ids:biz,terms,inferred}=classify(text.replace(/(?:支付意願|實付|誰付錢|付費意願|有沒有人買單|有沒有人付費)/g,' '))
 const pool=C.filter(c=>(!ids.length||ids.includes(c.id))&&!omit.includes(c.id)&&(!opt.area||opt.area===c.region))
 const focus=/風險|风险|障礙|困難|挑戰|注意/.test(text)?'risk':/成本|價格|費用|定價|多少錢|花多少|要多少錢/.test(text.replace(/低成本|成本低/g,''))?'cost':/競爭|對手|競品/.test(text)?'competition':/法規|執照|管制/.test(text)?'regulation':/需求|消費者|顧客|客群/.test(text)?'demand':'verdict'
 const trending=/最新|現在|變化|今天|本週|最近|成長|增長|成長率|增速|動能|爆發|趨勢|新興|潛力/.test(text)
 const labels=[...new Set([...geo.map(p=>p.name),...excluded.map(p=>'排除'+p.name),opt.area,cap&&cap+'資本',...(biz.length<=3?biz.map(i=>B[i].zh):terms),opt.deep&&'有深入卡'].filter(Boolean))]
 const unsupported=/奧斯陸|溫州|新北市|紐西蘭|沖繩|漢諾威|鹿特丹|羅馬|里昂|日內瓦|溫布頓|倫敦以外的劍橋|瑞典以外的哥德堡|昆明|廈門|福州|青島|濟州|名古屋|歐盟|紐西蘭|奧克蘭|京都|沖繩|橫濱|北海道|札幌|名古屋|澳門|新北|新竹|基隆|嘉義|屏東|花蓮|宜蘭|彰化|峇里島|巴厘島|紐奧良|西安|武漢|南京|重慶|珠海|波特蘭|邁阿密海灘|烏克蘭|俄羅斯|莫斯科|緬甸|蒙古|冰島|挪威|布魯塞爾/.exec(text)
 const known=!!(biz.length||geo.length||omit.length||cap||opt.area||/全部|全球|全世界|有哪些生意|適合創業|我想創業|想找商機/.test(text))
 const mode=unsupported?'outside':!known?'unknown':!biz.length&&!cap&&geo.length&&text.replace(/(比較|對比|適合|有什麼|哪裡|做什麼|有哪些|發展|創業|市場|條件|需求|想看|城市|機會|生意|商機|可以|風險|產業|投資|什麼|如何|的|在|我想|想|要|怎麼|好|和|與|或|哪個|和|都|能|開|店|做|哪座|最新|成長|變化|最近|趨勢|\s)/g,'').trim().length>2?'unclear':'ok'
 return {geoNames:[...geo.map(p=>p.name),...excluded.map(p=>"排除"+p.name)],pool,cap,biz,terms,inferred,focus,labels,mode,unsupported:unsupported?.[0],trending,explicit:specific.length,deep:opt.deep}
}
function run(q,opt={}){
 const m=parse(q,opt)
 if(m.mode!=='ok')return {...m,rows:[],total:0}
 const matches=[]
 for(const c of m.pool)for(const i of m.biz.length?m.biz:B.keys()){
  const b=B[i],deep=c.h[i]==='1'
  if(m.cap&&m.cap!==b.capital||m.deep&&!deep)continue
  matches.push({b,c,score:+c.s[i],p:c.p[i],deep,i})
 }
 matches.sort((a,b)=>b.score-a.score||b.deep-a.deep||b.p-a.p||a.i-b.i)
 const rows=[],seen=new Set(),uniqueCities=m.pool.length>1
 if(m.biz.length>1&&m.biz.length<=3&&m.explicit>1){
  for(const i of m.biz)for(const c of m.pool){const row=matches.find(v=>v.c===c&&v.i===i);if(row)rows.push(row)}
 }else for(const r of matches){
   const key=uniqueCities?r.c.id:r.i
   if(!seen.has(key)){seen.add(key);rows.push(r)}
 }
 const tied=matches.filter(r=>r.score===matches[0]?.score).length
 return {...m,rows,total:matches.length,tied}
}
return {run,parse,regions,B,translate}
})()
