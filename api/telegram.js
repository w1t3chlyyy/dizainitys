const {register,row}=require('../lib/school')
const disk=require('../lib/disk')
const personal={text:'Личный кабинет',web_app:{url:'https://dizainitys.vercel.app/account/'}}
const crypto = require('node:crypto')
const { SCHOOL, TELEGRAM_BOT_TOKEN: token, ADMIN_ID: owner } = process.env
const base = 'https://dizainitys.vercel.app'
const hook = base + '/api/telegram'
const sign = value => crypto.createHmac('sha256', SCHOOL).update(value).digest('hex')
async function bot(method, body = {}) {
  const res = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body)
  })
  const data = await res.json()
  if (!data.ok) throw Error(method + ' ' + res.status)
  return data.result
}
const {SUPA,PK}=process.env
async function record(k,v){
 const r=await fetch(SUPA+'/rest/v1/rpc/school',{method:'POST',headers:{apikey:PK,'x-school':SCHOOL,'Content-Type':'application/json'},body:JSON.stringify({k,v})})
 if(!r.ok)throw Error('database')
 return r.json()
}
const key=(text,callback_data)=>({text,callback_data})
const menu=[
 [key('Статистика','stats'),key('Ученики','students:0')],
 [key('Создать урок','new'),key('Выдать код','invite')],
 [key('Список уроков','lessons:0'),key('Сменить курс','switch')],
 [personal,{text:'Админка',web_app:{url:base+'/admin/'}}]
]
const back=[key('В меню','home')]
const home={text:'DIZAINITYS · ПРОдвижение в ВК\n\nВыберите действие. Для возврата в меню отправьте /menu.',buttons:menu}
const short=(s,n=60)=>String(s).replace(/\s+/g,' ').slice(0,n)
const stateKey='teacher-dialog'
async function chat(update){
 const q=update.callback_query,m=q?.message||update.message
 const from=q?.from||m?.from
 if(m?.chat?.type!=='private'||!from?.id||from.id!==m.chat.id)return
 const isAdmin=String(from.id)===owner
 if(!q&&/^\/start(?:@\w+)?(?: |$)/.test(m.text||'')){
 const raw=m.text.split(' ')[1]||'',key=raw.slice(0,40)
 const browser=/^[a-f0-9]{56}$/.test(raw)&&sign(key).slice(0,16)===raw.slice(40)
 const uid=await register(from)
 const menu_button={type:'web_app',text:isAdmin?'Управление':'Кабинет',web_app:{url:base+(isAdmin?'/admin/':'/account/')}}
 await bot('setChatMenuButton',{chat_id:from.id,menu_button}).catch(()=>{})
 if(!isAdmin||browser){
 let message='Готово! Вы зарегистрированы в DIZAINITYS. Откройте личный кабинет.'
 if(browser){
 const pin=String(crypto.randomInt(10000000,100000000))
 await record('link-'+key,{id:uid,pin:sign(key+':'+pin),tries:0,exp:Date.now()+300000})
 message+='\n\nДля входа на сайте введите код '+pin+' в исходной вкладке в течение 5 минут. Никому не сообщайте код.'
 }
 return bot('sendMessage',{chat_id:from.id,text:message,protect_content:true,reply_markup:{inline_keyboard:[[personal],...(isAdmin?[[key('Управление','home')]]:[])]}})
 }
 }
 if(!isAdmin){
 if(q)return bot('answerCallbackQuery',{callback_query_id:q.id})
 return bot('sendMessage',{chat_id:from.id,text:'Ваши курсы и обучение доступны в кабинете.',reply_markup:{inline_keyboard:[[personal]]}})
 }
 if(q)await bot('answerCallbackQuery',{callback_query_id:q.id}).catch(()=>{})
 const text=q?'':(m.text||m.caption||'').trim()
 const command=text.split(/[ @]/)[0]
 const action=q?.data||({'/start':'home','/menu':'home','/admin':'home','/cancel':'home','/stats':'stats','/students':'students:0','/invite':'invite','/lesson':'new','/lessons':'lessons:0'})[command]
 let s=await record(stateKey)||{}
 if(s.update===update.update_id)return
 const decor=action==='switch'?!s.decor:!!s.decor,course=decor?'Декоратор Интерьера':'ПРОдвижение в ВК',lessonKey=decor?'lessons-decor':'lessons'
 async function reply(message,buttons=[],next={}){
   await record(stateKey,{...next,decor,update:update.update_id})
   return bot('sendMessage',{chat_id:owner,text:message,protect_content:next.step!==undefined,reply_markup:{inline_keyboard:[...buttons,back]}})
 }
 const retry=msg=>reply(msg,[],s)
 if(action==='switch'||action==='home'||(!action&&!s.step))return reply(home.text.replace('ПРОдвижение в ВК',course),menu)
 if(action==='stats'||action?.startsWith('students:')){
   const users=Object.values(await record('all')||{}).filter(u=>u.tg||(u.course||'vk')===(decor?'decor':'vk')).map(u=>row(u,decor)), lessons=(await record(lessonKey)||[])
   const active=users.filter(x=>x.plan)
   if(action==='stats')return reply([course,'Учеников · '+users.length,'Активировали · '+active.length,'Прошли все уроки · '+active.filter(x=>lessons.length&&x.done===lessons.length).length,'Попыток · '+users.reduce((n,x)=>n+x.tries,0),'',...(decor?['Декоратор']:['Базовый','Стандарт','Премиум']).map(t=>t+' · '+active.filter(x=>x.plan===t).length)].join('\n'),[[key('Ученики','students:0')]])
   const offset=Number(action.split(':')[1]),buttons=[]
   if(offset)buttons.push(key('Назад','students:'+(offset-8)))
   if(offset+8<users.length)buttons.push(key('Далее','students:'+(offset+8)))
   return reply('Ученики · '+users.length+'\n\n'+users.slice(offset,offset+8).map(x=>short(x.name,80)+' · '+(x.plan||'Код выдан')+'\nУроки '+x.done+'/'+lessons.length+' · Попытки '+x.tries+' · Баллы '+(x.score||'—')+(x.last?'\nПоследний тест '+new Date(x.last).toLocaleString('ru',{timeZone:'Europe/Moscow'})+' МСК':'')).join('\n\n'),buttons.length?[buttons]:[])
 }
 if(action?.startsWith('lessons:')){
   const lessons=(await record(lessonKey)||[]),offset=Number(action.split(':')[1]),buttons=[]
   if(offset)buttons.push(key('Назад','lessons:'+(offset-15)))
   if(offset+15<lessons.length)buttons.push(key('Далее','lessons:'+(offset+15)))
   return reply('Опубликовано уроков · '+lessons.length+'\n\n'+lessons.slice(offset,offset+15).map((l,i)=>(offset+i+1)+'. '+short(l.title,120)+' · вопросов '+l.quiz.length).join('\n'),[...(buttons.length?[buttons]:[]),[key('Создать урок','new')]])
 }
 if(action==='invite')return reply('Как зовут ученика? Отправьте имя или псевдоним.',[],{step:'name'})
 if(action==='new')return reply('Новый урок · отправьте название.',[],{step:'title'})
 if(action?.startsWith('more:')&&s.step!=='publish')return retry('Используйте текущий шаг или /menu.')
 if(action&&action!==s.step+':'+s.id&&action!=='more:'+s.id)return retry('Эта кнопка устарела. Для нового действия отправьте /menu.')
 if(!text&&!action)return retry('Отправьте текстовое сообщение.')
 if(s.step==='name'){
   if(text.length>80)return retry('Укажите имя до 80 символов.')
   const code=sign('invite:'+update.update_id+':'+m.message_id).slice(0,32)
   const id='s-'+crypto.createHash('sha256').update(code).digest('hex')
   if(!await record(id))await record(id,{name:text,course:decor?'decor':'vk',done:0,tries:0})
   return reply('Личный код · '+text+'\n\n'+code+'\n\nПередайте его только ученику. Первый вход — '+base+'/account/',[[key('Выдать ещё код','invite')]])
 }
 const id=String(update.update_id)
 if(s.step==='title'){
   if(text.length>150)return retry('Сократите название до 150 символов.')
   return reply('Отправьте текст урока одним сообщением.',[],{step:'body',title:text,quiz:[]})
 }
 if(s.step==='body')return reply('Пришлите HTTPS-ссылку на папку Яндекс Диска или видео MP4 или пропустите этот шаг.',[[key('Без видео','video:'+id)]],{...s,step:'video',body:text,id})
 if(s.step==='video'){
   if(!action&&!/^https:\/\/[^\s]+$/.test(text))return reply('Нужна ссылка, начинающаяся с https://',[[key('Без видео','video:'+s.id)]],s)
   try{
 const {files,skipped}=await disk.inspect(text)
 return reply((files.length?'Порядок в уроке:\n'+files.slice(0,20).map((f,i)=>(i+1)+'. '+short(f.name,85)).join('\n')+'\nВсего файлов: '+files.length+' · Пропущено: '+skipped.length+'\nТест будет в конце.\n':'')+'Введите первый вопрос теста.',[],{...s,step:'question',video:text,files})
 }catch{return retry('Не удалось прочитать Диск. Проверьте публичную ссылку на файл или папку.')}
 }
 if(s.step==='question')return reply('Отправьте варианты ответа одним сообщением, каждый с новой строки, без нумерации.',[],{...s,step:'options',question:text})
 if(s.step==='options'){
   const options=text.split('\n').map(x=>x.trim()).filter(Boolean)
   if(options.length<2||options.length>20)return retry('Введите от 2 до 20 вариантов, каждый с новой строки.')
   return reply(options.map((v,i)=>(i+1)+'. '+short(v,125)).join('\n')+'\n\nУкажите номера верных ответов, например 2 или 1,3.',[],{...s,options,step:'answers'})
 }
 if(s.step==='answers'){
   const answers=[...new Set(text.split(/[,\s]+/).map(v=>Number(v)-1))].sort((a,b)=>a-b)
   if(!answers.every(n=>Number.isInteger(n)&&n>=0&&n<s.options.length))return retry('Проверьте номера ответов.')
   const quiz=[...s.quiz,{title:s.question,options:s.options,key:answers}]
   return reply('Черновик · '+s.title+'\n'+short(s.body,300)+'\nВидео · '+(s.video?'добавлено':'без видео')+'\nВопросов · '+quiz.length+'\n\n'+short(s.question,250)+'\nВерно · '+answers.map(n=>short(s.options[n],100)).join(', '),[...(quiz.length<50?[[key('Ещё вопрос','more:'+id)]]:[]),[key('Опубликовать урок','publish:'+id)]],{...s,quiz,id,step:'publish'})
 }
 if(s.step==='publish'){
   if(action==='more:'+s.id)return reply('Введите следующий вопрос.',[],{...s,step:'question'})
   if(!action)return retry('Для публикации нажмите кнопку под черновиком.')
   const lessons=(await record(lessonKey)||[])
   const {title,body,video,quiz}=s
   if(!lessons.some(l=>l.source===s.id))await record(lessonKey,[...lessons,{title,body,video,quiz,files:s.files,source:s.id}])
   return reply('Урок «'+title+'» опубликован. Он откроется после прохождения предыдущего теста.',[[key('Список уроков','lessons:0')]])
 }
 return reply(home.text.replace('ПРОдвижение в ВК',course),menu)
}
const legacyHandler = async (req,res) => {
  res.setHeader('Cache-Control','no-store')
  if(req.method !== 'POST' || !SCHOOL || !token || !owner) return res.status(403).end()
  try {
    const stamp = Number(req.headers['x-setup-time'])
    if(Math.abs(Date.now()-stamp)<90000 && req.headers['x-setup']===sign('configure:'+stamp)) {
      const me = await bot('getMe')
      const info = await bot('getWebhookInfo')
      if(info.url && info.url!==hook) return res.status(409).json({conflict:true,username:me.username})
      if(req.body.configure===true){
        await bot('setWebhook',{url:hook, secret_token:sign('telegram-hook'), max_connections:1, allowed_updates:['message','callback_query']})
        await bot('setChatMenuButton',{menu_button:{type:'web_app',text:'Управление',web_app:{url:base+'/admin/'}}})
      }
      const result = await bot('getWebhookInfo')
      const menu = await bot('getChatMenuButton')
      return res.json({allowed:result.allowed_updates,username:me.username,active:result.url===hook,menu:menu.web_app?.url,pending:result.pending_update_count})
    }
    if(req.headers['x-telegram-bot-api-secret-token']!==sign('telegram-hook'))return res.status(403).end()
    await chat(req.body)
    return res.json({ok:true})
  } catch(e) { return res.status(502).json({error:/^[a-zA-Z]+ \d+$/.test(e.message)?e.message:'Telegram unavailable'}) }
}

// All legacy routes are intentionally fail-closed on lms-v2.
module.exports=require('../lib/preview-guard').denyLegacy
