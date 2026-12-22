// Demo: one simulated tax document for each initial commercial invoice.
// Use calendar days in UTC so the same dates appear in every time zone.
const fpDay = 86400000
const fpCutoff = Date.UTC(2026,11,20) / fpDay
const fpLabels = ['Semua faktur','Lewat target · terbuka','Belum terbit · lewat target','Belum dikirim · lewat target','Masih dalam target','Selesai terlambat','Selesai tepat waktu']
const fpState = {issue:2, send:1, filter:1, q:'', start:0}
function fpDate(day){
 if(day==null)return '—'
 const date=new Date(day*fpDay)
 return date.getUTCDate()+' '+short[11-date.getUTCMonth()]+' 2026'
}
function fpClassify(invoiceDay,issued,sent,asOf=fpCutoff){
 const dueIssue=invoiceDay+fpState.issue
 const dueSend=issued==null?null:issued+fpState.send
 const issueDelay=Math.max(0,(issued??asOf)-dueIssue)
 const sendDelay=issued==null?0:Math.max(0,(sent??asOf)-dueSend)
 const pending=sent==null
 const late=pending?(issued==null?issueDelay:sendDelay):0
 const category=pending?(late?(issued==null?2:3):4):(issueDelay||sendDelay?5:6)
 return {invoiceDay,issued,sent,dueIssue,dueSend,issueDelay,sendDelay,late,category,pending}
}
function fpDocument(x){
 const invoiceDay=Date.UTC(2026,11-x.m,x.day)/fpDay
 // Fixed example timestamps independent of SLA settings, depo and collection status.
 const seed=(Math.imul(x.n,2654435761)>>>0)
 const a=seed%100, b=Math.floor(seed/100)%100
 const t=invoiceDay+(a<4?null: a<12?3+seed%6:a%3)
 const issued=a<4||t>fpCutoff?null:t
 const u=issued==null?null:issued+(b<12?2+b%4:b%2)
 const sent=u==null||b<3||u>fpCutoff?null:u
 return {x,...fpClassify(invoiceDay,issued,sent)}
}
function fpDocuments(){return rows.filter(x=>x.original>0).map(fpDocument)}
function fpSummary(list){
 const issue=list.filter(z=>z.category===2).length, send=list.filter(z=>z.category===3).length
 const done=list.filter(z=>!z.pending).length, ontime=list.filter(z=>z.category===6).length
 return {issue,send,open:issue+send,done,ontime}
}
function fpOpen(filter=1){
 Object.assign(fpState,{filter,q:'',start:0})
 go(4)
}
function fpStrip(){
 const b=fpSummary(fpDocuments())
 return `<section class="card fp-strip gap" aria-label="Pemantauan faktur pajak">
 <div class="row"><span class="tile">${icon('file')}</span><div><h2>Faktur pajak</h2><div class="sub">Simulasi per 20 Des 2026 · Target internal</div></div></div>
 <div><b class="fp-red">${fmt(b.open)}</b> lewat target dan belum selesai</div>
 <div class="sub">${fmt(b.issue)} belum terbit &nbsp;·&nbsp; ${fmt(b.send)} belum dikirim</div>
 <button onclick="fpOpen()">Tinjau faktur ${icon('right')}</button></section>`
}
function fpTarget(key,label){
 return `<label>${label} ${select(label,Array.from({length:15},(_,i)=>i+' hari'),fpState[key],`fpTargetChange('${key}',+this.value)`)}</label>`
}
function fpTargetChange(key,value){
 fpState[key]=value
 fpState.start=0
 render()
}
function fpTab(){
 const list=fpDocuments(), b=fpSummary(list)
 const exclude=rows.length-list.length
 const cards=[['Belum terbit',fmt(b.issue),'Lewat target penerbitan',2],['Belum dikirim',fmt(b.send),'Sudah terbit, lewat target kirim',3],['Selesai terlambat',fmt(b.done-b.ontime),'Salah satu tahap lewat target',5],['Selesai tepat waktu',pct(b.ontime,b.done),fmt(b.ontime)+' dari '+fmt(b.done)+' terkirim',6]]
 const source=depot<1?`<a class="fp-source" href="customer.html#topik-pajak">Customer Intelligence · Cakung ${icon('right')}</a><p>Google Maps mengelompokkan 7 ulasan tentang faktur pajak pada 23 Des 2026. Jumlah keterlambatan aktual belum diketahui.</p>`:`<a class="fp-source" href="customer.html">Customer Intelligence ${icon('right')}</a><p>Data topik faktur pajak hanya tersedia untuk Cakung. Angka operasional di sini berasal dari simulasi IRA.</p>`
 return `<section class="fp-main">
 <div class="fp-banner"><div><span>${icon('clock')} Lewat target dan belum selesai</span>
 <div class="amount">${fmt(b.open)} <small>dari ${fmt(list.length)} faktur</small></div>
 <p>Simulasi per 20 Des 2026 · ${depots[depot]||'Semua depo'} · Layanan ${months[mon]} 2026</p></div>
 <div class="fp-context">${source}</div></div>
 <div class="card pad gap fp-controls"><div><h2>Target layanan internal</h2><p class="sub">Hari kalender · Batas simulasi, tanpa penilaian kepatuhan pajak</p></div>
 <div class="acts">${fpTarget('issue','Terbit sejak invoice')}${fpTarget('send','Kirim sejak terbit')}<button class="bare" onclick="Object.assign(fpState,{issue:2,send:1,start:0});render()">${icon('reset')}Default</button></div></div>
 <div class="stats">${cards.map(([label,val,hint,i])=>`<button class="card stat" data-fpcard="${i}" aria-pressed="${i===fpState.filter}" onclick="fpFilter(${i})"><div class="line">${label}${icon('right')}</div><strong class="${i===2||i===3?'fp-red':''}">${val}</strong><small>${hint}</small></button>`).join('')}</div>
 <div class="card table gap"><div class="pad line"><div><h2>Daftar faktur pajak</h2><p class="sub">Pilih invoice untuk melihat urutan tanggal dan tindak lanjut.</p></div>
 <div class="query"><input type="search" placeholder="Invoice, transaksi, pelanggan" aria-label="Cari faktur pajak" value="${safe(fpState.q)}" oninput="fpState.q=this.value;fpState.start=0;fpList()">
 ${select('Status faktur pajak',fpLabels,fpState.filter,'fpFilter(+this.value)')}
 <button class="bare" onclick="fpOpen(0)">Semua faktur</button></div></div>
 <div id="fpList"></div></div>
 <details class="card pad gap fp-info"><summary>Cakupan dan cara menghitung</summary>
 <p>Setiap invoice komersial awal disimulasikan memerlukan satu faktur pajak. Tanggal invoice diasumsikan sama dengan tanggal layanan. ${fmt(exclude)} transaksi tanpa invoice awal dan seluruh koreksi terpisah tidak dihitung. Simulasi ini tidak mengubah nilai tagihan, piutang, atau kas.</p>
 <p>Target awal penerbitan adalah 2 hari kalender setelah invoice, lalu 1 hari untuk mengirim sejak terbit. Target dapat diuji selama halaman terbuka. Hari target masih dihitung tepat waktu. Keterlambatan terbuka dihitung dari target tahap yang belum selesai sampai 20 Des 2026. Dokumen terkirim masuk kategori terlambat jika salah satu tahap melewati target.</p>
 <p>Semua tanggal dokumen dan status berasal dari contoh sintetis. Untuk penerapan operasional, hubungkan ID invoice, tanggal invoice, persyaratan faktur pajak, tanggal terbit dan bukti kirim dari sistem internal. Ulasan tidak dipasangkan dengan transaksi.</p></details></section>`
}
function fpFilter(i){
 fpState.filter=i
 fpState.start=0
 document.querySelector('[aria-label="Status faktur pajak"]').value=i
 document.querySelectorAll('[data-fpcard]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fpcard===i))
 fpList()
}
function fpFiltered(){
 const q=fpState.q.trim().toLowerCase(),i=fpState.filter
 return fpDocuments().filter(z=>(!i||(i===1?z.late>0:z.category===i))&&(!q||[z.x.invoice,z.x.id,clients[z.x.k]].join(' ').toLowerCase().includes(q)))
 .sort((a,b)=>b.late-a.late||a.invoiceDay-b.invoiceDay||a.x.n-b.x.n)
}
function fpStatus(z){
 if(z.category===4)return z.issued==null?'Menunggu terbit':'Menunggu kirim'
 return ['','','Belum terbit','Belum dikirim','','Selesai terlambat','Tepat waktu'][z.category]
}
function fpBadge(z){
 const cls=z.late?'fp-over':z.category===6?'green':z.category===4?'gray':''
 return `<span class="chip ${cls}">${fpStatus(z)}</span>`
}
function fpList(){
 const list=fpFiltered(),n=list.length, start=fpState.start
 const body=list.slice(start,start+12).map(z=>{const x=z.x
 return `<tr onclick="fpDetail(${x.n})"><td><button class="bare">${x.invoice}</button><br><small>${x.id}</small></td><td>${clients[x.k]}<br><small>${depots[x.d]}</small></td>
 <td>${fpDate(z.invoiceDay)}</td><td>${fpDate(z.issued)}<br><small>Target ${fpDate(z.dueIssue)}</small></td>
 <td>${fpDate(z.sent)}<br><small>${z.issued==null?'Menunggu terbit':'Target '+fpDate(z.dueSend)}</small></td>
 <td>${fpBadge(z)}${z.category===4&&z.issueDelay?'<br><small>Terbit terlambat</small>':''}</td>
 <td class="num">${z.late?'<b class="fp-red">'+z.late+' hari</b>':'—'}</td></tr>`}).join('')
 $('fpList').innerHTML=`<div class="fp-count" role="status">${fmt(n)} faktur · ${fpLabels[fpState.filter]}</div>`+(n?`<div class="scroll"><table><thead><tr><th>Invoice</th><th>Pelanggan / depo</th><th>Tgl. invoice</th><th>Terbit</th><th>Kirim</th><th>Status</th><th class="num">Telat aktif</th></tr></thead><tbody>${body}</tbody></table></div>`:'<div class="empty">Tidak ada faktur yang sesuai dengan pilihan ini.</div>')+
 `<div class="line pad pages"><span class="muted">${n?start+1:0}–${Math.min(n,start+12)} dari ${fmt(n)}</span><div class="row"><button ${start?'':'disabled'} onclick="fpFlip(-12)">Sebelumnya</button><button ${start+12>=n?'disabled':''} onclick="fpFlip(12)">Berikutnya</button></div></div>`
}
function fpFlip(delta){fpState.start+=delta;fpList();$('fpList').scrollIntoView({block:'start'})}
function fpSteps(z){
 const delay=n=>n?' · '+n+' hari terlambat':''
 const next=z.issued==null?'Tim pajak dapat memeriksa kelengkapan dokumen dan status penerbitan.':z.sent==null?'Tim penagihan dapat mengonfirmasi alamat tujuan dan bukti pengiriman.':z.category===5?'Tinjau penyebab keterlambatan dan pastikan pelanggan menerima faktur.':'Simpan bukti pengiriman untuk rekonsiliasi.'
 return `<h3>Faktur pajak · simulasi</h3>${fpBadge(z)}
 ${pair('Invoice komersial',fpDate(z.invoiceDay))}${pair('Target terbit',fpDate(z.dueIssue))}${pair('Terbit',(z.issued==null?'Belum terbit':fpDate(z.issued))+delay(z.issueDelay))}
 ${pair('Target kirim',fpDate(z.dueSend))}${pair('Kirim',(z.sent==null?'Belum dikirim':fpDate(z.sent))+delay(z.sendDelay))}
 <p class="muted">Posisi 20 Des 2026 · Target internal ${fpState.issue} hari untuk terbit dan ${fpState.send} hari untuk kirim.</p>
 <div class="notice">${next}</div>`
}
function fpDetail(n){
 const x=data[n-1]
 openPanel('Faktur pajak · '+x.invoice,`<p>${clients[x.k]} · ${depots[x.d]} · ${services[x.s]}</p>${fpSteps(fpDocument(x))}<div class="acts"><button class="primary" onclick="detail(${n})">Lihat transaksi ${x.id}</button></div>`)
}
function fpCSV(){
 return [['Simulasi per','Depo','Pelanggan','Transaksi','Invoice','Tanggal invoice','Target terbit (hari)','Batas terbit','Terbit','Telat terbit (hari)','Target kirim (hari)','Batas kirim','Kirim','Telat kirim (hari)','Status','Telat aktif (hari)'],
 ...fpFiltered().map(z=>[fpDate(fpCutoff),depots[z.x.d],clients[z.x.k],z.x.id,z.x.invoice,fpDate(z.invoiceDay),fpState.issue,fpDate(z.dueIssue),fpDate(z.issued),z.issueDelay,fpState.send,fpDate(z.dueSend),fpDate(z.sent),z.issued==null?'':z.sendDelay,fpStatus(z),z.late])]
}
