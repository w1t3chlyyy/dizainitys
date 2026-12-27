const tg=window.Telegram?.WebApp
tg?.ready();tg?.expand()
let course='vk'
const send=(admin,params={})=>api({admin,course,init:tg?.initData,...params})
function render({rows,titles}){
 msg.textContent=''
 const started=rows.filter(r=>r.plan&&r.until>Date.now())
 const decor=course==='decor'
 root.innerHTML='<h1>Управление школой</h1><div class="switch"><button id="vk" class="'+(!decor?'active':'')+'">ПРОдвижение в ВК</button><button id="decor" class="'+(decor?'active':'')+'">Декоратор Интерьера</button></div><div class="metrics"><b>'+rows.filter(r=>r.tg).length+'<span>В Telegram</span></b><b>'+started.length+'<span>С доступом</span></b><b>'+titles.length+'<span>Уроков</span></b></div><div class="links"><a href="#people">Ученики</a><a href="#lessons">Программа</a><a href="#add">+ Новый урок</a></div><article><h2>Ученики</h2>Всего записей '+rows.length+' · Активный доступ '+started.length+' · Прошли все уроки '+started.filter(r=>titles.length&&r.done===titles.length).length+'<p>'+(decor?['Декоратор']:['Базовый','Стандарт','Премиум']).map(t=>t+' — '+started.filter(r=>r.plan===t).length).join(' · ')+'</p><form id="invite"><input placeholder="Имя или псевдоним" required maxlength="80" name="student"><button>Создать личный код</button><output></output></form><button id="refresh">Обновить статистику</button></article><details id="people"><summary>Прогресс по ученикам</summary><input id="search" placeholder="Имя, Telegram ID или ник">'+rows.map(r=>'<p><b>'+esc(r.name)+'</b> '+esc(r.username?'@'+r.username:'')+' '+esc(r.tg)+' · '+esc(r.plan?(r.plan+(r.demo?' · демо':'')+(r.until<Date.now()?' · истёк':'')):(r.tg?'Зарегистрирован':'Код выдан'))+'<br>Пройдено '+r.done+' из '+titles.length+' · Попыток '+r.tries+' · Последний результат '+esc(r.score||'—')+(r.last?'<br>'+new Date(r.last).toLocaleString('ru'):'')+'</p>').join('')+'</details><article id="lessons"><h2>Уроки</h2>'+titles.map((t,i)=>'<p>'+(i+1)+'. '+esc(t)+'</p>').join('')+'</article><form id="add"><article><h2>Новый урок</h2><input required name="topic" placeholder="Название"><textarea required name="content" placeholder="Материал урока"></textarea><input type="url" name="video" placeholder="Ссылка на Яндекс Диск или MP4"><button type="button" id="check">Проверить файлы Диска</button><output id="files"></output><small>Публичная папка или один файл. Рекомендуем MP4 (H.264), PDF и изображения. Ссылка должна оставаться активной. Тест заполните ниже.</small></article><section></section><button type="button" id="more">Добавить вопрос</button><button class="lime">Опубликовать урок</button></form>'
 const get=s=>root.querySelector(s)
 get('#search').oninput=e=>root.querySelectorAll('#people p').forEach(p=>p.hidden=!p.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
 get('.links a').onclick=()=>get('#people').open=true
 for(const id of ['vk','decor'])get('#'+id).onclick=async()=>{
 if(course===id)return
 if([...get('#add').querySelectorAll('input,textarea')].some(x=>x.value)&&!confirm('При смене курса черновик будет удалён. Продолжить?'))return
 course=id;await start()
 }
 get('#check').onclick=async e=>{
 e.target.disabled=true;get('#files').textContent='Проверяем…'
 try{const {files,skipped}=await send('inspect',{video:get('#add').video.value.trim()});get('#files').textContent=files.length?'Порядок в уроке\n'+files.map((f,i)=>(i+1)+'. '+f.name).join('\n')+'\n'+(files.length+1)+'. Проверочный тест (вводится ниже)'+(skipped.length?'\n\nПропущены файлы или подпапки: '+skipped.join(', '):''):'Укажите публичную ссылку Яндекс Диска'}
 catch(e){get('#files').textContent=e.message}finally{e.target.disabled=false}
 }
 get('#refresh').onclick=start
 get('#invite').onsubmit=async e=>{
 e.preventDefault();const f=e.target
 try{const r=await send('invite',{name:f.student.value.trim()});f.querySelector('output').textContent='Сохраните код до обновления страницы — '+r.code;f.reset()}catch(e){error(e)}
 }
 get('#more').onclick=()=>get('section').insertAdjacentHTML('beforeend','<fieldset><b>Вопрос теста</b><input required placeholder="Текст вопроса"><textarea required placeholder="Каждый вариант ответа с новой строки"></textarea><input required placeholder="Номера верных ответов, например 1,3"><button type="button" onclick="this.parentNode.remove()">Удалить вопрос</button></fieldset>')
 get('#more').click()
 get('#add').onsubmit=async e=>{
 e.preventDefault();const f=e.target
 const quiz=[...f.querySelectorAll('fieldset')].map(s=>({title:s.children[1].value,options:s.children[2].value.split('\n').map(v=>v.trim()).filter(Boolean),key:s.children[3].value.split(',').map(v=>Number(v)-1).sort((a,b)=>a-b)}))
 try{e.submitter.disabled=true;render(await send('add',{title:f.topic.value,body:f.content.value,video:f.video.value,quiz}));root.insertAdjacentHTML('afterbegin','<article role="status">Урок опубликован</article>');scrollTo(0,0)}catch(err){e.submitter.disabled=false;error(err)}
 }
}
async function start(){try{render(await send('list'));showSection()}catch(e){root.innerHTML='<h1>Кабинет преподавателя</h1>';error(e)}}
async function initPage(){
 if(!tg?.initData)return start()
 try{
 const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'mini',init:tg.initData})})
 if(r.ok&&!(await r.json()).owner)return location.replace('/account/')
 }catch{}
 start()
}
initPage()

function showSection(){
 const view=new URLSearchParams(location.search).get('view')
 const sections={students:'details',invite:'#invite',lesson:'#add',stats:'article'}
 const section=root.querySelector(sections[view]||'article')
 if(!section)return
 if(view==='students')section.open=true
 if(view&&view!=='stats')requestAnimationFrame(()=>section.scrollIntoView({block:'start'}))
}

function keepActiveVisible(){
 const field=document.activeElement
 if(!field?.matches('.admin input,.admin textarea,.admin select'))return
 const viewport=window.visualViewport
 const bottom=(viewport?.height||innerHeight)+(viewport?.offsetTop||0)
 const delta=field.getBoundingClientRect().bottom-bottom+16
 if(delta>0)window.scrollBy(0,delta)
}
window.visualViewport?.addEventListener('resize',keepActiveVisible)
document.addEventListener('focusin',()=>setTimeout(keepActiveVisible,350))
