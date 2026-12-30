const all=s=>[...document.querySelectorAll(s)],one=s=>document.querySelector(s)

function language(l){
 document.documentElement.lang=l
 all('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l))
 all('a[data-page]').forEach(a=>{const p=a.dataset.page;a.href=p.includes('#')?p:p+(l==='en'?'#en':'')})
 try{localStorage.einerLang=l}catch(e){}
}
let savedLang='';try{savedLang=localStorage.einerLang||''}catch(e){}
language(location.hash==='#en'?'en':location.hash==='#ja'?'ja':savedLang==='en'?'en':'ja')
all('[data-l]').forEach(b=>b.onclick=()=>{
 language(b.dataset.l)
 if(!location.hash||/^#(ja|en)$/.test(location.hash)) history.replaceState(null,'','#'+b.dataset.l)
 if(typeof render==='function') render()
})
all('a[data-switch-lang]').forEach(a=>a.addEventListener('click',()=>language(a.dataset.switchLang)))

const hd=one('header'),menu=one('.menu')
if(menu){
 menu.onclick=()=>{const o=hd.classList.toggle('open');menu.setAttribute('aria-expanded',o)}
 all('header nav a').forEach(a=>a.addEventListener('click',()=>{hd.classList.remove('open');menu.setAttribute('aria-expanded','false')}))
}
const headerShade=()=>hd.classList.toggle('on',scrollY>24)
addEventListener('scroll',headerShade,{passive:true});headerShade()

const revealTargets=all('.r')
if(revealTargets.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in self){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'})
 revealTargets.forEach(el=>io.observe(el))
}else revealTargets.forEach(el=>el.classList.add('in'))

const form=one('#contact form')
if(form){
 form.addEventListener('submit',e=>{
  e.preventDefault()
  const en=document.documentElement.lang==='en'
  const v=n=>(form.elements[n].value||'').trim()
  const miss=['name','email','message'].filter(n=>!v(n))
  if(miss.length||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))){
   const el=form.elements[miss[0]||'email'];el.focus();el.reportValidity&&el.reportValidity();return
  }
  const subject=en?'EINER: Inquiry from the website':'【EINER】ホームページからのお問い合わせ'
  const label=en?['Name: ','Company / Salon: ','Email: ','Message:\n']:['お名前：','会社名・サロン名：','メールアドレス：','内容：\n']
  const body=['name','company','email','message'].map((n,i)=>label[i]+v(n)).join('\n')
  one('#contact .status').hidden=false
  location.href='mailto:info@einer.co.jp?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 })
}
