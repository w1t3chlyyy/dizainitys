const endpoint='https://cloud-api.yandex.net/v1/disk/public/resources'
const isDisk=s=>/^https:\/\/(?:disk\.yandex\.(?:ru|com|by|kz)|yadi\.sk)\//i.test(s)
async function read(url,path){
 const r=await fetch(endpoint+'?'+new URLSearchParams({public_key:url,limit:100,...(path?{path}:{})}),{signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('disk')
 return r.json()
}
async function catalog(url){
 if(!isDisk(url))return []
 const data=await read(url)
 const files=(data._embedded?.items||[data]).filter(f=>f.type==='file'&&/\.(mp4|webm|m4v|mkv|pdf|png|jpe?g|webp)$/i.test(f.name))
 if(!files.length)throw Error('disk')
 return files.sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true})).map(f=>({name:f.name,path:data.type==='dir'?f.path:null,type:/\.pdf$/i.test(f.name)?'pdf':/\.(png|jpe?g|webp)$/i.test(f.name)?'image':'video'}))
}
async function serve(req,res,url,f){
 const item=await read(url,f.path)
 if(!item.file||item.name!==f.name)return res.status(404).end()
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
module.exports={catalog,serve,isDisk}
