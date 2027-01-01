'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const pressed = (button, value) => button.setAttribute('aria-pressed', String(value));
const menu = $('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!event.target.closest('.menu')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
$$('dialog').forEach(dialog => {
  $('.close', dialog).onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});

const roomData = {
  living: ['Гостиная', 'Бежевый диван у пустой стены и деревянный столик', 'Оливковые шторы, картина и цветущие ветки в керамической вазе'],
  bed: ['Спальня', 'Кровать и две тумбы у голубой стены', 'Постельное бельё в полоску, пара светильников и рисунки над изголовьем'],
  dining: ['Столовая', 'Круглый деревянный стол и четыре венских стула', 'Накрытый стол, вишнёвый комод, букет пионов и натюрморт'],
  sea: ['Утро у моря', '', 'Морской пейзаж над диваном, гортензии, лимоны и голубой текстиль'],
  wine: ['Вечер в Париже', '', 'Галерея картин, свечи и винные портьеры']
};
const viewer = $('#viewer');
const hero = $('#hero-compare');
const expanded = hero.cloneNode(true);
expanded.id = 'zoomed';
$('.zoom', expanded).remove();
$('#expanded').append(expanded);
function setPosition(box, value) {
  const range = $('input', box);
  value = Number(value);
  range.value = value;
  range.setAttribute('aria-valuetext', 'Было ' + value + '%, стало ' + (100 - value) + '%');
  box.style.setProperty('--pos', value + '%');
  box.dataset.end = [0, 100].includes(value) ? value : '';
  $$('[data-edge]', box).forEach(b => pressed(b, +b.dataset.edge === value));
  if (box === expanded) {
    $$('[data-percent]').forEach(b => pressed(b, (value !== 0 && value !== 100) ? b.dataset.percent === '50' : +b.dataset.percent === value));
  }
}
function setRoom(box, key, value) {
  const source = ['sea','wine'].includes(key) ? 'living' : key;
  const [title, before, after] = roomData[key];
  box.dataset.current = key;
  box.setAttribute('aria-label', title + ' до и после декорирования');
  $('.before', box).src = 'assets/' + source + '-before.webp';
  $('.before', box).alt = before || roomData.living[1];
  $('.after', box).src = 'assets/' + key + '.webp';
  $('.after', box).alt = after;
  setPosition(box, value);
}
[hero, expanded].forEach(box => {
  const range = $('input', box);
  range.addEventListener('input', () => setPosition(box, range.value));
  $$('[data-edge]', box).forEach(button => {
    button.onclick = () => setPosition(box, button.dataset.edge === range.value ? 50 : button.dataset.edge);
  });
});
setRoom(hero, 'living', 44);
$$('[data-room]').forEach(button => {
  button.onclick = () => {
    $$('[data-room]').forEach(b => pressed(b, b === button));
    setRoom(hero, button.dataset.room, 44);
  };
});
function openViewer(key, position, title) {
  $('#viewer-title').textContent = title || roomData[key][0];
  setRoom(expanded, key, position);
  viewer.showModal();
}
$('.zoom',hero).onclick = () => openViewer(hero.dataset.current, $('input', hero).value);
$$('[data-percent]').forEach(button => {
  button.onclick = () => setPosition(expanded, button.dataset.percent);
});

// The original exercise uses four consecutive photographs on one sheet.
let step = 0, night = false, holding = false;
const hold = $('#hold');
const studio = $('.studio-view');
function updateStudio() {
  const visibleStep = holding ? 0 : step;
  const titles = ['Без декора', 'Текстиль', 'Текстиль и свет', 'Готовая гостиная'];
  const tasks = [
    'Добавьте текстиль, чтобы задать палитру комнаты.',
    'Шторы и подушки связали зону у окна с диваном. Добавьте торшер и настольную лампу.',
    'Теперь у дивана можно читать по вечерам. Завершите композицию картинами и декором.',
    'Сравните комнату с исходной и посмотрите, как меняются оттенки при вечернем свете.'
  ];
  $('.scene').style.backgroundPosition = (visibleStep % 2 ? '100%' : '0%') + ' ' + (visibleStep >= 2 ? '100%' : '0%');
  studio.classList.toggle('night', night);
  $('.scene').style.backgroundImage = night ? 'url(assets/studio-evening-artlights.webp)' : 'url(assets/studio.webp)';
  studio.classList.toggle('lit', visibleStep >= 2);
  studio.setAttribute('aria-label', titles[visibleStep] + (night ? ', вечер' : ', день'));
  $('#scene-tag').textContent = titles[visibleStep];
  $('#task').textContent = tasks[step];
  $$('[data-step]').forEach(b => {
    b.disabled = +b.dataset.step > step + 1;
    pressed(b, +b.dataset.step <= step);
  });
  $$('[data-time]').forEach(b => pressed(b, (b.dataset.time === 'night') === night));
  hold.disabled = !step;
  $('#reset-scene').disabled = !step && !night;
}
$$('[data-step]').forEach(b => {
  b.onclick = () => {
    const chosen = +b.dataset.step;
    step = chosen <= step ? chosen - 1 : chosen;
    updateStudio();
  };
});
$$('[data-time]').forEach(b => b.onclick = () => {night = b.dataset.time === 'night'; updateStudio()});
$('#reset-scene').onclick = () => {
  step = 0; night = false; holding = false; updateStudio();
  $('[data-step]').focus({preventScroll:true});
};
function release() {
  if (holding) {holding = false; updateStudio()}
}
hold.addEventListener('pointerdown', e => {
  if (!step) return;
  hold.setPointerCapture(e.pointerId);
  holding = true; updateStudio();
});
hold.addEventListener('keydown', e => {
  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
    e.preventDefault(); holding = true; updateStudio();
  }
});
['pointerup','lostpointercapture','pointercancel','blur','keyup'].forEach(type => hold.addEventListener(type, release));
window.addEventListener('blur',release);
updateStudio();

