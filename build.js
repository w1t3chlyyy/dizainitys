const fs=require('node:fs'),crypto=require('node:crypto')
for(const dir of ['learn/','admin/','account/']){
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
const assets={
  "/vk/Inter.woff2": "/vk/",
  "/vk/lora.ttf": "/vk/",
  "/vk/evening.webp": "/vk/",
  "/vk/day.webp": "/vk/",
  "/decorator/assets/Inter.woff2": "/decorator/",
  "/decorator/assets/studio.webp": "/decorator/",
  "/decorator/assets/studio-evening-artlights.webp": "/decorator/",
  "/vk/logo.png": "/vk/",
  "/images/teacher.webp": "/",
  "/school.webp": "/",
  "/images/developer.webp": "/",
  "/images/decor.webp": "/",
  "/images/ai.webp": "/",
  "/images/ai-wide.webp": "/",
  "/images/garden.webp": "/",
  "/images/visualization.webp": "/",
  "/images/graphics.webp": "/",
  "/images/interiors.webp": "/",
  "/images/studio.webp": "/",
  "/images/development.webp": "/",
  "/clay.webp": "/",
  "/blue.webp": "/",
  "/images/ai-blue.webp": "/",
  "/images/ai-light.webp": "/",
  "/images/ai-sketch.webp": "/",
  "/images/design-box.webp": "/",
  "/decorator/assets/logo.png": "/decorator/",
  "/decorator/assets/living.webp": "/decorator/",
  "/decorator/assets/living-before.webp": "/decorator/",
  "/decorator/assets/bed.webp": "/decorator/",
  "/decorator/assets/dining.webp": "/decorator/",
  "/decorator/assets/sea.webp": "/decorator/",
  "/decorator/assets/wine.webp": "/decorator/",
  "/decorator/assets/swatches.webp": "/decorator/",
  "/decorator/assets/bedroom-basic.webp": "/decorator/",
  "/decorator/assets/bedroom-designed.webp": "/decorator/",
  "/vk/hero.webp": "/vk/",
  "/decorator/assets/dining-before.webp": "/decorator/",
  "/decorator/assets/bed-before.webp": "/decorator/"
}
async function bundle(){
 const queue=Object.entries(assets)
 async function worker(){
  while(queue.length){
   const [path,dir]=queue.shift()
   const url=pages[dir]+'/'+path.slice(dir.length)
   const res=await fetch(url,{signal:AbortSignal.timeout(30000)})
   if(!res.ok||res.headers.get('content-type')?.includes('text/html')) throw Error('Invalid resource '+path+' '+res.status)
   fs.mkdirSync(require('node:path').dirname('public'+path),{recursive:true})
   fs.writeFileSync('public'+path,Buffer.from(await res.arrayBuffer()))
  }
 }
 await Promise.all(Array.from({length:6}, worker))
}
bundle().catch(err=>{console.error(err);process.exitCode=1})

async function importAI(){
 const origin='https://dizainitys-ai-design.olga13gpt.chatgpt.site'
 const seen=new Set()
 const queue=['/']
 while(queue.length){
  await Promise.all(queue.splice(0,6).map(async path=>{
   const res=await fetch(origin+path,{signal:AbortSignal.timeout(60000)})
   const mime=res.headers.get('content-type')||''
   if(!res.ok||path!=='/'&&mime.includes('text/html')){console.log('missing',path);return}
   let data=Buffer.from(await res.arrayBuffer())
   if(path==='/'||/\.(js|css|mjs)$/.test(path)){
    let s=data.toString().replaceAll(origin+'/','/ai/')
    if(path==='/'){
     if(!/<title>[^<]*нейросети/i.test(s)) throw Error('Unexpected AI source')
     s=s.replace(/<script>\(function\(\){function c\(\){var b=a\.conte[\s\S]*?<\/script>/g,'').replace('<head>','<head><base href="/ai/">')
    }
    s=s.replace(/(["'(])\/(?!\/|ai\/|api\/)([\w./-]+\.(?:js|css|png|jpe?g|webp|woff2?|ttf|mp4|webm|svg|gif|avif|mov|json))\b/gi,'$1/ai/$2')
    for(const m of s.matchAll(/["'(\x60]([\w./%-]+\.(?:js|css|png|jpe?g|webp|woff2?|ttf|mp4|webm|svg|gif|avif|mov|json))\b/gi)){
     const key=new URL(m[1],origin+(/\.js$/.test(path)?'/':path)).pathname.replace(/^\/ai\//,'/')
     if(!seen.has(key)){seen.add(key);queue.push(key)}
    }
    data=Buffer.from(s)
   }
   console.log('AI file',path,data.length)
   const target='public/ai'+(path==='/'?'/index.html':path)
   fs.mkdirSync(require('node:path').dirname(target),{recursive:true})
   fs.writeFileSync(target,data)
  }))
 }
}
importAI().catch(err=>{console.error(err);process.exitCode=1})
