const root=document.querySelector('main'),msg=document.querySelector('#msg')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
async function api(body,i){
 const r=await fetch('/api/course?course='+(new URLSearchParams(location.search).get('course')==='decor'?'decor':'vk')+(i==null?'':'&i='+i),body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 const x=await r.json()
 if(!r.ok)throw Object.assign(Error(x.error),{status:r.status})
 return x
}
function error(e){msg.textContent=e.message;msg.scrollIntoView({block:'center'})}
