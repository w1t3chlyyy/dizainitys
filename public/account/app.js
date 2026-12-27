const $=s=>document.querySelector(s),panel=$('#panel'),notice=$('#notice'),tg=window.Telegram?.WebApp
const names=['ПРОдвижение в ВК','Декоратор Интерьера'],plans=['Базовый','Стандарт','Премиум'],prices=['23 700','44 700','65 700']
const params=new URLSearchParams(location.search)
tg?.ready();tg?.expand()
async function call(body,url='/api/account'){
 notice.textContent=''
 const r=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 const data=await r.json()
 if(!r.ok)throw Object.assign(Error(data.error),{status:r.status})
 return data
}
function fail(e){notice.textContent=e.message;notice.scrollIntoView({block:'nearest'})}
async function entry(){
 panel.innerHTML='<section class="box"><h2>Вход через Telegram</h2><p>Откройте бота и нажмите «Старт». При первом входе мы сохраним ваш Telegram ID и имя для доступа к курсам.</p><a class="action" id="link" target="_blank" rel="noopener">Подготовка входа…</a><form id="pin"><label>Для входа в этой вкладке<input type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="8 цифр из бота" pattern="[0-9]{8}" required></label><button>Войти</button></form><details><summary>Есть личный код от школы</summary><form id="legacy"><input type="password" required placeholder="Код ученика"><select>'+plans.map(p=>'<option>'+p+'</option>').join('')+'</select><button>Войти по коду</button></form></details></section>'
 $('#pin').onsubmit=async e=>{e.preventDefault();try{render(await call({action:'verify',code:$('#pin input').value}))}catch(e){fail(e)}}
 $('#legacy').onsubmit=async e=>{e.preventDefault();try{await call({action:'login',plan:$('#legacy select').value,code:$('#legacy input').value.trim()},'/api/course');render(await call())}catch(e){fail(e)}}
 const {start}=await call({action:'begin'})
 $('#link').href='https://t.me/hshcshchshcnsncbot?start='+start;$('#link').textContent='Открыть Telegram ↗'
}
function render(u){
 const avatar=$('#profile')
 avatar.hidden=false;avatar.textContent=u.name.slice(0,1)
 if(u.photo){const img=new Image();img.alt='';img.onload=()=>avatar.replaceChildren(img);img.src='/api/account?photo=1'}
 avatar.onclick=()=>$('#settings').toggleAttribute('hidden')
 panel.innerHTML='<div class="intro"><span></span><button id="settingsBtn">Мой профиль</button></div><div class="intro" id="settings" hidden>'+(u.owner?'<a href="/admin/">Управление школой</a>':'')+'<button id="out">Выйти</button></div><div class="grid">'+u.courses.map((c,i)=>'<article class="card '+c.key+'"><h2>'+names[i].replace(' в ВК','<br>в ВК').replace(' Интерьера','<br>Интерьера')+'</h2><small>'+(c.open?'Пройдено уроков · '+c.done:i?'Скоро старт':'3 месяца')+'</small><button>'+(c.open?'Открыть':'Приобрести')+'</button></article>').join('')+'</div>'
 $('.intro span').textContent='Здравствуйте, '+u.name+'!'
 $('#settingsBtn').onclick=avatar.onclick
 $('#out').onclick=async()=>{await call({action:'logout'},'/api/course');location.assign('/account/?logout=1')}
 function open(i){
 const c=u.courses[i]
 if(c.open)return location.assign('/learn/?course='+c.key)
 if(!u.telegram)return entry().catch(fail)
 checkout(i,u)
 }
 document.querySelectorAll('.card button').forEach((b,i)=>b.onclick=()=>open(i))
 const purchase=params.get('buy')
 if(purchase&&['vk','decor'].includes(purchase)){params.delete('buy');history.replaceState(null,'','/account/');open(purchase==='vk'?0:1)}
}
function checkout(i,u){
 $('h1').textContent='Оплата курса'
 $('#back').href='/account/';$('#profile').hidden=true
 panel.innerHTML='<section class="box"><h2>'+names[i]+'</h2>'+(i?'<p>Уроки готовятся к публикации. Сейчас можно проверить доступ к кабинету курса. Стоимость пока не объявлена.</p>':'<label>Тариф<select>'+plans.map(p=>'<option>'+p+'</option>').join('')+'</select></label><div class="line">За три месяца <b></b></div>')+'<p>Демонстрационная оплата. Деньги не списываются.</p><button id="buy">Имитировать успешную оплату</button><a class="action quiet" href="/account/">Вернуться в кабинет</a></section>'
 const select=$('select')
 if(select){select.selectedIndex=Math.max(0,plans.indexOf(params.get('plan')));select.onchange=()=>$('.line b').textContent=prices[select.selectedIndex]+' ₽';select.onchange()}
 $('#buy').onclick=async e=>{e.target.disabled=true;try{const result=await call({action:'buy',demo:true,course:u.courses[i].key,plan:i?'Декоратор':select.value});$('h1').textContent='Личный кабинет';$('#back').href='/';render(result);$('.intro span').textContent='Доступ к курсу «'+names[i]+'» открыт'}catch(err){fail(err);e.target.disabled=false}}
}
async function boot(){
 try{render(await call(tg?.initData&&!params.has('logout')?{action:'mini',init:tg.initData}:null))}
 catch(e){if(e.status===401)await entry();else throw e}
}
boot().catch(fail)
