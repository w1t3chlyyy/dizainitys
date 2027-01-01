// Preview-only discovery: fixed Yandex public metadata API, no database/token/file downloads.
const disk=require('../lib/disk');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_TARGET_ENV==='production')return res.status(403).json({error:'Только Preview'});
 if(req.method!=='POST')return res.status(405).json({error:'Метод не поддерживается'});
 const raw=req.body?.url;let url;
 try{if(typeof raw!=='string'||raw.length>2048)throw Error();url=new URL(raw);if(url.protocol!=='https:'||!['disk.yandex.ru','disk.yandex.com','disk.yandex.by','disk.yandex.kz','yadi.sk'].includes(url.hostname)||url.username||url.password||url.port||!disk.isDisk(raw))throw Error()}catch{return res.status(400).json({error:'Нужна публичная ссылка Яндекс Диска'})}
 try{const {files,skipped}=await disk.inspect(url.href);if(files.length>1000)throw Error();return res.status(200).json({files:files.map(({name,path,type})=>({name,path,type})),skipped})}catch{return res.status(422).json({error:'Не удалось получить публичный список файлов. Проверьте ссылку и доступ.'})}
}
