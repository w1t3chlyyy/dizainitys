const test=require('node:test')
const assert=require('node:assert/strict')
const disk=require('../lib/disk')
const file=name=>({name,path:'/'+name,type:'file'})
test('Glossary before other documents, natural video order, private answer sheets omitted',()=>{
 const names=['10. Итог.mp4','01 фото.jpg','02. Урок.webm','Я Глоссарий.pdf','01_4 тест ур 1.docx','ответы.pdf','1_ключи.png']
 const {files,skipped}=disk.classify(names.map(file),true)
 assert.deepEqual(files.map(x=>x.name),[names[3],names[1],names[2],names[0]])
 assert.deepEqual(skipped,names.slice(4))
 assert.deepEqual(disk.order(files),files)
})
test('Single video and folder without materials',()=>{
 assert.equal(disk.classify([file('Урок.MP4')],false).files[0].path,null)
 assert.throws(()=>disk.classify([file('тест.pdf')],true),/disk/)
})
test('Load all pages and preserve file paths',async t=>{
 t.mock.method(global,'fetch',async url=>({ok:true,json:async()=>({type:'dir',_embedded:{total:2,items:[file(new URL(url).searchParams.get('offset')==='0'?'1.mp4':'Глоссарий.pdf')]}})}))
 assert.deepEqual((await disk.catalog('https://disk.yandex.ru/d/example')).map(x=>x.path),['/Глоссарий.pdf','/1.mp4'])
})
