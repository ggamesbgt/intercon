'use strict';
const $=s=>document.querySelector(s);
const icons={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 down:'M12 3v18m-7-7 7 7 7-7',arrow:'M3 12h18m-7-7 7 7-7 7',left:'M21 12H3m7-7-7 7 7 7',
 play:'M21 12 5 3v18z',pause:'M7 4v16M17 4v16',close:'M5 5l14 14M19 5 5 19',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 reset:'M3 4v6h6M3.5 10A9 9 0 1 1 5 18',download:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5'
};
function icon(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const items=[
 ['Deteksi objek','Kenali peti kemas, truk, dan gantry crane pada rekaman drone.','Visi komputer'],
 ['Hitung peti kemas','Periksa hitungan otomatis dan koreksi penanda yang keliru.','Hitungan sampel'],
 ['Rekonstruksi 3D','Putar model terminal untuk melihat susunan blok dari berbagai sisi.','Model ilustratif'],
 ['Digital twin','Ubah jumlah slot terisi dan amati perubahan pada model virtual.','Simulasi'],
 ['Peta kepadatan','Bandingkan keterisian antarblok untuk mencari ruang yang tersedia.','Simulasi']
];
const source='Cuplikan tanpa audio dari YouTube, “Jakarta International Container Terminal ( JICT ) Tanjung Priok, Drone View !” • 6,9 detik • 640 × 360 piksel.';
const modal=$('#dialog'),content=$('#body'),counts=Yard.base.slice();
let cleanup=()=>{},block=0;
$('#cards').innerHTML=items.map(([name,desc],i)=>`
<button class="card" data-index="${i}"><span class="thumb"><img alt="" src="assets/mod${i+1}.webp"><b>0${i+1}</b></span>
<span class="cardText"><strong>${name}</strong><span>${desc}</span><span class="more">Buka modul ${icon('arrow')}</span></span></button>`).join('');
document.querySelectorAll('.card').forEach(b=>b.onclick=()=>openDemo(+b.dataset.index));
$('#watch span').textContent='Putar video drone';
$('#watch').onclick=()=>openDemo(-1);
$('#guide').onclick=()=>openDemo(-2);
$('#close').onclick=()=>modal.close();
modal.onclose=()=>{cleanup();cleanup=()=>{};content.innerHTML=''};
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
const nav=[...document.querySelectorAll('nav a')];
function updateNav(){
 let nearEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-3;
 let active=nearEnd||$('#penerapan').getBoundingClientRect().top<130?2:$('#modul').getBoundingClientRect().top<150?1:0;
 nav.forEach((a,i)=>a.classList.toggle('active',i===active))
}
window.addEventListener('scroll',updateNav,{passive:true});
function openDemo(i){
 cleanup();cleanup=()=>{};
 $('#tag').textContent=i<0?'Intercon  /  '+(i===-1?'Rekaman drone':'Literasi AI'):'Modul 0'+(i+1)+' / 05   •   '+items[i][2];
 $('#heading').textContent=i<0?(i===-1?'JICT, Tanjung Priok':'Panduan eksplorasi'):items[i][0];
 content.innerHTML='';
 $('#bottom').innerHTML=`<button id="prev">${icon('left')}${i>0?'Sebelumnya':'Kembali'}</button><button id="next" class="primary">${i===4?'Lihat penerapan':i<0?'Mulai modul 01':'Modul berikutnya'} ${icon('arrow')}</button>`;
 $('#prev').onclick=()=>i>0?openDemo(i-1):modal.close();
 $('#next').onclick=()=>{if(i===4){modal.close();location.hash='penerapan';$('#penerapan').scrollIntoView()}else openDemo(Math.max(0,i+1))};
 if(!modal.open)modal.showModal();
 if(i===-2)content.innerHTML=`<div class="guideGrid">
 <div class="intro"><h3>01–02 • Periksa rekaman</h3><p>Putar video atau geser waktu. Pada modul hitung, pilih nomor yang keliru untuk mengeluarkannya dari hasil. Bandingkan hitungan saat video berhenti pada dua waktu berbeda.</p></div>
 <div class="intro"><h3>03 • Lihat dari atas</h3><p>Seret model untuk mengubah sudut pandang. Coba temukan area yang tertutup tumpukan dari satu sisi. Denah disederhanakan dari pola visual di video.</p></div>
 <div class="intro"><h3>04–05 • Uji skenario</h3><p>Ubah isi blok A1 lalu buka peta kepadatan. Coba alihkan sebagian tumpukan ke blok lain. Perubahan berlaku selama halaman ini terbuka.</p></div></div>
 <div class="tip"><b>Asal dan batas data.</b> Penanda video memakai sampel objek yang dipilih pada beberapa bingkai dan dilacak dengan aliran optik. Model klasifikasi belajar dari ID lain dalam klip pendek yang sama. Hasil perbandingan tidak mengukur akurasi pada rekaman baru. Penghitungan menggunakan ID acuan. Model 3D dan kapasitas enam blok memakai data contoh. Ilustrasi utama dibuat dengan AI. Prototipe independen ini tidak terhubung ke sistem operasional JICT.</div><p class="source">${source}</p>`;
 else if(i===-1){content.innerHTML=`<video playsinline autoplay muted controls width="100%" style="display:block;max-height:56dvh;background:#000" src="assets/terminal.mp4" poster="assets/frame.jpg"></video><p class="note">${source}</p>`;const vid=content.querySelector('video');cleanup=()=>vid.pause()}
 else if(i<2)videoModule(i);
 else modelModule(i);
 if(i>=0&&i<=2){
  const link=document.createElement('a');
  link.className='verifyLink';
  link.href='verifikasi.html'+(i===2?'#3d':'');
  link.textContent=i===2?'Putar atap dari foto 3,4 dtk ↗':'Verifikasi garis & nomor • 3,4 dtk ↗';
  content.querySelector('aside').prepend(link)
  if(i===2){const sim=document.createElement('a');sim.href='cakung.html';sim.className='primary';sim.style.cssText='display:flex;margin-bottom:12px';sim.textContent='Simulasi bongkar muat Cakung ↗';link.before(sim)}
 }
 modal.scrollTop=0;$('#close').focus({preventScroll:true})
}
function exportCSV(name,rows){
 const file=new Blob(['\ufeff'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
 let url=URL.createObjectURL(file),a=document.createElement('a');a.download=name+'.csv';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
const fmt=n=>n.toFixed(1).replace('.',',');
function currentTracks(seconds){
 const f=Math.min(204,seconds*30);
 return tracks.flatMap(([kind,series],i)=>{
  if(f<series[0][0]||f>series.at(-1)[0]+2.99)return [];
  let k=series.findIndex(p=>p[0]>=f);if(k<0)k=series.length-1;
  let a=series[Math.max(0,k-1)],b=series[k],t=(f-a[0])/(b[0]-a[0]||1);
  const guess=['Peti kemas','Gantry crane','Truk'][predicted[i][t<.5?Math.max(0,k-1):k]];
  return [{id:i+1,kind,guess,rect:a.slice(1).map((v,j)=>v+t*(b[j+1]-v))}]
 })
}
function videoModule(count){
 const colors={'Peti kemas':'#4affda','Gantry crane':'#ffd065',Truk:'#96c4ff'};
 let compare=false;
 const excluded=new Set(),visible=new Set(Object.keys(colors));
 content.innerHTML=`<div class="split"><div>
 <div class="screen"><video muted playsinline preload="auto" poster="assets/frame.jpg" src="assets/terminal.mp4"></video><canvas width="1280" height="720" class="overlay ${count?'pick':''}" aria-label="Penanda sampel objek"></canvas></div>
 <div class="row controls"><button id="play" aria-label="Putar">${icon('play')}</button><input id="seek" aria-label="Posisi rekaman" type="range" step="0.01" min="0" max="6.9" value="0"><output id="time">0,0 / 6,9 dtk</output></div>
 <div class="tools">${count?`<button id="reset">${icon('reset')}Pulihkan semua</button><button id="export">${icon('download')}Unduh CSV</button>`:Object.keys(colors).map(k=>`<button data-kind="${k}" aria-pressed="true"><span class="dot" style="background:${colors[k]}"></span>${k}</button>`).join('')}
 ${count?'':'<button id="compare" aria-pressed="false">Uji prediksi AI</button>'}
 <button id="slow" aria-pressed="false">0,5×</button></div>
 <p class="note">${source}</p></div>
 <aside><h3>${count?'Berapa yang terlihat?':'Apa yang dikenali kamera?'}</h3>
 <p>${count?'Jeda video lalu pilih nomor untuk mencoret atau memulihkan satu penanda.':'Pilih jenis objek untuk menyaring kotak acuan. Aktifkan “Uji prediksi AI” lalu geser ke detik 5,6 untuk memeriksa contoh yang sulit.'}</p>
 <div id="status" class="stat"></div><div id="breakdown"></div><div id="trial"></div>
 ${count?'<label>Koreksi dengan ID<select id="correct" aria-label="Ubah status penanda"></select></label>':''}
 <div class="tip">${count?'<b>Hindari hitungan ganda.</b> Satu ID dihitung sekali per bingkai. Jangan menjumlahkan hitungan antarwaktu. Unit tertutup dan area di luar sampel belum tercakup.':'<b>Cara kerja.</b> Kotak acuan dilacak dari pergeseran titik visual. Model Extra Trees menebak jenis objek dalam kotak dari warna, bentuk, dan tepi. Prediksi dihitung sebelumnya. Contoh truk kecil dan labelnya perlu dikonfirmasi operator.'}</div>
 </aside></div>`;
 const video=content.querySelector('video'),canvas=content.querySelector('canvas'),g=canvas.getContext('2d'),seek=$('#seek'),play=$('#play');
 g.scale(2,2);let alive=true,raf,here=[],hits=[],lastKey='';
 function paint(){
  if(!alive)return;
  let time=video.currentTime;seek.value=time;$('#time').textContent=fmt(time)+' / 6,9 dtk';
  g.clearRect(0,0,640,360);
  here=currentTracks(time).filter(o=>count?o.kind==='Peti kemas':visible.has(o.kind));
  hits=[];
  let badges=[];
  for(let {id,kind,guess,rect:[x,y,r,d]} of here){
   let ink=colors[kind],off=excluded.has(id);
   if(count){
    let u=Math.min(627,Math.max(12,(x+r)/2)),v=Math.min(347,Math.max(12,(y+d)/2));
    for(let step=0;step<6&&hits.some(p=>Math.hypot(p.u-u,p.v-v)<23);step++)v+=v>310?-24:23;
    hits.push({id,u,v});
    g.strokeStyle=off?'#ff997a':ink;g.lineWidth=1.5;g.beginPath();g.moveTo((x+r)/2,(y+d)/2);g.lineTo(u,v);g.stroke();
    g.beginPath();g.arc(u,v,10.4,0,2*Math.PI);g.fillStyle=off?'#742a21':'#031827';g.fill();g.stroke();
    g.fillStyle='#fff';g.font='bold 11px Arial';g.textAlign='center';g.fillText(id,u,v+4);
    if(off){g.beginPath();g.moveTo(u-9,v+9);g.lineTo(u+9,v-9);g.stroke()}
   }else{
    let wrong=compare&&guess!==kind;
    if(wrong)ink='#ff937e';
    g.strokeStyle=ink;g.lineWidth=wrong?2.3:1.3;g.strokeRect(x,y,r-x,d-y);g.fillStyle=ink+'13';g.fillRect(x,y,r-x,d-y);
    if(wrong||!badges.some(([a,b])=>Math.abs(a-x)<82&&Math.abs(b-y)<31)){
     badges.push([x,y]);g.font='bold 10px Arial';let txt=(compare?guess:kind)+' '+id;
     let top=wrong&&id%2?d+2:y-15;g.fillStyle=ink;g.fillRect(x-1,top,g.measureText(txt).width+9,15);g.fillStyle='#021924';g.fillText(txt,x+3,top+11)
    }
   }
  }
  let key=String(compare)+here.map(o=>o.id+'-'+o.guess).join(',')+'|'+[...excluded].join(',')+'|'+[...visible].join();
  if(lastKey===key)return;lastKey=key;
  let used=here.filter(o=>!excluded.has(o.id)).length;
  $('#status').innerHTML='<strong>'+used+'</strong><small>'+(count?'peti kemas dalam sampel saat ini':'kotak sampel • sebagian area')+'</small>';
  $('#breakdown').innerHTML=count?`<div class="row">Penanda awal <b>${here.length}</b></div><div class="row">Dikeluarkan <b>${here.length-used}</b></div>`:Object.keys(colors).map(k=>`<div class="row"><span><i class="dot" style="background:${colors[k]}"></i>${k}</span><b>${visible.has(k)?here.filter(o=>o.kind===k).length:'Nonaktif'}</b></div>`).join('');
  const errors=here.filter(o=>o.kind!==o.guess);
  $('#trial').textContent=compare?(here.length?'Prediksi sesuai acuan pada '+(here.length-errors.length)+' dari '+here.length+' kotak. '+errors.map(o=>'ID '+o.id+' • AI memilih '+o.guess.toLowerCase()+', acuan '+o.kind.toLowerCase()+'.').join(' '):'Aktifkan jenis objek untuk membandingkan label.'):'';
  if(count)$('#correct').innerHTML='<option value="">Pilih penanda</option>'+here.map(o=>`<option value="${o.id}">${excluded.has(o.id)?'Pulihkan':'Keluarkan'} ID ${o.id}</option>`).join('')
 }
 function tick(){paint();if(alive&&!video.paused)raf=requestAnimationFrame(tick)}
 function toggle(id){video.pause();if(excluded.has(id))excluded.delete(id);else excluded.add(id);paint()}
 if(!count)$('#compare').onclick=e=>{compare=!compare;e.currentTarget.setAttribute('aria-pressed',compare);e.currentTarget.textContent=compare?'Kembali ke acuan':'Uji prediksi AI';paint()};
 video.onloadedmetadata=()=>{if(alive){video.currentTime=count?0:3.4;paint()}};
 video.onseeked=paint;video.ontimeupdate=paint;
 video.onplay=()=>{play.innerHTML=icon('pause');play.setAttribute('aria-label','Jeda');cancelAnimationFrame(raf);tick()};
 video.onpause=()=>{play.innerHTML=icon('play');play.setAttribute('aria-label','Putar');cancelAnimationFrame(raf);paint()};
 play.onclick=()=>video.paused?video.play():video.pause();
 seek.oninput=()=>{video.pause();video.currentTime=+seek.value;paint()};
 $('#slow').onclick=e=>{video.playbackRate=video.playbackRate===1?.5:1;e.currentTarget.setAttribute('aria-pressed',video.playbackRate===.5)};
 content.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{let k=b.dataset.kind;if(visible.has(k))visible.delete(k);else visible.add(k);b.setAttribute('aria-pressed',visible.has(k));paint()});
 if(count){
  $('#correct').onchange=e=>{if(e.target.value)toggle(+e.target.value);e.target.value=''};
  canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=640*(e.clientX-r.left)/r.width,y=360*(e.clientY-r.top)/r.height;
   const h=hits.find(p=>Math.hypot(p.u-x,p.v-y)<13);if(h)toggle(h.id);else video.pause()};
  $('#reset').onclick=()=>{excluded.clear();paint()};
  $('#export').onclick=()=>{video.pause();paint();exportCSV('sampel-peti-kemas',[['Detik','ID sampel','Status','x1','y1','x2','y2'],...here.map(o=>[video.currentTime.toFixed(2),o.id,excluded.has(o.id)?'Dikeluarkan':'Dihitung',...o.rect.map(Math.round)])])}
 }
 paint();cleanup=()=>{alive=false;cancelAnimationFrame(raf);video.pause()}
}
function modelModule(i){
 const mode=i-2,heat=mode===2;
 const title=['Mengapa sudut pandang penting?','Bagaimana jika satu blok penuh?','Blok mana yang masih longgar?'][mode];
 const intro=['Seret model untuk memutarnya. Bandingkan tampilan atas dan samping untuk menemukan ruang di balik tumpukan.','Pilih blok lalu ubah jumlah slot terisi. Peta pada modul 05 mengikuti skenario yang sama.','Pilih blok untuk melihat sisa ruang. Warna menunjukkan persentase slot terisi di setiap blok.'][mode];
 content.innerHTML=`<div class="split"><div><div class="screen"><canvas tabindex="0" aria-label="Model tiga dimensi terminal, gunakan tombol panah untuk memutar"></canvas></div>
 <div class="tools"><button id="spin" aria-pressed="false">${icon('reset')}Putar 360°</button><button id="top">Atas</button><button id="side">Samping</button><button id="zoomOut" aria-label="Perkecil">−</button><button id="zoomIn" aria-label="Perbesar">+</button><button id="home">Atur ulang sudut</button></div>
 <p class="note">Denah contoh dengan enam blok, tiga gantry crane, dan jalur truk. Susunan ini mengikuti pola umum dalam rekaman. Posisi, skala, dan isi blok merupakan asumsi untuk latihan.</p>
 ${heat?'<div class="tools" style="font-size:13px"><span><i class="dot" style="background:#2bdab6"></i>0–50%</span><span><i class="dot" style="background:#ffc351"></i> &gt;50–80%</span><span><i class="dot" style="background:#ff705a"></i> &gt;80%</span></div>':''}</div>
 <aside><h3>${title}</h3><p>${intro}</p>
 ${!mode?`<div class="stat"><strong>144</strong><small>slot dasar dalam model • 24 per blok</small></div>
 <div class="tip"><b>Rekonstruksi konseptual.</b> Model presisi memerlukan foto yang saling tumpang tindih dari beberapa sudut dan titik ukur di lapangan. Satu sudut drone menyisakan area yang tidak terlihat.</div>`:
 `<div class="blocks">${counts.map((n,j)=>`<button data-block="${j}">${Yard.names[j]}</button>`).join('')}</div>
 ${!heat?'<label for="load" id="value"></label><input id="load" type="range" min="0" max="24" step="1">':''}
 <div class="stat" id="total"></div><div id="suggest"></div>
 <div class="tools">${heat?'<button id="edit">Ubah skenario</button>':'<button id="clear">Reset data</button>'}<button id="save">${icon('download')}CSV</button></div>
 <div class="tip">${heat?'<b>Rumus simulasi.</b> Slot dasar terisi dibagi 24 per blok. Satu tumpukan memakai satu slot meski terdiri dari beberapa peti kemas. Ambang warna hanya untuk latihan.':'<b>Menuju digital twin.</b> Di terminal, data pergerakan dari TOS dan sensor memperbarui model. Di sini penggeser mewakili pembaruan itu. Data tetap di peramban sampai halaman dimuat ulang.'}</div>`}</aside></div>`;
 const c=content.querySelector('canvas'),spin=$('#spin');
 let yaw,pitch,zoom,drag=null,rotating=false,frame,previous;
 function draw(){
  let ratio=Math.min(devicePixelRatio||1,2),bounds=c.getBoundingClientRect();
  if(!bounds.width)return;
  let w=Math.round(bounds.width*ratio),h=Math.round(bounds.height*ratio);
  if(w!==c.width||h!==c.height){c.width=w;c.height=h}
  Yard.draw(c,{yaw,pitch,zoom,ratio,mode,counts,focus:mode?block:-1})
 }
 function spinFrame(t){
  if(!rotating)return;
  yaw+=Math.min(60,t-(previous||t))*.00039;previous=t;draw();frame=requestAnimationFrame(spinFrame)
 }
 function setSpin(run){
  rotating=run;spin.setAttribute('aria-pressed',run);spin.innerHTML=icon(run?'pause':'reset')+(run?'Jeda putaran':'Putar 360°');
  cancelAnimationFrame(frame);previous=0;if(run)frame=requestAnimationFrame(spinFrame)
 }
 function home(){setSpin(false);yaw=heat?0:-.55;pitch=heat?Math.PI/2:.62;zoom=1;draw()}
 function turn(x,y){setSpin(false);yaw+=x;pitch=Math.min(Math.PI/2,Math.max(.13,pitch+y));draw()}
 function resize(delta){zoom=Math.max(.65,Math.min(2.4,zoom+delta));draw()}
 spin.onclick=()=>{if(!rotating&&pitch>1.45)pitch=.76;setSpin(!rotating)};
 $('#top').onclick=()=>{home();yaw=0;pitch=Math.PI/2;draw()};
 $('#side').onclick=()=>{home();yaw=0;pitch=.16;draw()};
 $('#zoomIn').onclick=()=>resize(.2);$('#zoomOut').onclick=()=>resize(-.2);$('#home').onclick=home;
 c.onpointerdown=e=>{setSpin(false);drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!drag)return;turn((e.clientX-drag[0])*.008,(drag[1]-e.clientY)*.006);drag=[e.clientX,e.clientY]};
 c.onlostpointercapture=()=>drag=null;
 c.onkeydown=e=>{let delta={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(delta){e.preventDefault();turn(...delta)}};
 function refresh(){
  const total=counts.reduce((a,b)=>a+b,0),n=counts[block],name=Yard.names[block],spare=Math.min(...counts);
  content.querySelectorAll('[data-block]').forEach((b,j)=>{
   b.style.background=heat?Yard.heat(counts[j]):block===j?'#47ead6':'#adc7d8';
   b.classList.toggle('selected',block===j);b.setAttribute('aria-pressed',block===j);
   b.innerHTML=Yard.names[j]+'<span>'+(heat?Math.round(counts[j]/24*100)+'%':counts[j]+' / 24')+'</span>'
  });
  if(!heat){$('#load').value=n;$('#value').textContent='Blok '+name+' • '+n+' dari 24 slot terisi'}
  $('#total').innerHTML='<strong>'+fmt(total/144*100)+'%</strong><small>'+total+' dari 144 slot terisi di seluruh lapangan</small>';
  $('#suggest').innerHTML='<b>Blok '+name+' • '+(24-n)+' slot kosong</b><p>'+(heat?(spare===24?'Semua blok dalam simulasi sudah penuh.':'Ruang terbanyak di '+Yard.names.filter((_,j)=>counts[j]===spare).join(', ')+' dengan '+(24-spare)+' slot kosong per blok. Periksa akses dan jenis muatan sebelum memindahkan peti kemas.'):n===24?'Blok penuh. Cek ruang blok lain pada peta kepadatan.':'Perubahan terhadap kondisi awal blok ini sebesar '+(n-Yard.base[block])+' slot.')+'</p>';
  draw()
 }
 home();
 if(mode){
  content.querySelectorAll('[data-block]').forEach(b=>b.onclick=()=>{block=+b.dataset.block;refresh()});
  if(heat)$('#edit').onclick=()=>openDemo(3);
  else{
   $('#load').oninput=e=>{counts[block]=+e.target.value;refresh()};
   $('#clear').onclick=()=>{counts.splice(0,6,...Yard.base);block=0;refresh()}
  }
  $('#save').onclick=()=>exportCSV('simulasi-lapangan',[['Blok simulasi','Kapasitas','Slot terisi','Slot kosong','Keterisian (%)'],...counts.map((n,j)=>[Yard.names[j],24,n,24-n,fmt(n/24*100)])]);
  refresh()
 }
 const observer=new ResizeObserver(draw);observer.observe(c);
 cleanup=()=>{rotating=false;cancelAnimationFrame(frame);observer.disconnect()}
}
