(()=>{// L21 效能：原本一次抓整個 sky-N.json（10 個城市、約 1.4–2.1 MB）只為顯示 1 張圖。
// 改為只載入該城市自己的圖檔 media/sky/<城市>.webp（內容與 sky-N.json 內的圖逐位元組相同）。
const ids=new Set(["ACC","ADD","ALA","AMS","AUH","AUS","BCN","BER","BJS","BKK","BLR","BOG","BOM","BOS","BUE","CAI","CAN","CAS","CEB","CHI","CPH","CPT","CTU","DAC","DAD","DEL","DFW","DKR","DOH","DUB","DXB","FUK","HAM","HAN","HEL","HGH","HKG","HYD","IST","JKT","JNB","KGL","KHH","KHI","KUL","LAX","LIM","LIS","LON","LOS","MAA","MAD","MAN","MDE","MEL","MEX","MIA","MIL","MNL","MTY","MUC","NBO","NYC","OSA","PAR","PEN","PHL","PNH","PNQ","PRG","PUS","RMQ","RUH","SAO","SCL","SEA","SEL","SFO","SGN","SHA","SIN","STO","SUB","SYD","SZV","SZX","TAS","TLL","TLV","TNN","TPE","TYO","TYU","VIE","WAS","WAW","YMQ","YTO","YVR","ZRH"]);
window.testPhoto=async (el,id)=>{
 el.dataset.sceneKey=id;
 if(!ids.has(id))return;
 el.onerror=()=>{el.onerror=null;if(window.testThumbs&&window.testThumbs[id])el.src=window.testThumbs[id]};
 el.src='media/sky/'+id+'.webp';
};
})();
