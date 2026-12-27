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
const button = (text, section) => ({text, web_app:{url:base+'/admin/?view='+section}})
module.exports = async (req,res) => {
  res.setHeader('Cache-Control','no-store')
  if(req.method !== 'POST' || !SCHOOL || !token || !owner) return res.status(403).end()
  try {
    const stamp = Number(req.headers['x-setup-time'])
    if(Math.abs(Date.now()-stamp)<90000 && req.headers['x-setup']===sign('configure:'+stamp)) {
      const me = await bot('getMe')
      const info = await bot('getWebhookInfo')
      if(info.url && info.url!==hook) return res.status(409).json({conflict:true,username:me.username})
      if(req.body.configure===true){
        await bot('setWebhook',{url:hook, secret_token:sign('telegram-hook'), allowed_updates:['message']})
        await bot('setChatMenuButton',{menu_button:{type:'web_app',text:'Управление',web_app:{url:base+'/admin/'}}})
      }
      const result = await bot('getWebhookInfo')
      const menu = await bot('getChatMenuButton')
      return res.json({username:me.username,active:result.url===hook,menu:menu.web_app?.url,pending:result.pending_update_count})
    }
    if(req.headers['x-telegram-bot-api-secret-token']!==sign('telegram-hook'))return res.status(403).end()
    const m=req.body?.message
    if(m?.chat?.type==='private' && String(m.from?.id)===owner && String(m.chat.id)===owner && /^\/(start|menu|admin)(@\w+)?(\s|$)/.test(m.text)){
      await bot('sendMessage',{chat_id:m.chat.id,text:'DIZAINITYS · ПРОдвижение в ВК\n\nУправление курсом. Выберите раздел.',reply_markup:{inline_keyboard:[
        [button('Статистика','stats'),button('Ученики','students')],
        [button('Создать урок','lesson'),button('Выдать код','invite')]
      ]}})
    }
    return res.json({ok:true})
  } catch(e) { return res.status(502).json({error:/^[a-zA-Z]+ \d+$/.test(e.message)?e.message:'Telegram unavailable'}) }
}
