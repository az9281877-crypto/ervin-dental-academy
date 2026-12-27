'use strict';
const A=academy, M=courseModel(A), $=q=>document.querySelector(q);
const app=$('#app'), modal=$('#modal');
const storageKey='et.academy.preview.v2';
let state=M.clean(), persistent=true;
try {state=M.clean(JSON.parse(localStorage.getItem(storageKey)))} catch {persistent=false}
const pad=i=>String(i+1).padStart(2,'0');
const plurals=new Intl.PluralRules('ru');
const months=p=>{
  const n=A.plans[p].months;
  return n+' '+({one:'месяц',few:'месяца',many:'месяцев'}[plurals.select(n)]||'месяца');
};
const paths={
  grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  door:'M12 3H20V21H12M3 12H15M10 7L15 12L10 17',
  focus:'M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8',

  arrow:'M3 12H21M14 5L21 12L14 19',back:'M21 12H3M10 5L3 12L10 19',
  down:'M12 3V21M5 14L12 21L19 14', diagonal:'M5 19L19 5M6 5H19V18',
  plus:'M4 12H20M12 4V20',minus:'M4 12H20',close:'M5 5L19 19M19 5L5 19',
  expand:'M3 10V3H10M14 3H21V10M21 14V21H14M10 21H3V14',
  menu:'M2 8H22M7 16H22',check:'M3 12L9 18L21 5',
  lock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0V10M12 14V17',
  clock:'M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20M12 6V12L16 14',
  film:'M2 4H22V20H2ZM2 8H22M7 4L10 8M14 4L17 8',
  list:'M3 5H6M10 5H21M3 12H6M10 12H21M3 19H6M10 19H21',
  msg:'M3 4H21V17H10L5 21V17H3ZM7 9H17M7 12H13',
  play:'M6 3L21 12L6 21Z'
};
const icon=(name='arrow')=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const round=(act,title,name)=>`<button class="round" data-act="${act}" aria-label="${title}">${icon(name)}</button>`;
const brand=()=>`<a href="#home" class="brand"><img width="52" height="48" src="assets/et.svg" alt=""><span>${A.author}<small>${A.brand}</small></span></a>`;
const nav=[['author','Об авторе'],['portfolio','Портфолио'],['program','Программа'],['plans','Тарифы']];
const links=()=>nav.map(([key,title])=>`<a href="#${key}">${title}</a>`).join('');
const header=(home=false)=>`<header class="ink ${home?'landing':''}"><div class="wrap bar">${brand()}${home?`
  <nav aria-label="Разделы">${links()}</nav>
  <a class="account" href="#cabinet" aria-label="Личный кабинет">${icon('door')}<span>Личный кабинет</span></a>
  <button class="hamburger" data-act="menu" aria-label="Открыть меню" aria-haspopup="dialog">${icon('menu')}</button>`:`<a class="textlink" href="#home">${icon('back')} На главную</a>`}</div></header>`;
const kicker=t=>`<div class="label">${t}</div>`;
const cta=(href,text,cls='')=>`<a class="btn ${cls}" href="#${href}">${text} ${icon()}</a>`;
const action=(act,text,cls='')=>`<button class="btn ${cls}" data-act="${act}">${text} ${icon()}</button>`;
const photoSet=new Set(window.availablePhotos);
const artCache=[];
function art(i){
  if(artCache[i])return artCache[i];
  const lines=Array.from({length:110},(_,n)=>{
    const t=n/109, s=Math.sin(t*Math.PI);
    return `<path opacity="${.32+.67*s}" d="M${94+172*t} ${293+108*t}
    C${72-20*s} ${103+95*t} ${219-104*t} ${25+200*t} ${375+116*s} ${123+165*t-125*s}
    S${685-60*t} ${144+260*t} ${681-102*t} ${285+100*t}
    C${645-30*t} ${475-105*t} ${465-100*s} ${408+210*s} ${363-80*t} ${430-28*t}
    S${148+94*t} ${451+65*t} ${94+172*t} ${293+108*t}Z"/>`;
  }).join('').replace(/\.([0-9]{2})[0-9]+/g,'.$1');
  return artCache[i]=`<svg class="art art${i}" aria-hidden="true" viewBox="0 0 770 570" fill="none"><g stroke="currentColor" stroke-width="1.05" transform="rotate(${[24,-52,-18,65][i]} 385 285)">${lines}</g></svg>`;
}
const fallback=i=>`<div class="study">${art(i)}<span>Этюд &nbsp; / &nbsp; ${pad(i)}</span></div>`;
function picture(i,priority=false) {
  return `<div class="picture">${photoSet.has(i+1)?`<img src="assets/work-${pad(i)}.webp" alt="${A.works[i]} — съёмный протез, работа Эрвина Тохтарова" loading="${priority?'eager':'lazy'}" decoding="async" draggable="false">`:fallback(i)}</div>`;
}
document.addEventListener('error',e=>{
  const img=e.target;
  if(img instanceof HTMLImageElement && img.closest('.picture')){
    const i=Number(img.src.match(/work-(\d+)/)?.[1])-1;
    if(A.works[i]){photoSet.delete(i+1);img.parentElement.innerHTML=fallback(i)}
  }
},true);
let selected=0,detail=0,lead=0,chosen=state.plan??0;
const sequence=[2,0,1,3];

