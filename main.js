const _cv=one('canvas'),ctx=_cv?_cv.getContext('2d'):null
const sea=one('.sea')
let mesh=''
function strand(point){
 for(let k=0;k<=80;k++){
  const [x,y]=point(k/80)
  const dip=47*Math.exp(-(((x-500)/145)**2+((y-128)/85)**2))
  mesh+=(k?'L':'M')+x.toFixed(1)+' '+(y+dip).toFixed(1)
 }
}
for(let i=-24;i<=24;i++)strand(t=>[500+i*(21+69*t),400*t])
for(let i=0;i<=19;i++)strand(t=>[1000*t,400*(i/19)**1.7])
one('.sea path').setAttribute('d',mesh)

const eyeLid=one('.eye .lid'),eyeBranches=all('.eye .branch'),eyeForms=one('.eye .forms'),eyeCrowd=one('.eye .crowd'),eyeIris=one('.eye .iris')
function vision(p){
 eyeCrowd.style.opacity=clamp(p*3)
 eyeLid.style.strokeDashoffset=1-clamp(p*2.6)
 eyeIris.style.opacity=clamp((p-.3)*4)
 eyeBranches.forEach((b,i)=>b.style.strokeDashoffset=1-clamp((p-.36-i*.04)/.5))
 eyeForms.style.opacity=clamp((p-.82)/.18)
}

const shores=[
 [-17,15,-10,30,0,36,11,37,12,32,32,31,43,12,51,12,42,-1,40,-13,35,-18,35,-25,27,-34,18,-35,12,-18,9,3,1,6,-10,5],
 [44,-25,44,-17,50,-12,49,-22],
 [-10,36,-9,44,-2,44,-5,49,9,54,13,54,24,60,30,60,30,70,55,69,70,73,80,71,100,77,118,73,131,71,145,72,162,69,180,68,180,64,164,60,157,51,156,58,162,63,142,59,135,54,141,48,131,42,129,35,126,35,124,40,118,39,122,31,116,23,108,21,109,12,105,9,100,15,104,2,98,7,94,19,88,22,80,15,77,8,72,19,67,24,57,26,49,30,56,23,46,14,42,13,35,30,35,36,26,37,29,42,40,42,37,47,29,46,23,40,21,37,15,45,17,39,12,42,8,44,3,42,0,37],
 [5,58,12,66,25,71,32,70,23,64,18,57,13,55],
 [-6,50,-3,59,1,52],[-10,51,-9,55,-6,54,-6,51],
 [129,31,130,34,135,35,139,38,141,41,142,39,140,35,133,33,131,31],
 [140,42,142,46,146,44,144,42],[120,22,122,25,122,22],
 [95,6,102,2,106,-6,100,-3],[105,-6,115,-8,114,-9,106,-8],
 [109,1,117,7,119,1,115,-4,110,-3],[120,19,123,17,126,6,123,7],
 [131,-2,140,-2,151,-10,141,-8],
 [113,-22,122,-17,130,-12,137,-15,142,-11,153,-26,150,-36,145,-39,136,-34,130,-32,115,-35],
 [166,-46,175,-39,178,-37,174,-43,168,-47],
 [-168,65,-158,71,-141,70,-126,72,-110,69,-96,73,-83,70,-95,60,-83,54,-77,62,-60,53,-55,48,-67,46,-74,40,-81,31,-80,25,-83,26,-85,30,-96,29,-97,22,-91,19,-87,22,-83,15,-77,9,-82,8,-94,16,-105,19,-114,29,-124,40,-124,49,-135,56,-150,61,-163,55,-159,60],
 [-74,60,-80,75,-60,82,-22,81,-17,71,-45,60,-51,61,-58,70],
 [-81,8,-72,12,-60,9,-50,1,-35,-6,-40,-18,-47,-25,-54,-34,-62,-41,-66,-54,-73,-55,-72,-37,-70,-19,-80,-6]
]
const rad=Math.PI/180
function xyz(lon,lat){
 const a=lon*rad,b=lat*rad
 return [Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)]
}
const land=[]
for(const poly of shores){
 for(let lat=-55;lat<=82;lat+=1.25){
  const cuts=[]
  for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
   const a=poly[i+1],b=poly[j+1]
   if((a>lat)!==(b>lat))cuts.push(poly[i]+(poly[j]-poly[i])*(lat-a)/(b-a))
  }
  cuts.sort((a,b)=>a-b)
  const step=1.25/Math.cos(lat*rad)
  for(let i=0;i<cuts.length;i+=2)
   for(let x=Math.ceil(cuts[i]/step)*step;x<cuts[i+1];x+=step)land.push(xyz(x,lat))
 }
}
const grid=[]
for(let i=-180;i<180;i+=20)grid.push(Array.from({length:91},(_,k)=>xyz(i,k*2-90)))
for(let i=-75;i<=75;i+=15)grid.push(Array.from({length:181},(_,k)=>xyz(k*2-180,i)))
const home=xyz(139.49,35.34)
const routes=[[139.69,35.69],[-.13,51.51],[-74,40.71],[103.82,1.35],[2.35,48.86],[-118.24,34.05]].map(city=>{
 const end=xyz(...city)
 const angle=Math.acos(home.reduce((s,v,i)=>s+v*end[i],0))
 return Array.from({length:101},(_,k)=>{
  const t=k/100,r=1+.17*Math.sin(Math.PI*t)*Math.min(1,angle)
  return home.map((v,i)=>r*(v*Math.sin((1-t)*angle)+end[i]*Math.sin(t*angle))/Math.sin(angle))
 })
})
let lastAngle
function globe(p){
 if(!ctx)return
 const a=(172-90*p)*rad
 if(a===lastAngle)return
 lastAngle=a
 const c=Math.cos(a),s=Math.sin(a),u=Math.cos(23*rad),v=Math.sin(23*rad)
 function project([x,y,z]){
  const d=x*c+z*s
  return [550+548*(z*c-x*s),550-548*(y*u-d*v),d*u+y*v]
 }
 function line(points){
  let pen=false
  for(const point of points){
   const [x,y,z]=project(point)
   if(z<0){pen=false;continue}
   if(pen)ctx.lineTo(x,y)
   else ctx.moveTo(x,y)
   pen=true
  }
 }
 ctx.clearRect(0,0,1100,1100)
 ctx.beginPath()
 grid.forEach(line)
 ctx.strokeStyle='#c9a96e50';ctx.lineWidth=1.3;ctx.stroke()
 ctx.fillStyle='#e1be81'
 ctx.beginPath()
 for(const dot of land){
  const [x,y,z]=project(dot)
  if(z<=0)continue
  const r=1+1.9*z
  ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,2*Math.PI)
 }
 ctx.fill()
 ctx.beginPath()
 routes.forEach(line)
 ctx.strokeStyle='#ffe4a5cc';ctx.lineWidth=2;ctx.stroke()
 function light(point,r){
  const [x,y,z]=project(point)
  if(z<0)return
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
 }
 ctx.fillStyle='#fff7dc';ctx.shadowColor='#ffbf58';ctx.shadowBlur=16
 routes.forEach(route=>light(route[100],5))
 light(home,10);ctx.shadowBlur=0
}

