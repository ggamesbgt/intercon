'use strict'
const slots=[],gate={x:114,y:-63,name:'Gerbang'},blocks={}
for(const [key,rows] of Object.entries({
 A:[[525,280,6,1],[565,321,3],[455,405,10,1],[515,446,7,1]],
 B:[[758,195,7],[850,273,3],[825,353,1],[739,441,7]],
 C:[[1298,324,10],[1315,405,10]],
 D:[[512,605,4],[555,686,7]],
 E:[[774,592,9],[777,674,9]],
 F:[[1043,574,24],[1078,657,12]],
 G:[[590,858,6,1],[760,850,7,1],[868,890,7,1]],
 H:[[1127,830,8,1],[1145,872,7,1],[1104,914,10,1],[1197,956,4,1]]
})){
 let k=0
 for(const [u,v,n,short] of rows)for(let i=0;i<n;i++){
 const s={x:(u-960)/6.4+1.25+i*2.52,y:(v-535)/6.4+(short?3.05:6.1),z:0,len:short?6:12,key,name:key+String(++k).padStart(2,'0'),idx:slots.length}
 slots.push(s);(blocks[key]??=[]).push(s)
 }}
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
function initial(h){return slots.map((s,i)=>Array.from({length:1+((i*17+Math.floor(i/4)*5+2)%h)},(_,j)=>s.name+'-'+(j+1)))}
function simulate(c){
 const start=initial(c.h),pool=start.filter((a,i)=>!c.zone||slots[i].key===c.zone).flat()
 if(c.h>c.max)throw Error('Naikkan batas susun atau turunkan tinggi awal.')
 if(c.out>pool.length)throw Error('Hanya '+pool.length+' unit tersedia untuk pengambilan ini.')
 if(start.flat().length-c.out+c.inc>slots.length*c.max)throw Error('Kapasitas akhir terlampaui. Kurangi unit masuk.')
 let seed=239
 for(let i=pool.length-1;i>0;i--){seed=seed*16807%2147483647;let j=seed%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
 const ids=pool.slice(0,c.out)
 function run(opt){
 const a=start.map(x=>x.slice()),pending=new Set(ids),moves=[]
 let last=gate,time=0,km=0,rel=0,rt=0
 function move(from,to,id,type){
 const m=dist(last,from)+dist(from,to),t=c.lift+m*.06/c.speed
 if(from!==gate&&a[from.idx].pop()!==id)throw Error('Urutan tidak valid')
 if(to!==gate)a[to.idx].push(id)
 if(type==='Relokasi'){rel++;rt+=t}
 time+=t;km+=m/1000;moves.push({from,to,id,type,m,t,time});last=to
 }
 function nearest(from,avoid){
 let best=null,score=Infinity
 for(const s of slots){const stack=a[s.idx]
 if(s===from||stack.length>=c.max||s.len!==from.len)continue
 const cost=dist(from,s)+(avoid&&stack.some(x=>pending.has(x))?1000:0)
 if(cost<score){best=s;score=cost}}
 return best}
 while(pending.size){
 let src,target,score=Infinity
 for(const s of slots){const stack=a[s.idx]
 for(let i=stack.length-1;i>=0;i--){const id=stack[i]
 if(!pending.has(id))continue
 const cost=opt?(stack.length-i-1)*1000+dist(last,s)+dist(s,gate):ids.indexOf(id)
 if(cost<score){score=cost;src=s;target=id}}}
 let stack=a[src.idx]
 while(stack.at(-1)!==target){const to=nearest(src,opt)
 if(!to)return {error:'Tidak ada ruang relokasi seukuran untuk '+src.name}
 move(src,to,stack.at(-1),'Relokasi')}
 move(src,gate,target,'Keluar');pending.delete(target)
 }
 for(let i=1;i<=c.inc;i++){
 const dest=slots.filter(s=>s.len===12&&a[s.idx].length<c.max).sort((s,t)=>dist(gate,s)-dist(gate,t))[0]
 if(!dest)return {error:'Ruang 40 kaki tidak cukup untuk jumlah masuk.'}
 move(gate,dest,'IN-'+i,'Masuk')}
 return {moves,time,km,rel,rt,final:a}}
 return {start,ids,plans:[run(false),run(true)]}
}
const $=id=>document.getElementById(id),cv=$('view'),ctx=cv.getContext('2d'),num=n=>n.toLocaleString('id-ID',{maximumFractionDigits:1}),names=['Urutan permintaan','Prioritas akses']
let run,plan,state,step=0,playing=false,spin=false,progress=0,idx,zone='',hits=[],angle=-.28,tilt=.86,zoom=1
for(const k in blocks)$('zone').add(new Option('Blok '+k,k))
function stop(){playing=false;progress=0;$('play').textContent='▶ Putar'}
function jump(i){
 step=Math.max(0,Math.min(plan.moves.length,i));state=run.start.map(s=>s.slice())
 for(const m of plan.moves.slice(0,step)){if(m.from!==gate)state[m.from.idx].pop();if(m.to!==gate)state[m.to.idx].push(m.id)}
 $('counter').textContent=step+' / '+plan.moves.length;$('seek').value=step
 $('phase').textContent=(step===0?'Awal':step===plan.moves.length?'Akhir':'Proses')+' · '+state.flat().length+' unit'
 const m=plan.moves[step]
 $('step').textContent=m?'Berikutnya · '+m.type+' '+m.id+'  ·  '+m.from.name+' → '+m.to.name+'  ·  '+num(m.t)+' menit':'Selesai · '+num(plan.time)+' menit kerja'
 draw()
}
function calculate(){
 stop()
 try{
 const val=id=>{let el=$(id);if(!el.value||!el.checkValidity())throw Error('Periksa nilai '+el.parentNode.textContent.trim()+'.');return +el.value}
 let c={h:val('height'),max:val('limit'),inc:val('inc'),out:val('out'),speed:val('speed'),lift:val('lift'),zone:$('zone').value}
 if(c.zone&&zone!==c.zone){c.out=Math.min(c.out,initial(c.h).filter((_,i)=>slots[i].key===c.zone).flat().length);$('out').value=c.out}
 let result=simulate(c),p=result.plans
 const best=p[0].error?1:p[1].error?0:p[1].time<p[0].time-1e-8?1:0
 if(p[best].error)throw Error(p[best].error)
 run=result;zone=c.zone;idx=$('plan').value==='auto'?best:+$('plan').value
 if(p[idx].error){idx=best;$('plan').value='auto'}
 plan=p[idx];$('msg').textContent=''
 const n=run.start.flat().length,f=n-c.out+c.inc,cap=slots.length*c.max
 $('stats').innerHTML=[['Inventaris awal → akhir',n+' → '+f],['Okupansi akhir',num(100*f/cap)+'%'],['Angkatan · relokasi',plan.moves.length+' · '+plan.rel],['Waktu kerja',num(plan.time)+' mnt']].map(([l,v])=>'<div class="card"><small>'+l+'</small><strong>'+v+'</strong></div>').join('')
 $('results').innerHTML=p.map((a,i)=>'<tr class="'+(i===idx?'best':'')+'"><td>'+names[i]+(i===idx?' ●':'')+'</td>'+(a.error?'<td colspan="5">'+a.error+'</td>':[a.moves.length,a.rel,num(a.km*1000)+' m',num(a.rt)+' mnt',num(a.time)+' mnt'].map(v=>'<td>'+v+'</td>').join(''))+'</tr>').join('')
 const other=p[1-best],diff=other.time-p[best].time
 $('advice').textContent=(other.error?'Hanya '+names[best]+' yang dapat dijalankan.':diff<.05?'Kedua strategi memiliki durasi setara.':names[best]+' lebih cepat '+num(diff)+' menit ('+num(diff/other.time*100)+'%).')+' Kapasitas model '+cap+' unit dalam '+slots.length+' tumpukan. Baris hijau ditampilkan di model.'
 $('log').innerHTML='<table><tr><th>No.</th><th>Unit</th><th>Kerja</th><th>Asal</th><th>Tujuan</th><th>Meter</th><th>Menit</th><th>Kumulatif</th></tr>'+plan.moves.map((m,i)=>'<tr>'+[i+1,m.id,m.type,m.from.name,m.to.name,num(m.m),num(m.t),num(m.time)].map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</table>'
 $('seek').max=plan.moves.length;for(let id of ['seek','play','back','next'])$(id).disabled=!plan.moves.length
 jump(0)
 }catch(e){$('msg').textContent=e.message+' Hasil sebelumnya tetap ditampilkan.';if(!plan)throw e}
}
$('csv').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+Array.from($('log').querySelectorAll('tr'),r=>Array.from(r.cells,d=>d.textContent).join(';')).join('\r\n').replaceAll('\t',';')],{type:'text/csv'}));a.download='Cakung-'+names[idx]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('apply').onclick=calculate
for(let el of document.querySelectorAll('aside input,aside select'))el.onchange=calculate
$('reset').onclick=()=>{for(const el of document.querySelectorAll('aside input'))el.value=el.defaultValue;for(const [id,v] of Object.entries({zone:'',height:3,limit:4,plan:'auto'}))$(id).value=v;iso();calculate()}
$('play').onclick=()=>{if(playing){stop();draw();return}if(step===plan.moves.length)jump(0);playing=true;$('play').textContent='Ⅱ Jeda'}
$('seek').oninput=()=>{stop();jump(+$('seek').value)}
$('back').onclick=()=>{stop();jump(step-1)};$('next').onclick=()=>{stop();jump(step+1)}
const aerial=new Image()
let useMap=true
function setMap(on){
 useMap=on
 $('satellite').setAttribute('aria-pressed',String(on))
 $('diagram').setAttribute('aria-pressed',String(!on))
 draw()
}
$('satellite').onclick=()=>setMap(true)
$('diagram').onclick=()=>setMap(false)
aerial.onload=()=>{ $('satellite').disabled=false;draw() }
aerial.onerror=()=>{ $('satellite').textContent='Citra tidak tersedia';setMap(false) }
aerial.src='assets/cakung-satelit.webp'
function draw(){
 if(!state)return
 let w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio),a=Math.cos(angle),b=Math.sin(angle),t=Math.sin(tilt),u=Math.cos(tilt)
 if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);hits=[]
 const satellite=useMap&&aerial.naturalWidth>0
 const scale=(satellite?1.17:1)*zoom*Math.min((w-24)/(252*Math.abs(a)+180*Math.abs(b)),(h-48)/((252*Math.abs(b)+180*Math.abs(a))*t+23*u))
 const P=(x,y,z=0)=>[w/2+scale*(a*x-b*y),h*.54+scale*((b*x+a*y)*t-z*u)]
 function poly(ps,fill,stroke,width=.6){ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function flat(x,y,l,r,color,line,z=0){poly([[x,y],[x+l,y],[x+l,y+r],[x,y+r]].map(([x,y])=>P(x,y,z)),color,line)}
 function box(x,y,z,l,r,q,color,cargo=false){
 const X=x-l/2,Y=y-r/2,V=[[X,Y],[X+l,Y],[X+l,Y+r],[X,Y+r]],lo=V.map(v=>P(...v,z)),hi=V.map(v=>P(...v,z+q))
 for(const i of [a>0?2:0,b>0?1:3]){const j=(i+1)%4,face=[lo[i],lo[j],hi[j],hi[i]];poly(face,color);poly(face,i%2?'#00101d44':'#00101d77','#05192899')}
 poly(hi,color,'#081a2d99')
 if(cargo&&scale>2.6)for(let k=1;k<r;k+=1.2)poly([P(X+.2,Y+k,z+q),P(X+l-.2,Y+k,z+q)],null,'#ffffff36',.45)
 }
 function tag(x,y,z,str,active=false){let [X,Y]=P(x,y,z);ctx.font='bold 12px Arial';let size=ctx.measureText(str).width+14;ctx.fillStyle=active?'#52ebd3':'#081929ef';ctx.fillRect(X-size/2,Y-10,size,20);ctx.fillStyle=active?'#061926':'white';ctx.textAlign='center';ctx.fillText(str,X,Y+4)}
 if(satellite){
 // Register image pixels to yard coordinates using the visible rows A, C, F and H.
 const px=2.65,py=2.64,origin=P(-595/px,-386/py)
 ctx.save()
 ctx.transform(scale*a/px,scale*b*t/px,-scale*b/py,scale*a*t/py,...origin)
 ctx.drawImage(aerial,0,0,1150,726)
 ctx.fillStyle='#081b2b36';ctx.fillRect(0,0,1150,726)
 ctx.restore()
 }else{
 for(let x=-220;x<=220;x+=10){poly([P(x,-220),P(x,220)],null,'#85cee410');poly([P(-220,x),P(220,x)],null,'#85cee410')}
 box(0,0,-3,247,174,3,'#617785')
 flat(-103,-70,200,149,'#596f7c')
 for(let y of [38,44,77,-68])flat(-103,y,203,.26,'#d3d9cb')
 for(let x=-102;x<98;x+=6)flat(x,41,2.8,.27,'#e0e5d7')
 flat(106,-87,16,174,'#344856');for(let y=-87;y<86;y+=6)flat(114,y,.2,3,'#fff')
 flat(101,-87,3,174,'#2a695e')
 for(let y=-52;y<80;y+=10)box(102,y,0,2.8,4,3,'#317469')
 box(-10,-79,0,205,13,5,'#93a8ae');box(-115,-30,0,13,83,6,'#93a8ae');box(94,60,0,10,24,4,'#bb7462')
 for(let i=-110;i<88;i+=6)flat(i,-85,.27,12,'#627c8b',5.05)
 }
 for(let [x,y] of [[67,-56],[19,-46],[-29,41],[55,41]]){box(x,y,0,9,2.6,1.5,'#172c39');box(x+3.5,y,1,2.5,2.5,2,'#e3edef');box(x-1.3,y,1,6,2.5,2,'#e9a640')}
 const m=plan.moves[step],target=new Set(run.ids),colors=['#db6650','#4aaebd','#b5c6cb','#287caa','#ec9849','#b44046','#2cac93','#d5d7bf']
 for(const s of slots){flat(s.x-1.25,s.y-s.len/2,2.5,s.len,zone===s.key?'#5fcab5':'#334858','#b1c9cb');if(state[s.idx].length)flat(s.x-1.65-state[s.idx].length*.5,s.y-s.len/2+.4,2.6,s.len,'#0a19294a')}
 for(const s of slots.slice().sort((l,r)=>(l.x-r.x)*b+(l.y-r.y)*a)){
 let units=state[s.idx]
 units.forEach((id,j)=>{if(progress&&m?.id===id)return
 box(s.x,s.y,j*2.62,2.4,s.len-.18,2.54,target.has(id)?'#ffbd3e':colors[(id.charCodeAt(0)+parseInt(id.slice(-1))*3+s.idx*5)%8],true)})
 let [x,y]=P(s.x,s.y,units.length*2.62);hits.push({x,y,key:s.key})
 }
 for(const [k,list] of Object.entries(blocks)){let x=list.reduce((r,s)=>r+s.x,0)/list.length,y=Math.min(...list.map(s=>s.y))-7;tag(x,y,12,k,zone===k);let [X,Y]=P(x,y,12);hits.push({x:X,y:Y,key:k})}
 tag(gate.x,gate.y,4,'Gate')
 if(m){let f=m.from,g=m.to,at=f===gate?0:(state[f.idx].length-1)*2.62,end=g===gate?0:state[g.idx].length*2.62
 const path=[P(f.x,f.y,at+3),P(f.x,f.y,17),P(g.x,f.y,17),P(g.x,g.y,17),P(g.x,g.y,end+3)]
 ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle='#382a1380';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#ffda54';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([])
 const p=progress,cl=n=>Math.min(1,Math.max(0,n)),ratio=Math.abs(g.x-f.x)/dist(f,g),v=cl((p-.2)/.6)
 if(p)box(f.x+(g.x-f.x)*cl(v/(ratio||1)),f.y+(g.y-f.y)*cl((v-ratio)/(1-ratio||1)),at+(17-at)*cl(p*5)-(17-end)*cl((p-.8)*5),2.45,(f.len||g.len),2.6,'#ffe273')
 }
}
function turn(v){spin=v;$('spin').setAttribute('aria-pressed',v)}
function iso(){turn(false);angle=-.28;tilt=.86;zoom=1;draw()}
$('iso').onclick=iso;$('topView').onclick=()=>{iso();angle=0;tilt=Math.PI/2;draw()};$('side').onclick=()=>{iso();angle=.08;tilt=.21;draw()};$('spin').onclick=()=>turn(!spin)
function magnify(f){zoom=Math.min(4,Math.max(.65,zoom*f));draw()}
$('plus').onclick=()=>magnify(1.18);$('minus').onclick=()=>magnify(1/1.18)
cv.onwheel=e=>{e.preventDefault();magnify(e.deltaY>0?.91:1.1)}
let drag
cv.onpointerdown=e=>{turn(false);cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,tilt]}
cv.onpointermove=e=>{if(!drag)return;angle=drag[2]+(e.clientX-drag[0])*.008;tilt=Math.min(Math.PI/2,Math.max(.16,drag[3]+(e.clientY-drag[1])*.007));draw()}
cv.onpointercancel=()=>drag=null
cv.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){const r=cv.getBoundingClientRect(),d=s=>Math.hypot(s.x+r.left-e.clientX,s.y+r.top-e.clientY),s=hits.sort((a,b)=>d(a)-d(b))[0];if(s&&d(s)<18){$('zone').value=s.key;calculate()}}drag=null}
let prev=0
function tick(now){let delta=Math.min(80,now-prev);prev=now;if(spin)angle+=delta*.00035
 if(playing){progress+=delta/1100;if(progress>=1){progress=0;jump(step+1);if(step===plan.moves.length)stop()}}
 if(spin||playing)draw();requestAnimationFrame(tick)}
calculate();new ResizeObserver(draw).observe(cv);requestAnimationFrame(tick)
