const depots=['Cakung','Belawan','Panjang'],months=['Desember','November','Oktober'],last=[20,30,31],
services=['Perbaikan','Lift on/off','Pencucian','Demurrage','Segel'], short=['Des','Nov','Okt'],
clients=['Samudra Lintas','Bahari Utama','Aruna Kargo','Laut Biru','Meridian Raya','Selat Logistik'],
issues=['Belum ditagih','Tarif berbeda','Volume kurang'], statuses=['Perlu ditinjau','Dikonfirmasi','Sudah ditagih','Kas diterima','Dikecualikan','Sesuai'],
palette=['#008c84','#3787db','#f4a342','#8066cb','#e06c6b'],
codes=['RPR','LFT','WSH','DMR','SEA'],units=['jam','gerakan','unit','hari','unit'];
function build(){
 let seed=2773,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296),pick=n=>Math.floor(rand()*n);
 const data=[]
 for(let m=0;m<3;m++)for(let day=1;day<=last[m];day++){
  let vol=99+pick(37),risk=.029+rand()*.036+(day%8===6?.043:0)
  for(let i=0;i<vol;i++){
   let n=data.length+1,a=rand(),d=a<.44?0:a<.78?1:2,k=pick(6),s=[0,1,1,1,1,2,2,2,3,4][pick(10)]
   let rate=([450,275,185,350,125][s]+[0,15,30,45,10,5][k])*1000
   let qty=1+pick([10,2,4,6,4][s]),bad=rand()<risk*[1.15,1,.91,.7,1][s]*[1.16,1,.83][d]
   let type=bad?(rand()<.49?0:(qty===1||rand()<.47)?1:2):-1
   let billedQty=type===0?0:type===2?1+pick(qty-1):qty,billedRate=type===1?rate-5000*(5+pick(10)):rate
   let target=qty*rate,original=billedQty*billedRate,delta=target-original,cash=rand()<.77?original:0
   data.push({n,m,day,d,k,s,type,qty,rate,billedQty,billedRate,target,original,delta,cash,id:'IT-'+(12-m)+String(day).padStart(2,'0')+'-'+String(i+1).padStart(3,'0'),ref:'WO-'+(802001+n),invoice:original?'INV-'+(505001+n):'—',contract:'KTR-26-0'+(k+1)+' / '+codes[s]})
  }
 }
 return data
}
const data=build(),key='intercon-rev-sim-v1';
let log=[]
try{log=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(log))log=[]}catch{}
function facts(x){
 let history=log.filter(l=>l.n===x.n),status=history.length?history.at(-1).status:x.delta?0:5
 let corrected=[2,3].includes(status)?x.delta:0,receipt=status===3?x.delta:0
 let value=x.target-(status===4?x.delta:0),invoiceValue=x.original+corrected,received=x.cash+receipt
 return {...x,status,value,invoiceValue,received,corrected,receipt,outstanding:invoiceValue-received,gap:value-invoiceValue}
}
const sum=(a,k)=>a.reduce((v,r)=>v+r[k],0)
function totals(rows){
 let a={};for(let k of ['value','gap','invoiceValue','received','corrected','receipt','outstanding','delta'])a[k]=sum(rows,k)
 a.pending=sum(rows.filter(x=>x.status===0),'gap');a.valid=a.gap-a.pending;a.count=rows.filter(x=>x.gap>0).length
 return a
}
function projection(a,v,p){let bill=a.valid+Math.round(a.pending*v/100),cash=Math.round(bill*p/100);return {bill,cash,remain:bill-cash}}
