'use strict';
const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const pressed=(el,v)=>el.setAttribute('aria-pressed',String(v));
const menu=$('.menu-toggle');
function nav(show){
  $('#menu').classList.toggle('open',show);
  menu.setAttribute('aria-expanded',String(show));
}
menu.onclick=()=>nav(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))nav(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){nav(false);menu.focus()}
});
$$('dialog').forEach(el=>{
  $('.dismiss',el).onclick=()=>el.close();
  el.onclick=e=>{
    if(e.target!==el)return;
    const r=el.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close();
  };
});
const icons=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const images={
  sketch:['Эскиз','Карандашный эскиз гостиной'],
  wide:['Общий план','Дневной свет в гостиной с терракотовым диваном и мраморным столиком'],
  medium:['Средний план','Бархатный диван рядом со светильником'],
  close:['Крупный план','Ваза с кленовыми ветками и бронзовая чаша на мраморном столике'],
  macro:['Фактуры и детали','Фактура обивки кресла из молочного букле'],
  material:['Коллаж материалов','Коллаж с образцами мрамора, шпона, бархата и букле'],
  blue:['Цвет','Гостиная в синей палитре'],
  light:['Вечерний свет','Гостиная вечером с подсветкой картины'],
  yard:['До','Исходный участок с деревом и пустой перголой'],
  garden:['День','Сад днём. Дорожка ведёт к перголе с подвесными светильниками и чашей для костра'],
  dusk:['Вечер','Вечер в саду. Горят гирлянда и подвесные светильники, в чаше у диванов пылает огонь'],
  market:['Карточка','Инфографика для маркетплейсов — кроссовки с дышащей сеткой и рельефной подошвой'],
  catalog:['Фото','Белый кроссовок на нейтральном фоне'],
  ai:['Реклама','Кроссовок в окружении оранжевой ткани и стеклянных сфер'],
  poster:['Обложка','Обложка журнала SHIFT в голубых и оранжевых тонах'],
  pack:['Упаковка','Кроссовок на голубой коробке SHIFT рядом с фирменной биркой']
};
const fields={
  interior:{name:'Интерьер',pair:['sketch','wide'],title:'Дизайн интерьера',description:'Покажите клиенту весь интерьер, а затем детали — от прожилок на мраморе до петелек на обивке кресла.',options:['wide','medium','close','macro','material','blue','light'],selected:2},
  landscape:{name:'Ландшафт',pair:['yard','garden'],title:'Ландшафтный дизайн',description:'Сравните участок до и после озеленения. Покажите, как будут выглядеть садовая дорожка и зона отдыха после заката.',options:['yard','garden','dusk'],selected:2},
  graphics:{name:'Графика',pair:['catalog','ai'],title:'Графика и брендинг',description:'Инфографика для маркетплейсов. Из фотографии кроссовка сделайте карточку товара. Выделите фактуру сетки и рельеф подошвы, а затем оформите рекламу и упаковку в том же стиле.',options:['market','catalog','ai','poster','pack'],selected:0}
};
const path=id=>id==='market'?'assets/market.svg':'assets/'+id+(['yard','garden','dusk','catalog','ai','poster','pack'].includes(id)?'.webp':'.jpg');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function reveal(el){
  if(!reduced.matches)el.animate([{opacity:.55,transform:'scale(1.032)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'ease-out'});
}
function loadPhoto(el,id,animate=false){
  el.alt=images[id][1];el.src=path(id);
  if(animate)reveal(el);
}
let active='interior';
const viewer=$('#viewer');
const views=$('#views'),detail=$('#detail');
function bindCompare(container,initial){
  const range=$('input',container);
  function move(value){
    range.value=value;
    const pos=Number(range.value);
    container.dataset.end=pos;
    container.style.setProperty('--pos',pos+'%');
    range.setAttribute('aria-valuetext','Исходник '+pos+'%, результат '+(100-pos)+'%');
    $$('.edge',container).forEach(b=>pressed(b,Number(b.dataset.pos)===pos));
  }
  range.oninput=()=>move(range.value);
  $$('.edge',container).forEach(b=>b.onclick=()=>move(b.getAttribute('aria-pressed')==='true'?50:b.dataset.pos));
  move(initial);return move;
}
const split=$('.showcase .split');
const move=bindCompare(split,39);
function chooseField(id,root=split,update=move){
  const field=fields[id];
  loadPhoto($('.after',root),field.pair[1]);
  loadPhoto($('.before',root),field.pair[0]);
  reveal($('.layers',root));
  update(id==='graphics'?44:39);
  root.setAttribute('aria-label',field.title+'. Сравнение до и после');
}
for(const button of $$('.directions button')){
  button.onclick=()=>{
    active=button.dataset.field;
    $$('.directions button').forEach(b=>pressed(b,b===button));
    chooseField(active);updateWatch();
  };
}
function choices(root,items,selected,onPick){
  root.replaceChildren();
  const buttons=items.map((label,i)=>{
    const button=document.createElement('button');
    button.textContent=label;
    pressed(button,i===selected);
    button.onclick=()=>{
      buttons.forEach((b,j)=>pressed(b,i===j));
      onPick(i);
    };
    root.append(button);
    return button;
  });
  return index=>buttons[(index+buttons.length)%buttons.length].click();
}
$('.expand',split).onclick=()=>{
  const copy=split.cloneNode(true);
  $('.expand',copy).remove();$('.watch',copy).remove();detail.replaceChildren(copy);
  const adjust=bindCompare(copy,$('input',split).value);
  const keys=Object.keys(fields);
  $('#viewer-title').textContent='До и после';
  choices(views,keys.map(k=>fields[k].name),keys.indexOf(active),i=>chooseField(keys[i],copy,adjust));
  viewer.showModal();
};
function swipe(el,fn){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start||e.touches.length)return;
    const x=e.changedTouches[0].clientX-start.clientX;
    const y=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.6)fn(x<0?1:-1);
    start=null;
  },{passive:true});
}
function setGallery(root,field,img){
  let pos=field.selected||0;
  const select=i=>{
    pos=i;
    loadPhoto(img,field.options[pos],true);
    if(root===views)$('#viewer-title').textContent=field.name+' · '+images[field.options[pos]][0];
    else field.selected=i;
  };
  const to=choices(root,field.options.map(key=>images[key][0]),pos,select);
  select(pos);
  swipe(img,dir=>to(pos+dir));
  root.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();to(pos+(e.key==='ArrowRight'?1:-1));
      $('[aria-pressed=true]',root).focus();
    }
  };
}
for(const [id,field] of Object.entries(fields)){
  const article=document.createElement('article');
  article.className='example';
  article.innerHTML='<button class="shot" aria-label="Увеличить проект. '+field.title+'"><img loading="lazy" width="1000" height="740" alt=""><span class="circle">'+icons('expand')+'</span></button><h3>'+field.title+'</h3><p>'+field.description+'</p><div class="switch" role="group" aria-label="'+field.title+'"></div>';
  $('#projects-list').append(article);
  setGallery($('.switch',article),field,$('img',article));
  $('.shot',article).onclick=()=>{
    const image=new Image();
    detail.replaceChildren(image);
    setGallery(views,field,image);
    viewer.showModal();
  };
}
viewer.addEventListener('close',()=>{views.onkeydown=null;detail.replaceChildren();views.replaceChildren()});
const rates=[
  {name:'Базовый',intro:'Учитесь самостоятельно',price:9900,full:14900,items:['8 модулей и практические задания','Библиотека промптов','Свой проект для портфолио','Доступ на 3 месяца']},
  {name:'Стандарт',intro:'С поддержкой куратора',price:16900,full:24900,items:['Всё из тарифа «Базовый»','Проверка работ и ответы на вопросы','Итоговый вебинар с разбором проектов','Доступ на 6 месяцев']},
  {name:'Премиум',intro:'Личные консультации',price:29900,full:39900,items:['Всё из тарифа «Стандарт»','Две личные консультации','Сопровождение вашего проекта и подбор промптов под ваши задачи','Доступ на 12 месяцев']}
];
const deadline=Date.parse('2027-02-01T00:00:00+03:00');
const format=value=>new Intl.NumberFormat('ru-RU').format(value)+' ₽';
const sale=()=>Date.now()<deadline;
const contact=$('#contact'),message=$('#message');
let selectedRate=null,initialMessage='';
function inquiry(type){
  const rate=typeof type==='number'?rates[type]:null;
  const greeting='Здравствуйте! Меня интересует курс «Нейросети для дизайнеров». ';
  selectedRate=rate;
  if(rate){
    const price=format(sale()?rate.price:rate.full);
    $('#contact-title').textContent='Тариф «'+rate.name+'»';
    message.value=greeting+'Хочу записаться на тариф «'+rate.name+'» за '+price+'. Подскажите, пожалуйста, дату начала, состав тарифа и порядок оплаты.';
  }else{
    $('#contact-title').textContent=type==='help'?'Подобрать тариф':'Вопрос о курсе';
    message.value=greeting+(type==='help'?'Помогите, пожалуйста, выбрать направление и тариф. Моя задача — ':'Мой вопрос — ');
  }
  initialMessage=message.value;
  $('#copied').textContent='';
  contact.showModal();
  if(!rate){message.focus();message.setSelectionRange(message.value.length,message.value.length)}
}
$$('[data-inquiry]').forEach(b=>b.onclick=()=>inquiry(b.dataset.inquiry));
function renderRates(promo){
  $('#plans').replaceChildren();
  rates.forEach((rate,i)=>{
    const el=document.createElement('article');
    el.className='plan';
    el.innerHTML='<h3>'+rate.name+'</h3><p>'+rate.intro+'</p><ul>'+rate.items.map(s=>'<li>'+icons('tick')+'<span>'+s+'</span></li>').join('')+'</ul>'+
      '<div class="cost">'+(promo?'<span>Плановая цена <s>'+format(rate.full)+'</s></span>':'')+
      '<b>'+format(promo?rate.price:rate.full)+'</b></div>'+
      (promo?'<div class="saving">Выгода '+format(rate.full-rate.price)+'</div>':'')+
      '<button class="btn '+(i===1?'':'outline')+'">Выбрать «'+rate.name+'»</button>';
    $('button',el).onclick=()=>inquiry(i);
    $('#plans').append(el);
  });
}
let lastOffer;
function updateTimer(){
  const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
  const promo=remaining>0;
  if(promo!==lastOffer){
    $$('[data-promo]').forEach(el=>el.hidden=!promo);
    $('#regular').hidden=promo;
    renderRates(promo);
    if(lastOffer&&contact.open&&selectedRate){
      if(message.value===initialMessage)message.value=initialMessage.replace(format(selectedRate.price),format(selectedRate.full));
      $('#copied').textContent='Специальное предложение завершилось. Проверьте цену перед отправкой.';
    }
    lastOffer=promo;
  }
  if(!promo)return;
  const parts=[Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60].map(n=>String(n).padStart(2,'0'));
  $$('.timer b').forEach((el,i)=>el.textContent=parts[i]);
  $('.mini-timer').textContent=parts[0]+' д. '+parts.slice(1).join(':');
}
updateTimer();
setInterval(updateTimer,1000);
document.addEventListener('visibilitychange',updateTimer);
message.oninput=()=>$('#copied').textContent='';
$('#copy').onclick=async()=>{
  if(!message.value.trim()){message.focus();$('#copied').textContent='Введите сообщение';return}
  let success=false;
  try{await navigator.clipboard.writeText(message.value);success=true}
  catch{message.focus();message.select();try{success=document.execCommand('copy')}catch{}}
  $('#copied').textContent=success?'Готово! Вставьте текст в сообщения сообщества.':'Скопируйте выделенный текст вручную.';
};

