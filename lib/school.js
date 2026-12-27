const crypto=require('node:crypto')
const {SCHOOL,SUPA,PK,TELEGRAM_BOT_TOKEN:token,ADMIN_ID}=process.env
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const mac=(k,s)=>crypto.createHmac('sha256',k).update(s).digest()
const equal=(a,b)=>a?.length===64 && /^[a-f0-9]+$/.test(a) && crypto.timingSafeEqual(Buffer.from(a,'hex'),b)
async function db(k,v){
 const r=await fetch(SUPA+'/rest/v1/rpc/school',{method:'POST',headers:{apikey:PK,'x-school':SCHOOL,'Content-Type':'application/json'},body:JSON.stringify({k,v})})
 if(!r.ok)throw Error('db')
 return r.json()
}
function telegram(raw){
 if(!token||!raw)return
 const p=new URLSearchParams(raw),h=p.get('hash')
 p.delete('hash');p.sort()
 if(equal(h,mac(mac('WebAppData',token),[...p].map(([k,v])=>k+'='+v).join('\n'))) && Math.abs(Date.now()/1000-Number(p.get('auth_date')))<3600){
 const u=JSON.parse(p.get('user'))
 if(Number.isSafeInteger(u?.id)&&u.id>0)return u
 }
}
const userId=id=>'s-tg-'+id
async function register(user){
 const id=userId(user.id),old=await db(id)
 const name=[user.first_name,user.last_name].filter(Boolean).join(' ')||user.username||'Ученик'
 if(!old||old.name!==name||old.username!==user.username)await db(id,{done:0,tries:0,registered:Date.now(),...old,tg:String(user.id),name,username:user.username})
 return id
}
const sign=s=>mac(SCHOOL,s).toString('hex')
function session(req){
 const [id,exp,sig]=(req.headers.cookie?.match(/(?:^|; )__Host-school=([^;]+)/)?.[1]||'').split('.')
 if(Number(exp)>Date.now()&&equal(sig,mac(SCHOOL,id+'.'+exp)))return id
}
function login(res,id){
 const value=id+'.'+(Date.now()+7*86400000)
 res.setHeader('Set-Cookie','__Host-school='+value+'.'+sign(value)+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800')
}
function row(u,decor){
 return decor?{name:u.name,tg:u.tg,username:u.username,done:0,tries:0,...u.decor}:u
}
const active=u=>!!u?.plan&&u.until>Date.now()
module.exports={db,telegram,register,session,login,userId,hash,sign,row,active}
