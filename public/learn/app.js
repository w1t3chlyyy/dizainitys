const course=new URLSearchParams(location.search).get('course')==='decor'?'decor':'vk'
const isVK=course==='vk'
function login(){location.replace('/account/')}
async function load(n){
 msg.textContent=''
 try{
 const {i,name,plan,titles,done,body,video,quiz,files,empty}=await api(null,n)
 if(empty){root.innerHTML='<h1>Декоратор Интерьера</h1><article><h2>Ваш доступ открыт</h2>Первый урок появится здесь после публикации преподавателем.</article><a href="/account/">← В кабинет</a>';return}
 const first=isVK&&i===0&&!video&&!files?.length
 const assets=first?[
 {type:'image',name:'Глоссарий',src:'/api/course?media=0'},
 ...['Введение и презентация · 47:28','Создание и данные кабинета · 07:12','Интерфейс кабинета · 04:45'].map((name,j)=>({name,type:'video',src:'/api/course?media='+(j+1)}))
 ]:files?.length?files.map((f,j)=>({...f,src:'/api/course?course='+course+'&i='+i+'&file='+j})):video?[{type:'video',name:'Видео к уроку',src:video}]:[]
 const docs=assets.filter(f=>f.type!=='video'),clips=assets.filter(f=>f.type==='video')
 const caption=f=>esc(f.name.replace(/\.(mp4|webm|mkv|m4v|pdf|png|jpe?g|webp)$/i,'').replace(/^\d+(?:[._-]\d+)*[. _-]+/,'')||f.name)
 const frame=html=>'<div class="frame">'+html+'<span class="mark"><img src="/vk/logo.png" alt="DIZAINITYS"></span></div>'
 const nav='<div class="lesson-links">'+(docs.length?'<a href="#glossary">'+(docs.length===1?caption(docs[0]):'Материалы')+'</a>':'')+(clips.length?'<a href="#videos">'+clips.length+' видео</a>':'')+'<a href="#quiz">Тест · '+quiz.length+' вопр.</a></div>'
 const materials=docs.map((f,j)=>'<details '+(j===0?'id="glossary" ':'')+'open><summary>'+caption(f)+'</summary>'+(f.type==='image'?'<p>Нажмите на изображение, чтобы увеличить его.</p><div style="overflow:auto">'+frame('<img class="sheet" draggable="false" src="'+esc(f.src)+'" alt="'+caption(f)+'">')+'</div>':'<iframe title="'+caption(f)+'" width="100%" height="560" src="'+esc(f.src)+'#toolbar=0"></iframe><a target="_blank" rel="noopener" href="'+esc(f.src)+'">Открыть PDF</a>')+'</details>').join('')
 const videos=clips.length?'<h2 id="videos">Видеоуроки</h2>'+clips.map((f,j)=>'<article><h3>'+(j+1)+'. '+caption(f)+'</h3>'+frame('<video playsinline controls controlsList="nodownload noremoteplayback" disablepictureinpicture preload="none" src="'+esc(f.src)+'"></video>')+'</article>').join(''):''
 root.innerHTML='<div class="row"><small>'+esc(name)+' · '+esc(plan)+'</small><button id="exit">Выйти</button></div><h1>'+(isVK?'ПРОдвижение в ВК':'Декоратор Интерьера')+'</h1>Пройдено уроков '+done+' из '+titles.length+'<progress value="'+done+'" max="'+titles.length+'"></progress><nav>'+titles.map((t,j)=>'<button class="'+(i===j?'active':'')+'" '+(j>done?'disabled':'')+'>'+(j<done?'✓ ':j>done?'🔒 ':'')+(j+1)+'. '+esc(t)+'</button>').join('')+'</nav><section class="lesson-content"><article><small>УРОК '+(i+1)+'</small><h2>'+esc(titles[i])+'</h2><p class="text">'+esc(body)+'</p>'+nav+'</article>'+materials+videos+
 '<h2 id="quiz">Проверочный тест</h2><p>Для зачёта ответьте верно на все вопросы. Тест можно пройти повторно.</p><form>'+quiz.map((q,k)=>'<fieldset><b>'+(k+1)+'. '+esc(q.title)+'</b>'+(q.multi?'<p>Выберите несколько вариантов</p>':'')+q.options.map((o,j)=>'<label><input type="'+(q.multi?'checkbox':'radio')+'" name="q'+k+'" value="'+j+'"> '+esc(o)+'</label>').join('')+'</fieldset>').join('')+'<button>Проверить ответы</button><output></output></form></section>'
 root.querySelectorAll('video').forEach(player)
 root.querySelector('#exit').onclick=async()=>{await api({action:'logout'});location.reload()}
 root.querySelectorAll('nav button').forEach((b,j)=>b.onclick=()=>load(j))
 root.querySelector('.lesson-content').oncontextmenu=e=>e.preventDefault()
 root.querySelectorAll('.sheet').forEach(img=>img.onclick=()=>{const f=img.parentNode;f.style.width=f.style.width?'':'1800px'})
 root.querySelector('form').onsubmit=async e=>{
 e.preventDefault();msg.textContent=''
 const data=new FormData(e.target),out=e.target.querySelector('output'),answers=quiz.map((_,k)=>data.getAll('q'+k).map(Number))
 if(answers.some(a=>!a.length)){out.textContent='Заполните все вопросы';return}
 try{
 const {result:r,titles:ts}=await api({answers},i)
 out.innerHTML=(first&&r.first?'Первый ответ верный! Не забудьте заполнить ФИО и ИНН.<br>':'')+'Результат '+r.score+' из '+quiz.length+(r.pass?' · Тест пройден! <button type="button">'+(ts[i+1]?'Следующий урок':'К списку уроков')+'</button>':' · Попробуйте ещё раз.')
 if(r.pass)out.querySelector('button').onclick=()=>load(ts[i+1]?i+1:i)
 out.scrollIntoView({block:'center'})
 }catch(e){error(e)}
 }
 scrollTo(0,0)
 }catch(e){if(e.status===401)login();else{root.innerHTML='<a href="/account/">Вернуться в кабинет</a>';error(e)}}
}
load()