const films={
  interior:{short:'Видеотур',title:'Тур по гостиной',length:9,alt:'Камера проходит мимо дивана и мраморного столика. В финале гостиная наполняется тёплым вечерним светом.'},
  landscape:{short:'Видеопрогулка',title:'Прогулка по саду',length:9,alt:'Двигайтесь по каменной дорожке к перголе. К вечеру загораются гирлянда и подвесные светильники, в чаше вспыхивает огонь.'},
  graphics:{short:'Анимация',title:'Кроссовки · В ритме города',length:6,alt:'Кроссовок падает в оранжевую краску. В кадре появляются надписи «Дышащая сетка» и «Рельефная подошва».'}
};
const cinema=$('#cinema'),player=$('video',cinema),watch=$('.watch',split);
const filmIds=Object.keys(films);
function updateWatch(){
  $('span',watch).textContent=films[active].short;
  watch.setAttribute('aria-label','Смотреть видео. '+films[active].title);
}
function playFilm(id){
  const film=films[id];
  $('#film-title').textContent=film.title;
  $('#film-alt').textContent=film.alt;
  player.setAttribute('aria-label',film.title);
  player.poster='assets/'+id+'-cover.webp';
  player.src='assets/'+id+'.mp4?v=3';
  player.muted=true;
  const promise=player.play();
  if(promise)promise.catch(()=>{ /* The native play button remains available. */ });
}
function showCinema(id){
  choices($('#film-select'),filmIds.map(key=>fields[key].name),filmIds.indexOf(id),index=>playFilm(filmIds[index]));
  cinema.showModal();
  playFilm(id);
  cinema.scrollTop=0;
}
cinema.addEventListener('close',()=>{
  player.pause();
  player.removeAttribute('src');
  player.removeAttribute('poster');
  player.load();
});
updateWatch();
watch.onclick=()=>showCinema(active);
for(const key of filmIds){
  const film=films[key];
  const item=document.createElement('article');
  item.className='film';
  item.innerHTML='<button type="button" class="shot" aria-haspopup="dialog" aria-label="Смотреть видео. '+film.title+', '+film.length+' секунд"><img src="assets/'+key+'-cover.webp" width="1200" height="800" loading="lazy" alt=""><span class="play">'+icons('play')+'</span><span class="duration">0:0'+film.length+'</span></button><h3>'+film.title+'</h3>';
  $('.shot',item).onclick=()=>showCinema(key);
  $('#films').append(item);
}