const simple=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=x=>Math.max(0,Math.min(1,x))
function render(){
 const h=innerHeight,top=s=>one(s).getBoundingClientRect().top
 if(simple.matches){if(one('#vision'))vision(1);return}
 const progress=clamp(-top('.hero')/h*2.6)
 sea.style.opacity=progress*.82
 if(one('#vision'))vision(clamp(1.12-top('#vision')/h))
}
addEventListener('scroll',render,{passive:true});addEventListener('resize',render);simple.onchange=render;render()
if(!CSS.supports('animation-timeline:view()')){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>e.target.style.opacity=e.isIntersecting?1:.45),{threshold:.2})
 all('#vision h2').forEach(a=>io.observe(a))
}

;(()=>{
 const work=document.getElementById('work'); if(!work)return
 const arts=Array.from(work.querySelectorAll('article.biz')); if(arts.length<2)return
 work.classList.add('pick')
 const nav=document.createElement('div'); nav.className='worknav'
 nav.innerHTML='<a data-d="-1">← <span lang="ja">前の事業</span><span lang="en">Previous</span></a><a data-d="1"><span lang="ja">次の事業</span><span lang="en">Next</span> →</a>'
 work.appendChild(nav)
 const picks=Array.from(document.querySelectorAll('#orbit .node, #orbit .index a'))
 let cur=0
 const show=(i,scroll)=>{
  cur=(i+arts.length)%arts.length
  arts.forEach((a,k)=>a.classList.toggle('on',k===cur))
  picks.forEach(a=>a.classList.toggle('on',(a.dataset.page||'').includes(arts[cur].dataset.page||'\u0000')))
  if(scroll)arts[cur].scrollIntoView({behavior:'smooth',block:'start'})
 }
 arts.forEach(a=>{const l=a.querySelector('a[data-page]');a.dataset.page=l?l.dataset.page.split('#')[0]:''})
 const map=document.getElementById('map'),spin=map&&map.querySelector('.spin')
 const toTop=node=>{
  if(!spin)return
  const a=parseFloat((node.style.getPropertyValue('--a')||'0'))
  const cur=parseFloat(getComputedStyle(spin).rotate)||0
  let target=-90-a; let d=((target-cur)%360+540)%360-180; target=cur+d
  spin.style.rotate=cur+'deg'; map.querySelectorAll('.node .in').forEach(x=>x.style.rotate=(-cur)+'deg')
  map.offsetWidth; map.classList.add('hold')
  requestAnimationFrame(()=>{spin.style.rotate=target+'deg'; map.querySelectorAll('.node .in').forEach(x=>x.style.rotate=(-target)+'deg')})
 }
 picks.forEach(a=>a.addEventListener('click',e=>{
  const pg=(a.dataset.page||'').split('#')[0]; const i=arts.findIndex(x=>x.dataset.page===pg)
  if(i<0)return; e.preventDefault(); show(i,true)
  const node=map&&map.querySelector('.node[data-page^="'+pg+'"]'); if(node)toTop(node)
 }))
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>show(cur+ +a.dataset.d,true)))
})()
;(()=>{
 const f=document.getElementById('cform'),b=document.getElementById('openform'); if(!f||!b)return
 const open=()=>{f.hidden=false;b.hidden=true;f.scrollIntoView({behavior:'smooth',block:'start'})}
 b.addEventListener('click',open)
 document.querySelectorAll('a[href="#contact"]').forEach(a=>a.addEventListener('click',()=>setTimeout(open,50)))
 if(location.hash==='#contact')open()
})()
