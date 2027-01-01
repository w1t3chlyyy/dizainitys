const crypto=require('node:crypto')
const {SCHOOL,SUPA,PK,TELEGRAM_BOT_TOKEN,ADMIN_ID}=process.env
const headers={apikey:PK,'x-school':SCHOOL}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const mac=(k,s)=>crypto.createHmac('sha256',k).update(s).digest()
const equal=(a,b)=>a?.length===64 && /^[a-f0-9]+$/.test(a) && crypto.timingSafeEqual(Buffer.from(a,'hex'),b)
const {db,telegram,session,login,row,active}=require('../lib/school')
const disk=require('../lib/disk')
function admin(raw){return !!ADMIN_ID&&String(telegram(raw)?.id)===ADMIN_ID}
const sizes=[912702,349843903,50695720,30736468]
async function stream(req,res,i){
 const size=sizes[i],range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
 const start=Number(range?.[1]||0),part=Math.floor(start/3000000)
 const end=Math.min(size-1,(part+1)*3000000-1,Number(range?.[2]||size-1))
 if(!size||start>end)return res.status(416).end()
 const suffix=part>=90?'90'+String(part-90).padStart(2,'0'):String(part).padStart(2,'0')
 const file=i?i+'-'+suffix:'g.webp'
 const r=await fetch(SUPA+'/storage/v1/object/authenticated/lessons/'+file,{headers})
 if(!r.ok)throw Error('storage')
 const data=Buffer.from(await r.arrayBuffer()).subarray(start%3000000,end%3000000+1)
 res.setHeader('Content-Type',i?'video/mp4':'image/webp')
 res.setHeader('Accept-Ranges','bytes')
 res.setHeader('Content-Length',data.length)
 if(range||end<size-1){
 res.statusCode=206
 res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
 }
 res.end(data)
}
const plans=['Базовый','Стандарт','Премиум']
const valid=s=>typeof s==='string'&&s.trim()&&s.length<30000
const legacyHandler=async(req,res)=>{
 res.setHeader('Cache-Control','private,no-store')
 res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 const fail=(status=403,error='Проверьте код доступа')=>res.status(status).json({error})
 try{
 if(!SCHOOL||!PK||!SUPA)return fail(503,'Сервис ещё не настроен')
 const b=req.body||{},post=req.method==='POST'
 if(post&&(!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site'))return fail()
 const decor=(b.admin?b.course:req.query.course)==='decor',key=decor?'lessons-decor':'lessons'
 if(post&&b.admin){
 if(!admin(b.init))return fail(403,'Откройте мини-приложение заново через бота администратора')
 if(b.admin==='inspect')return res.json(await disk.inspect(b.video))
 if(b.admin==='invite'){
 if(!valid(b.name)||b.name.length>80)return fail(400,'Укажите имя')
 const code=crypto.randomBytes(16).toString('hex')
 await db('s-'+hash(code),{name:b.name,course:decor?'decor':'vk',done:0,tries:0})
 return res.json({code})
 }
 const lessons=(await db(key))||[]
 if(b.admin==='add'){
 const {title,body,quiz,video}=b
 if(!valid(title)||!valid(body)||!Array.isArray(quiz)||!quiz.length||quiz.length>50||
 (video&&!/^https:\/\/[^\s]+$/.test(video))||
 !quiz.every(q=>valid(q.title)&&Array.isArray(q.options)&&q.options.length>=2&&q.options.every(valid)&&Array.isArray(q.key)&&q.key.length&&q.key.every((n,j)=>Number.isInteger(n)&&q.options[n]&&(!j||q.key[j-1]<n))))return fail(400,'Проверьте текст, варианты и правильные ответы')
 const files=await disk.catalog(video)
 lessons.push({title,body,quiz,video,files})
 await db(key,lessons)
 }
 return res.json({rows:Object.values(await db('all')||{}).filter(u=>u.tg||(u.course||'vk')===(decor?'decor':'vk')).map(u=>row(u,decor)),titles:lessons.map(l=>l.title)})
 }
 if(post&&b.action==='login'){
 if(!/^[0-9a-f]{32}$/.test(b.code))return fail()
 const id='s-'+hash(b.code),s=await db(id)
 if(!s)return fail()
 if(s.course==='decor'){
 if(!s.decor){s.decor={done:0,tries:0,plan:'Декоратор',until:Date.now()+180*86400000};await db(id,s)}
 }else if(!s.plan){
 if(!plans.includes(b.plan))return fail(400,'Сначала выберите тариф')
 s.plan=b.plan;s.start=Date.now();s.until=s.start+[90,180,365][plans.indexOf(s.plan)]*86400000
 await db(id,s)
 }
 if(!active(row(s,s.course==='decor')))return fail(403,'Доступ истёк')
 login(res,id)
 return res.json({ok:true})
 }
 if(post&&b.action==='logout'){
 res.setHeader('Set-Cookie','__Host-school=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0')
 return res.json({ok:true})
 }
 const id=session(req)
 if(!id)return fail(401)
 const user=await db(id)
 if(!user)return fail(401)
 const s=row(user,decor)
 if(!active(s))return fail(403,'Для курса нужен отдельный доступ')
 if(req.query.media!==undefined)return decor?fail():await stream(req,res,Number(req.query.media))
 const lessons=(await db(key))||[]
 if(!lessons.length)return res.json({empty:true,titles:[]})
 const i=Number(req.query.i??Math.min(s.done,lessons.length-1)),lesson=lessons[i]
 if(!Number.isInteger(i)||!lesson||i>s.done)return fail(403,'Сначала пройдите предыдущий тест')
 const materials=disk.order(lesson.files||[])
 if(req.query.file!==undefined){
 const file=materials[Number(req.query.file)]
 if(!file)return fail(404,'Файл не найден')
 const original=['6bd311a19151e6acf0aeb2bdfc1f06a4','e8d28f6a13950d4980a65b08d7514d3c','86d06172a5f9b17f3e059d892597611f'].indexOf(file.md5)
 if(original>=0)return await stream(req,res,original+1)
 return await disk.serve(req,res,lesson.video,file)
 }
 let result
 if(post){
 if(!Array.isArray(b.answers))return fail(400)
 if(Date.now()-s.last<3000)return fail(429,'Повторите через несколько секунд')
 const correct=lesson.quiz.map((q,n)=>JSON.stringify(q.key)===JSON.stringify(b.answers[n]))
 const score=correct.filter(Boolean).length,pass=score===correct.length
 result={score,pass,first:correct[0]}
 s.last=Date.now();s.tries++;s.score=score+'/'+correct.length
 if(pass&&s.done===i)s.done++
 await db(id,decor?{...user,decor:s}:s)
 }
 res.json({i,name:s.name,tag:id.slice(2,10),plan:s.plan,done:s.done,result,titles:lessons.map(l=>l.title),body:lesson.body,files:materials.map(({name,type})=>({name,type})),video:lesson.files?.length?null:lesson.video,quiz:lesson.quiz.map(({title,options,key})=>({title,options,multi:key.length>1}))})
 }catch(e){if(res.headersSent)return res.end();if(e.message==="disk")return fail(400,"Проверьте ссылку на Диск и доступ к файлам");return fail(503,'Не удалось загрузить данные. Попробуйте ещё раз.')}
}

// All legacy routes are intentionally fail-closed on lms-v2.
module.exports=require('../lib/preview-guard').denyLegacy
