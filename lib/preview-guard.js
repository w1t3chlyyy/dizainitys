// This branch is deliberately disconnected from all real services.
// Remove this guard only in an independently reviewed production release.
function denyLegacy(req,res) {
  res.setHeader('Cache-Control','no-store')
  const buy=req.method==='POST' && req.body?.action==='buy'
  return res.status(buy?403:503).json({error:buy?'Оплата отключена в тестовой версии':'Рабочие данные и Telegram отключены в тестовой версии'})
}
module.exports={denyLegacy}