// Reuse the browser's saved estimates from the previous version.
const defaults = [18000,18000,9000,18000];
const names = ['Хоумстейджинг','Флиппинг','Интерьерная фотография','Комплектация'];
const descriptions = [
  'Подготовите квартиру к аренде или продаже с учётом бюджета и пожеланий будущих жильцов.',
  'Составите план обновления объекта для перепродажи и рассчитаете затраты.',
  'Подготовите комнату к съёмке, выстроите свет и композицию, обработаете снимки.',
  'Составите спецификацию, подберёте поставщиков и продумаете доставку и замены.'
];
const valid = n => Number.isInteger(n) && n > 0 && n <= 1000000;
const rub = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
const prices = [...defaults];
const selected = new Set();
const calculate = ids => {
  const full = 51000 + ids.reduce((sum,i) => sum + prices[i], 0);
  return {full, total: full};
};
function renderPrices() {
  const {full} = calculate([0,1,2,3]);
  const total = Math.round(full * .7);
  $('#full-price').textContent = rub(full);
  $('#bundle-price').textContent = rub(total);
  $('#saving').textContent = 'Экономия ' + rub(full - total);
  $('#selection-price').textContent = rub(calculate([...selected]).total);
  $('#selection-label').textContent = ['Базовый курс','Базовый курс и 1 специализация','Базовый курс и 2 специализации','Базовый курс и 3 специализации','Базовый курс и 4 специализации'][selected.size];
  $$('.course').forEach((element, i) => {
    $('strong',element).textContent = rub(prices[i]);
    const button = $('button',element);
    button.classList.toggle('outline', !selected.has(i));
    button.textContent = selected.has(i) ? 'Убрать' : 'Добавить';
    button.setAttribute('aria-label', (selected.has(i) ? 'Убрать курс «' : 'Добавить курс «') + names[i] + '»');
    pressed(button, selected.has(i));
  });
}
names.forEach((name,i) => {
  const article = document.createElement('article');
  article.className = 'course';
  article.innerHTML = '<div><h3>' + name + '</h3><p>' + descriptions[i] + '</p></div><strong></strong><button class="btn small"></button>';
  $('button',article).onclick = () => {
    if (selected.has(i)) selected.delete(i); else selected.add(i);
    renderPrices();
  };
  $('#courses').append(article);
});
renderPrices();
// A tariff goes straight to its payment link when connected.
let checkout = {};
const checkoutReady = fetch('/api/config').then(r => r.ok ? r.json() : {}).then(data => {checkout = data.checkout || {}}).catch(() => {});
async function showOffer(mode) {
  const ids = mode === 'all' ? [0,1,2,3] : mode === 'selection' ? [...selected] : [];
  const key = mode === 'all' ? 'all' : ids.length ? 'custom' : 'base';
  await checkoutReady;
  if (checkout[key]) {location.assign(checkout[key]); return}
  const full = calculate(ids).full;
  const total = mode === 'all' ? Math.round(full * .7) : full;
  $('#offer-title').textContent = mode === 'all' ? 'Полный курс с дипломом' : ids.length ? 'Выбранная программа' : 'Декоратор интерьера';
  $('#payment-selection').textContent = ['Базовый курс',...ids.map(i=>names[i])].join(' + ');
  $('#payment-total').textContent = rub(total);
  $('#offer').showModal();
}
$$('[data-offer]').forEach(button => button.onclick = () => showOffer(button.dataset.offer));
$('#selection-open').onclick = () => showOffer('selection');

