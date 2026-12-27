const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const lessons = [
['Предобучение. Подготовка проекта','Сразу после оплаты познакомитесь с платформой, настроите защиту профиля и проверите, что уже есть у вашего бизнеса во ВКонтакте.','Зафиксируете исходные показатели, выберете цель и соберёте материалы для проекта.'],
['Стратегия продвижения','Разберёте аудиторию и конкурентов, сформулируете предложение для разных групп клиентов. С помощью ИИ наметите путь клиента от знакомства до покупки.','Составите план продвижения со списком гипотез для проверки.'],
['Сообщество ВКонтакте','Подберёте название и описание, настроите меню, карточки товаров и услуг, сообщения и формы заявок. Проверите путь клиента со смартфона.','Подготовите сообщество, в котором посетитель может выбрать услугу и обратиться к вам.'],
['Дизайн и Adobe Photoshop','Разберёте композицию, шрифты и сочетания цветов. Освоите слои, маски, удаление фона, цветокоррекцию и подготовку макетов для ВК.','Соберёте обложки для компьютера и телефона, аватар и шаблон баннера.'],
['Нейросети для бизнеса','Научитесь ставить задачи текстовым, графическим и видеонейросетям. Подготовите запросы для анализа клиентов, генерации фото и сценариев. Проверите факты и доработаете ответы.','Создадите библиотеку промптов под задачи вашего бизнеса.'],
['Ведение сообщества и контент-план','Определите рубрики, напишете экспертные и продающие публикации, оформите отзывы и кейсы. Настроите отложенную публикацию и разберёте статистику.','Составите контент-план на 30 дней и подготовите первые публикации.'],
['Настройка VK Рекламы','Разберёте цели кампаний, рекламные форматы и маркировку. Подготовите аудитории по географии, интересам и запросам. Изучите ретаргетинг и рассчитаете бюджет.','Настроите рекламный кабинет и подберёте аудитории для теста.'],
['Запуск первой кампании','Подготовите варианты баннеров и текстов. Выберете, куда направлять людей, проверите форму заявки, лимиты расходов и параметры тестирования.','Соберёте кампанию. При наличии бюджета запустите её, иначе сохраните готовый черновик.'],
['Аналитика и оптимизация','Разберёте стоимость клика, заявки и привлечения клиента. Сравните объявления, оцените качество обращений и окупаемость рекламы на своих или учебных данных.','Решите, что отключить, что изменить и как распределить следующий бюджет.'],
['Итоговая работа по вашему бизнесу','Объедините сообщество, контент-план и рекламную кампанию в один проект. Покажите, как потенциальный клиент проходит путь от объявления до обращения.','Составите план следующего запуска с бюджетом и критериями оценки. На «Стандарте» и «Премиуме» преподаватель проверит проект.']
]
const faq = [
['Подойдёт ли курс, если у меня ещё нет группы?','Да. Начнёте с личного профиля и создадите сообщество с нуля. Если группа уже есть, проведёте аудит и обновите её под задачи вашего бизнеса.'],
['Как проходит обучение?','После оплаты откроется предобучение. В личном кабинете вы смотрите видео в удобное время и выполняете практические задания. На «Стандарте» и «Премиуме» в течение трёх месяцев получаете обратную связь по работам.'],
['Что понадобится для занятий?','Компьютер с интернетом для работы в Photoshop и рекламном кабинете. Понадобятся аккаунт ВКонтакте и доступ к выбранным программам. Подписки в стоимость не входят.'],
['Обязательно ли тратить деньги на рекламу?','Для реальных показов нужен бюджет. На «Премиуме» по акции предусмотрено 5 000 ₽ для запуска рекламы ВК. Условия акции уточните у администратора. Вы сами определяете сумму до запуска. Без пополнения можно отработать настройки в черновике и разобрать статистику на учебном примере.'],
['Что такое 10 ИИ-помощников?','Это набор готовых промптов и инструкций для маркетолога, копирайтера, контент-менеджера, дизайнера, фотографа, сценариста, таргетолога, аналитика, менеджера по продажам и создателя сайтов. Набор входит в «Стандарт» и «Премиум». Доступ к платным нейросетям приобретается отдельно.'],
['На каком тарифе я смогу создать сайт?','Создание и наполнение сайта входит в бонусную программу «Премиума». Вы работаете в своём аккаунте конструктора и сохраняете доступ к редактированию после обучения. Срок работы опубликованного сайта зависит от условий конструктора и оплаты домена, если вы его подключите.'],
['Чем «Премиум» отличается от «Стандарта»?','На «Стандарте» куратор проверяет ваши задания и даёт рекомендации. На «Премиуме» преподаватель индивидуально разбирает ваш бизнес, проверяет кампанию до запуска и вместе с вами корректирует её по результатам. Персональное сопровождение длится в пределах трёх месяцев курса. Четыре вебинара включают занятие по подготовке к итоговой работе.'],
['Что значит бессрочная поддержка?','На «Стандарте» и «Премиуме» вы остаётесь в общем чате клуба без ограничения срока и количества вопросов. Преподаватели отвечают дважды в неделю. Проверка заданий и персональное сопровождение на «Премиуме» проходят в течение обучения. Доступ к урокам ограничен сроком вашего тарифа.']
]
function item(title,body,initial=false){
 return '<details '+(initial?'open':'')+'><summary>'+title+'<i></i></summary><div class="body">'+body+'</div></details>'
}
function month(index){
 const start=[0,4,7][index]
 $('#curriculum').innerHTML=lessons.slice(start,[4,7,10][index]).map(([title,body,result],j)=>item('<span>Модуль '+(j+start+1)+'</span>'+title,'<p>'+body+'</p><p><b>Практика.</b> '+result+'</p>',j===0)).join('')
}
function switcher(selector,fn){
 const buttons=all(selector)
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{
 buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 fn(i)
 }))
}
switcher('.months button',month)
month(0)
$('#questions').innerHTML=faq.map(([q,a])=>item(q,a)).join('')
const dlg=$('dialog'),field=$('#message'),copy=$('#copy')
function reset(){copy.textContent='Скопировать текст'}
function mode(code){
 $('#demo').hidden=!code
 $('#contactPanel').hidden=code
 $('#byCode').setAttribute('aria-pressed',String(code))
 $('#byVk').setAttribute('aria-pressed',String(!code))
 $('#notice').textContent=''
}
$('#byCode').onclick=()=>mode(true)
$('#byVk').onclick=()=>mode(false)
dlg.addEventListener('close',()=>{$('#access').value='';dlg.scrollTop=0})
function update(){
 const t=$('#tariff').value
 const help=t==='Консультация'
 $("#tgJoin").href="/account/?buy=vk&plan="+encodeURIComponent(t); $("#tgJoin").hidden=help
 $('.modes').hidden=help
 mode(!help)
 $('#dialogtitle').textContent=help?'Вопрос о курсе':'Запись на курс'
 field.value=help?'Здравствуйте! Помогите, пожалуйста, выбрать тариф курса «ПРОдвижение ВКонтакте 2.0».':'Здравствуйте! Хочу записаться на курс «ПРОдвижение ВКонтакте 2.0», тариф «'+t+'». Подскажите, когда ближайший старт и как оплатить обучение?'
 reset()
}
$('#tariff').onchange=update
field.oninput=reset
all('[data-choose]').forEach(b=>b.onclick=()=>{$('#tariff').value=b.dataset.choose;update();dlg.showModal();dlg.scrollTop=0})
$('.close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg){const rect=dlg.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dlg.close()}}
copy.onclick=async()=>{
 if(!field.value.trim()){field.focus();return}
 try{await navigator.clipboard.writeText(field.value);copy.textContent='Текст скопирован'}
 catch{field.focus();field.select();copy.textContent=document.execCommand('copy')?'Текст скопирован':'Скопируйте выделенный текст'}
}
const burger=$('.burger')
function menu(open){$('#links').classList.toggle('visible',open);burger.setAttribute('aria-expanded',String(open))}
burger.onclick=()=>menu(burger.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})

