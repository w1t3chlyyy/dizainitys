const fs=require('node:fs'),crypto=require('node:crypto')
for(const dir of ['','vk/','learn/','admin/','account/']){
 const file='public/'+dir+'index.html'
 const html=fs.readFileSync(file,'utf8').replace(/(src|href)="([a-zA-Z0-9_./-]+\.(?:css|js|png))(?:\?v=\w+)?"/g,(_,attr,url)=>{
   const path='public/'+(url.startsWith('/')?'':dir)+url
   const hash=crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex').slice(0,12)
   return attr+'="'+url+'?v='+hash+'"'
 })
 fs.writeFileSync(file,html)
}

const pages = {
  '/': 'https://dizainitys.olga13gpt.chatgpt.site',
  '/vk/': 'https://dizainitys-vk-course.olga13gpt.chatgpt.site',
  '/decorator/': 'https://decorator-interior-design-course.olga13gpt.chatgpt.site'
}
async function importPage([route, origin]) {
  const res = await fetch(origin, {redirect:'error', signal:AbortSignal.timeout(20000)})
  if (!res.ok || !res.headers.get('content-type')?.includes('text/html'))
    throw Error(route+' HTTP '+res.status)
  let html = await res.text()
  const title = html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1] || ''
  console.log(route, title.slice(0,120), html.length)
  if (!/дизайн|dizainitys|декоратор|продвижение/i.test(title))
    throw Error('Unexpected page at '+route)
  if (/<base\b/i.test(html)) throw Error('Check base URL for '+route)

  const dir='public'+route
  fs.mkdirSync(dir,{recursive:true})
  const refs=[...html.matchAll(/(?:src|href|poster)="([^"]+)"/g)].map(m=>m[1])
  for(const ref of new Set(refs)){
    const u=new URL(ref,origin)
    if(u.origin!==origin||!/\.(js|css|woff2|png|webp|svg|jpe?g|mp4|gif)$/i.test(u.pathname)) continue
    const file=dir+u.pathname.slice(1)
    const response=await fetch(u)
    if(!response.ok) {console.log('missing',file);continue}
    fs.mkdirSync(require('path').dirname(file),{recursive:true})
    fs.writeFileSync(file,Buffer.from(await response.arrayBuffer()))
  }
  fs.writeFileSync(dir+'index.html',html)
}
Promise.all(Object.entries(pages).map(importPage)).catch(err=>{console.error(err);process.exitCode=1})
