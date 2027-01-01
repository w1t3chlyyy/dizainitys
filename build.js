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
  '/ai/': 'https://dizainitys-ai-design.olga13gpt.chatgpt.site',
  '/': 'https://dizainitys.olga13gpt.chatgpt.site',
  '/vk/': 'https://dizainitys-vk-course.olga13gpt.chatgpt.site',
  '/decorator/': 'https://decorator-interior-design-course.olga13gpt.chatgpt.site'
}
const assets={
  "/ai/assets/Inter.woff2": "/ai/",
  "/ai/assets/logo.png": "/ai/",
  "/ai/assets/market.svg": "/ai/",
  "/ai/assets/sketch.jpg": "/ai/",
  "/ai/assets/wide.jpg": "/ai/",
  "/ai/assets/medium.jpg": "/ai/",
  "/ai/assets/close.jpg": "/ai/",
  "/ai/assets/macro.jpg": "/ai/",
  "/ai/assets/material.jpg": "/ai/",
  "/ai/assets/blue.jpg": "/ai/",
  "/ai/assets/light.jpg": "/ai/",
  "/ai/assets/yard.webp": "/ai/",
  "/ai/assets/garden.webp": "/ai/",
  "/ai/assets/dusk.webp": "/ai/",
  "/ai/assets/catalog.webp": "/ai/",
  "/ai/assets/ai.webp": "/ai/",
  "/ai/assets/poster.webp": "/ai/",
  "/ai/assets/pack.webp": "/ai/",
  "/ai/assets/interior.mp4": "/ai/",
  "/ai/assets/interior-cover.webp": "/ai/",
  "/ai/assets/landscape.mp4": "/ai/",
  "/ai/assets/landscape-cover.webp": "/ai/",
  "/ai/assets/graphics.mp4": "/ai/",
  "/ai/assets/graphics-cover.webp": "/ai/",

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
   const res=await fetch(url+(url.endsWith(".mp4")?"?v=3":""),{signal:AbortSignal.timeout(30000)})
   if(!res.ok||res.headers.get('content-type')?.includes('text/html')) throw Error('Invalid resource '+path+' '+res.status)
   fs.mkdirSync(require('node:path').dirname('public'+path),{recursive:true})
   fs.writeFileSync('public'+path,Buffer.from(await res.arrayBuffer()))
  }
 }
 await Promise.all(Array.from({length:6}, worker))
}
bundle().catch(err=>{console.error(err);process.exitCode=1})
