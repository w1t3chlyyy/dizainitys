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
const menu=one('.menu-toggle')
const toggle=state=>{menu.setAttribute('aria-expanded',String(state));one('#menu').classList.toggle('open',state)}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('.menu-toggle'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const dialog=one('dialog'),msg=one('#message'),copy=one('#copy')
function reset(){copy.textContent='Скопировать текст'}
all('[data-inquiry]').forEach(b=>b.addEventListener('click',()=>{
 const decor=b.dataset.inquiry==='decor'
 one('#title').textContent=decor?'Декоратор Интерьера':'Подбор курса'
 msg.value=decor?'Здравствуйте! Интересует курс «Декоратор Интерьера». Сообщите, пожалуйста, когда откроется набор и где можно посмотреть программу.':'Здравствуйте! Хочу учиться в DIZAINITYS. Помогите, пожалуйста, выбрать курс под мои задачи.'
 reset()
 dialog.showModal()
}))
one('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}})
msg.oninput=reset
copy.onclick=async()=>{
 if(!msg.value.trim()){msg.focus();return}
 try{await navigator.clipboard.writeText(msg.value);copy.textContent='Текст скопирован'}
 catch{msg.focus();msg.select();copy.textContent=document.execCommand('copy')?'Текст скопирован':'Скопируйте выделенный текст'}
}
