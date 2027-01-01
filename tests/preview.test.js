const test=require('node:test')
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
for(const path of ['../api/account','../api/course','../api/telegram']){
 test(path+' cannot invoke working services',async()=>{
  const handler=require(path); const original=global.fetch; let calls=0
  global.fetch=async()=>{calls++;throw Error('Network forbidden')}
  try{
   for(const [req,expected] of [[{method:'POST',body:{action:'buy',demo:true}},403],[{method:'POST',body:{action:'mini'}},503],[{method:'GET'},503]]){
    let status,body; const res={setHeader(){},status(v){status=v;return this},json(v){body=v;return this}}
    await handler(req,res); assert.equal(status,expected);assert.ok(body.error)
   }
   assert.equal(calls,0)
  }finally{global.fetch=original}
 })
}
test('production build refused',()=>{const result=spawnSync(process.execPath,['scripts/preview-build.js'],{env:{...process.env,VERCEL_ENV:'production'}});assert.notEqual(result.status,0)})
test('preview build succeeds',()=>{const result=spawnSync(process.execPath,['scripts/preview-build.js'],{env:{...process.env,VERCEL_ENV:'preview',VERCEL_TARGET_ENV:'preview'}});assert.equal(result.status,0,result.stderr.toString());assert.ok(require('fs').existsSync('preview-dist/index.html'))})
