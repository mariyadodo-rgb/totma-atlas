const $=s=>document.querySelector(s), map=$('#map'),panel=$('#panel'),canvas=$('canvas'),ctx=canvas.getContext('2d'),pins=$('#pins'),aside=$('aside')
const glyph={map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17M15 5v17',road:'M6 9a3 3 0 1 1 0-6 3 3 0 1 1 0 6M18 21a3 3 0 1 1 0-6 3 3 0 1 1 0 6M9 6h8a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8',bag:'M4 7h16v13H4z M9 7V4h6v3M8 7v13m8-13v13',info:'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M12 11v5m0-9v.4',heart:'M12 21L3 12C-2 5 7 0 12 6c5-6 14-1 9 6z',find:'M10 18a8 8 0 1 1 0-16 8 8 0 1 1 0 16M16 16l6 6',М:'M2 9l10-6 10 6z M3 21h18M6 12v6m6-6v6m6-6v6',А:'M3 21h18M5 21V10h14v11M9 10Q6 7 12 5Q18 7 15 10M12 5V1M10 3h4M10 21v-5a2 2 0 0 1 4 0v5',О:'M12 2L5 12h3l-5 6h18l-5-6h3zM12 18v4',П:'M3 21h18M6 21v-4h12v4M9 17l1-12 2-3 2 3 1 12z',К:'M3 8h14v5a7 6 0 0 1-14 0zM17 9h2a3 3 0 0 1 0 6h-2M3 21h16M7 5V3m5 2V3',Г:'M2 4v16M2 16h20v4M2 12h20v4m-11-4V8h8q3 0 3 4M6 8a1 1 0 1 1 .1 0',Т:'M4 18V6q0-3 3-3h10q3 0 3 3v12zM4 12h16M7 18v3m10-3v3M8 15h.1m8 0h.1',loc:'M12 19a7 7 0 1 1 0-14 7 7 0 1 1 0 14M12 2v3m0 14v3M2 12h3m14 0h3M12 11v2',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',x:'M5 5l14 14m0-14L5 19',layers:'M2 8l10-5 10 5-10 5zM2 13l10 5 10-5M2 17l10 5 10-5'}
const ico=n=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyph[n]+'"/></svg>'
const colors={М:'#1767c4',А:'#aa4c89',П:'#df6640',О:'#068266',К:'#b45a16',Г:'#5845a9',Т:'#25556b'},cats={М:'Музеи',А:'Архитектура',О:'Прогулки',П:'Памятники',К:'Где поесть',Г:'Ночлег',Т:'Транспорт'}
const by=Object.fromEntries(geo.points.map(p=>[p.code,p])),priority='А2 М1 О1 М2 А6 М6 А4 М5 П4 А3 К1 Г2 Т1 П7 О3 А1'.split(' ')
by.А4.imgs=['monastery'];by.А4.link='https://commons.wikimedia.org/wiki/File:Корпус_нстоятельский.jpg';by.О1.imgs.push('fox');by.М5.name='«Навигация» на Большой Садовой';by.М6.name='Дом мецената'
const all=[...new Set([...priority,...Object.keys(by)])],txt={
М1:'Узнайте, как жители далёкой от океана Тотьмы снаряжали морские экспедиции. Найдите на карте путь Ивана Кускова к берегам Калифорнии. Экспозиция находится в Чкаловском переулке.',
М2:'Загляните в купеческую гостиную и рассмотрите предметы быта. Сравните обстановку комнат с фасадами домов, которые встретите по пути к Сухоне.',
М3:'Здесь можно познакомиться с северной иконописью. Перед подъёмом на колокольню уточните условия посещения в музее.',
М4:'Как хранят музейные коллекции? Чтобы заглянуть за кулисы музея, заранее уточните возможность экскурсии по фондам на территории монастыря.',
М5:'Семейная остановка в выставочном центре. Узнайте у сотрудников, какие игры и занятия подойдут детям в день поездки.',
М6:'В деревянном доме на улице Горького можно узнать о местных благотворителях. Перед визитом проверьте программу и договоритесь о времени.',
А2:'Посмотрите на вытянутый силуэт храма и фигурные украшения стен. Такие рельефные рамки называют картушами. В маршруте предусмотрен осмотр снаружи. Музей мореходов находится в другом здании.',
А1:'Остановитесь по дороге от Музея мореходов. Найдите на фасадах фигурные картуши и сравните их очертания с декором Входоиерусалимской церкви.',
А3:'На противоположном берегу протоки хорошо виден весь силуэт храма. Начните со смотровой точки у парка Ветеранов.',
А4:'Отдельная прогулка в стороне от центра. Осмотрите монастырский ансамбль, затем найдите Вознесенский собор. Вход в здания уточняйте на месте.',
А5:'Рассмотрите пропорции собора в ансамбле Спасо-Суморина монастыря. Для осмотра снаружи оставьте время на прогулку по территории.',
А6:'Купеческая усадьба на берегу Сухоны. Попасть внутрь можно по предварительной заявке. Если экскурсию не подтвердили, рассмотрите фасад и продолжите путь к скверу Рубцова.',
О1:'Пройдите вдоль реки до амфитеатра, отдохните у воды и поищите в Культурном квартале деревянную чёрную лисицу. Её фотография есть в галерее. Метка показывает набережную в целом.',
П4:'В центре города можно встретить лису с городского герба. У Сухоны есть ещё одна скульптура. Её снимок смотрите в карточке набережной.',
П1:'Вспомните о мореходах, с которыми познакомились в музее. Отсюда можно пройти к реке или сделать паузу в кофейне.',
Т1:'Заложите время на путь от остановки до гостиницы. До выезда сверьте обратный рейс и спросите в месте проживания, можно ли оставить вещи до заселения.',
П2:'Совместите остановку с прогулкой по скверу Рубцова. Выберите для чтения у реки одно стихотворение поэта.',
О12:'Выберите ракурс с отражением Троицкой церкви в воде. Затем можно продолжить путь к самому храму.'}
const plans=[['От мореходов к Сухоне','2–3 часа','seafarers','После музея найдите картуши на храме, пройдите через центр и завершите день у реки.'],['Купеческая Тотьма','2–3 часа','history','От купеческой гостиной до Дома мецената. Уточните время посещения последнего заранее.'],['Вдоль набережной','1–2 часа','river1','От семейного пространства до парусника. Оставьте время на отдых у воды.'],['За стенами монастыря','45–90 минут','monastery','Подъезд из центра считайте отдельно. Если хотите увидеть фонды, договоритесь с музеем.'],['Тотьма с детьми','3–4 часа','navdetail','Найдите лису, сделайте паузу на обед. С детьми лучше разделить музеи на два дня.'],['Троицкая церковь у воды','30–45 минут','', 'Короткая прогулка от парка к видовой точке и храму.']]
let saved=[],prefs=[0,0,1,0],tab=0,sel='',cat='',query='',rid=-1,hover='',slide=0,plain=false,user=null,expanded=false,compact=false
try{saved=JSON.parse(localStorage.totmaLikes||'[]').filter(i=>by[i]);let v=JSON.parse(localStorage.totmaPlan||'[]');if(v.length===4&&v.every(Number.isInteger))prefs=v}catch{}
const tabs=['Карта','Маршруты','Поездка','О городе'],symbols=['map','road','bag','info'],mobile=()=>innerWidth<=760
const img=id=>'assets/'+id+(['fox','totma'].includes(id)?'.png':'.jpg')
const ext=(url,t)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+t+'</a>',photo=(id,t,cl='')=>'<button class="pic '+cl+'" data-photo="'+id+'" aria-label="Увеличить фото"><img src="'+img(id)+'" alt="'+t+'"></button>'
function heads(){
$('nav').innerHTML=tabs.map((x,i)=>'<button data-tab="'+i+'" class="'+(tab===i?'on':'')+'">'+ico(symbols[i])+x+'</button>').join('')
$('#fav').innerHTML=ico('heart')+'<span>Избранное</span>'+(saved.length?'<b>'+saved.length+'</b>':'');$('#fav').classList.toggle('on',tab===4);$('#fav').ariaLabel='Избранное'
}
const msg=t=>{let e=$('#toast');e.textContent=t;e.className='up';clearTimeout(msg.t);msg.t=setTimeout(()=>e.className='',3600)}
const like=id=>'<button class="like '+(saved.includes(id)?'loved':'')+'" data-like="'+id+'" aria-label="'+(saved.includes(id)?'Убрать из избранного':'В избранное')+'" aria-pressed="'+saved.includes(id)+'">'+ico('heart')+'</button>'
function candidates(){return (tab===4?saved:rid>=0?geo.routes[rid].ids:all).filter(id=>(!cat||by[id].cat===cat)&&(!query||norm(by[id].name+' '+by[id].addr+' '+cats[by[id].cat]).includes(norm(query))))}
function norm(s){return s.trim().toLowerCase().replaceAll('ё','е').replace(/[«»"]/g,'')}
function row(id,i=-1){let p=by[id],first=p.imgs[0];return '<div class="row" data-row="'+id+'"><button class="spot" data-go="'+id+'">'+(i>=0?'<b class="num">'+(i+1)+'</b>':first?'<img loading="lazy" src="'+img(first)+'" alt="">':'<i style="color:'+colors[p.cat]+'">'+ico(p.cat)+'</i>')+'<span>'+p.name+'<small>'+(i>=0?(i===0?'Начало прогулки':geo.routes[rid].legs[i-1]+' м от предыдущей точки'):p.addr||cats[p.cat])+'</small></span></button>'+like(id)+'</div>'}
function fill(){let ids=candidates();$('#count').textContent=ids.length;$('#list').innerHTML=ids.map(id=>row(id)).join('')||'<p>Совпадений нет. Попробуйте другое название или снимите фильтр.</p><button class="action" data-tab="0">Все места</button>'}
const back=t=>'<button class="back" data-back>Закрыть · '+t+'</button>'
const km=r=>(r.legs.reduce((a,b)=>a+b,0)/1000).toFixed(2).replace('.',',')+' км'
function details(p){
let id=p.code,c=p.cat,inf=txt[id]||({К:'Посмотрите расположение относительно вашей прогулки. Уточните часы работы, меню и возможность заказа перед визитом.',Г:'Перед бронированием уточните время заезда, хранение багажа и доступность завтрака. Сравните путь до автовокзала и центра.',О:'Место для паузы на прогулке. Посмотрите, какие музеи и кафе находятся рядом.',П:'Остановка для знакомства с историей города. Осмотрите памятник и продолжите маршрут к ближайшему скверу.'})[c]
let near=all.filter(x=>x!==id).sort((a,b)=>Math.hypot(by[a].x-p.x,by[a].y-p.y)-Math.hypot(by[b].x-p.x,by[b].y-p.y)).slice(0,3)
return back(rid>=0?'К маршруту':tab===4?'Избранное':'К списку')+(p.imgs.length?photo(p.imgs[0],p.name,'large'):'')+'<div class="title"><h1>'+p.name+'</h1>'+like(id)+'</div><small>'+cats[c]+(p.addr?' · '+p.addr:'')+'</small><p>'+inf+'</p>'+(p.imgs.length>1?'<div class="thumbs">'+p.imgs.slice(1).map(x=>photo(x,x==='fox'?'Лисица у Сухоны':p.name)).join('')+'</div>':'')+'<div class="actions">'+ext('https://yandex.ru/maps/?rtext=~'+p.lat+','+p.lon+'&rtt=pd','Как дойти')+(p.link?ext(p.link,c==='К'||c==='Г'?'Карточка места':'Источник'):'')+(['М','А'].includes(c)?ext('https://totmamuz.ru/posetitelyu/','Запросить экскурсию'):'')+'</div><h2>Рядом</h2>'+near.map(x=>row(x)).join('')}
function render(keep=false){
heads();let top=panel.scrollTop
if(sel)panel.innerHTML=details(by[sel])
else if(tab===0){
panel.innerHTML='<div class="cover">'+photo('totma','Панорама зимней Тотьмы')+'<strong>Время открытий</strong></div><div class="search">'+ico('find')+'<input type="search" aria-label="Поиск мест" placeholder="Место, улица или кафе"></div><div class="chips">'+['',...Object.keys(cats)].map(c=>'<button class="'+(cat===c?'active':'')+'" data-cat="'+c+'">'+(c?ico(c)+cats[c]:'Все')+'</button>').join('')+'</div><h2>Места <em id="count"></em></h2><div id="list"></div>'
$('input').value=query;$('input').oninput=e=>{query=e.target.value;fill();fitList()};$('input').onfocus=()=>{if(mobile())sheet(2)};fill();let chip=$('.active');chip.parentNode.scrollLeft=Math.max(0,chip.offsetLeft-30)
}else if(tab===1){
let r=geo.routes[rid],a=plans[rid]
panel.innerHTML=rid<0?'<h1>Маршруты</h1><p>Пешком по Тотьме. Время включает остановки, дорогу до старта считайте отдельно.</p>'+plans.map(([n,t,f],i)=>'<button class="walk" data-route="'+i+'">'+(f?'<img src="'+img(f)+'" alt="">':'<i>'+ico('road')+'</i>')+'<span>'+n+'<small>'+km(geo.routes[i])+' · '+t+' · '+geo.routes[i].ids.length+' мест.</small></span></button>').join(''):'<button class="back" data-tab="1">Все маршруты</button>'+(a[2]?photo(a[2],a[0],'large'):'')+'<h1>'+a[0]+'</h1><b>'+km(r)+' · '+a[1]+'</b><p>'+a[3]+'</p>'+r.ids.map((id,i)=>row(id,i)).join('')+'<p class="fine">Примерный путь по сети улиц OpenStreetMap между ближайшими к объектам узлами. Входы, переходы и сезонную доступность проверяйте на месте.</p><button class="action" data-savewalk>Сохранить остановки</button>'
}else if(tab===2)panel.innerHTML=trip()
else if(tab===3)panel.innerHTML=about()
else panel.innerHTML='<h1>Избранное</h1>'+(saved.length?'<p>Места сохранены в этом браузере. На карте видны только выбранные точки.</p>'+saved.map(id=>row(id)).join('')+'<button class="action" data-export>Скачать список</button>':'<p>Нажмите сердечко рядом с местом, чтобы сохранить его здесь.</p><button class="action" data-tab="0">Выбрать места</button>')
panel.scrollTop=keep?top:0;marks()
}
const from=['Вологда · автобус или авто','Москва · поезд и автобус','Москва · автомобиль','Санкт-Петербург · поезд и автобус','Череповец · автомобиль'],who=['Самостоятельно или вдвоём','С детьми','В спокойном темпе','Увлекаюсь историей']
const select=(n,label,opts)=>'<label>'+label+'<select data-pref="'+n+'">'+opts.map((x,i)=>'<option value="'+i+'" '+(prefs[n]===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
const programs=[
[['Утро в музее, вечер у Сухоны',0,'10:00–13:00, затем обед. После 15:00 прогуляйтесь у воды.'],['Купеческие дома',1,'10:00–13:00. После обеда можно успеть к обратному автобусу, если позволяет расписание.'],['Семейные истории и набережная',2,'11:00–13:00. После обеда загляните в усадьбу по записи.'],['Монастырский ансамбль',3,'С 11:00. Предусмотрите отдельное время на дорогу из центра.'],['У Троицкой церкви',5,'10:30–11:30, затем свободное время до отъезда.']],
[['Мореходы и лиса',0,'С 10:30 посетите один музей. После обеда поищите городскую лису и отдохните у воды.'],['Игры и прогулка',2,'С 11:00 посетите «Навигацию». После отдыха пройдите часть пути до амфитеатра.'],['Соль и свободное время',5,'До обеда выезд в Варницы по записи. Если поездка не состоится, выберите короткую прогулку.'],['Купеческий быт',1,'С 11:00 зайдите в краеведческий музей. Выберите один из скверов для отдыха.'],['Короткая прогулка',5,'До обеда посмотрите на церковь от парка. Оставьте время на сборы.']],
[['Музей мореходов',0,'С 11:00 осмотрите экспозицию. Остальные остановки можно пропустить.'],['Виды у воды',5,'С 11:00 пройдите к смотровой точке. Перед выходом уточните состояние дорожек.'],['История города',1,'С 11:00 посетите первый музей. После обеда можно доехать до Дома мецената.'],['Берег Сухоны',2,'Днём пройдите короткий отрезок у амфитеатра.'],['День без спешки',3,'С 11:30 осмотрите монастырь снаружи, заранее договоритесь о транспорте.']],
[['Картуши и экспедиции',0,'10:00–13:00. Рассмотрите детали фасадов и узнайте о плаваниях тотьмичей.'],['Купечество',1,'10:00–13:00. Заранее свяжитесь с Домом мецената.'],['Монастырь и фонды',3,'С 11:00. Уточните дату экскурсии по хранилищам.'],['Дом у Сухоны',2,'С 10:30. Согласуйте визит в усадьбу Холодиловых.'],['Соль и храмы',5,'Утром выезд в Варницы, после обеда прогулка к Троицкой церкви.']]]
function region(i){
let pts=[[116,100],[192,225],[192,225],[46,75],[197,105]],t=[295,73],v=[238,101];pts[0]=v
return '<svg class="region" viewBox="0 0 360 265" aria-label="Схема пути в Тотьму">'+geo.reg.map(p=>'<polygon fill="#d3eadc" stroke="white" points="'+p.join(' ')+'"/>').join('')+'<polyline fill="none" stroke="#1465c7" stroke-width="3" stroke-dasharray="6 3" points="'+[pts[i],v,t].join(' ')+'"/>'+[t,v,pts[1],pts[3],pts[4]].map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+(!j?'#e3522e':'#184a71')+'"/><text x="'+(x+(j===4?-88:-24))+'" y="'+(y+(j===4?19:-9))+'">'+['Тотьма','Вологда','Москва','Петербург','Череповец'][j]+'</text>').join('')+'</svg><small>Схема направлений через Вологду · Natural Earth</small>'}
function trip(){
let [i,a,n,g]=prefs,d=n+1,total=d+(i===0?0:2),night=d-1+([2,4].includes(i)?2:0)
return '<h1>Паспорт поездки</h1>'+select(0,'Откуда и как едем',from)+select(1,'Формат поездки',who)+select(2,'Дней в Тотьме',['1 день','2 дня','3 дня','4 дня','5 дней'])+select(3,'Знакомство с городом',['Без гида','С местным гидом'])+'<div class="summary"><span>'+total+'<small>дней всего</small></span><span>'+d+'<small>в городе</small></span><span>'+night+'<small>ночей здесь</small></span></div><p>'+['Ориентир в одну сторону 3–4 часа. Расчёт с ранним выездом и поздним возвратом. Для полных дней добавьте день и ночь.','Две ночи в поезде. До Вологды около 7–9 часов, на пересадку 1,5–2 часа и ещё около 3 часов на автобусе. Первый день начните после приезда.','Выделите на дорогу по дню в каждую сторону. Ориентир 11–13 часов с перерывами. Учтены ночи перед первым и после последнего дня программы. Обратно выезжайте утром.','Две ночи в поезде, примерно по 11–12 часов. Добавьте на пересадку 1,5–2 часа и около 3 часов на автобус. При позднем прибытии нужен ещё один день.','Запланируйте два дня на дорогу с остановками. Обе граничные ночи проведите в Тотьме. Если прилетаете в Череповец, проверьте время прилёта и пересадки.'][i]+'</p>'+(i===0&&d===1?'<p>При поездке одним днём ограничьтесь одним музеем и короткой прогулкой после обеда.</p>':'')+'<p class="fine">Примерный план, не расписание. Время начала сдвигайте под рейсы и часы работы. '+ext('https://rasp.yandex.ru/','Сверить рейсы')+'</p>'+(g?'<p>Запросите у музейного объединения экскурсию в первый день. Сообщите дату, число гостей и место встречи. Подтверждение придёт от организатора.</p>'+ext('https://totmamuz.ru/posetitelyu/','Контакты для заказа экскурсии'):'<p>Открывайте остановки на карте по порядку. Для усадьбы и отдельных программ запись нужна и без гида.</p>')+'<section id="days">'+programs[a].slice(0,d).map(([name,j,s],k)=>'<article><small>День '+(1+k)+'</small><b>'+name+'</b><p>'+s+'</p><button class="inline" data-route="'+j+'">Открыть прогулку</button></article>').join('')+'</section><button class="action" data-export>Скачать план</button><h2>Как добраться</h2>'+region(i)+'<h2>Варницы</h2>'+photo('salt','Солеварение','large')+'<p>Музей соли находится за пределами центра. Согласуйте посещение и транспорт отдельно. '+ext('https://totmamuz.ru/saltmuseum/','Музей соли')+'</p><p>В дождь замените прогулку выставкой. До выезда проверьте часы работы и наличие мест в гостинице.</p>'+['К','Г','Т'].map(x=>'<button class="shortcut" data-filter="'+x+'">'+cats[x]+'</button>').join('')}
function about(){return '<h1>Тотьма на Сухоне</h1>'+photo('totma','Зимняя Тотьма','large')+'<p>Здесь можно начать день с истории тихоокеанских экспедиций, найти на стенах храмов картуши, а к вечеру выйти на высокий берег Сухоны.</p><div class="crest">'+foxEmblem.button()+'<div><b>Лиса из Тотьмы</b><small>Нажмите на лису, чтобы она легла или проснулась.</small></div></div><p>Чёрная лисица на гербе Тотьмы напоминает о пушном промысле и торговле. Для эмблемы путеводителя мы взяли силуэт лисицы прямо с герба. У Сухоны можно увидеть её деревянную двойницу.</p>'+photo('fox','Чёрная лисица у Сухоны','portrait')+'<p>'+ext('https://totma.ru/2017/08/10/ckulptura-chernoy-lisy.html','История скульптуры')+'</p><button class="action" data-go="О1">Набережная на карте</button><h2>Соль и мореходы</h2><p>За историей добычи соли отправляйтесь в Варницы. А в городе зайдите в Музей мореходов, чтобы узнать об Иване Кускове и Русской Америке.</p>'+row('М1')+'<h2>События</h2><p>Выберите дату до заказа билетов. '+ext('https://tourism-totma.ru/','Афиша и новости турцентра')+'</p><h2>Источники и фотографии</h2><p class="fine">Учебный путеводитель «Тотьма. Время открытий». Сценарии поездок разработаны для проекта. Указаны ориентиры, без гарантии доступа или бронирования. Картографические данные за декабрь 2026 года.</p>'+[ext('https://www.openstreetmap.org/copyright','© Участники OpenStreetMap · ODbL'),ext('https://www.naturalearthdata.com/','Natural Earth · границы регионов'),ext('https://travel-vologda.ru/napravleniya/totma/','Туристический портал Вологодской области'),ext('https://totmamuz.ru/','Тотемское музейное объединение · музеи и храм'),ext('https://dr-urban.ru/gallery/?city=Тотьма','Проект Россия / Dr.Urban · набережная'),ext(by.А4.link,'JIOPKA · монастырь, 2019')+' · '+ext('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')].join('<br>')+'<p class="fine">Зимняя панорама и снимок лисицы из материалов проекта. Здания на карте показаны с условной высотой. Избранное хранится в браузере.</p>'}
function sheet(k){expanded=k===2;compact=k===0;aside.className=expanded?'full':compact?'mini':'';$('#handle').setAttribute('aria-expanded',String(expanded))}
function change(i){$("#toast").className="";tab=i;rid=-1;sel=cat=query='';sheet(i===0?1:2);render();home()}
function show(id){hover="";sel=id;sheet(1);render();let p=by[id];fly(p.x,p.y,Math.max(1.05,Z))}
function choose(i){hover="";tab=1;sel=query=cat='';rid=i;sheet(1);render();fitList()}
function save(){try{localStorage.totmaLikes=JSON.stringify(saved);localStorage.totmaPlan=JSON.stringify(prefs)}catch{msg('Сохранение недоступно. Скачайте список.')}}
let W,H,X=0,Y=135,Z=.6,cx,cy,frame,cache={},buttons={},DPR,anim=0
function size(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio,2);canvas.width=W*DPR;canvas.height=H*DPR;cx=mobile()?W/2-13:(W+aside.offsetWidth)/2;cy=mobile()?H*.365:H*.535;home(true)}
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b)),sx=x=>cx+(x-X)*Z,sy=y=>cy+(y-Y)*Z
function home(now=false){if(rid>=0&&!sel||tab===4&&saved.length&&!sel||cat||query)return fitList();let p=by[sel];fly(p?p.x:0,p?p.y:165,p?1:mobile()?Math.min(W/1180,H/1750):Math.min((W-aside.offsetWidth-65)/1700,H/1390),now)}
function fitList(){
let a=candidates().map(id=>by[id]);if(!a.length)return
let xx=a.map(p=>p.x),yy=a.map(p=>p.y),l=Math.min(...xx),r=Math.max(...xx),t=Math.min(...yy),b=Math.max(...yy)
if(tab===0&&!cat&&!query)return home()
fly((l+r)/2,(t+b)/2,Math.min(1.25,(mobile()?W-112:W-aside.offsetWidth-185)/Math.max(1,r-l),(mobile()?H*.39:H-290)/Math.max(1,b-t)))}
function fly(x,y,z,instant=false){cancelAnimationFrame(anim);let a=X,b=Y,c=Z,start=performance.now();z=clamp(z,.12,4);let step=t=>{let k=instant||matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.pow(1-Math.min(1,(t-start)/390),3);X=a+(x-a)*k;Y=b+(y-b)*k;Z=c+(z-c)*k;draw();if(k<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function path(g){let p=new Path2D();for(let pts of g){for(let i=0;i<pts.length;i++)i?p.lineTo(...pts[i]):p.moveTo(...pts[i])}return p}
for(let [n,g]of Object.entries(geo.layers))cache[n]=path(g)
function layer(n,f,w=0){let p=cache[n];if(!p)return;if(w){ctx.lineWidth=w;ctx.strokeStyle=f;ctx.stroke(p)}else{ctx.fillStyle=f;ctx.fill(p)}}
function draw(){
let c=ctx;c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#e3f0d9';c.fillRect(0,0,W,H);c.save();c.translate(sx(0),sy(0));c.scale(Z,Z);c.lineJoin=c.lineCap='round'
layer('block','#f6f2e7');layer('wood','#a3d8ae');layer('park','#abdcb6');layer('river','#82c9ed');layer('river','#61b7db',2);layer('island','#a7dbad');layer('stream','#87c9de',6)
if(!plain){layer('walls','#cfc6ba');layer('build','#e2dacf');layer('build','#cfc5b9',.7)}
layer('road','#dfd8cc',17);layer('side','#fff',7);layer('road','#fff',14);layer('trail','#fff',3)
if(rid>=0){let p=path([geo.routes[rid].path]);c.lineWidth=9/Z;c.strokeStyle='#fff';c.stroke(p);c.lineWidth=5/Z;c.strokeStyle='#1261cf';c.stroke(p)}
c.restore()
let occupied=[];for(let [id,e] of Object.entries(buttons)){
 let p=by[id],x=sx(p.x),y=sy(p.y),hit=occupied.some(([a,b])=>Math.hypot(a-x,b-y)<(mobile()?38:41)),hot=id===sel||hover===id,focus=hot||rid>=0||tab===4
 e.style.transform='translate3d('+x+'px,'+y+'px,0)';e.classList.toggle('dot',hit&&!focus);e.classList.toggle('lit',hot);e.classList.toggle('picked',id===sel);e.classList.toggle('stoplabel',rid===0&&!mobile()&&!plain&&!sel&&Z>.55&&W>1030)
 if(!hit||focus)occupied.push([x,y]);e.classList.toggle('labeled',!hit&&!plain&&((Z>.48&&['А2','М2','О1','М6','А3','А4','А6'].includes(id))||Z>1.5||id==='М2'||id==='О1')&&rid<0&&!sel)
}
let labels=[];c.textAlign='center';c.lineJoin='round'
function label(s,x,y,ang,river=false){c.save();c.translate(x,y);c.rotate(ang);c.font=river?'italic bold 16px Georgia':'12px Arial';c.fillStyle=river?'#24779b':'#75848a';c.lineWidth=3;c.strokeStyle=river?'#a1daf1':'#fff';c.strokeText(s,0,0);c.fillText(s,0,0);c.restore()}
if(!plain)for(let [name,[len,u,v,a]] of Object.entries(geo.names).sort((a,b)=>b[1][0]-a[1][0])){
 let x=sx(u),y=sy(v);if(len*Z<150||labels.some(([l,t])=>Math.hypot(l-x,t-y)<135)||occupied.some(([l,t])=>Math.hypot(l-x,t-y)<70))continue;labels.push([x,y]);label(name,x,y,a*Math.PI/180)}
label('р. Сухона',sx(150),sy(679),-.12,true)
if(user){c.beginPath();c.arc(sx(user[0]),sy(user[1]),9,0,Math.PI*2);c.fillStyle='#006fea';c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke()}
let m=[20,50,100,200,500,1000].find(n=>n*Z>=50)||1000;$('#scale').style.width=m*Z+'px';$('#scale').textContent=m+' м'
}
function marks(){
buttons={};let ids=candidates();if(sel&&!ids.includes(sel)){ids=[sel,...ids];if(rid>=0){rid=-1;tab=0;heads()}}
pins.replaceChildren();ids.forEach((id,i)=>{let p=by[id],e=document.createElement('button');e.dataset.go=id;e.ariaLabel=p.name;e.className='pin';e.style.setProperty('--pin',colors[p.cat]);e.style.zIndex=100-i
e.innerHTML='<i>'+(rid>=0?'<b>'+(i+1)+'</b>':ico(p.cat))+'</i><span>'+(rid===0&&p.imgs[0]?'<img src="'+img(p.imgs[0])+'" alt="">':'')+p.name+'</span>';buttons[id]=e;pins.append(e)});draw()}
const gestures=new Map()
function measure(){let [a,b]=[...gestures.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,1]}
map.onpointerdown=e=>{if(e.target.closest('button'))return;cancelAnimationFrame(anim);map.setPointerCapture(e.pointerId);gestures.set(e.pointerId,[e.clientX,e.clientY])}
function shift(old,n,z){let a=clamp(z,.12,4);X=clamp(X+(old[0]-cx)/Z-(n[0]-cx)/a,-1800,1500);Y=clamp(Y+(old[1]-cy)/Z-(n[1]-cy)/a,-1200,1000);Z=a;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
map.onpointermove=e=>{if(!gestures.has(e.pointerId))return;let a=measure();gestures.set(e.pointerId,[e.clientX,e.clientY]);let b=measure();shift(a,b,Z*b[2]/(a[2]||1))}
map.onpointerup=map.onpointercancel=map.onlostpointercapture=e=>gestures.delete(e.pointerId)
map.onwheel=e=>{e.preventDefault();cancelAnimationFrame(anim);let p=[e.clientX,e.clientY];shift(p,p,Z*Math.exp(-e.deltaY*.0018))};map.ondblclick=e=>{if(!e.target.closest('button'))fly(X+(e.clientX-cx)/Z,Y+(e.clientY-cy)/Z,Z*1.6)}
map.onkeydown=e=>{let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();fly(X+d[0]*110/Z,Y+d[1]*110/Z,Z)}}
$('#controls').innerHTML=['plus','minus','fit','layers','loc'].map((k,i)=>'<button data-ctrl="'+k+'" title="'+['Приблизить','Отдалить','Общий вид','Упростить карту','Где я'][i]+'">'+ico(k)+'</button>').join('')
function locate(){if(!navigator.geolocation)return msg('Геолокация недоступна');navigator.geolocation.getCurrentPosition(({coords:c})=>{let x=(c.longitude-42.759)*55700,y=(59.974-c.latitude)*111320;if(Math.abs(x)>1900||Math.abs(y)>1300)return msg('Вы за пределами карты центра Тотьмы');user=[x,y];fly(x,y,1.3)},()=>msg('Не удалось получить координаты. Проверьте доступ к геолокации.'),{timeout:8000})}
function closeDetail(){hover="";sel='';render();home()}
document.onclick=e=>{
let b=e.target.closest('button');if(!b)return;let d=b.dataset
if('tab'in d)change(+d.tab)
if('filter'in d){change(0);cat=d.filter;render();fitList()}
if('go'in d)show(d.go)
if('back'in d)closeDetail()
if('route'in d)choose(+d.route)
if('cat'in d){cat=d.cat;render(true);fitList();if(mobile())sheet(1)}
if('like'in d){let id=d.like;saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];save();heads();if(tab===4&&!sel){render(true);home()}else b.outerHTML=like(id);msg(saved.includes(id)?'Добавлено в избранное':'Удалено из избранного')}
if('savewalk'in d){saved=[...new Set([...saved,...geo.routes[rid].ids])];save();render(true);msg('Остановки в избранном')}
if('export'in d){let a=document.createElement('a'),t=tab===4?saved.map(id=>by[id].name+' '+by[id].addr+'\nhttps://www.openstreetmap.org/?mlat='+by[id].lat+'&mlon='+by[id].lon).join('\n\n'):[from[prefs[0]],who[prefs[1]],prefs[3]?'С гидом · https://totmamuz.ru/posetitelyu/':'Самостоятельно',panel.innerText.split('Знакомство с городом').pop().split('С местным гидом').pop().split('Скачать план')[0],...programs[prefs[1]].slice(0,prefs[2]+1).map(([name,j],i)=>'День '+(i+1)+'. '+name+'\n'+geo.routes[j].ids.map(id=>by[id].name).join(' → '))].join('\n');a.href=URL.createObjectURL(new Blob(['\ufeffТотьма · Время открытий\n',t],{type:'text/plain;charset=utf-8'}));a.download='Тотьма.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
if('photo'in d){let id=d.photo;$('#viewer').innerHTML='<img src="'+img(id)+'" alt=""><p>'+b.querySelector('img').alt+' · '+(['fox','totma'].includes(id)?'Материалы проекта':id==='monastery'?'JIOPKA · CC BY-SA 4.0':id.startsWith('river')?'Проект Россия / Dr.Urban':'Тотемское музейное объединение')+'</p>';$('dialog').showModal()}
if(b.id==='handle')sheet(expanded?1:compact?1:2)
if(b.id==='close')$('dialog').close()
if(d.ctrl==='plus'||d.ctrl==='minus')fly(X,Y,Z*(d.ctrl==='plus'?1.5:1/1.5))
if(d.ctrl==='fit'){if(sel)closeDetail();else home()}
if(d.ctrl==='layers'){plain=!plain;b.classList.toggle('on',plain);draw();msg(plain?'Упрощённая карта':'Подробная карта')}
if(d.ctrl==='loc')locate()
}
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()}
panel.onchange=e=>{if(!e.target.matches("select"))return;let j=+e.target.dataset.pref;prefs[j]=+e.target.value;if(j===1)prefs[2]=[1,2,3,2][prefs[1]];save();render(true)}
document.onmouseover=e=>{let t=e.target.closest('[data-row],.pin'),h=t?.dataset.row||t?.dataset.go||'';if(hover!==h){hover=h;document.querySelectorAll('.row').forEach(r=>r.classList.toggle('over',r.dataset.row===h));draw()}}
document.onkeydown=e=>{if(e.key==='Escape'&&!$('dialog').open){if(sel)closeDetail();else if(rid>=0)change(1);else change(0)}}
let dragY=0
$('#handle').ontouchstart=e=>dragY=e.touches[0].clientY
$('#handle').ontouchend=e=>{let dy=e.changedTouches[0].clientY-dragY;if(Math.abs(dy)>18){e.preventDefault();sheet(dy>0?(expanded?1:0):2)}}
window.onresize=size;size();render();sheet(1)
const intro=document.createElement('button');intro.id='intro';intro.innerHTML='<img src="assets/totma.png" alt="Зимняя Тотьма с высоты"><section><strong>Время открытий</strong><small>От мореходов к Сухоне · 5 остановок · 2–3 часа</small><span>'+ico('road')+'Открыть маршрут</span></section>';document.body.appendChild(intro)
$('.brand-group').insertAdjacentHTML('afterbegin',foxEmblem.button('fox-header'))
const badge=document.createElement('div');badge.className='fox-welcome';badge.innerHTML=foxEmblem.button()+'<span>Вологодская область</span>';document.body.appendChild(badge)
const rest=[...document.querySelectorAll('header,aside,main,#controls,#credit')];rest.forEach(e=>e.inert=true)
intro.onclick=()=>{badge.classList.add('gone');setTimeout(()=>badge.remove(),650);rest.forEach(e=>e.inert=false);choose(0);intro.classList.add('gone');setTimeout(()=>{intro.remove();map.focus({preventScroll:true})},650)}
