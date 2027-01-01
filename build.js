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
  html = html.replace(/(?:src|poster|href)=["']([^"']+)["']/gi,(attr,url)=>{
    if (/^(#|data:|mailto:|tel:|javascript:)/i.test(url)) return attr
    const u = new URL(url, origin)
    if (/^href/i.test(attr) && u.pathname === '/') {
      for(const [dest,site] of Object.entries(pages))
        if(site===u.origin) return attr.replace(url,dest+u.search+u.hash)
    }
    return u.origin===origin ? attr.replace(url,u.href) : attr
  }).replace(/url\((['"]?)(?!data:|#|https?:|\/\/)([^'")]+)\1\)/gi,(_,q,path)=>'url("'+new URL(path,origin).href+'")')
  const links = Object.fromEntries(Object.entries(pages).map(([path,url])=>[url,path]))
  const nav = '<script>document.addEventListener("click",function(e){const a=e.target.closest("a[href]");if(!a)return;const u=new URL(a.href),path='+JSON.stringify(links)+'[u.origin];if(path&&u.pathname==="/")a.href=path+u.search+u.hash},true)</script>'
  fs.mkdirSync('public'+route,{recursive:true})
  fs.writeFileSync('public'+route+'index.html',html.replace(/<\/body>/i,nav+'</body>'))
}
Promise.all(Object.entries(pages).map(importPage)).catch(err=>{console.error(err);process.exitCode=1})
