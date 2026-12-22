
const $=id=>document.getElementById(id)
const paths={
overview:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
file:"M6 3h9l4 4v14H5V3z M14 3v5h5M9 12h6m-6 4h6",
list:"M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M3 9h18M8 9v11M3 14.5h18",
sim:"M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
history:"M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2",
help:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01",
pin:"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
calendar:"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18m-14 4h1m4 0h1m4 0h.1M7 17h1",
download:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",down:"M6 9l6 6 6-6",right:"M9 5l7 7-7 7",x:"M6 6l12 12M6 18 18 6",
ai:"M10 3C9 10 8 11 2 12c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9M19 2v6m-3-3h6m-3 12v4m-2-2h4",
cube:"M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5",
wallet:"M20 8H5a2 2 0 0 1 0-4h14v4M3 6v12q0 2 2 2h15V8m1 4h-6v4h6z",
clock:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2",
check:"M4 12l5 5 11-11",reset:"M3 10a9 9 0 1 1 2 8M3 4v6h6"
}
function icon(name){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`}
const fmt=(n,dec=0)=>n.toLocaleString('id-ID',{maximumFractionDigits:dec}),rp=n=>'Rp'+fmt(n),pct=(a,b)=>b?fmt(100*a/b,1)+'%':'—',mini=n=>n>=1e9?'Rp'+fmt(n/1e9,2)+' miliar':n>=1e6?'Rp'+fmt(n/1e6,2)+' jt':rp(n)
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function select(label,opts,value,fn,ic=''){
 return `<label class="select">${ic?icon(ic):''}<select aria-label="${label}" onchange="${fn}">${opts.map((txt,i)=>`<option value="${i}" ${i===value?'selected':''}>${txt}</option>`).join('')}</select>${icon('down')}</label>`
}
let page=location.hash==='#faktur-pajak'?4:0,mon=0,depot=-1,group=0,frequency=0,rows=[],a={},offset=0,view=[],confirmPct=80,payPct=75,delayed,modal=$('panel')
const names=['Ringkasan','Transaksi','Simulasi','Riwayat','Faktur pajak'],titles=['INTELLIGENCE REVENUE ASSURANCE - IRA','Rincian transaksi','Simulasi pemulihan','Riwayat peninjauan','Faktur pajak'],
metric=['Semua transaksi','Potensi tagihan','Ada tagihan','Ada pembayaran','Piutang terbuka','Tagihan koreksi','Kas dari koreksi']
const emptyFilter=()=>({scope:0,s:-1,k:-1,issue:-1,status:-1,from:0,to:0,q:'',sort:0})
let f=emptyFilter()
function go(i,opt={}){
 if(i===4 || location.hash==='#faktur-pajak'){
  const hash=i===4?'#faktur-pajak':''
  if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash)
 }
 if(i===4){fpState.start=0;if(page!==4)fpState.q=''}
 page=i;offset=0;f={...emptyFilter(),...opt};render();window.scrollTo(0,0)
}
function change(d,m){depot=d;mon=m;go(page,page===1?{...f,from:0,to:0,q:''}:{})}
function render(){
 rows=data.filter(x=>x.m===mon&&(depot<0||x.d===depot)).map(facts);a=totals(rows)
 $('nav').innerHTML=[0,1,4,2,3].map(i=>`<button ${page===i?'class="active" aria-current="page"':''} onclick="${i===4?'fpOpen()':'go('+i+')'}">${icon(['overview','list','sim','history','file'][i])}${names[i]}</button>`).join('')
 $('info').innerHTML=icon('help');$('heading').textContent=titles[page]
 $('filters').innerHTML=select('Depo',['Semua depo',...depots],depot+1,'change(+this.value-1,mon)','pin')+
 select('Periode layanan',months.map((m,i)=>i?m+' 2026':'1–20 Des 2026'),mon,'change(depot,+this.value)','calendar')+`<button class="dark" title="Ekspor CSV" aria-label="Ekspor CSV" onclick="download()">${icon('download')}<span>Ekspor CSV</span></button>`
 $('content').innerHTML=[overview,transactions,sim,historyPage,fpTab][page]()
 if(page===0){charts()}else if(page===1){listRows()}else if(page===2)calc();else if(page===4)fpList()
}
function focusLine(){
 if(!a.count)return '<div class="notice gap">Semua selisih telah ditinjau. Periksa piutang terbuka untuk menindaklanjuti pembayaran.</div>'
 let sets=[]
 for(let d=0;d<depots.length;d++)for(let j=0;j<services.length;j++){
 let picks=rows.filter(x=>x.gap>0&&x.d===d&&x.s===j)
 if(picks.length)sets.push({d,j,num:picks.length,amount:sum(picks,'gap')})
 }
 let best=sets.sort((u,v)=>v.amount-u.amount)[0]
 return `<div class="notice gap line"><div><b>Fokus pemeriksaan · ${depots[best.d]} / ${services[best.j]}</b><br>${best.num} temuan senilai ${rp(best.amount)} menyumbang ${pct(best.amount,a.gap)} dari seluruh selisih pada pilihan ini.</div><button onclick="depot=${best.d};go(1,{scope:1,s:${best.j}})">Periksa kelompok ini</button></div>`
}
function overview(){
 const st=[['cube','Nilai layanan',a.value,fmt(rows.length)+' transaksi',0,'#316fc8','#e9f1ff'],
 ['file','Sudah ditagihkan',a.invoiceValue,pct(a.invoiceValue,a.value)+' dari nilai layanan',2,'#067e76','#daf5ef'],
 ['wallet','Kas diterima',a.received,pct(a.received,a.invoiceValue)+' dari tagihan',3,'#168354','#e1f6e8'],
 ['clock','Piutang terbuka',a.outstanding,fmt(rows.filter(x=>x.outstanding>0).length)+' transaksi belum lunas',4,'#c36b0c','#fff1df']]
 return `<section class="hero"><div><div class="row">${icon('ai')} Potensi tagihan tambahan</div><div class="amount">${rp(a.gap)}</div><p>${fmt(a.count)} temuan terbuka &nbsp;·&nbsp; ${pct(a.gap,a.value)} dari nilai layanan</p><div class="acts"><button onclick="go(1,{scope:1})">Tinjau temuan</button><button class="ghost" onclick="go(2)">${icon('sim')}Simulasikan pemulihan</button></div></div></section>
 <div class="stats">${st.map(([ic,title,val,desc,scope,c,b])=>`<button class="card stat" title="${rp(val)}" onclick="go(1,{scope:${scope}})"><div class="line"><span class="row"><span class="tile" style="background:${b};color:${c}">${icon(ic)}</span>${title}</span>${icon('right')}</div><strong>${mini(val)}</strong><small>${desc}</small></button>`).join('')}</div>
 ${fpStrip()}
 <div class="charts"><div class="card pad chart"><div class="line"><h2>Tren selisih tagihan</h2>${select('Interval',['Harian','Mingguan'],frequency,'frequency=+this.value;charts()')}</div><div class="sub">Dalam juta rupiah · pilih titik untuk melihat transaksi</div><div class="trend" id="trend"></div></div>
 <div class="card pad chart"><div class="line"><h2>Komposisi selisih</h2>${select('Kelompok',['Layanan','Depo','Pelanggan','Jenis temuan'],group,'group=+this.value;charts()')}</div><div class="sub">Berdasarkan nilai potensi tagihan</div><div id="donut"></div></div></div>
 ${focusLine()}<div class="card pad gap"><div class="line"><h2>Selisih per depo</h2>${depot!==-1?'<button class="bare" onclick="change(-1,mon)">Semua depo</button>':'<span class="sub">Pilih depo untuk menelusuri temuan</span>'}</div><div class="depots" ${depot!==-1?'style="grid-template-columns:1fr"':''}>${depots.map((d,i)=>{
 if(depot>=0&&depot!==i)return ''
 const b=totals(rows.filter(x=>x.d===i))
 return `<button class="linkbox block" onclick="drillDepot(${i})"><div class="line">${d}${icon('right')}</div><strong>${rp(b.gap)}</strong><div class="bartrack"><i style="width:${a.gap?100*b.gap/a.gap:0}%"></i></div><small>${b.count} temuan · ${pct(b.gap,b.value)} dari nilai layanan</small></button>`
 }).join('')}</div></div>
 <div class="card table gap"><div class="line pad"><div><h2>Prioritas peninjauan</h2><div class="sub">Temuan terbuka dengan selisih terbesar</div></div><button class="bare" onclick="go(1,{scope:1})">Lihat semua temuan</button></div>${table(rows.filter(x=>x.gap).sort((x,y)=>y.gap-x.gap).slice(0,5),true)}</div>`
}
function drillDepot(i){depot=i;go(1,{scope:1})}
function charts(){
 if(page!==0)return
 const el=$('trend'),w=el.clientWidth||570,h=w<390?190:218,l=32,top=14,b=h-28,step=frequency?7:1
 const seq=[]
 for(let i=1;i<=last[mon];i+=step){
 let end=Math.min(i+step-1,last[mon])
 seq.push({i,end,label:i+(frequency?'–'+end:'')+' '+short[mon],val:sum(rows.filter(x=>x.day>=i&&x.day<=end),'gap')})
 }
 const max=Math.max(1,...seq.map(x=>x.val)),inc=Math.max(.1,Math.ceil(max/400000)/10),dx=(w-l-16)/(seq.length-1)
 let grid='',dots='',labs='',points=[]
 for(let i=0;i<=4;i++){let y=b-(b-top)*i/4;grid+=`<line x1="${l}" y1="${y}" x2="${w-10}" y2="${y}" stroke="#dbe5ea" stroke-dasharray="4 4"/><text x="${l-8}" y="${y+4}" text-anchor="end">${fmt(inc*i,1)}</text>`}
 seq.forEach(({i,end,val,label},n)=>{
 let x=l+n*dx,y=b-val/1e6/(inc*4)*(b-top)
 points.push([x,y])
 if(frequency||n===0||n===seq.length-1||((i%(w<390?(seq.length>25?10:7):5)===0)&&seq.length-i>(w<390?4:3)))labs+=`<text x="${x}" y="${h-5}" text-anchor="${n===seq.length-1?'end':n?'middle':'start'}">${label}</text>`
 dots+=`<circle cx="${x}" cy="${y}" r="3.6" fill="white" stroke="#008b82" stroke-width="2"/>`
 })
 let line='M'+points[0].join(' ')
 for(let j=1;j<points.length;j++){let [x,y]=points[j],[a,z]=points[j-1];line+='C'+[a+dx*.4,z,x-dx*.4,y,x,y].join(' ')}
 el.innerHTML=`<svg style="height:${h}px" width="${w}" height="${h}" font-family="Inter,Arial" font-size="12" fill="#63758a"><defs><linearGradient id="tint" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#16b6a1" stop-opacity=".3"/><stop offset="1" stop-color="#16b6a1" stop-opacity=".015"/></linearGradient></defs>${grid}<path d="${line}L${w-16} ${b}H${l}Z" fill="url(#tint)"/><path d="${line}" fill="none" stroke="#038d84" stroke-width="2.8"/>${dots}${labs}${seq.map(({i,end,val,label},n)=>{
 let x=points[n][0],msg=label+' · '+rp(val),fn=`go(1,{scope:1,from:${i},to:${end}})`
 return `<rect role="button" aria-label="${msg}" tabindex="0" onkeydown="if(event.key==='Enter')${fn}" class="hit" x="${Math.max(0,x-dx/2)}" y="0" width="${Math.min(w,x+dx/2)-Math.max(0,x-dx/2)}" height="${b+4}" onclick="${fn}" onmouseenter="showtip(this,${x})" onfocus="showtip(this,${x})" onblur="$('tip').hidden=true" onmouseleave="$('tip').hidden=true" />`
 }).join('')}</svg><div class="tip" id="tip" hidden></div>`
 const k=['s','d','k','type'][group],items=[services,depots,clients,issues][group].map((label,i)=>({label,i,val:sum(rows.filter(x=>x[k]===i),'gap')})).filter(x=>x.val).sort((x,y)=>y.val-x.val)
 let parts='',leg='',start=0
 items.forEach(({label,i,val},j)=>{
 let size=val/a.gap*100,fn=group===1?`drillDepot(${i})`:`go(1,{scope:1,${group===3?'issue':k}:${i}})`,color=[...palette,'#437393'][j]
 parts+=`<circle r="79" cx="100" cy="100" stroke="${color}" stroke-width="28" pathLength="100" stroke-dasharray="${items.length===1?100:Math.max(size*.6,size-.55)} 100" stroke-dashoffset="${-start}" onclick="${fn}"><title>${label} · ${rp(val)} · ${pct(val,a.gap)}</title></circle>`
 leg+=`<button onclick="${fn}" title="${rp(val)}"><span class="dot" style="background:${color}"></span>${label}<b>${pct(val,a.gap)}</b></button>`;start+=size
 })
 $('donut').innerHTML=!a.gap?'<div class="empty">Semua temuan telah ditangani.</div>':`<div class="donuts"><div class="ring"><svg viewBox="0 0 200 200" fill="none"><g transform="rotate(-90 100 100)">${parts}</g></svg><div class="hole"><b>${a.count}</b>Temuan</div></div><div class="legend">${leg}</div></div>`
}
function showtip(t,x){let a=$('tip');a.textContent=t.getAttribute('aria-label');a.hidden=false;a.style.left=Math.max(0,Math.min(x-a.offsetWidth/2,$('trend').clientWidth-a.offsetWidth))+'px'}
window.addEventListener('resize',()=>{clearTimeout(delayed);delayed=setTimeout(charts,120)})


function badge(n){return `<span class="chip ${['','blue','blue','green','gray','green'][n]}">${statuses[n]}</span>`}
function table(list,brief=false){
 if(!list.length)return `<div class="empty">Tidak ada transaksi yang cocok dengan pilihan ini.</div>`
 return `<div class="scroll"><table><thead><tr><th>Transaksi</th><th>Pelanggan dan depo</th><th>Layanan</th><th class="num">Selisih</th><th>Status</th>${brief?'':'<th class="num">Nilai layanan</th><th class="num">Tagihan</th><th class="num">Kas</th>'}<th></th></tr></thead><tbody>${list.map(x=>`<tr onclick="detail(${x.n})"><td><button class="bare">${x.id}</button><br><small>${x.day} ${short[x.m]} 2026</small></td><td>${clients[x.k]}<br><small>${depots[x.d]}</small></td><td>${services[x.s]}<br><small>${issues[x.type]||'—'}</small></td><td class="num"><b class="${x.gap?'negative':''}">${rp(x.gap)}</b></td><td>${badge(x.status)}</td>${brief?'':`<td class="num">${rp(x.value)}</td><td class="num">${rp(x.invoiceValue)}</td><td class="num">${rp(x.received)}</td>`}<td>${icon('right')}</td></tr>`).join('')}</tbody></table></div>`
}
function transactions(){
 return `<div class="crumb"><button class="bare" onclick="go(0)">Ringkasan</button>${icon('right')}${depots[depot]||'Semua depo'}${f.from?` ${icon('right')} ${f.from}${f.to===f.from?'':'–'+f.to} ${short[mon]} <button onclick="f.from=0;offset=0;render()" class="bare" aria-label="Hapus rentang tanggal">${icon('x')}</button>`:''}</div>
 <div class="card pad"><div class="query"><input type="search" placeholder="Cari ID, faktur, atau pelanggan" aria-label="Cari transaksi" value="${safe(f.q)}" oninput="f.q=this.value;offset=0;listRows()">${select('Cakupan',metric,f.scope,'setFilter("scope",+this.value)'.replaceAll('"',"'"))}${[['s','Semua layanan',services],['k','Semua pelanggan',clients],['issue','Semua jenis temuan',issues],['status','Semua status',statuses]].map(([prop,l,o])=>select(l,[l,...o],f[prop]+1,`setFilter('${prop}',+this.value-1)`)).join('')}<button class="bare" onclick="go(1)">${icon('reset')}Reset filter</button></div></div>
 <div id="result"></div>`
}
function setFilter(k,v){f[k]=v;offset=0;listRows()}
function filtered(){
 const q=f.q.trim().toLowerCase()
 return rows.filter(x=>(!f.from||(x.day>=f.from&&x.day<=f.to))&&
 [1,x.gap,x.invoiceValue,x.received,x.outstanding,x.corrected,x.receipt][f.scope]&&
 (f.s<0||x.s===f.s)&&(f.k<0||x.k===f.k)&&(f.issue<0||x.type===f.issue)&&(f.status<0||x.status===f.status)&&
 (!q||[x.id,x.ref,x.invoice,x.contract,clients[x.k],x.corrected?'KR-'+x.id:''].join(' ').toLowerCase().includes(q)))
 .sort([(x,y)=>y.gap-x.gap||y.n-x.n,(x,y)=>y.n-x.n,(x,y)=>y.value-x.value,(x,y)=>y.outstanding-x.outstanding][f.sort])
}
function listRows(){
 view=filtered();let v=totals(view),len=view.length
 if(offset>=len)offset=Math.max(0,Math.floor((len-1)/15)*15)
 $('result').innerHTML=`<div class="card table gap"><div class="line pad"><div><h2>${fmt(len)} transaksi</h2><p class="muted">Layanan ${rp(v.value)} · Tagihan ${rp(v.invoiceValue)} · Kas ${rp(v.received)}<br>Selisih ${rp(v.gap)} · Piutang ${rp(v.outstanding)}</p></div>${select('Urutan',['Selisih terbesar','Terbaru','Nilai terbesar','Piutang terbesar'],f.sort,"setFilter('sort',+this.value)")}</div>${table(view.slice(offset,offset+15))}<div class="line pad pages"><span class="muted">${len?offset+1:0}–${Math.min(offset+15,len)} dari ${fmt(len)}</span><div class="row"><button ${offset===0?'disabled':''} onclick="flip(-1)">Sebelumnya</button><button ${offset+15>=len?'disabled':''} onclick="flip(1)">Berikutnya</button></div></div></div>`
}
function flip(v){offset+=v*15;listRows();$('result').scrollIntoView({block:'start'})}
function openPanel(title,body){
 modal.innerHTML=`<div class="dialoghead line"><h2 id="dialogtitle">${title}</h2><button aria-label="Tutup" onclick="modal.close()">${icon('x')}</button></div><div class="dialogbody">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.addEventListener('click',e=>{if(e.clientX<modal.getBoundingClientRect().left)modal.close()})
