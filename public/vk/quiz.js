;(()=>{
const questions=[
 ['Чем вы занимаетесь?','Оказываю услуги','Продаю товары','Развиваю личный бренд','Только начинаю бизнес'],
 ['Есть ли у вас сообщество ВКонтакте?','Да, активно веду','Есть, но редко публикую','Есть, но нет заявок','Пока нет'],
 ['Запускали ли вы рекламу?','Да, без результата','Да, через подрядчика','Настраиваю самостоятельно','Ещё не запускал(а)'],
 ['Что сейчас для вас сложнее всего?','Привлекать клиентов','Создавать контент','Настраивать рекламу','Оформлять сообщество и сайт'],
 ['Как вы хотите развивать продвижение?','Полностью самостоятельно','С поддержкой преподавателя','С индивидуальным разбором бизнеса']
]
function plan([niche,community,ads,problem,format]){
 const tier=['Базовый','Стандарт','Премиум'][format]
 const offer=['опишите услугу, укажите цену и добавьте кнопку записи','покажите товар, цену и условия доставки','расскажите, кому вы помогаете, и покажите пример своей работы','выберите одну аудиторию и сформулируйте первое предложение'][niche]
 const page=['Проверьте обложку и закреплённую запись','Обновите информацию о себе','Пройдите путь клиента до заявки с телефона','Создайте сообщество и включите сообщения'][community]
 const post=['Покажите задачу клиента и результат вашей работы','Снимите товар в использовании и ответьте на частый вопрос покупателей','Разберите одну задачу из своей практики от начала до результата','Расскажите, какую проблему решает ваш продукт, и предложите попробовать его'][niche]
 const campaign=['Перед повторным запуском сравните переходы и заявки по каждому объявлению. Проверьте, где посетитель прерывает путь к покупке.','Попросите у подрядчика отчёт о расходах, заявках и продажах по каждому объявлению. Сравните стоимость клиента.','Сравните два заголовка на одной аудитории при равном бюджете. Оцените стоимость заявки по каждому варианту.','Подготовьте два объявления для одной аудитории. Перед первым запуском ограничьте бюджет и проверьте, куда приходят заявки.'][ads]
 const focus=['Предложите написать кодовое слово в сообщения и посчитайте обращения из каждой публикации.','Запланируйте на неделю три поста. Ответьте на вопрос, покажите пример и предложите следующий шаг.','Выберите цель кампании и проверьте, как вы будете считать обращения.','Повторите предложение на сайте и в сообществе. Проверьте обе кнопки связи с телефона.'][problem]
 const tips=[page+'. В закреплённой записи '+offer+'.',post+'.',campaign]
 tips[[2,1,2,0][problem]]+=' '+focus
 return {tier,kind:questions[0][niche+1],tips}
}
const card=document.querySelector('#quiz .q-card')
let step=0,answers=[]
const storageKey='vk-course-quiz-v2'
try{
 const saved=JSON.parse(sessionStorage.getItem(storageKey))
 if(Array.isArray(saved)&&saved.length<=questions.length&&saved.every((v,i)=>Number.isInteger(v)&&v>=0&&v<questions[i].length-1)){
  answers=saved
  step=answers.length
 }
}catch{}
function remember(){
 try{
  if(answers.length)sessionStorage.setItem(storageKey,JSON.stringify(answers))
  else sessionStorage.removeItem(storageKey)
 }catch{}
}
function quizSummary(){
 if(!answers.length)return ''
 const lines=answers.map((value,i)=>(i+1)+'. '+questions[i][0]+'\n— '+questions[i][value+1])
 if(answers.length===questions.length)lines.push('Рекомендованный формат обучения — «'+plan(answers).tier+'».')
 return 'Мои ответы на тест ('+answers.length+' из '+questions.length+')\n\n'+lines.join('\n\n')
}
document.querySelector('#quiz').getSummary=quizSummary
function render(focus=false){
 const done=step===questions.length
 const q=questions[step]
 if(!done){
 card.innerHTML='<div class="q-count">Вопрос '+(step+1)+' из 5</div><div class="q-progress"><div style="width:'+((step+1)*20)+'%"></div></div><h3 tabindex="-1">'+q[0]+'</h3><div class="q-picks">'+q.slice(1).map((a,i)=>'<button aria-pressed="'+(answers[step]===i)+'">'+a+'</button>').join('')+'</div><div class="q-bottom"><button class="clear" id="q-back">'+(step?'← Назад':'')+'</button><button class="btn" id="q-next">'+(step===4?'Получить результат':'Далее →')+'</button></div>'
 const next=card.querySelector('#q-next'),back=card.querySelector('#q-back')
 next.disabled=answers[step]===undefined
 back.hidden=!step
 back.onclick=()=>{step--;render(true)}
 card.querySelectorAll('.q-picks button').forEach((b,i)=>b.onclick=()=>{
 answers[step]=i;remember()
 card.querySelectorAll('.q-picks button').forEach(x=>x.setAttribute('aria-pressed',x===b))
 next.disabled=false
 })
 next.onclick=()=>{step++;render(true)}
 }else{
 const {tier,kind,tips}=plan(answers)
 const steps=['Упаковать сообщество под целевую аудиторию','Создать систему продающего контента','Настроить стабильное привлечение клиентов']
 card.innerHTML=`<div class="q-count">Результат · 5 из 5</div>
 <div class="q-progress"><div style="width:100%"></div></div>
 <h3 tabindex="-1">Ваш персональный план продвижения</h3>
 <div class="q-kind">${kind}</div>
 <div class="q-steps">${steps.map((label,i)=>`<details><summary>${label}</summary><p>${tips[i]}</p></details>`).join('')}</div>
 <div class="q-tier">Рекомендованный формат обучения<strong>${tier}</strong></div>
 <button class="btn" id="q-ask">Обсудить мой план</button>
 <small class="q-note">Ваши ответы и рекомендованный тариф войдут в текст заявки для ВКонтакте.</small>
 <div class="q-bottom"><button class="clear" id="q-reset">Пройти заново</button><a class="q-example" href="#about">Посмотреть пример ↓</a></div>`
 card.querySelector('#q-ask').onclick=()=>openInquiry('Консультация')
 card.querySelector('#q-reset').onclick=()=>{step=0;answers=[];remember();render(true)}
 }
 if(focus){
 card.querySelector('h3').focus({preventScroll:true})
 const r=card.getBoundingClientRect()
 if(r.top<75||r.bottom>innerHeight)card.scrollIntoView({block:'start',behavior:'instant'})
 }
}
render()
})()