const showcase = $('#ad-show')
const adSwitch = all('.ad-switch button')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let transitionTimer
function showAd(night) {
  showcase.classList.toggle('night',night)
  adSwitch.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(night))))
  all('.day-photo,.day-text').forEach(el=>el.setAttribute('aria-hidden',String(night)))
  all('.night-photo,.night-text').forEach(el=>el.setAttribute('aria-hidden',String(!night)))
}
const flurries = $('.flurries')
if (!reducedMotion.matches) {
  for(let i=0;i<62;i++){
    const particle=document.createElement('i')
    particle.style.cssText='left:'+Math.random()*100+'%;--size:'+(1+Math.random()*3)+'px;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(8+Math.random()*11)+'s;opacity:'+(0.18+Math.random()*0.58)
    flurries.append(particle)
  }
}
let watchAd
if('IntersectionObserver' in window && !reducedMotion.matches){
  showAd(false)
  watchAd=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting || entry.intersectionRatio<0.39)return
    watchAd.disconnect()
    transitionTimer=setTimeout(()=>showAd(true),1750)
  },{threshold:[0.39]})
  watchAd.observe(showcase)
}
adSwitch.forEach((b,i)=>b.addEventListener('click',()=>{
  watchAd?.disconnect()
  clearTimeout(transitionTimer)
  showAd(i===1)
}))

$('#demo').onsubmit=async function(e){
 e.preventDefault()
 if($('#pay').disabled)return
 $('#pay').disabled=true
 $('#notice').textContent='Проверяем код…'
 try{
 const r=await fetch('/api/course',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',plan:document.querySelector('#tariff').value,code:document.querySelector('#access').value.trim()})})
 if(r.ok)location.assign('/account/')
 else document.querySelector('#notice').textContent=(await r.json()).error
 }catch{document.querySelector('#notice').textContent='Ошибка подключения'}
 finally{$('#pay').disabled=false}
}
