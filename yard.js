// Scene units in model space. Each slot holds a stack of up to three boxes.
const Yard=(()=>{
 const palette=['#128baf','#be4330','#184877','#d45528','#f59e32','#236493','#a5b7b8','#a82d47','#108e85'];
 const base=[22,15,10,18,8,20], names=['A1','A2','A3','B1','B2','B3'];
 function tint(s,f){
   let n=parseInt(s.slice(1),16);
   return 'rgb('+[16,8,0].map(k=>Math.min(255,Math.round((n>>k&255)*f)))+')';
 }
 function heat(n){return n>=20?'#ff705a':n>=13?'#ffc351':'#2bdab6'}
 function draw(c,opt={}){
  const {yaw=-.57,pitch=.60,zoom=1,counts=base,mode=0,focus=-1,labels=true}=opt;
  const g=c.getContext('2d'),w=c.width,h=c.height;
  let co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const scale=Math.min(w/(Math.abs(co)*81+Math.abs(si)*49+7),h/((Math.abs(si)*81+Math.abs(co)*49)*sp+15*cp+6))*zoom;
  const project=(x,y,z=0)=>[w*.5+(co*x-si*y)*scale,h*.52+((si*x+co*y)*sp-z*cp)*scale];
  let bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,mode?'#0c2b49':'#174659');bg.addColorStop(1,'#041421');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  function path(p,color,stroke,weight=.07,closed=true){
   g.beginPath();p.forEach(([x,y,z],i)=>{let [u,v]=project(x,y,z);if(!i)g.moveTo(u,v);else g.lineTo(u,v)});if(closed)g.closePath();
   if(color){g.fillStyle=color;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=Math.max(.45,weight*scale);g.stroke()}
  }
  const line=(p,q,cl,t)=>path([p,q],null,cl,t,false);
  const plane=(x,y,z,a,b,cl,s,t)=>path([[x,y,z],[x+a,y,z],[x+a,y+b,z],[x,y+b,z]],cl,s,t);
  for(let i=-125;i<126;i+=5){line([i,-125,-1],[i,125,-1],'#85cfee24',.04);line([-125,i,-1],[125,i,-1],'#85cfee24',.04)}
  let objects=[];
  function cuboid(x,y,z,a,b,d,col,kind=''){
   let X=x+a,Y=y+b,Z=z+d,fx=si>0?X:x,fy=co>0?Y:y;
   const edge=mode===1?'#65e5ffad':'#0614239c';
   path([[fx,y,z],[fx,Y,z],[fx,Y,Z],[fx,y,Z]],tint(col,.58),edge);
   path([[x,fy,z],[X,fy,z],[X,fy,Z],[x,fy,Z]],tint(col,.8),edge);
   plane(x,y,Z,a,b,tint(col,1.19),edge);
   if(kind==='box'&&scale>6&&mode!==2){
    for(let i=.22;i<a;i+=.35)line([x+i,fy,z+.13],[x+i,fy,Z-.13],'#01152855',.065);
    for(let i=.22;i<b;i+=.4)line([fx,y+i,z+.09],[fx,y+i,Z-.09],'#00132969',.06);
    for(let i=.19;i<a;i+=.36)line([x+i,y+.1,Z],[x+i,Y-.1,Z],'#102d3e33',.05);
    line([x+.35,fy,Z-.34],[x+.99,fy,Z-.34],'#ffffffbb',.14)
   }
  }
  function box(x,y,z,a,b,d,col,kind=''){objects.push({depth:si*(x+a/2)+co*(y+b/2)+z*.015,render:()=>cuboid(x,y,z,a,b,d,col,kind)})}
  cuboid(-41,-25,-1,82,50,1,mode?'#15334c':'#506579');
  for(let y of [-22,-1,1,22])for(let x=-39;x<39;x+=3.3)plane(x,y,.01,1.8,.11,'#dfe9e9');
  for(let x of [-38,-12.5,12.5,38])for(let y=-23;y<23;y+=3.3)plane(x,y,.01,.11,1.8,'#dfe9e9');
  const centers=[];
  counts.forEach((n,i)=>{
   let xx=-25+(i%3)*25,yy=i<3?-12:12;
   centers.push([xx,yy]);plane(xx-10.8,yy-7.5,0,21.6,15,mode===2?heat(n)+'44':'#21344875',focus===i?'#fff':mode===2?heat(n):'#ffd776',focus===i?.29:.11);
   for(let j=0;j<24;j++){
    let x=xx-10+(j%4)*5.04,y=yy-6.4+Math.floor(j/4)*2.14;
    plane(x,y,0,4.8,1.94,null,'#badcee75');
    // A fixed permutation makes changes to occupancy repeatable.
    if((j*7+i*5)%24>=n)continue;
    const tiers=1+((j*17+i*13+Math.floor(j/4))%3);
    plane(x-.45*tiers,y+.25*tiers,.01,4.8,1.94,'#04121a80');
    for(let k=0;k<tiers;k++){
     let col=mode===2?heat(n):mode===1?(focus===i?'#12bfc9':['#06779d','#12517f','#16466d'][(j+k+i)%3]):palette[(j*7+i*3+k*5+Math.floor(j/3))%palette.length];
     box(x,y,k*1.74,4.8,1.93,1.72,col,'box');
    }
   }
   if([0,2,4].includes(i)){
    let x=xx+(i===2?4:-5),col=mode===1?'#36e5ff':'#ffae32';
    for(let y of [yy-8.45,yy+7.7]){
     box(x-.62,y,0,6.5,.76,.85,'#142335');
     for(let u of [x,x+4.6])box(u,y,.85,.65,.76,6.8,col);
     box(x-.3,y,6.9,5.85,.76,1,col)
    }
    for(let u of [x,x+4.6])objects.push({depth:150,render:()=>cuboid(u-.1,yy-8.65,7.7,.88,17.3,.84,col)});
    objects.push({depth:151,render:()=>cuboid(x-.21,yy+.3,8.55,5.65,1.65,.74,'#e3edf3')});
   }
  });
  for(let [x,y] of [[-31,-2],[5,1.5],[25,-2.9],[-10,21],[12,-23]]){
   box(x,y,0,6,1.35,.42,'#102439');box(x,y,.42,4.7,1.35,1.35,mode?'#2676aa':'#c14326');box(x+4.92,y,.42,1.22,1.35,1.3,'#f2f5f6')
  }
  objects.sort((a,b)=>a.depth-b.depth).forEach(o=>o.render());
  if(labels) centers.forEach(([x,y],i)=>{
   const [u,v]=project(x,y,6),s=Math.max(w*.016,Math.min(w*.026,16*(opt.ratio||1))),active=i===focus;
   g.font='bold '+s+'px Arial';g.textAlign='center';g.textBaseline='middle';
   let txt=names[i]+(mode===2?'  '+Math.round(counts[i]/24*100)+'%':''),l=g.measureText(txt).width+s;
   g.fillStyle=mode===2?heat(counts[i]):active?'#3ef2e9':'#031827eb';
   g.fillRect(u-l/2,v-s*.82,l,1.64*s);g.fillStyle=mode===2||active?'#041722':'#fff';g.fillText(txt,u,v)
  });
 }
 return {draw,base,names,heat};
})();
