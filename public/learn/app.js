function login(){
 root.innerHTML='<h1>Мой курс</h1><article><h2>ПРОдвижение в ВК</h2><form><label>Личный код ученика<input required type="password" name="access"></label><button>Продолжить обучение</button></form><p>Впервые здесь? <a href="/vk/#prices">Выберите тариф</a></p></article>'
 root.querySelector('form').onsubmit=async e=>{e.preventDefault();try{await api({action:'login',code:e.target.access.value.trim()});load()}catch(e){error(e)}}
}
async function load(n){
 msg.textContent=''
 try{
 const {i,name,plan,titles,done,body,video,quiz}=await api(null,n)
 const frame=html=>'<div class="frame">'+html+'<span class="mark"><img src="/vk/logo.png" alt="DIZAINITYS"></span></div>'
 root.innerHTML='<div class="row"><small>'+esc(name)+' · '+esc(plan)+'</small><button id="exit">Выйти</button></div><h1>ПРОдвижение в ВК</h1>Пройдено уроков '+done+' из '+titles.length+'<progress value="'+done+'" max="'+titles.length+'"></progress><nav>'+titles.map((t,j)=>'<button class="'+(i===j?'active':'')+'" '+(j>done?'disabled':'')+'>'+(j<done?'✓ ':j>done?'🔒 ':'')+(j+1)+'. '+esc(t)+'</button>').join('')+'</nav><section class="lesson-content"><article><small>УРОК '+(i+1)+'</small><h2>'+esc(titles[i])+'</h2><p class="text">'+esc(body)+'</p>'+(i===0?'<div class="lesson-links"><a href="#glossary">Глоссарий</a><a href="#videos">3 видео</a><a href="#quiz">Тест · '+quiz.length+' вопросов</a></div>':'')+'</article>'+
 (i===0?'<details id="glossary" open><summary>01 · Глоссарий</summary><p>Нажмите на страницу, чтобы увеличить её.</p><div style="overflow:auto">'+frame('<img class="sheet" draggable="false" src="/api/course?media=0" alt="Глоссарий терминов ВК Рекламы">')+'</div></details><h2 id="videos">02 · Видеоуроки</h2>'+['Введение и презентация · 47:28','Создание и данные кабинета · 07:12','Интерфейс кабинета · 04:45'].map((t,j)=>'<article><h3>'+t+'</h3>'+frame('<video playsinline controls controlsList="nodownload noremoteplayback nofullscreen" disablepictureinpicture preload="none" src="/api/course?media='+(j+1)+'"></video>')+'</article>').join(''):video?frame('<video playsinline controls controlsList="nodownload" src="'+esc(video)+'"></video>'):'')+
 '<h2 id="quiz">Проверочный тест</h2><p>Для зачёта ответьте верно на все вопросы. Тест можно пройти повторно.</p><form>'+quiz.map((q,k)=>'<fieldset><b>'+(k+1)+'. '+esc(q.title)+'</b>'+(q.multi?'<p>Выберите несколько вариантов</p>':'')+q.options.map((o,j)=>'<label><input type="'+(q.multi?'checkbox':'radio')+'" name="q'+k+'" value="'+j+'"> '+esc(o)+'</label>').join('')+'</fieldset>').join('')+'<button>Проверить ответы</button><output></output></form></section>'
 root.querySelector('#exit').onclick=async()=>{await api({action:'logout'});location.reload()}
 root.querySelectorAll('nav button').forEach((b,j)=>b.onclick=()=>load(j))
 root.querySelector('.lesson-content').oncontextmenu=e=>e.preventDefault()
 const img=root.querySelector('.sheet')
 if(img)img.onclick=()=>{const f=img.parentNode;f.style.width=f.style.width?'':'1800px'}
 root.querySelector('form').onsubmit=async e=>{
 e.preventDefault();msg.textContent=''
 const data=new FormData(e.target),out=e.target.querySelector('output'),answers=quiz.map((_,k)=>data.getAll('q'+k).map(Number))
 if(answers.some(a=>!a.length)){out.textContent='Заполните все вопросы';return}
 try{
 const {result:r,titles:ts}=await api({answers},i)
 out.innerHTML=(i===0&&r.first?'Первый ответ верный! Не забудьте заполнить ФИО и ИНН.<br>':'')+'Результат '+r.score+' из '+quiz.length+(r.pass?' · Тест пройден! <button type="button">'+(ts[i+1]?'Следующий урок':'К списку уроков')+'</button>':' · Попробуйте ещё раз.')
 if(r.pass)out.querySelector('button').onclick=()=>load(ts[i+1]?i+1:i)
 out.scrollIntoView({block:'center'})
 }catch(e){error(e)}
 }
 scrollTo(0,0)
 }catch(e){if(e.status===401)login();else error(e)}
}
load()
