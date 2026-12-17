'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const canvas=$('#scene'),ctx=canvas.getContext('2d'),img=new Image();
const key='intercon.jict.frame102.audit.v1';
const colors={clear:'#43ffcf',maybe:'#ffce5e',side:'#dfa6ff',no:'#ff887e'};
const zones={all:'Semua',A:'A · Depan',B:'B · Kanan',C:'C · Tengah',D:'D · Kiri',E:'E · Sisi',F:'F · Tambahan'};
const type=r=>r.side?'side':r.state==='yes'?'clear':r.state;
const mid=p=>p.reduce(([u,v],[x,y])=>[u+x/p.length,v+y/p.length],[0,0]);
const round=x=>Math.round(x*100)/100;
const corners=a=>[0,2,4,6].map(i=>a.slice(i,i+2));
const init=()=>outlines.flatMap(([zone,list])=>list.map(a=>({zone,side:a[8]==='S',state:a[8]==='?'?'maybe':'clear',p:corners(a)}))).map((r,i)=>({...r,id:i+1}));
const legacy=tracks.flatMap(([k,s],i)=>{
 const b=s.find(a=>a[0]===102);
 if(!b||k!=='Peti kemas')return [];
 const [,x,y,u,v]=b;return [{id:i+1,state:'maybe',p:[[x,y],[u,y],[u,v],[x,v]]}]
});
let rows=init(),selected=1,mode='photo',area='all',filter='all',editing='',pending=[],drag=null;
let labels=true,lines=true,plain=false,spin=false,timer,last,undo=[],visible=[],hits=[],handles=[];
let w,h,ratio,view,angle=.43,tilt=.68,zoom=1,offset=[0,0],source;
const active=()=>rows[selected-1],shown=()=>mode==='old'?legacy:rows.filter(r=>(area==='all'||r.zone===area)&&(filter==='all'||type(r)===filter)&&(mode!=='rotate'||!r.side));
const inside=(p,x,y)=>p.every(([u,v],i)=>{const [a,b]=p[(i+1)%p.length];return (a-u)*(y-v)-(b-v)*(x-u)>=0})||p.every(([u,v],i)=>{const [a,b]=p[(i+1)%p.length];return (a-u)*(y-v)-(b-v)*(x-u)<=0});
function valid(p){
 if(p.length!==4||p.some(([x,y])=>!Number.isFinite(x+y)||x<0||x>640||y<0||y>360))return false;
 const turns=p.map(([x,y],i)=>{let [a,b]=p[(i+1)%4],[u,v]=p[(i+2)%4];return (a-x)*(v-b)-(b-y)*(u-a)});
 return turns.every(v=>v>2)||turns.every(v=>v< -2)
}
const msg=s=>$('#notice').textContent=s;
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved?.length>=rows.length&&saved.every((r,i)=>r.id===i+1&&valid(r.p)&&Object.hasOwn(zones,r.zone)&&['clear','maybe','no','yes'].includes(r.state)))rows=saved;
}catch{}
function remember(){undo.push(JSON.stringify(rows));if(undo.length>50)undo.shift()}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(rows));msg('Koreksi tersimpan di peramban ini. Unduh CSV untuk membagikan hasilnya.')}
 catch{msg('Penyimpanan lokal tidak tersedia. Unduh CSV sebelum menutup halaman.')}
 update()
}
const press=(id,value)=>$(id).setAttribute('aria-pressed',String(value));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function bounds(p){let x=p.map(v=>v[0]),y=p.map(v=>v[1]);return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]}
function fit(p){
 const [a,b,c,d]=bounds(p);
 view={x:(a+c)/2,y:(b+d)/2,k:Math.min(w/(c-a),h/(d-b))};
}
function resetView(full=false){
 angle=.43;tilt=.68;zoom=1;offset=[0,0];
 const ps=shown().flatMap(r=>r.p);
 if(full)fit([[0,0],[640,360]]);
 else if(area==='all'||!ps.length||mode==='old'){fit([[-4,135],[644,367]]);view.y=Math.min(view.y,363-h/(2*view.k));view.y=Math.max(180,view.y)}
 else{const [a,b,c,d]=bounds(ps);fit([[a-9,b-18],[c+9,d+9]])}
}
const proj=([x,y])=>[w/2+(x-view.x)*view.k,h/2+(y-view.y)*view.k];
const inv=([x,y])=>[round(clamp(view.x+(x-w/2)/view.k,0,639.99)),round(clamp(view.y+(y-h/2)/view.k,0,359.99))];
function path(g,ps,fill,stroke,width=1,close=true){
 g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
}
function mark(g,p,r,focus,thin){
 const col=mode==='old'?'#ffca50':focus?'#fff':colors[type(r)],s=thin?.8:1;
 path(g,p,focus?'#ffffff32':col+'0a','#031523a8',s*(focus?4:2));
 if(type(r)==='maybe'&&mode!=='old')g.setLineDash([4,2]);
 path(g,p,null,col,s*(focus?2:1));
 g.setLineDash([]);
 if(!r.side&&mode!=='old')for(let j of [0,2])path(g,p.slice(j,j+2),null,col,s*(focus?3.6:2.2),false);
 if(focus)for(const [x,y] of p){
  g.fillStyle='#fff';g.beginPath();g.arc(x,y,editing?6:3,0,Math.PI*2);g.fill();g.strokeStyle='#06364b';g.lineWidth=1.3;g.stroke()
 }
}
function badge(g,[x,y],r,focus,size){
 const col=mode==='old'?'#ffce5e':colors[type(r)];
 g.font='bold '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';
 const l=g.measureText(r.id).width+size*.65;
 g.fillStyle=focus?'#fff':'#01121df5';g.beginPath();g.roundRect(x-l/2,y-size*.69,l,size*1.38,3);g.fill();
 g.fillStyle=focus?'#031126':col;g.fillText(r.id,x,y+.5)
}
function texture(r){
 const [x,y]=mid(r.p),i=4*(Math.floor(y)*640+Math.floor(x));
 return Array.from(source.slice(i,i+3))
}
// Intersect camera rays with an assumed common roof plane. Only polygons
// present in the photograph are extruded. No inferred lower stacks.
function world([x,y]){
 const depth=340/(y-42);
 return [(x-320)*depth,(550*depth-900)*-1]
}
function model(g){
 const a=Math.cos(angle),b=Math.sin(angle),s=Math.sin(tilt),c=Math.cos(tilt);
 const rotate=([x,y])=>[a*x-b*y,b*x+a*y];
 const polys=visible.map(r=>({r,p:r.p.map(world).map(rotate)}));
 const corners=polys.flatMap(f=>f.p);if(!corners.length)return;
 const [l,t,u,v]=bounds(corners);
 const k=zoom*Math.min(w/(u-l+55),h/((v-t)*s+70));
 const project=([x,y],z=0)=>[w/2+offset[0]+(x-(u+l)/2)*k,h/2+offset[1]+((y-(v+t)/2)*s+(12-z)*c)*k];
 for(let j=-1600;j<=1600;j+=50)for(let flip of [true,false]){
  const grid=[-1600,1600].map(i=>project(rotate(flip?[i,j]:[j,i])));
  path(g,grid,null,'#1e3e53',.7,false)
 }
 const tags=[];
 polys.sort((f,o)=>mid(f.p)[1]-mid(o.p)[1]);
 for(const {r,p} of polys){
  const rgb=texture(r),tint=f=>'rgb('+rgb.map(n=>Math.round(n*f+6)).join(',')+')';
  let base=p.map(q=>project(q)),roof=p.map(q=>project(q,23)),focus=r.id===selected;
  const sides=p.map((q,i)=>[i,q[1]+p[(i+1)%4][1]]).sort((a,b)=>a[1]-b[1]);
  for(const [i] of sides){
   const j=(i+1)%4;path(g,[base[i],base[j],roof[j],roof[i]],tint(i%2?.68:.52),'#031321',.75)
  }
  path(g,roof,tint(1.13),'#082033',.8);
  if(lines||focus)mark(g,roof,r,focus,true);
  hits.push({p:roof,r});tags.push([mid(roof),r,focus])
 }
 if(labels)for(const [p,r,on] of tags.filter(a=>!a[2]))badge(g,p,r,on,clamp(k*12,7,13));
 const sel=tags.find(a=>a[2]);if(sel)badge(g,...sel,14)
}
function paint(){
 if(!source||!view)return;
 $('#magnification').textContent=(mode==='rotate'?zoom:view.k/Math.min(w/648,h/232)).toFixed(1).replace('.',',')+'×';
 const g=ctx;g.setTransform(ratio,0,0,ratio,0,0);g.fillStyle='#061623';g.fillRect(0,0,w,h);g.lineJoin='round';
 hits=[];handles=[];visible=shown();
 if(mode==='rotate'){model(g);return}
 g.drawImage(img,...proj([0,0]),640*view.k,360*view.k);
 if(plain)return;
 if(lines||labels){g.fillStyle='#02162527';g.fillRect(0,0,w,h)}
 let ordered=visible.slice().sort((a,b)=>(a.id===selected)-(b.id===selected));
 for(const r of ordered){
  const p=r.p.map(proj),on=r.id===selected&&mode!=='old';
  hits.push({r,p});if(lines||on)mark(g,p,r,on,view.k<2.1);if(on)handles=p
 }
 for(const {r,p} of hits){
  const on=r.id===selected&&mode!=='old';
  if(labels||on)badge(g,mid(p),r,on,on?14:mode==='old'?13:clamp(view.k*4.1,7.5,14))
 }
 if(pending.length){
  path(g,pending.map(proj),null,'white',2,false);
  pending.map(proj).forEach(([x,y],i)=>{g.fillStyle='#fff';g.fillRect(x-4,y-4,8,8)})
 }
}
function resize(){
 const rect=canvas.getBoundingClientRect(),newRatio=Math.min(2.5,devicePixelRatio||1.25);
 if(!rect.width||!rect.height||w===rect.width&&h===rect.height&&ratio===newRatio)return;
 const oldWidth=w;
 w=rect.width;h=rect.height;ratio=newRatio;
 canvas.width=w*ratio;canvas.height=h*ratio;
 if(!view)resetView();else view.k*=w/oldWidth;
 paint()
}
function update(){
 let r=active(),photo=mode==='photo',old=mode==='old',rot=mode==='rotate';
 const total=rows.filter(r=>type(r)==='clear').length,counts={};
 for(const kind of Object.keys(colors))counts[kind]=rows.filter(r=>type(r)===kind).length;
 $('#num').textContent=total;$('#reviewed').textContent=rows.filter(r=>r.state==='yes').length;
 $('#desc').textContent=zones[r.zone]+' · '+(r.side?'Sisi tanpa atap. Periksa pada foto.':({clear:'Dua ujung ditelusuri',yes:'Diterima manual',maybe:'Batas belum pasti',no:'Ditolak'})[r.state]);
 $('#explain').textContent=old?'17 kotak sampel lama dan 2 crane menghasilkan angka 19. Hanya kotak peti kemas yang ditampilkan di sini.':'Total semua area, termasuk yang Anda terima. Bagian tertutup dan sisi ungu tidak dihitung.';
 $('#stamp').textContent=old?'17 kotak lama':plain?'Foto asli • 3,400 dtk':(rot?'3D perkiraan':'Foto • 3,400 dtk')+'  /  '+shown().length+' penanda';
 $('#hint').textContent=editing==='add'?'Klik empat sudut secara berurutan. Mulai dari kedua sudut ujung dekat, lalu ikuti sisi panjang ke ujung jauh. '+pending.length+' dari 4 titik.':editing==='edit'?'Seret titik putih untuk menggeser garis. Klik Selesai setelah mengoreksi.':rot?'Seret untuk memutar. Pilih nomor untuk menelusuri atap yang sama pada foto. Ketinggian hanya ilustrasi.':old?'Kotak lama dapat melintasi beberapa atap. Kembali ke Foto & garis untuk menelusuri batasnya.':'Pilih nomor lalu tekan Fokus pilihan. Seret untuk menggeser, gunakan roda atau + untuk memperbesar. Klik legenda untuk menyaring.';
 for(const k of ['photo','rotate','old'])press('#'+k,mode===k);
 press('#labels',labels);press('#lines',lines);press('#bare',plain);
 $('#bare').hidden=!photo;$('#auto').hidden=$('#bird').hidden=!rot;
 $('#bare').textContent=plain?'Tampilkan garis':'Foto asli';
 $('#adjust').textContent=editing==='edit'?'Selesai':'Edit sudut';
 $('#add').textContent=editing==='add'?'Batal tambah':'+ Tambah atap';
 $('#add').disabled=!photo;$('#adjust').disabled=!photo;
 $('#undo').disabled=!undo.length;
 $('#number').innerHTML=rows.map(a=>'<option value="'+a.id+'">'+a.id+' · '+a.zone+'</option>').join('');
 $('#number').value=selected;
 $('#areas').innerHTML=Object.entries(zones).filter(([k])=>k==='all'||rows.some(r=>r.zone===k)).map(([k,v])=>'<button data-area="'+k+'" aria-pressed="'+(k===area)+'">'+v+'</button>').join('');
 $('#ids').innerHTML=(old?[]:shown()).map(a=>'<button class="'+(selected===a.id?'current':'')+'" style="--color:'+colors[type(a)]+'" data-id="'+a.id+'">'+a.id+'</button>').join('');
 all('#legend button').forEach(b=>{let k=b.dataset.filter;b.style.setProperty('--color',colors[k]);b.querySelector('b').textContent=counts[k];b.setAttribute('aria-pressed',filter===k)});
 for(const k of ['yes','maybe','no']){$('#'+k).disabled=old||r.side;press('#'+k,r.state===k&&!r.side)}
 for(const k of ['prevID','nextID','number','crop'])$('#'+k).disabled=old;
 canvas.classList.toggle('editing',!!editing);paint()
}
function stop(){spin=false;cancelAnimationFrame(timer);$('#auto').textContent='Putar 360°'}
function loop(t){
 if(!spin)return;
 angle+=(Math.min(t-(last||t),60))*.00045;last=t;paint();timer=requestAnimationFrame(loop)
}
function cancel(){editing='';pending=[];plain=false;stop()}
function switchMode(next){
 cancel();mode=next;
 if(next==='old'){area=filter='all';labels=lines=true}
 if(next==='rotate'&&(area==='E'||filter==='side'))area=filter='all';
 if(next==='rotate'&&active().side)selected=shown()[0]?.id||1;
 resetView();update()
}
for(const k of ['photo','rotate','old'])$('#'+k).onclick=()=>switchMode(k);
$('#auto').onclick=()=>{if(spin)return stop();spin=true;last=0;$('#auto').textContent='Jeda putaran';timer=requestAnimationFrame(loop)};
$('#bird').onclick=()=>{stop();tilt=Math.PI/2;angle=0;offset=[0,0];paint()};
$('#bare').onclick=()=>{plain=!plain;editing='';pending=[];resetView(plain);update()};
$('#labels').onclick=()=>{labels=!labels;plain=false;update()};
$('#lines').onclick=()=>{lines=!lines;plain=false;update()};
$('#fit').onclick=()=>{stop();resetView(plain);paint()};
function pick(id,center=false){
 cancel();selected=id;
 if(active().side&&mode==='rotate')mode='photo';
 if(!shown().includes(active()))area=filter='all';
 if(center&&mode==='photo'){const [x,y]=mid(active().p);if(view.k>1.1*w/648){view.x=x;view.y=y}else resetView()}
 update()
}
$('#number').onchange=e=>pick(Number(e.target.value),true);
function step(dir){let list=shown();if(!list.length)return;let k=list.indexOf(active());pick(list[(k+dir+list.length)%list.length].id,true)}
$('#prevID').onclick=()=>step(-1);$('#nextID').onclick=()=>step(1);
$('#ids').onclick=e=>{if(e.target.dataset.id){pick(Number(e.target.dataset.id),true);$('#stage').scrollIntoView({block:'center'})}};
function filterTo(zone,kind){
 cancel();area=zone;filter=kind;
 if(mode==='old'||area==='E'||filter==='side')mode='photo';
 if(!shown().length){area=filter='all';msg('Tidak ada penanda dalam kategori tersebut. Semua area ditampilkan.')}
 if(!shown().includes(active()))selected=shown()[0].id;
 resetView();update()
}
$('#legend').onclick=e=>{const b=e.target.closest('button');if(b)filterTo('all',filter===b.dataset.filter?'all':b.dataset.filter)};
$('#areas').onclick=e=>{if(e.target.dataset.area)filterTo(e.target.dataset.area,'all')};
function focusRoof(){
 if(mode==='rotate')switchMode('photo');
 plain=false;const [x,y]=mid(active().p);view={x,y,k:Math.min(w/112,h/68)};update()
}
$('#crop').onclick=focusRoof;
function magnify(f,x=w/2,y=h/2){
 if(mode==='rotate'){zoom=clamp(zoom*f,.5,6)}
 else{const k=view.k;view.k=clamp(k*f,Math.min(w/640,h/360)*.6,42);view.x+=(x-w/2)*(1/k-1/view.k);view.y+=(y-h/2)*(1/k-1/view.k)}
 paint()
}
$('#plus').onclick=()=>magnify(1.4);$('#minus').onclick=()=>magnify(1/1.4);
canvas.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.16:1/1.16,e.offsetX,e.offsetY)};
canvas.onpointerdown=e=>{
 if(drag)return;
 let x=e.offsetX,y=e.offsetY;stop();
 let handle=editing==='edit'?handles.findIndex(([a,b])=>Math.hypot(x-a,y-b)<16):-1;
 drag={x,y,handle,moved:false,orig:active().p.map(p=>p.slice()),pan:e.shiftKey};canvas.setPointerCapture(e.pointerId)
};
canvas.onpointermove=e=>{
 if(!drag)return;
 const x=e.offsetX,y=e.offsetY,dx=x-drag.x,dy=y-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<3)return;
 drag.moved=true;drag.x=x;drag.y=y;
 if(drag.handle!==-1)active().p[drag.handle]=inv([x,y]);
 else if(mode==='rotate'&&!drag.pan){angle+=dx*.009;tilt=clamp(tilt+dy*.007,.18,Math.PI/2)}
 else if(mode==='rotate'){offset[0]+=dx;offset[1]+=dy}
 else{view.x=clamp(view.x-dx/view.k,-50,690);view.y=clamp(view.y-dy/view.k,-50,410)}
 paint()
};
canvas.onpointercancel=()=>{if(drag?.handle>=0)active().p=drag.orig;drag=null;paint()};
canvas.onpointerup=e=>{
 if(!drag)return;
 const {handle,moved,orig}=drag;drag=null;
 if(handle>=0&&moved){
  let p=active().p;active().p=orig;
  if(valid(p)){remember();active().p=p;if(!active().side)active().state='maybe';persist()}
  else{msg('Garis tidak boleh bersilangan. Posisi sebelumnya dipulihkan.');paint()}
  return
 }
 if(moved||mode==='old'||plain)return;
 const x=e.offsetX,y=e.offsetY;
 if(editing==='add'){
  const p=inv([x,y]);pending.push(p);
  if(pending.length===4){
   if(valid(pending)){
    remember();rows.push({p:pending,id:rows.length+1,zone:'F',state:'maybe',side:false});selected=rows.length;area=filter='all';cancel();persist();msg('Periksa garis tambahan lalu klik Terima untuk menghitungnya.')
   }else{pending=[];msg('Empat titik belum membentuk bidang cembung. Ulangi searah jarum jam.')}
  }
  update();return
 }
 if(editing)return;
 let hit=hits.slice().reverse().find(o=>inside(o.p,x,y));
 if(!hit)hit=hits.find(o=>{let [a,b]=mid(o.p);return Math.hypot(x-a,y-b)<8});
 if(hit)pick(hit.r.id)
};
$('#add').onclick=()=>{const adding=editing!=='add';cancel();if(adding)editing='add';update()};
$('#adjust').onclick=()=>{const edit=editing!=='edit';cancel();if(edit){focusRoof();editing='edit';lines=true}update()};
for(let k of ['yes','no','maybe'])$('#'+k).onclick=()=>{
 cancel();remember();active().state=k;filter='all';persist()
};
$('#undo').onclick=()=>{if(!undo.length)return;cancel();rows=JSON.parse(undo.pop());selected=Math.min(selected,rows.length);area=filter='all';persist()};
$('#reset').onclick=()=>{if(confirm('Pulihkan seluruh garis dan status ke versi awal?')){cancel();remember();rows=init();selected=1;area=filter='all';mode='photo';resetView();persist()}};
function download(blob,filename){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#csv').onclick=()=>{
 const csv=[['frame','detik','id','area','status','dihitung','x1','y1','x2','y2','x3','y3','x4','y4'],
 ...rows.map(r=>[102,'3.400',r.id,r.zone,r.side?'sisi':({clear:'dua ujung',yes:'diterima',no:'ditolak',maybe:'belum pasti'})[r.state],Number(type(r)==='clear'),...r.p.flat()])];
 download(new Blob(['\ufeff'+csv.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'Intercon-102-koreksi.csv')
};
$('#saveImage').onclick=()=>{
 const out=document.createElement('canvas');out.width=3840;out.height=2320;
 const g=out.getContext('2d');g.fillStyle='#061623';g.fillRect(0,0,out.width,out.height);
 if(mode==='rotate'){out.width=canvas.width;out.height=canvas.height;g.drawImage(canvas,0,0)}
 else{
  g.drawImage(img,0,0,3840,2160);
  const list=shown();
  if(!plain){
   g.fillStyle='#051c2733';g.fillRect(0,0,3840,2160);g.scale(2,2);
   for(let r of list)if(lines)mark(g,r.p.map(a=>a.map(v=>v*3)),r,false,false);
   for(let r of list)if(labels)badge(g,mid(r.p).map(v=>v*3),r,false,mode==='old'?14:10);
   g.resetTransform()
  }
  g.font='bold 42px Arial';g.fillStyle='white';g.textAlign='left';g.fillText('INTERCON    /    JICT    •    3,400 detik    /    '+(mode==='old'?'17 kotak sampel lama':plain?'Foto asli':list.filter(a=>type(a)==='clear').length+' atap terpilih dari '+list.length+' penanda dalam tampilan ini'),52,2225);
  g.font='35px Arial';g.fillStyle='#9cbcd0';g.fillText('Hijau = dihitung    •    Kuning = belum pasti    •    Ungu = sisi saja    •    Merah = ditolak    /    Penelusuran visual sebagian area',52,2282)
 }
 out.toBlob(b=>download(b,'Intercon-102-'+mode+'.png'))
};
img.onload=()=>{
 const sample=document.createElement('canvas');sample.width=640;sample.height=360;let g=sample.getContext('2d');g.drawImage(img,0,0);source=g.getImageData(0,0,640,360).data;
 resize();update();new ResizeObserver(resize).observe(canvas);
 msg('Koreksi disimpan di peramban ini. Nomor tetap sama saat beralih ke 3D.');
 if(location.hash==='#3d')switchMode('rotate')
};
img.onerror=()=>msg('Foto gagal dimuat. Silakan muat ulang halaman.');
img.src='assets/audit.png';
