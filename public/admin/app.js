const tg=window.Telegram?.WebApp
tg?.ready();tg?.expand()
const send=(admin,params={})=>api({admin,init:tg?.initData,...params})
function render({rows,titles}){
 msg.textContent=''
 const started=rows.filter(r=>r.plan)
 root.innerHTML='<h1>Управление курсом</h1><small>ПРОдвижение в ВК · Демо</small><article><h2>Ученики</h2>Выдано кодов '+rows.length+' · Активировали '+started.length+' · Прошли все уроки '+started.filter(r=>r.done===titles.length).length+'<p>'+['Базовый','Стандарт','Премиум'].map(t=>t+' — '+started.filter(r=>r.plan===t).length).join(' · ')+'</p><form id="invite"><input placeholder="Имя или псевдоним" required maxlength="80" name="student"><button>Создать личный код</button><output></output></form><button id="refresh">Обновить статистику</button></article><details><summary>Прогресс по ученикам</summary>'+rows.map(r=>'<p><b>'+esc(r.name)+'</b> · '+esc(r.plan||'Код выдан')+'<br>Пройдено '+r.done+' из '+titles.length+' · Попыток '+r.tries+' · Последний результат '+esc(r.score||'—')+(r.last?'<br>'+new Date(r.last).toLocaleString('ru'):'')+'</p>').join('')+'</details><article><h2>Уроки</h2>'+titles.map((t,i)=>'<p>'+(i+1)+'. '+esc(t)+'</p>').join('')+'</article><form id="add"><article><h2>Новый урок</h2><input required name="topic" placeholder="Название"><textarea required name="content" placeholder="Материал урока"></textarea><input type="url" name="video" placeholder="https://… видео MP4 (необязательно)"><small>Для внешнего видео действуют настройки доступа его хостинга.</small></article><section></section><button type="button" id="more">Добавить вопрос</button><button class="lime">Опубликовать урок</button></form>'
 const get=s=>root.querySelector(s)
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
 try{e.submitter.disabled=true;render(await send('add',{title:f.topic.value,body:f.content.value,video:f.video.value,quiz}));scrollTo(0,0)}catch(err){e.submitter.disabled=false;error(err)}
 }
}
async function start(){try{render(await send('list'));showSection()}catch(e){root.innerHTML='<h1>Кабинет преподавателя</h1>';error(e)}}
start()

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