function player(v){
 v.controls=false
 const box=v.parentElement
 box.classList.add('player')
 box.insertAdjacentHTML('beforeend','<button class="playCenter" aria-label="Начать просмотр">▶</button><div class="bar"><button aria-label="Пуск или пауза">▶</button><button aria-label="Назад на 10 секунд">−10</button><input aria-label="Перемотка" type="range" value="0" max="1000"><span>0:00</span><button aria-label="Звук">Звук</button><select aria-label="Скорость">'+[.75,1,1.25,1.5,2].map(r=>'<option '+(r===1?'selected':'')+' value="'+r+'">'+r+'×</option>').join('')+'</select><button aria-label="На весь экран">⛶</button></div><div class="info" role="status"></div>')
 const [big,go,back,mute,full]=box.querySelectorAll('button'),seek=box.querySelector('input'),time=box.querySelector('.bar span'),info=box.querySelector('.info')
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 const update=()=>{time.textContent=stamp(v.currentTime)+(v.duration?' / '+stamp(v.duration):'');seek.value=v.duration?1000*v.currentTime/v.duration:0}
 v.ontimeupdate=v.onloadedmetadata=update
 v.onwaiting=()=>info.textContent='Загрузка…'
 v.onplaying=()=>info.textContent=''
 v.onerror=()=>{info.textContent='Ошибка видео. Повторите попытку или сообщите преподавателю.';big.hidden=false}
 big.onclick=go.onclick=v.onclick=async()=>{
 if(!v.paused)return v.pause()
 document.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause()})
 try{if(v.error)v.load();await v.play()}catch(e){if(e.name!=='AbortError')v.onerror()}
 }
 v.onpause=v.onplay=()=>{big.hidden=!v.paused;go.textContent=v.paused?'▶':'Ⅱ';if(v.paused)info.textContent=''}
 seek.oninput=()=>{if(v.duration)v.currentTime=v.duration*seek.value/1000}
 back.onclick=()=>v.currentTime=Math.max(0,v.currentTime-10)
 mute.onclick=()=>{v.muted=!v.muted;mute.textContent=v.muted?'Вкл':'Звук'}
 box.querySelector('select').onchange=e=>v.playbackRate=Number(e.target.value)
 full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(box.requestFullscreen)await box.requestFullscreen();else box.classList.toggle('wide')}catch{box.classList.toggle('wide')}}
}
