const crypto=require('node:crypto')
const {SCHOOL,SUPA,PK,TELEGRAM_BOT_TOKEN,ADMIN_ID}=process.env
const headers={apikey:PK,'x-school':SCHOOL}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const mac=(k,s)=>crypto.createHmac('sha256',k).update(s).digest()
const equal=(a,b)=>a?.length===64 && /^[a-f0-9]+$/.test(a) && crypto.timingSafeEqual(Buffer.from(a,'hex'),b)
async function db(k,v){
 const r=await fetch(SUPA+'/rest/v1/rpc/school',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({k,v})})
 if(!r.ok)throw Error('db')
 return r.json()
}
function admin(raw){
 if(!TELEGRAM_BOT_TOKEN||!ADMIN_ID||!raw)return false
 const p=new URLSearchParams(raw),h=p.get('hash')
 p.delete('hash'); p.sort()
 const str=[...p].map(([k,v])=>k+'='+v).join('\n')
 return equal(h,mac(mac('WebAppData',TELEGRAM_BOT_TOKEN),str)) &&
 Math.abs(Date.now()/1000-Number(p.get('auth_date')))<3600 &&
 String(JSON.parse(p.get('user'))?.id)===ADMIN_ID
}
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
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private,no-store')
 res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 const fail=(status=403,error='Проверьте код доступа')=>res.status(status).json({error})
 try{
 if(!SCHOOL||!PK||!SUPA)return fail(503,'Сервис ещё не настроен')
 const b=req.body||{},post=req.method==='POST'
 if(post&&(!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site'))return fail()
 if(post&&b.admin){
 if(!admin(b.init))return fail(403,'Откройте мини-приложение заново через бота администратора')
 if(b.admin==='invite'){
 if(!valid(b.name)||b.name.length>80)return fail(400,'Укажите имя')
 const code=crypto.randomBytes(16).toString('hex')
 await db('s-'+hash(code),{name:b.name,done:0,tries:0})
 return res.json({code})
 }
 const lessons=await db('lessons')
 if(b.admin==='add'){
 const {title,body,quiz,video}=b
 if(!valid(title)||!valid(body)||!Array.isArray(quiz)||!quiz.length||quiz.length>50||
 (video&&!/^https:\/\/[^\s]+$/.test(video))||
 !quiz.every(q=>valid(q.title)&&Array.isArray(q.options)&&q.options.length>=2&&q.options.every(valid)&&Array.isArray(q.key)&&q.key.length&&q.key.every((n,j)=>Number.isInteger(n)&&q.options[n]&&(!j||q.key[j-1]<n))))return fail(400,'Проверьте текст, варианты и правильные ответы')
 lessons.push({title,body,quiz,video})
 await db('lessons',lessons)
 }
 return res.json({rows:Object.values(await db('all')||{}),titles:lessons.map(l=>l.title)})
 }
 if(post&&b.action==='login'){
 if(!/^[0-9a-f]{32}$/.test(b.code))return fail()
 const id='s-'+hash(b.code),s=await db(id)
 if(!s)return fail()
 if(!s.plan){
 if(!plans.includes(b.plan))return fail(400,'Сначала выберите тариф')
 s.plan=b.plan;s.start=Date.now();s.until=s.start+[90,180,365][plans.indexOf(s.plan)]*86400000
 await db(id,s)
 }
 if(s.until<Date.now())return fail(403,'Доступ истёк')
 const value=id+'.'+(Date.now()+7*86400000)
 res.setHeader('Set-Cookie','__Host-school='+value+'.'+mac(SCHOOL,value).toString('hex')+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800')
 return res.json({ok:true})
 }
 if(post&&b.action==='logout'){
 res.setHeader('Set-Cookie','__Host-school=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0')
 return res.json({ok:true})
 }
 const [id,exp,sig]=(req.headers.cookie?.match(/(?:^|; )__Host-school=([^;]+)/)?.[1]||'').split('.')
 if(!(Number(exp)>Date.now())||!equal(sig,mac(SCHOOL,id+'.'+exp)))return fail(401)
 const s=await db(id)
 if(!s?.plan||!(s.until>Date.now()))return fail(401)
 if(req.query.media!==undefined)return await stream(req,res,Number(req.query.media))
 const lessons=await db('lessons'),i=Number(req.query.i??Math.min(s.done,lessons.length-1)),lesson=lessons[i]
 if(!Number.isInteger(i)||!lesson||i>s.done)return fail(403,'Сначала пройдите предыдущий тест')
 let result
 if(post){
 if(!Array.isArray(b.answers))return fail(400)
 if(Date.now()-s.last<3000)return fail(429,'Повторите через несколько секунд')
 const correct=lesson.quiz.map((q,n)=>JSON.stringify(q.key)===JSON.stringify(b.answers[n]))
 const score=correct.filter(Boolean).length,pass=score===correct.length
 result={score,pass,first:correct[0]}
 s.last=Date.now();s.tries++;s.score=score+'/'+correct.length
 if(pass&&s.done===i)s.done++
 await db(id,s)
 }
 res.json({i,name:s.name,tag:id.slice(2,10),plan:s.plan,done:s.done,result,titles:lessons.map(l=>l.title),body:lesson.body,video:lesson.video,quiz:lesson.quiz.map(({title,options,key})=>({title,options,multi:key.length>1}))})
 }catch{return fail(503,'Не удалось загрузить данные. Попробуйте ещё раз.')}
}
