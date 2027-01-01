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

for(const dir of ['','vk/','ai/','decorator/','learn/','admin/','gift/']){
 const file='public/'+dir+'index.html'
 let html=fs.readFileSync(file,'utf8')
 if(html.includes('id="dz-back"'))continue
 const dest=['learn/','admin/'].includes(dir)?'/account/':'/'
 const back=`<a id="dz-back" href="${dest}" aria-label="Назад" title="Назад"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></a>`
 const style=`<style>#dz-back{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:44px;height:44px;flex:none;border-radius:50%;background:#eef4fb;color:#102f58;border:1px solid #d6e2f0;vertical-align:middle;cursor:pointer}#dz-back:hover,#dz-back:focus-visible{background:#10335d;color:white}#dz-back svg{width:22px;height:22px}.dz-start{display:flex;align-items:center;gap:clamp(5px,1vw,14px);min-width:0}.dz-start>a:not(#dz-back){min-width:0;flex-shrink:1}.dz-start img{max-width:100%;height:auto}@media(max-width:600px){.dz-start img{max-width:min(28vw,110px)}}${dir==='gift/'?'#dz-back{margin-right:12px}':''}</style>`
 const script=`<script>document.getElementById('dz-back').addEventListener('click',function(e){
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 const nav=window.navigation
 if(nav&&nav.currentEntry){
  const prev=nav.entries().slice(0,nav.currentEntry.index).reverse().find(x=>x.url&&new URL(x.url).pathname!==location.pathname)
  if(prev){e.preventDefault();nav.traverseTo(prev.key);return}
 }
 if(history.length>1&&(!nav||location.pathname==='/')){e.preventDefault();history.back()}
 })</script>`
 html=html.replace('<header>',style+'<header>')
 if(dir==='gift/')html=html.replace('<header>','<header>'+back+script)
 else html=html.replace(/(<header>\s*(?:<div class="wrap [^"]+">\s*)?)(<a [^>]+><img [^>]+><\/a>)/,'$1<div class="dz-start">'+back+'$2</div>'+script)
 if(!html.includes('id="dz-back"'))throw Error('Missing back link '+file)
 fs.writeFileSync(file,html)
}

/* Keep native dialogs readable even when the browser uses a dark theme. */
for(const dir of ['','vk/','ai/','decorator/']){
 const file='public/'+dir+'index.html'
 let html=fs.readFileSync(file,'utf8')
 const light='<meta name="color-scheme" content="only light"><style id="dz-light-dialog">:root{color-scheme:only light}dialog{color-scheme:only light!important;background-color:#fff!important;color:#102540}dialog select,dialog textarea,dialog input:not([type=checkbox]):not([type=radio]){color-scheme:only light!important;background-color:#fff!important;color:#102540!important}dialog select option{background-color:#fff;color:#102540}</style>'
 if(!html.includes('id="dz-light-dialog"'))html=html.replace('</head>',light+'</head>')
 fs.writeFileSync(file,html)
}
