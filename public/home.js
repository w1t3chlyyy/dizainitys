const one=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
function choices(selector,onSelect){
 const options=all(selector)
 options.forEach((option,index)=>option.addEventListener('click',()=>{
   options.forEach(el=>el.setAttribute('aria-pressed',String(el===option)))
   onSelect(index)
 }))
}
choices('.tabs button',i=>all('.task').forEach((panel,j)=>panel.hidden=i!==j))
for(const [id,second] of [
  ['palette','Синий выделяется на фоне тёплых стен и дерева. Взгляд переходит от кресла к картине, где повторяется тот же оттенок.'],
  ['ads','«Давай сбежим на выходные? К вашему приезду затопим камин и нагреем чан. Вам останется только выключить телефоны».']
]){
 const box=one('#'+id),copy=box.querySelector('.explain'),first=copy.textContent
 choices('#'+id+' .options button',i=>{
  box.classList.toggle('alt',i===1)
  box.querySelectorAll('img').forEach((img,j)=>img.setAttribute('aria-hidden',String(j!==i)))
  copy.textContent=i===1?second:first
 })
}
const moreCourses=one('.short-courses')
const professional=one('.professional')
const catalogFilters=all('.filters button')
function filterCourses(mode){
 catalogFilters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.show===mode)))
 moreCourses.hidden=false
 professional.hidden=mode==='open'
 moreCourses.querySelectorAll('.course').forEach(card=>{
  card.hidden=mode==='degree' ? card.dataset.degree!=='true' : mode==='open'&&!card.querySelector('.available')
 })
 moreCourses.classList.toggle('only-open',mode==='open')
}
catalogFilters.forEach(button=>button.addEventListener('click',()=>filterCourses(button.dataset.show)))
one('#degree-link')?.addEventListener('click',()=>filterCourses('degree'))
function showLinkedCourse(){
 const target=document.getElementById(location.hash.slice(1))
 if(!target?.closest('#catalog')||!target.closest('[hidden]'))return
 filterCourses('all')
 target.scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',showLinkedCourse)
showLinkedCourse()
const menu=one('.menu-toggle')
const toggle=state=>{menu.setAttribute('aria-expanded',String(state));one('#menu').classList.toggle('open',state)}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('.menu-toggle'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const dialog=one('dialog'),msg=one('#message'),copy=one('#copy')
const instructions=one('#instructions'),standardInstructions=instructions.textContent
function reset(){copy.textContent='Скопировать текст'}
function studioInquiry(button,type){
 const choices=[...button.closest('article').querySelectorAll('input:checked')].map(c=>c.value)
 const services=new Intl.ListFormat('ru').format(choices)
 const selected=choices.length?' Прошу включить в смету '+services+'.':''
 const design=type==='design'
 return [
  design?'Заказать дизайн-проект':'Заявка на разработку',
  'Здравствуйте! '+(design?'Хочу заказать дизайн-проект интерьера в DIZAINITYS.':'Хочу обсудить проект со студией разработки DIZAINITYS.')+
  selected+' Подскажите, пожалуйста, сколько это будет стоить и когда сможете начать?'
 ]
}
function getInquiry(button){
 const type=button.dataset.inquiry
 if(type==='design'||type==='development')return studioInquiry(button,type)
 if(type==='course'){
  const card=button.closest('.course')
  const name=card.querySelector('h3,h4').textContent
  const [year,month]=card.querySelector('time').dateTime.split('-')
  const period=new Intl.DateTimeFormat('ru',{month:'long'}).format(new Date(+year,+month-1,1))+' '+year
  return [name,'Здравствуйте! Прошу добавить меня в список предзаписи на курс «'+name+'» (набор на '+period+'). Сообщите, пожалуйста, когда откроется запись, и пришлите условия обучения.']
 }
 if(type==='tax')return ['Справка для налогового вычета','Здравствуйте! Хочу получить справку об оплате образовательных услуг для налогового вычета. Подскажите, пожалуйста, как её оформить?']
 if(type==='community')return ['Сообщество DIZAINITYS','Здравствуйте! Хочу присоединиться к профессиональному сообществу DIZAINITYS. Расскажите, пожалуйста, как это сделать и в каком формате общаются участники.']
 if(type==='contact')return ['Связаться с центром','Здравствуйте! Подскажите, пожалуйста, с кем можно обсудить обучение или заказ проекта в DIZAINITYS?']
 return ['Подбор курса','Здравствуйте! Хочу учиться в DIZAINITYS. Помогите, пожалуйста, выбрать курс под мои задачи.']
}
all('[data-inquiry]').forEach(button=>button.addEventListener('click',()=>{
 const [title,message]=getInquiry(button)
 const isCourse=button.dataset.inquiry==='course'
 const prebook=one('#prebook')
 if(prebook)prebook.hidden=!isCourse
 instructions.textContent=isCourse?'Чтобы оставить заявку на следующий поток, скопируйте сообщение и отправьте его в сообщество DIZAINITYS во ВКонтакте.':standardInstructions
 const isTax=button.dataset.inquiry==='tax'
 const taxGuide=one('#tax-guide')
 if(taxGuide)taxGuide.hidden=!isTax
 if(isTax)instructions.textContent='Скопируйте запрос и отправьте его в сообщения DIZAINITYS во ВКонтакте. Мы подскажем, как получить справку об оплате обучения.'
 one('#title').textContent=title
 msg.value=message
 reset()
 msg.style.height=''
 dialog.showModal()
 msg.style.height=Math.min(msg.scrollHeight+3,window.innerHeight*0.34)+'px'
 dialog.scrollTop=0
}))
one('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}})
msg.oninput=reset
copy.onclick=async()=>{
 if(!msg.value.trim()){msg.focus();return}
 try{await navigator.clipboard.writeText(msg.value);copy.textContent='Текст скопирован'}
 catch{msg.focus();msg.select();copy.textContent=document.execCommand('copy')?'Текст скопирован':'Скопируйте выделенный текст'}
}

// Each role
const roles=all('.role-tabs button')
let role=0
function chooseRole(i){
 role=i
 one('.hero').dataset.role=roles[i].dataset.role
 roles.forEach((b,j)=>{
 b.setAttribute('aria-pressed',j===i)
 all('.role-copy')[j].hidden=j!==i
 const cat=all('.mascot')[j]
 cat.classList.toggle('shown',i===j)
 cat.setAttribute('aria-hidden',j!==i)
 })
 one('.hero-art').ariaLabel='Сменить образ котика. Сейчас — '+['преподаватель','дизайнер','разработчик'][i]
}
roles.forEach((b,i)=>b.onclick=()=>chooseRole(i))
one('.hero-art').onclick=()=>chooseRole((role+1)%3)
let slide=0, paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const pause=one('#auto-slides'),gallery=one('.ai-gallery')
function changeSlide(i){
 slide=(i+3)%3
 all('.slide-select button').forEach((b,j)=>{
 b.setAttribute('aria-pressed',slide===j)
 const photo=all('.ai-stage img')[j]
 photo.classList.toggle('current',slide===j)
 photo.setAttribute('aria-hidden',slide!==j)
 })
 all('#ai a[href^="ai/"]').forEach(a=>a.href='ai/#'+['graphics','interior','landscape'][slide])
}
function playState(value){
 paused=value
 pause.title=pause.ariaLabel=(paused?'Запустить':'Приостановить')+' слайд-шоу'
 pause.dataset.paused=paused
}
playState(paused)
pause.onclick=()=>playState(!paused)
all('.slide-select button').forEach((b,i)=>b.onclick=()=>{changeSlide(i);playState(true)})
changeSlide(0)
setInterval(()=>{if(!paused&&!document.hidden&&!gallery.matches(':focus-within,:hover'))changeSlide(slide+1)},4800)
choices('#ai-lab .options button',i=>{
 all('.ai-reveal img:not(.sketch)').forEach((img,j)=>img.setAttribute('aria-hidden',i!==j))
 one('#ai-lab .explain').textContent=['Терракотовый диван поддерживает тёплый оттенок дерева.','Кобальтовый диван создаёт контраст с тёплым деревом.','Вечерний свет подчёркивает фактуру тканей и дерева.'][i]
})
const slider=one('.ai-reveal input')
slider.oninput=()=>{
 slider.parentElement.style.setProperty('--split',slider.value+'%')
 slider.setAttribute('aria-valuetext','Эскиз '+slider.value+'%, визуализация '+(100-slider.value)+'%')
}
