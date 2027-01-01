;(()=>{
 const el=s=>document.querySelector(s)
 const frame=el('.vkframe'),dates=el('.vkdates'),chat=el('.vkchat')
 const toggle=(root,fn)=>{
 const buttons=document.querySelectorAll(root+' .toggleVK button')
 const mark=i=>buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 buttons.forEach((b,i)=>b.onclick=()=>{mark(i);fn(i)})
 return mark
 }
 const nodes=['.vkidentity strong','.vkidentity small','.vkprice','.vkpost','.tipVK'].map(el)
 const after=nodes.map(n=>n.innerHTML)
 const before=['Аренда дома','Загородный отдых','Стоимость уточняйте в сообщениях','<small>Запись на стене</small><b>Дом сдаётся посуточно</b>По всем вопросам пишите в личку.','Гостю придётся отдельно спросить про цену, дорогу и условия. Переключите на «После» и сравните.']
 toggle('#community',i=>{
 frame.classList.toggle('plainVK',!i)
 nodes.forEach((n,j)=>n.innerHTML=(i?after:before)[j])
 chat.hidden=true;dates.hidden=!i;dates.setAttribute('aria-expanded',false)
 })
 dates.onclick=()=>{chat.hidden=!chat.hidden;dates.setAttribute('aria-expanded',!chat.hidden)}
 const range=el('#campaign input'),play=el('#vkplay')
 const data=[[0,0,0,0],[600,39,3,0],[1400,88,7,1],[2100,137,10,1],[2800,185,16,2],[3500,231,22,3],[4200,282,29,4],[4900,340,35,5]]
 let timer
 const mark=toggle('#campaign',i=>{stop();draw(i*7)})
 const rub=x=>Math.round(x).toLocaleString('ru-RU')+' ₽'
 const stats=el('.vkmetrics')
 stats.innerHTML=['Расход','Переходы','Заявки','Продажи','Выручка'].map(x=>'<div>'+x+'<strong></strong></div>').join('')
 function draw(d){
 range.value=d;mark(+!!d)
 const [cost,hits,leads,sales]=data[d]
 stats.querySelectorAll('strong').forEach((n,j)=>n.textContent=[rub(cost),hits,leads,sales,rub(sales*8000)][j])
 el('#vkresult').textContent=d?'День '+d+' из 7  ·  Цена заявки '+rub(cost/leads)+'  ·  '+(sales?'Цена продажи '+rub(cost/sales):'Пока без продаж'):'Кампания готова. Плановый бюджет на неделю — 4 900 ₽.'
 el('.vkgraph svg g').querySelectorAll('path').forEach((path,j)=>{
 const line='M'+data.slice(0,d+1).map((row,i)=>i*100+' '+(139-row[j+2]*3.65)).join(' L')
 path.setAttribute('d',line)
 if(!j)el('#vkarea').setAttribute('d',line+' L'+d*100+' 139Z')
 })
 if(!timer)play.textContent=d===7?'↻ Повторить':d?'▶ Продолжить':'▶ Запустить пример'
 }
 function stop(){clearInterval(timer);timer=null}
 play.onclick=()=>{
 if(timer){stop();draw(+range.value);return}
 if(+range.value===7)draw(0)
 play.textContent='Ⅱ Пауза'
 timer=setInterval(()=>{const d=+range.value+1;if(d===7)stop();draw(d)},850)
 }
 range.oninput=()=>{stop();draw(+range.value)}
 draw(0)
})()
