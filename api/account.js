const crypto=require('node:crypto')
const {db,telegram,register,session,login,row,active,sign}=require('../lib/school')
const {TELEGRAM_BOT_TOKEN:token,ADMIN_ID}=process.env
async function avatar(id,res){
 const get=async path=>(await (await fetch('https://api.telegram.org/bot'+token+'/'+path)).json()).result
 const photos=await get('getUserProfilePhotos?limit=1&user_id='+id)
 const file=photos?.photos?.[0]?.[0]?.file_id
 if(!file)return res.status(404).end()
 const f=await get('getFile?file_id='+encodeURIComponent(file))
 const r=await fetch('https://api.telegram.org/file/bot'+token+'/'+f.file_path)
 if(!r.ok)return res.status(404).end()
 res.setHeader('Content-Type','image/jpeg')
 res.end(Buffer.from(await r.arrayBuffer()))
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private,no-store')
 const fail=(error='Войдите через Telegram',status=401)=>res.status(status).json({error})
 try{
 const post=req.method==='POST',b=post?req.body||{}:{}
 if(post&&(!req.headers['content-type']?.startsWith('application/json')||req.headers['sec-fetch-site']==='cross-site'))return fail()
 let id=session(req)
 if(b.action==='begin'){
 const key=crypto.randomBytes(20).toString('hex')
 res.setHeader('Set-Cookie','__Host-link='+key+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=300')
 return res.json({start:key+sign(key).slice(0,16)})
 }
 if(b.action==='verify'){
 const key=req.headers.cookie?.match(/(?:^|; )__Host-link=([a-f0-9]{40})\b/)?.[1]
 const state=key&&await db('link-'+key)
 if(!state?.id||state.exp<Date.now()||state.tries>=5)return fail('Начните вход заново и нажмите «Старт» в боте.')
 if(state.pin!==sign(key+':'+b.code)){
 await db('link-'+key,{...state,tries:state.tries+1});return fail('Проверьте код из Telegram.')
 }
 await db('link-'+key,{used:true})
 id=state.id;login(res,id)
 }
 if(b.action==='mini'){
 const u=telegram(b.init)
 if(!u)return fail('Откройте кабинет заново через бота')
 id=await register(u);login(res,id)
 }
 if(!id)return fail()
 const u=await db(id)
 if(!u)return fail()
 if(req.query.photo)return u.tg?await avatar(u.tg,res):res.status(404).end()
 if(b.action==='buy'){
 if(!u.tg)return fail('Для покупки войдите через Telegram')
 const dec=b.course==='decor',plans=dec?['Декоратор']:['Базовый','Стандарт','Премиум'],n=plans.indexOf(b.plan)
 if(!['vk','decor'].includes(b.course)||n<0||b.demo!==true)return fail('Уточните тариф',400)
 const current=row(u,dec)
 if(!active(current)){
 const purchase={plan:b.plan,start:Date.now(),until:Date.now()+(dec?180:[90,180,365][n])*86400000,demo:true}
 if(dec)u.decor={done:0,tries:0,...u.decor,...purchase}
 else Object.assign(u,purchase)
 await db(id,u)
 }
 }
 return res.json({name:u.name,photo:!!u.tg,owner:!!u.tg&&u.tg===ADMIN_ID,telegram:!!u.tg,courses:['vk','decor'].map((key,i)=>{
 const s=row(u,i===1);return {key,open:active(s),done:s.done,plan:s.plan,until:s.until}
 })})
 }catch{return fail('Сервис временно недоступен. Повторите попытку.',503)}
}
