const endpoint='https://cloud-api.yandex.net/v1/disk/public/resources'
const isDisk=s=>/^https:\/\/(?:disk\.yandex\.(?:ru|com|by|kz)|yadi\.sk)\//i.test(s)
async function read(url,path,offset=0){
 const r=await fetch(endpoint+'?'+new URLSearchParams({public_key:url,limit:100,offset,...(path?{path}:{})}),{signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('disk')
 return r.json()
}
const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'})
const rank=f=>f.type==='video'?2:/глос+ар|словари?\b|словарь|glossary/i.test(f.name)?0:1
function order(files){
 return [...files].sort((a,b)=>rank(a)-rank(b)||collator.compare(a.name,b.name))
}
function classify(items,dir){
 const files=[],skipped=[]
 for(const f of items){
  const ext=f.name.split('.').pop().toLowerCase()
  const type=ext==='pdf'?'pdf':['png','jpg','jpeg','webp'].includes(ext)?'image':['mp4','webm','m4v','mkv'].includes(ext)?'video':null
  if(!type||f.type!=='file'||/^[.~]|(?:^|[^\p{L}])(?:ответы?|тесты?|ключи?|answers?|quiz|tests?)(?:$|[^\p{L}])/iu.test(f.name)){
   skipped.push(f.name);continue
  }
  files.push({name:f.name,path:dir?f.path:null,type,...(f.md5?{md5:f.md5}:{})})
 }
 if(!files.length)throw Error('disk')
 return {files:order(files),skipped}
}
async function inspect(url){
 if(!isDisk(url))return {files:[],skipped:[]}
 const data=await read(url)
 if(data.type==='file')return classify([data],false)
 const items=[...data._embedded.items]
 const total=data._embedded.total
 while(items.length<total){
  const more=await read(url,null,items.length)
  if(!more._embedded?.items.length||items.length>=1000)throw Error('disk')
  items.push(...more._embedded.items)
 }
 return classify(items,true)
}
async function catalog(url){return (await inspect(url)).files}
async function serve(req,res,url,f){
 const item=await read(url,f.path)
 if(!item.file||item.name!==f.name||(f.md5&&item.md5!==f.md5))return res.status(404).end()
 const match=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
 const first=Number(match?.[1]||0),last=Math.min(item.size-1,first+2999999,Number(match?.[2]||item.size-1))
 if(first>last)return res.status(416).end()
 const r=await fetch(item.file,match?{headers:{Range:'bytes='+first+'-'+last}}:{})
 if(!r.ok||r.status===200&&first>0)throw Error('disk')
 res.setHeader('Content-Type',f.type==='pdf'?'application/pdf':f.type==='video'?(/\.webm$/i.test(f.name)?'video/webm':/\.mkv$/i.test(f.name)?'video/x-matroska':'video/mp4'):/\.png$/i.test(f.name)?'image/png':/\.webp$/i.test(f.name)?'image/webp':'image/jpeg')
 res.setHeader('Accept-Ranges','bytes')
 if(r.status===206&&(match||last<item.size-1)){
 res.statusCode=206;res.setHeader('Content-Range',r.headers.get('content-range'))
 }
 if(r.headers.get('content-length'))res.setHeader('Content-Length',r.headers.get('content-length'))
 for await(const chunk of r.body){if(res.destroyed)break;res.write(chunk)}
 res.end()
}
module.exports={catalog,serve,isDisk,inspect,order,classify}