function showDiploma(){
  if (location.hash === '#diploma') $('#diploma').open = true;
}
$('a[href="#diploma"]').addEventListener('click', () => {$('#diploma').open = true});
window.addEventListener('hashchange', showDiploma);
showDiploma();

// Display only the selected month's modules.
const monthTabs = $$('[data-month-tab]');
function selectMonth(tab, moveFocus = false) {
  monthTabs.forEach(button => {
    const selected = button === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
  });
  if (moveFocus) tab.focus();
}
monthTabs.forEach((tab,index) => {
  tab.addEventListener('click', () => selectMonth(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % monthTabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + monthTabs.length) % monthTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = monthTabs.length - 1;
    if (next !== undefined) {event.preventDefault(); selectMonth(monthTabs[next], true)}
  });
});

// Immersive colour story before the tariffs.
let mood = 'living', showOriginal = false;
const moodDescriptions = {
  living: 'Оливковый цвет связывает картину, шторы и подушки. Дерево и керамика добавляют природного тепла.',
  sea: 'Голубой текстиль подхватывает оттенки моря на картине. Светлые шторы делают образ лёгким и воздушным.',
  wine: 'Винные портьеры задают глубину, а картины и свет свечей создают атмосферу уютного вечера.'
};
function renderMood() {
  $$('[data-mood]').forEach(button => pressed(button, button.dataset.mood === mood));
  $$('[data-mood-image]').forEach(img => {img.classList.toggle('active', img.dataset.moodImage === mood); img.setAttribute('aria-hidden',String(showOriginal || img.dataset.moodImage !== mood))});
  $('.mood-photo').classList.toggle('is-original', showOriginal);
  $('.mood-original').setAttribute('aria-hidden',String(!showOriginal));
  $('#mood-tag').textContent = showOriginal ? 'Без декора' : roomData[mood][0] === 'Гостиная' ? 'Оливковый сад' : roomData[mood][0];
  pressed($('.mood-before'),showOriginal);
  $('.mood-before').textContent = showOriginal ? 'Вернуться к выбранной палитре' : 'Показать исходную комнату';
  $('#mood-description').textContent = showOriginal ? 'Та же мебель и та же комната. Выберите палитру, чтобы увидеть её возможности.' : moodDescriptions[mood];
}
$$('[data-mood]').forEach(button => button.addEventListener('click',()=>{mood=button.dataset.mood;showOriginal=false;renderMood()}));
$('.mood-before').addEventListener('click',()=>{showOriginal=!showOriginal;renderMood()});
renderMood();

// Two bedroom arrangements, independent of the colour experiment.
$$('[data-layout-choice]').forEach(button => button.addEventListener('click',()=>{
  const value=button.dataset.layoutChoice,designed=value==='designed';
  $$('[data-layout-choice]').forEach(b=>pressed(b,b===button));
  $('#experiment-plan').dataset.layout=value;
  $('.plan-drawing').dataset.layout=value;
  $('.plan-drawing').setAttribute('aria-label',designed?'Схема спальни с отдельной гардеробной, панелями у изголовья, ковром и растениями':'Схема спальни с окном и дверью: кровать, две тумбочки и шкаф-купе');
  $('.bedroom-basic').setAttribute('aria-hidden',String(designed));
  $('.bedroom-designed').setAttribute('aria-hidden',String(!designed));
}));