function heroPhoto(){
  const i=sequence[lead];
  return `<button class="hero-shot frame-${i}" data-act="view-${i}" aria-label="Открыть изображение ${i+1}">${picture(i,true)}
    <span class="look">${icon('plus')}</span></button>`;
}
function hero(){
  const [first,second,...last]=A.title.split(' ');
  return `<section class="ink hero" aria-label="Авторский курс">
    <div id="hero-photo">${heroPhoto()}</div>
    <div class="wrap hero-grid">
      <h1 class="intro"><span>${first}</span> <span>${second}</span> <em>${last.join(' ')}</em></h1>
      <div class="herocopy">
        <p>${A.intro}</p>
        <div class="actions">${cta('plans','Выбрать тариф')}<a class="textlink" href="#portfolio">${icon('grid')}Смотреть работы</a></div>
      </div>
      <div class="hero-foot">
        <a href="#author" class="scroll-link">${icon('down')}<span>Об авторе</span></a>
        <div class="hero-controls" role="group" aria-label="Ракурсы в обложке">
          <span class="counter" aria-live="polite">${pad(lead)}</span>
          <div class="ticks" aria-hidden="true">${sequence.map((_,n)=>`<i class="${lead===n?'lit':''}"></i>`).join('')}</div>
          <span>04</span>
          ${round('leadprev','Предыдущий кадр','back')}${round('leadnext','Следующий кадр','arrow')}
        </div>
      </div>
    </div>
  </section>`;
}
function advanceHero(delta){
  lead=(lead+sequence.length+delta)%sequence.length;
  $('#hero-photo').innerHTML=heroPhoto();
  $('.hero-controls .counter').textContent=pad(lead);
  document.querySelectorAll('.ticks i').forEach((el,i)=>el.classList.toggle('lit',i===lead));
}
function gallery(){
  const {ratio,crop,points}=A.frames[selected], has=photoSet.has(selected+1);
  // One coordinate system for the markers and the focal point, including portrait crops.
  const markers=has?points.map(([x,y],i)=>`<button style="left:${x}%;top:${y}%" data-act="detail-${i+1}" class="pin" aria-label="Увеличить — ${A.detailNames[i+1]}">${icon('plus')}</button>`).join(''):'';
  return `<div class="feature" style="--image-ratio:${ratio};--crop:${crop}" data-detail="0">
      <div class="lens">
        <button class="inspect" data-act="view-${selected}" aria-label="Рассмотреть изображение ${selected+1}">${picture(selected,true)}</button>
        <div class="pins">${markers}</div>
      </div>
      ${round('view-'+selected,'На весь экран','expand')}
      <button class="unzoom" data-act="detail-0" hidden>${icon('minus')} Общий вид</button>
    </div>
    <div class="gallerybar">
      <div class="row"><div class="folio" aria-live="polite">Кадр ${pad(selected)} <b>/ 04</b></div>
      <div class="controls">${round('prev','Предыдущее изображение','back')}${round('next','Следующее изображение','arrow')}</div></div>
      <div class="thumbs">${A.works.map((x,i)=>`<button class="shot-${i}" data-act="select-${i}" aria-label="${x}, кадр ${i+1}" aria-pressed="${selected===i}">${picture(i)}</button>`).join('')}</div>
      ${has?`<div class="magnify" aria-label="Фрагменты снимка" role="group">${A.detailNames.map((name,i)=>`<button data-act="detail-${i}" aria-pressed="${!i}">${icon(i?'focus':'expand')}<span>${name}</span>${icon('arrow')}</button>`).join('')}</div>`:''}
    </div>`;
}
function showDetail(n,source){
  detail=n;
  const {points}=A.frames[selected], [x,y]=points[n-1]??[50,50];
  const frame=$('.feature'),lens=$('.lens'), scale=n?2.16:1;
  const pan=(size,container,value)=>{
    const limit=Math.max(0,(size*scale-container)/2);
    return Math.max(-limit,Math.min(limit,(.5-value/100)*size*scale));
  };
  if(!frame||!lens)return;
  frame.dataset.detail=n;
  lens.style.transform=`translate3d(${pan(lens.offsetWidth,frame.clientWidth,x)}px,${pan(lens.offsetHeight,frame.clientHeight,y)}px,0) scale(${scale})`;
  $('.pins').inert=!!n;
  $('.unzoom').hidden=!n;
  document.querySelectorAll('.magnify button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)));
  if(source?.closest('.pins')&&document.activeElement?.matches(':focus-visible'))$('.unzoom').focus({preventScroll:true});
  if(source?.closest('.unzoom')&&document.activeElement?.matches(':focus-visible'))$('.inspect').focus({preventScroll:true});
}
function accordion(list,program=false) {
  return list.map(([title,desc],i)=>`<details><summary>${program?`<small>${pad(i)}</small>`:''}<span>${title}</span>${icon('plus')}</summary><div><p>${desc}</p>${program?`<small>Доступно с тарифа «${A.plans[A.lessons[i].min].name}»</small>`:''}</div></details>`).join('');
}
const features=i=>`<ul class="features">${A.plans[i].features.map(t=>`<li>${icon('check')}${t}</li>`).join('')}</ul>`;
function planBody(i){
  const p=A.plans[i],active=i===state.plan, upgrade=state.plan!==null&&state.plan<i;
  return `<div class="plan-content">
    <h3 class="plan-name">${p.name}</h3>
    <div class="row"><strong class="quantity">${M.open(i).length} <span>из ${A.lessons.length} тем</span></strong>
      <span class="duration">${icon('clock')} ${months(i)}</span></div>
    ${features(i)}
    <div class="plan-buy"><strong>${M.price(i,upgrade?state.plan:null)}</strong>
    ${active?cta('cabinet','Открыть кабинет','dark'):cta('checkout/'+i,upgrade?'Повысить тариф':'Выбрать тариф','dark')}</div>
  </div>`;
}
function plans(){
  chosen=state.plan??chosen;
  return `<section class="ink block" id="plans"><div class="wrap">
    <div class="splithead"><h2>Выберите <em>тариф</em></h2>
      <button class="textlink" data-act="compare">${icon('list')} Сравнить тарифы</button>
    </div>
    <p class="muted">Один курс с тремя уровнями доступа. ${A.terms}</p>
    <div class="tiers">
      <div class="choices" role="group" aria-label="Уровень доступа">${A.plans.map((p,i)=>`
        <button data-act="plan-${i}" aria-pressed="${chosen===i}" aria-controls="selection">
          <span class="radio"></span><span class="offer">${p.name}<span>${state.plan===i?'Ваш тариф · ':''}${p.summary}</span></span>
          <span class="plan-total">${M.open(i).length} из ${A.lessons.length}</span>
        </button>`).join('')}</div>
      <article class="paper tier" id="selection" aria-live="polite" aria-label="${A.plans[chosen].name}">${planBody(chosen)}</article>
    </div></div></section>`;
}
function selectPlan(i){
  chosen=i;
  document.querySelectorAll('.choices button').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  $('#selection').setAttribute('aria-label',A.plans[i].name);
  $('#selection').innerHTML=planBody(i);
}
function home(){
  lead=0;detail=0;
  return `${header(true)}<main id="main">
    ${hero()}
    <section class="paper block" id="author"><div class="wrap author">
      <div class="identity"><h2>Эрвин <em>Тохтаров</em></h2>
        <p>${A.bio}</p>
        <a class="textlink" href="#program">К программе курса ${icon('down')}</a>
      </div>
      <figure class="author-work">
        <button data-act="view-1" aria-label="Рассмотреть крупный план">${picture(1)}<span class="round">${icon('expand')}</span></button>
        <figcaption>Съёмный протез <span>Работа Эрвина Тохтарова</span></figcaption>
      </figure>
      <blockquote>«${A.quote}»</blockquote>
    </div></section>
    <section class="ink block" id="portfolio"><div class="wrap">
      <div class="splithead"><h2>Мастерство <em>в деталях</em></h2>
        <p>${photoSet.size===4?'Выберите точку на снимке, чтобы рассмотреть деталь крупнее.':'На месте недостающих фотографий показаны графические этюды.'}</p>
      </div>
      <div id="gallery">${gallery()}</div>
    </div></section>
    <section class="paper block" id="program"><div class="wrap">
      <h2>Что вы изучите <em>на курсе</em></h2>
      <div class="columns">
        <div class="course">
          <p>${A.audience}</p>
          <div class="cover">${picture(3)}${photoSet.size===4?`<button data-act="slideshow"><span class="round">${icon('play')}</span> Фотопрезентация <span>12 с</span></button>`:''}</div>
          <p class="format">${A.format}</p>
        </div>
        <div class="syllabus">
          <div class="accordion">${accordion(A.lessons.map(l=>[l.name,l.info]),true)}</div>
          ${cta('plans','Выбрать тариф','dark')}
        </div>
      </div></div></section>
    ${plans()}
    <section class="paper block" id="faq"><div class="wrap columns"><h2>Частые <em>вопросы</em></h2><div class="accordion faq">${accordion(A.faq)}</div></div></section>
    </main>
    <footer class="ink"><div class="wrap"><div class="bar">${brand()}<nav aria-label="Подвал">${links()}<a href="#faq">Вопросы</a></nav><a href="#home" class="round" aria-label="Наверх">${icon('down')}</a></div>
    <div class="legal"><span>Эрвин Тохтаров · Зубной техник · Крым</span><a rel="noopener noreferrer" target="_blank" href="https://azamstudio.ru/">Разработка — AZAM Digital Studio</a></div></div></footer>`;
}
function checkout(p) {
  const prior=state.plan, upgrade=prior!==null && p>prior;
  return `${header()}<main id="main" class="ink inner"><div class="wrap">
    <a class="textlink" href="#plans">${icon('back')} Все тарифы</a>
    <div class="checkout"><div>${kicker(upgrade?'Повышение тарифа':'Оформление обучения')}
    <h1>${A.course}</h1><p>${A.author} &nbsp; / &nbsp; ${A.brand}</p>
    <div class="summary-art">${picture(3,true)}</div></div>
    <article class="paper tier"><small>Тариф ${pad(p)}</small><h2>${A.plans[p].name}</h2>
    <div class="duration">${icon('clock')} ${months(p)} · ${M.open(p).length} из ${A.lessons.length} тем</div>${features(p)}
    <strong>${M.price(p,upgrade?prior:null)}</strong>
    <p>${A.terms}</p>${p<prior?'<p>Сохранятся отметки только по доступным темам.</p>':''}
    <p class="notice">Предварительный просмотр. Оплата не производится</p>
    ${action('confirm-'+p,upgrade?'Подтвердить переход':'Подтвердить оформление','dark')}</article>
    </div></div></main>`;
}
const planLink=()=>`<a href="#plans" class="textlink">Изменить тариф ${icon('diagonal')}</a>`;
function lessons(active=state.current){
  return `<div class="module-list"><h2>Содержание курса</h2>${A.lessons.map(({name,min},i)=>{
    const locked=state.plan<min, done=state.done.includes(i);
    return `<a href="#${locked?'checkout/'+min:'lesson/'+i}" class="module ${locked?'locked':''} ${active===i?'current':''}" ${active===i?'aria-current="true"':''}>
    <span class="number">${done?icon('check'):pad(i)}</span><span>${name}
    <small>${locked?'С тарифа «'+A.plans[min].name+'»':done?'Завершён':active===i?'Текущий урок':'Доступен'}</small></span>${icon(locked?'lock':'arrow')}</a>`;
  }).join('')}</div>`;
}
function dashboard(){
  const p=state.plan, percent=M.progress(state), next=M.resume(state);
  return `<div class="overview ink"><div><h1>${A.course}</h1><p>${A.plans[p].name} · ${months(p)} доступа <span>(предварительно)</span></p></div>
  <div class="progress"><div class="row"><span>Завершено ${state.done.length} из ${M.open(p).length}</span><strong>${percent}%</strong></div><div class="track"><div style="transform:scaleX(${percent/100})"></div></div>
  <p>Урок ${pad(next)} · ${A.lessons[next].name}</p>
  ${cta('lesson/'+next,percent===100?'Повторить урок':'Продолжить обучение')}</div></div>
  <div class="studygrid">${lessons(next)}<aside><h3>Ваш тариф</h3><h4>${A.plans[p].name}</h4>${features(p)}${planLink()}
  <hr><h3>Обратная связь</h3><p>${p>=A.feedbackFrom?'Подготовьте вопрос по доступному уроку.':'Вопросы преподавателю предлагаются с тарифа «'+A.plans[A.feedbackFrom].name+'».'}</p>${feedbackLink()}</aside></div>`;
}
function feedbackLink(){
  return state.plan>=A.feedbackFrom?action('feedback','Задать вопрос','dark'):cta('checkout/'+A.feedbackFrom,'Расширить доступ','dark');
}
function lesson(i){
  const ids=M.open(state.plan), pos=ids.indexOf(i), done=state.done.includes(i);
  return `<div class="studygrid playergrid"><article><div class="row"><small>Урок ${pad(i)}</small><small>${M.progress(state)}% курса</small></div>
    <div class="track"><div style="transform:scaleX(${M.progress(state)/100})"></div></div>
    <h1>${A.lessons[i].name}</h1>
    <div class="player ink">${picture(3,true)}<div>${icon('film')} Видеоурок готовится</div></div>
    <div class="lesson-nav">
    ${pos?`<a href="#lesson/${ids[pos-1]}" aria-label="Предыдущий урок">${icon('back')}<span>Предыдущий</span></a>`:'<span></span>'}
    <button class="mark" data-act="done" aria-pressed="${done}">${icon('check')} Урок завершён</button>
    ${pos<ids.length-1?`<a href="#lesson/${ids[pos+1]}" aria-label="Следующий урок"><span>Следующий</span>${icon()}</a>`:'<a href="#cabinet" aria-label="К курсу">'+icon('list')+'</a>'}</div>
    <p>${A.lessons[i].info}</p>${feedbackLink()}</article>${lessons()}</div>`;
}
function cabinet(i){
  const p=state.plan;
  return `${header()}<main class="paper inner" id="main"><div class="wrap">
  <div class="row subnav">${i==null?'<span>Личный кабинет</span>':`<a href="#cabinet" class="textlink">${icon('back')} Личный кабинет</a>`}${p!==null?`<button data-act="reset">Сбросить просмотр</button>`:''}</div>
  ${!persistent?'<p>Браузер ограничил хранение. Прогресс доступен только до обновления страницы.</p>':''}
  ${p===null?`<div class="empty">${kicker('Личный кабинет')}<h1>${A.course}</h1><p>Оформите предварительный доступ, чтобы открыть уроки и посмотреть, как сохраняется прогресс. Оплата не потребуется.</p>${cta('plans','Выбрать тариф','dark')}</div>`:i==null?dashboard():lesson(i)}
  ${p!==null?'<p class="footnote">Предварительный просмотр · Доступ и отметки действуют только в этом браузере.</p>':''}</div></main>`;
}
let zoom=1, dx=0, dy=0, timer, toastTimer, lastFocus, initialSelection;
function notify(s){
  clearTimeout(toastTimer);
  $('#toast').textContent=s;
  toastTimer=setTimeout(()=>$('#toast').textContent='',3500);
}
function save(next){
  state=M.clean(next);
  try{localStorage.setItem(storageKey,JSON.stringify(state));persistent=true}
  catch{persistent=false;notify('Браузер не сохранил прогресс')}
}
function popup(title,body,cls=''){
  if(!modal.open)lastFocus=document.activeElement;
  modal.className=cls;
  modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2>${round('close','Закрыть','close')}</div>${body}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('button').focus({preventScroll:true});
}
function hide(){
  clearTimeout(timer);
  if(modal.open){
    fingers.clear();pinch=touch=null;
    if(modal.classList.contains('viewer')&&initialSelection!==undefined){
      selected=initialSelection;
      initialSelection=undefined;
    }
    modal.close();
  }
  modal.innerHTML='';
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  lastFocus=null;
}
function compare(){
  popup('Сравнение тарифов',`<p>${A.terms}</p><div class="keys">${A.plans.map((p,i)=>`<a href="#checkout/${i}"><small>${pad(i)}</small> ${p.name} ${icon('diagonal')}</a>`).join('')}</div>
  <div class="matrix"><div><b>Доступ</b>${A.plans.map((p,i)=>`<small>${pad(i)}</small>`).join('')}</div>
  <div><span>Месяцы</span>${A.plans.map(p=>`<b>${p.months}</b>`).join('')}</div>
  ${[...A.lessons,{name:'Обратная связь',min:A.feedbackFrom},{name:'Личный разбор',min:2}].map(l=>`<div><span>${l.name}</span>${A.plans.map((p,i)=>`<span aria-label="${i>=l.min?'Включено':'Нет'}">${i>=l.min?icon('check'):'—'}</span>`).join('')}</div>`).join('')}</div>`);
}
function feedback(){
  if(state.plan<A.feedbackFrom)return;
  popup('Вопрос преподавателю',`<p>Предварительный просмотр без отправки. Не указывайте личные данные.</p>
  <form id="feedback" autocomplete="off">
  <label>Урок<select name="lesson">${M.open(state.plan).map(i=>`<option ${i===state.current?'selected':''}>${A.lessons[i].name}</option>`).join('')}</select></label>
  <label>Тема<select name="topic">${A.topics.map(t=>`<option>${t}</option>`).join('')}</select></label>
  <label>Вопрос<textarea name="question" required maxlength="800" rows="4" placeholder="Что хотелось бы уточнить?"></textarea></label>
  <button class="btn dark">Предпросмотр ${icon()}</button></form>
  <div id="preview" hidden><small>Предпросмотр сообщения</small><h3></h3><b></b><p></p><div class="actions">${action('ack','Подтвердить','dark')}<button data-act="edit">Изменить</button></div></div>`);
}
modal.addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target, q=f.elements.question;
  if(!q.value.trim()){q.value='';q.reportValidity();return}
  const out=$('#preview');
  out.querySelector('h3').textContent=f.elements.lesson.value;
  out.querySelector('b').textContent=f.elements.topic.value;
  out.querySelector('p').textContent=q.value.trim();
  f.hidden=true;out.hidden=false;out.querySelector('button').focus();
});
function viewer(i,fromCover=false){
  if(!modal.open)initialSelection=selected;
  selected=i;zoom=1;dx=dy=0;
  popup(photoSet.has(i+1)?A.works[i]:'Графический этюд',`
    <div class="stage">${picture(i,true)}</div>
    <div class="viewer-controls">${round('prev','Предыдущее изображение','back')}<span aria-live="polite">${pad(i)} / 04</span>
      ${round('next','Следующее изображение','arrow')}<div></div>
      ${round('minus','Уменьшить','minus')}<button data-act="fit" aria-label="Сбросить масштаб">100%</button>${round('plus','Увеличить','plus')}</div>`,'viewer ink');
  // The hero already shows a large crop. Start closer in the full-screen viewer.
  const stage=$('.stage');
  if(fromCover&&i>=2&&stage){
    const w=Math.min(stage.clientWidth,stage.clientHeight*A.frames[i].ratio);
    zoom=Math.min(3.5,Math.max(1.5,Math.min(stage.clientWidth*(i===2?1.77:1.55),stage.clientHeight*2.35)/w));
  }
  transform();
}
function transform(){
  const box=$('.stage');
  if(!box)return;
  const bound=(a,max)=>Math.max(-max,Math.min(max,a));
  const ratio=A.frames[selected].ratio;
  const w=Math.min(box.clientWidth,box.clientHeight*ratio);
  dx=bound(dx,Math.max(0,(w*zoom-box.clientWidth)/2));
  dy=bound(dy,Math.max(0,(w*zoom/ratio-box.clientHeight)/2));
  box.firstElementChild.style.transform=`translate(${dx}px,${dy}px) scale(${zoom})`;
  box.style.cursor=zoom===1?'zoom-in':'grab';
  $('[data-act="fit"]').textContent=Math.round(100*zoom)+'%';
  $('[data-act="minus"]').disabled=zoom===1;
  $('[data-act="plus"]').disabled=zoom===4;
}
function shift(n){
  selected=(selected+n+A.works.length)%A.works.length;
  if($('.stage'))viewer(selected);
  else updateGallery(n===1?'next':'prev');
}
function updateGallery(focus){
  detail=0;
  const el=$('#gallery');
  el.innerHTML=gallery();
  el.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true});
}
function slideshow(){
  if(photoSet.size!==4)return;
  popup('Фотопрезентация',`<div class="movie">${[3,0,1,2].map((i,n)=>`<div style="animation-delay:${n*3}s">${picture(i,true)}<span>${A.works[i]}</span></div>`).join('')}</div>`,'viewer ink');
  timer=setTimeout(hide,12000);
}
let touch, pinch, suppressClick=false;
const fingers=new Map();
const distance=()=>{
  const [a,b]=fingers.values();
  return Math.hypot(a.x-b.x,a.y-b.y);
};
document.addEventListener('pointerdown',e=>{
  const target=e.target.closest('.stage,.feature,.hero-shot');
  if(!target)return;
  if(target.matches('.stage')){
    target.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size>1){
      touch=null;
      pinch={start:Math.max(distance(),1),zoom};
      return;
    }
  }
  if(e.isPrimary)touch={x:e.clientX,y:e.clientY,dx,dy,target,id:e.pointerId};
});
document.addEventListener('pointermove',e=>{
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&fingers.size===2){
    zoom=Math.min(4,Math.max(1,pinch.zoom*distance()/pinch.start));transform();return;
  }
  if(touch?.id!==e.pointerId||zoom===1||!touch.target.matches('.stage'))return;
  dx=touch.dx+e.clientX-touch.x;dy=touch.dy+e.clientY-touch.y;transform();
});
function release(e){
  fingers.delete(e.pointerId);
  if(fingers.size<2)pinch=null;
}
document.addEventListener('pointercancel',e=>{release(e);touch=null});
document.addEventListener('pointerup',e=>{
  release(e);
  if(touch?.id!==e.pointerId)return;
  const x=e.clientX-touch.x,y=e.clientY-touch.y,stage=touch.target.matches('.stage'),cover=touch.target.classList?.contains('hero-shot');
  touch=null;
  if((!stage||zoom===1)&&Math.abs(x)>46&&Math.abs(x)>Math.abs(y)){
    suppressClick=true;setTimeout(()=>suppressClick=false,250);
    const diff=x<0?1:-1;
    if(cover)advanceHero(diff);else shift(diff);
  }else if(stage&&Math.hypot(x,y)<6){
    zoom=zoom===1?2:1;
    const rect=$('.stage').getBoundingClientRect();
    dx=rect.left+rect.width/2-e.clientX;dy=rect.top+rect.height/2-e.clientY;transform();
  }
});
document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  if(!modal.open&&e.target.closest('.hero')){
    e.preventDefault();advanceHero(e.key==='ArrowRight'?1:-1);return;
  }
  if(modal.open?!$('.stage'):!e.target.closest('#gallery'))return;
  e.preventDefault();shift(e.key==='ArrowRight'?1:-1);
});
modal.addEventListener('cancel',e=>{e.preventDefault();hide()});
window.addEventListener('resize',()=>{transform();if(detail&&onHome)showDetail(detail)});
document.addEventListener('click',e=>{
  if(suppressClick){e.preventDefault();return}
  const link=e.target.closest('a[href^="#"]');
  if(link){
    if(modal.open)hide();
    if(link.hash==='#main'){e.preventDefault();focusMain();$('#main').scrollIntoView();return}
    if(link.hash===location.hash){e.preventDefault();route()}
    else if(onHome&&['#author','#portfolio','#program','#plans','#faq','#home'].includes(link.hash)){
      e.preventDefault();
      history.pushState(null,'',link.hash);route();
    }
    return;
  }
  const act=e.target.closest('[data-act]')?.dataset.act;
  if(!act)return;
  const [cmd,arg]=act.split('-'),n=Number(arg);
  switch(cmd){
    case 'menu':popup('Меню',`<nav>${links()}<a href="#faq">Частые вопросы</a><a href="#cabinet">Личный кабинет ${icon('diagonal')}</a></nav>`,'menu ink');break;
    case 'close':hide();break;
    case 'view':viewer(n,!!e.target.closest('.hero-shot'));break;
    case 'leadprev':advanceHero(-1);break;
    case 'leadnext':advanceHero(1);break;
    case 'plan':selectPlan(n);break;
    case 'detail':showDetail(n,e.target);break;
    case 'select':selected=n;updateGallery(act);break;
    case 'prev':shift(-1);break;
    case 'next':shift(1);break;
    case 'fit':case 'plus':case 'minus':zoom=cmd==='fit'?1:Math.max(1,Math.min(4,zoom+(cmd==='plus' ? 0.5 : -0.5)));transform();break;
    case 'slideshow':slideshow();break;
    case 'compare':compare();break;
    case 'confirm':save({...state,plan:n});location.hash='cabinet';break;
    case 'done':{
      save(M.toggle(state,state.current));
      $('.playergrid .row small:last-child').textContent=M.progress(state)+'% курса';
      $('.track div').style.transform='scaleX('+M.progress(state)/100+')';
      $('.mark').setAttribute('aria-pressed',String(state.done.includes(state.current)));
      $('.module-list').outerHTML=lessons();
      notify(state.done.includes(state.current)?'Урок отмечен как завершённый':'Отметка снята');break;
    }
    case 'feedback':feedback();break;
    case 'edit':$('#preview').hidden=true;$('#feedback').hidden=false;$('#feedback textarea').focus();break;
    case 'ack':popup('Просмотр завершён','<p>Вопрос не отправлен и не сохранён. Способ связи с автором ещё уточняется.</p>'+action('close','Готово','dark'));break;
    case 'reset':popup('Начать заново?',`<p>Тариф и прогресс просмотра в этом браузере будут сброшены.</p><div class="actions">${action('clear','Сбросить','dark')}<button data-act="close">Отмена</button></div>`);break;
    case 'clear':hide();chosen=0;selected=0;save({});location.hash='home';break;
  }
});
function focusMain(){
  $('#main').tabIndex=-1;$('#main').focus({preventScroll:true});
}
let onHome=false;
function route(){
  hide();
  const hash=location.hash.slice(1);
  const match=/^(checkout|lesson)\/(\d+)$/.exec(hash);
  const p=match?Number(match[2]):null;
  const checkoutPage=match?.[1]==='checkout'&&M.valid(p);
  const lessonPage=match?.[1]==='lesson';
  const student=lessonPage||hash==='cabinet';
  const stay=onHome&&!checkoutPage&&!student;
  onHome=!student&&!checkoutPage;
  if(!stay){
    if(lessonPage&&M.open(state.plan).includes(p))save({...state,current:p});
    app.innerHTML=checkoutPage?checkout(p):student?cabinet(lessonPage&&M.open(state.plan).includes(p)?p:null):home();
    document.title=(checkoutPage?'Оформление':student?'Личный кабинет':A.author)+' — '+A.brand;
    window.scrollTo(0,0);
    focusMain();
  }
  if(onHome){
    const target=[...nav.map(x=>x[0]),'faq'].includes(hash)?document.getElementById(hash):$('header');
    target.tabIndex=-1;target.focus({preventScroll:true});
    target.scrollIntoView({behavior:stay&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});
  }
}
history.scrollRestoration='manual';
let scrolling=false;
window.addEventListener('scroll',()=>{
  if(scrolling||!onHome||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  scrolling=true;
  requestAnimationFrame(()=>{
    scrolling=false;
    const hero=$('#hero-photo');
    if(hero&&scrollY<innerHeight*1.5)hero.style.setProperty('--shift',Math.min(46,Math.max(0,scrollY)*.065)+'px');
  });
},{passive:true});
window.addEventListener('hashchange',route);
route();