const pair=(k,v)=>`<div class="pair"><span>${k}</span><b>${v}</b></div>`
const dates=x=>x.day+' '+months[x.m]+' 2026'
function reason(x){
 return [`Pekerjaan ${x.ref} tercatat selesai. Tidak ada baris tagihan yang cocok. Periksa kemungkinan paket layanan atau faktur gabungan sebelum menagih.`,`Tarif pada faktur awal lebih rendah ${rp(x.rate-x.billedRate)} per ${units[x.s]} dibandingkan daftar harga. Periksa diskon dan adendum yang berlaku.`,`Bukti pekerjaan menunjukkan ${x.qty} ${units[x.s]}, sedangkan faktur awal hanya mencatat ${x.billedQty}. Periksa apakah sisanya dibebaskan atau ditagih terpisah.`][x.type]||'Jumlah pekerjaan dan tarif pada faktur sesuai dengan referensi kontrak.'
}
function detail(n){
 let x=facts(data[n-1]),entries=log.filter(l=>l.n===n)
 let actions=''
 if(x.status===0)actions=`<button class="primary" onclick="record(${n},1)">Konfirmasi selisih</button><button onclick="exclude(${n})">Kecualikan</button>`
 if(x.status===1)actions=`<button class="primary" onclick="record(${n},2)">Terbitkan tagihan koreksi</button><button onclick="exclude(${n})">Kecualikan</button>`
 if(x.status===2)actions=`<button class="primary" onclick="record(${n},3)">Catat kas ${rp(x.delta)}</button>`
 if(entries.length)actions+=`<button class="bare" onclick="undo(${n})">Batalkan langkah terakhir</button>`
 openPanel('Transaksi '+x.id,`<div class="line">${badge(x.status)}<small>${dates(x)}</small></div>
 <h3>${services[x.s]} · ${depots[x.d]}</h3><p class="muted">${clients[x.k]} · Data simulasi</p>
 <div class="notice ${x.gap?'amber':''}"><b>${x.gap?'Potensi tagihan tambahan':x.delta?'Selisih awal':'Selisih'}</b><div class="highlight">${rp(x.delta)}</div>${reason(x)}</div>
 ${actions?`<div class="acts">${actions}</div><div id="why"></div><small>Hanya simulasi lokal. Tidak ada faktur atau pembayaran yang dikirim.</small>`:''}
 <h3>Bukti pekerjaan dan kontrak</h3>
 ${pair('Bukti selesai',x.ref+' · '+x.qty+' '+units[x.s])}${pair('Referensi tarif',x.contract)}
 ${pair('Nilai acuan',x.qty+' × '+rp(x.rate)+' = '+rp(x.target))}
 ${pair('Faktur awal',x.invoice)}${pair('Perhitungan awal',x.original?x.billedQty+' × '+rp(x.billedRate)+' = '+rp(x.original):rp(0))}
 ${x.status===4?pair('Pengecualian yang disetujui','−'+rp(x.delta)):''}
 ${x.corrected?pair('Koreksi KR-'+x.id,rp(x.corrected)):''}
 ${x.original?fpSteps(fpDocument(x)):''}
 <h3>Rekonsiliasi sekarang</h3>${pair('Nilai layanan bersih',rp(x.value))}${pair('Total tagihan',rp(x.invoiceValue))}${pair('Selisih terbuka',rp(x.gap))}${pair('Kas dari faktur awal',rp(x.cash))}${pair('Kas dari koreksi',rp(x.receipt))}${pair('Piutang terbuka',rp(x.outstanding))}
 ${entries.length?'<h3>Langkah peninjauan</h3>'+entries.map(e=>pair(when(e),statuses[e.status]+(e.note?' · '+safe(e.note):''))).join(''):''}
 <div class="acts"><button onclick="modal.close()">Tutup</button>${page!==1?`<button onclick="modal.close();depot=${x.d};go(1,{s:${x.s}})">Transaksi sejenis</button>`:''}</div>`)
}
function exclude(n){
 $('why').innerHTML=`<form class="block" onsubmit="event.preventDefault();if(this.note.value.trim())record(${n},4,this.note.value.trim())"><label>Alasan pengecualian<input name="note" required maxlength="160" placeholder="Contoh: sudah termasuk paket kontrak"></label><p>Nilai layanan dikurangi sebesar selisih. Kas tidak berubah.</p><button class="primary">Simpan pengecualian</button></form>`
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(log))}catch{alert('Penyimpanan lokal tidak tersedia. Perubahan hanya berlaku selama halaman ini terbuka.')}
 render()
}
function record(n,status,note=''){
 let x=facts(data[n-1])
 if(!([[1,4],[2,4],[3]][x.status]||[]).includes(status))return
 log.push({n,status,note,time:Date.now()});save();detail(n)
}
function undo(n){
 const i=log.map(l=>l.n).lastIndexOf(n)
 if(i!==-1){log.splice(i,1);save();detail(n)}
}
const when=l=>new Date(l.time).toLocaleString('id-ID',{dateStyle:'short',timeStyle:'short'})
function events(){const ids=new Set(rows.map(x=>x.n));return log.filter(l=>ids.has(l.n)).reverse()}
function historyPage(){
 let ev=events()
 return `<div class="notice">Riwayat tersimpan di peramban ini dan mengikuti periode layanan serta depo yang dipilih. Satu transaksi dapat melalui beberapa langkah.</div>
 <div class="stats">${[['Dikonfirmasi, belum ditagih',a.valid,1],['Koreksi diterbitkan',a.corrected,2],['Kas dari koreksi',a.receipt,3],['Dikecualikan',sum(rows.filter(x=>x.status===4),'delta'),4]].map(([title,v,i])=>`<button class="card stat" onclick="go(1,${i===2?'{scope:5}':`{status:${i}}`})">${title}<strong>${mini(v)}</strong><small>${rp(v)}</small></button>`).join('')}</div>
 <div class="card table gap"><div class="line pad"><h2>Langkah peninjauan</h2><button onclick="resetAsk()" ${ev.length?'':'disabled'}>${icon('reset')}Reset simulasi</button></div>
 ${ev.length?`<div class="scroll"><table><thead><tr><th>Waktu tindakan</th><th>Transaksi</th><th>Depo</th><th>Langkah</th><th>Nilai kasus</th><th>Catatan</th></tr></thead><tbody>${ev.map(e=>{let x=data[e.n-1];return `<tr onclick="detail(${e.n})"><td>${when(e)}</td><td><button class="bare">${x.id}</button></td><td>${depots[x.d]}</td><td>${badge(e.status)}</td><td>${rp(x.delta)}</td><td style="white-space:normal;overflow-wrap:anywhere;max-width:250px">${safe(e.note)||'—'}</td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty">Belum ada tindakan pada pilihan ini.<div class="gap"><button class="primary" onclick="go(1,{scope:1})">Tinjau temuan</button></div></div>`}</div>`
}
function resetAsk(){
 openPanel('Reset simulasi',`<p>Hapus ${events().length} langkah peninjauan untuk ${depots[depot]||'semua depo'} pada ${months[mon]} 2026? Data transaksi dalam pilihan ini akan kembali ke kondisi awal.</p><div class="acts"><button onclick="modal.close()">Batal</button><button class="primary" onclick="resetLog()">Ya, reset simulasi</button></div>`)
}
function resetLog(){const ids=new Set(rows.map(x=>x.n));log=log.filter(l=>!ids.has(l.n));modal.close();save()}


function sim(){
 return `<div class="sim"><div class="card pad"><h2>Asumsi pemulihan</h2><p class="muted">Ubah persentase berdasarkan nilai rupiah. Transaksi sumber tetap sama.</p>
 <div class="gap">${pair('Menunggu peninjauan',rp(a.pending))}${pair('Dikonfirmasi, belum ditagih',rp(a.valid))}</div>
 ${[['Konfirmasi dari temuan yang belum ditinjau',confirmPct,'confirmPct'],['Kas masuk dari tagihan tambahan',payPct,'payPct']].map(([label,val,prop],i)=>`<div class="gap"><div class="line"><label for="slide${i}">${label}</label><strong id="val${i}">${val}%</strong></div><input type="range" id="slide${i}" min="0" max="100" value="${val}" oninput="${prop}=+this.value;calc()"><div class="line sub"><span>0%</span><span>100%</span></div></div>`).join('')}
 <div class="acts gap"><button class="bare" onclick="preset(80,75)">${icon('reset')}Atur ulang asumsi</button></div></div>
 <div class="card pad dark" id="scenario"></div></div>
 <div class="card gap table"><div class="pad"><h2>Perbandingan skenario</h2><p class="muted">Pilih salah satu asumsi untuk melihat dampaknya.</p></div><div class="scroll" id="cases"></div></div>
 <div class="card gap table"><div class="pad"><h2>Peluang per layanan</h2><p class="muted">Pilih layanan untuk menelusuri transaksi yang mendasari simulasi.</p></div><div id="byService" class="scroll"></div></div>`
}
function preset(v,p){confirmPct=v;payPct=p;$('slide0').value=v;$('slide1').value=p;calc()}
function scenarios(){return [['Konservatif',50,60],['Moderat',80,75],['Optimistis',95,90],['Pilihan Anda',confirmPct,payPct]]}
function calc(){
 $('val0').textContent=confirmPct+'%';$('val1').textContent=payPct+'%'
 const q=projection(a,confirmPct,payPct)
 $('scenario').innerHTML=`<h2>Proyeksi tambahan kas</h2><div class="highlight">${rp(q.cash)}</div><p>${pct(q.cash,a.gap)} dari potensi ${rp(a.gap)} pada ${a.count} temuan terbuka.</p><hr>
 ${pair('Tagihan koreksi baru',rp(q.bill))}${pair('Sisa piutang dari koreksi baru',rp(q.remain))}${pair('Total kas setelah simulasi',rp(a.received+q.cash))}
 <p class="gap">Semua selisih yang telah dikonfirmasi diasumsikan ditagih penuh. Proyeksi hanya mencakup koreksi baru dan tidak memasukkan penagihan piutang lama.</p>
 <button class="gap" onclick="go(1,{scope:1})">Periksa dasar perhitungan</button>`
 $('cases').innerHTML=`<table><thead><tr><th>Skenario</th><th>Konfirmasi</th><th>Pembayaran</th><th class="num">Koreksi baru</th><th class="num">Tambahan kas</th><th class="num">Piutang baru</th></tr></thead><tbody>${scenarios().map(([title,v,p])=>{
 let z=projection(a,v,p);return `<tr onclick="preset(${v},${p})"><td><button class="bare">${title}</button></td><td>${v}%</td><td>${p}%</td><td class="num">${rp(z.bill)}</td><td class="num"><b>${rp(z.cash)}</b></td><td class="num">${rp(z.remain)}</td></tr>`
 }).join('')}</tbody></table>`
 $('byService').innerHTML=`<table><thead><tr><th>Layanan</th><th>Temuan</th><th class="num">Selisih terbuka</th><th class="num">Koreksi baru</th><th class="num">Tambahan kas</th></tr></thead><tbody>${services.map((s,i)=>{let b=totals(rows.filter(x=>x.s===i)),z=projection(b,confirmPct,payPct);return `<tr onclick="go(1,{scope:1,s:${i}})"><td><button class="bare">${s}</button></td><td>${b.count}</td><td class="num">${rp(b.gap)}</td><td class="num">${rp(z.bill)}</td><td class="num">${rp(z.cash)}</td></tr>`}).join('')}</tbody></table><div class="pad sub">Pembulatan per layanan dapat menghasilkan selisih beberapa rupiah terhadap total.</div>`
}
function help(){
 openPanel('Panduan & metode',`<div class="notice"><b>Simulasi untuk pemilik Intercon</b><p>Seluruh pelanggan, dokumen, nilai dan transaksi di sini bersifat sintetis. Simulasi ini memakai pencocokan berbasis aturan dan pengurutan menurut rupiah, tanpa model AI terlatih atau koneksi ke sistem operasional.</p></div>
 <h3>1. Temukan sumber selisih</h3><p>Pilih depo atau periode layanan. Klik angka ringkasan, tanggal pada grafik atau segmen diagram untuk membuka transaksi terkait. Persentase diagram menunjukkan porsi nilai rupiah.</p>
 <h3>2. Periksa bukti</h3><p>Buka ID transaksi untuk membandingkan pekerjaan, tarif dan faktur. Konfirmasi selisih, terbitkan tagihan koreksi, lalu catat kas saat pembayaran diterima. Jika tidak layak ditagih, pilih Kecualikan dan catat alasannya.</p>
 <h3>3. Uji asumsi pemulihan</h3><p>Di Simulasi, geser persentase konfirmasi dan pembayaran. Hasilnya berupa proyeksi. Riwayat menampilkan tindakan yang benar-benar Anda pilih dalam demo dan menyediakan reset per periode dan depo.</p>
 <h3>4. Pantau faktur pajak</h3><p>Pilih Faktur pajak untuk menguji target internal penerbitan dan pengiriman. Buka invoice untuk meninjau tanggal dan transaksi terkait. Dokumen dan target dalam simulasi ini tidak menentukan kepatuhan pajak.</p>
 <h3>Rumus rekonsiliasi</h3><p>Nilai layanan = volume selesai × tarif acuan dikurangi pengecualian yang disetujui. Semua nominal rupiah sebelum PPN.</p><p>Potensi tambahan = nilai layanan bersih dikurangi total tagihan. Piutang terbuka = total tagihan dikurangi kas diterima. Satu transaksi dapat memiliki selisih sekaligus piutang.</p><p>Contoh data mencakup Oktober, November dan 1–20 Desember 2026. Periode mengacu pada tanggal layanan, termasuk koreksi yang dibuat belakangan. Satu transaksi mewakili satu baris pekerjaan. Tindakan disimpan di peramban ini.</p>
 <h3>Pemetaan ke EA Intercon</h3><p>CustomerPrice dan OrdersDetail menjadi acuan tarif dan layanan. EORDetail serta Repair mendukung bukti perbaikan. OfficialReceive dan PaymentAR mewakili tagihan dan penerimaan. Lihat EA hlm. 103–109.</p><p>Ekspor CSV mengikuti tab dan filter aktif. Ekspor Ringkasan berisi seluruh transaksi untuk pilihan saat ini.</p>`)
}
function download(){
 let csv=[]
 if(page===4){csv=fpCSV()}else if(page===2){
 csv=[['Skenario','Depo','Periode','Potensi','Konfirmasi (%)','Pembayaran (%)','Koreksi','Tambahan kas','Piutang baru'],...scenarios().map(([t,v,p])=>{let z=projection(a,v,p);return[t,depots[depot]||'Semua',months[mon]+' 2026',a.gap,v,p,z.bill,z.cash,z.remain]})]
 }else if(page===3){
 csv=[['Waktu tindakan','Transaksi','Depo','Tanggal layanan','Tahap','Nilai selisih awal','Catatan'],...events().map(l=>{let x=data[l.n-1];return [when(l),x.id,depots[x.d],dates(x),statuses[l.status],x.delta,l.note]})]
 }else{
 csv=[['Transaksi','Tanggal layanan','Depo','Pelanggan','Layanan','Bukti','Tarif kontrak','Volume','Faktur awal','Tagihan awal','Nilai layanan bersih','Total tagihan','Kas diterima','Piutang','Selisih awal','Selisih terbuka','Tagihan koreksi','Kas koreksi','Temuan','Status','Alasan pengecualian'],...(page===1?view:rows).map(x=>[x.id,dates(x),depots[x.d],clients[x.k],services[x.s],x.ref,x.rate,x.qty,x.invoice,x.original,x.value,x.invoiceValue,x.received,x.outstanding,x.delta,x.gap,x.corrected,x.receipt,issues[x.type]||'',statuses[x.status],log.find(l=>l.n===x.n&&l.status===4)?.note||''])]
 }
 const body=csv.map(row=>row.map(c=>'"'+String(c).replace(/^\s*[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+body],{type:'text/csv;charset=utf-8'}));link.download=`Intercon_SIMULASI_${names[page]}_${depots[depot]||'Semua'}_${short[mon]}2026.csv`
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
window.addEventListener('hashchange',()=>{
 if(location.hash==='#faktur-pajak')fpOpen()
 else if(page===4)go(0)
})
render();

