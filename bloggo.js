'use strict';
// Photo studies from the supplied board. Keep the original intact.
const frames=[[976,504,411,357],[152,105,427,318],[611,30,593,393],[535,456,410,520],[282,455,232,325]];
function creatorPhoto(index){
 const x = (index % 4) * 100 / 3;
 const y = index < 4 ? 0 : 100;
 return `<span class="creator-shot" style="background-position:${x}% ${y}%" aria-hidden="true"></span>`;
}
function framePhoto(n){
 if(n === 0) return '<img class="case-photo" src="assets/line.webp" alt="">';
 if(n >= frames.length) return creatorPhoto(n);
 const [x,y,w,h]=frames[n];
 return `<svg class="shot" aria-hidden="true" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="${n===0||n===1?"xMidYMin":"xMidYMid"} slice"><image href="assets/mood.png" width="2580" height="1660"/></svg>`
}
const diaries=[
 ['Линия','Анна','Три образа, один дубль','Снять новую капсулу так, чтобы в движении было видно, как сидит одежда.','Позвала друзей. Пока камера идёт по кругу, каждый успевает показать свой образ. Оставили даже момент, где мы столкнулись.','48 200 просмотров за первые 7 дней по статистике VK Клипов.'],
 ['Пульс','Михаил','Утро в городе','Начинаем работать с Михаилом! Он пробежит свой утренний маршрут в наших наушниках. Проверим, как слышно город в режиме прозрачности.',null],
 ['Форма','Мария','Вне студии','Показать очки при разном освещении.','Вышли из студии на солнце одним непрерывным планом.','620 переходов за 7 дней по ссылке с меткой в отчёте бренда.'],
 ['Мята','Дарья','Уход без спешки','Показать текстуру крема крупным планом.','Проверяю, как выглядит кожа у окна и под вспышкой.'],
 ['Место','Вера','Выходные рядом','Познакомить гостей с новым пространством.','Собрала друзей и дала каждому камеру на полчаса.','83 регистрации по промокоду за неделю по данным площадки.'],
 ['Шаг','Илья','Маршрут без карты','Испытать кеды в городе.','Прошёл весь день по маршруту, который подписчики выбирали в комментариях.','32 400 просмотров за неделю по данным VK Клипов.'],
 ['Тон','Соня','Цвет в движении','Показать, как меняется оттенок блеска на свету.','Снимаем один переход из тени в яркое солнце.'],
 ['Волна','Олег','Плейлист района','Собрать плейлист с жителями района.','Спросил прохожих, какая песня у них в наушниках.','940 слушателей сохранили плейлист за неделю по статистике сервиса.']
];
const marks=['Л','P','Ф','м','М','Ш','т','В'];
const bgKey=()=>role==='advertiser'?'brand':'author'+personId;
const savedCase=i=>localStorage.getItem('bg-case-'+bgKey()+i);
// Demo updates age from the first visit so a reload never resets the 24-hour highlight.
const hour = 3600000;
const demoStart = Number(localStorage.getItem('bg-feed-start')) || Date.now();
localStorage.setItem('bg-feed-start',String(demoStart));
const updateHours = [7,1,36,3,80,110,15,144];
const diaryOrder = [1,3,0,6,2,4,5,7];
function stagesFor(index){
 const [brand,author,,brief,idea,result] = diaries[index];
 const stages = [{label:'Старт',by:brand,text:brief}];
 if(idea) stages.push({label:'Съёмка',by:author,text:idea});
 if(result) stages.push({label:'Итоги',by:brand+' × '+author,text:result});
 return stages;
}
function isFreshStory(index){
 const elapsed = updateHours[index] + Math.max(0,Math.floor((Date.now()-demoStart)/hour));
 return elapsed < 24;
}
function pairButton(index){
 const [brand,author] = diaries[index];
 const fresh = isFreshStory(index);
 return `<button data-story="${index}" class="${fresh?'fresh':''}">
  <span class="duo"><i aria-hidden="true">${marks[index]}</i><i>${creatorPhoto(index)}</i></span>
  <strong>${brand} × ${author}</strong>
 </button>`;
}
function participantStories(){
 return studioDeals()
  .map(deal=>({deal, last:notesFor(deal).at(-1)}))
  .filter(item=>item.last)
  .sort((a,b)=>(b.last.at||0)-(a.last.at||0))
  .map(({deal,last})=>{
   const campaign = campaignById(deal.campaignId);
   const brand = campaign.brand || state.company.name;
   const author = person(deal.personId);
   const label = brand+' × '+author.name.split(' ')[0];
   const fresh = last.at && Date.now()-last.at < 24*hour;
   return `<button class="my-story${fresh?' fresh':''}" data-project="${esc(deal.id)}" data-updated="${last.at||0}"
    title="${esc(campaign.name)} · Видно участникам">
    <span class="duo"><i>${esc(brand[0])}</i><i>${avatar(author)}</i></span>
    <strong>${esc(label)}</strong><small>${esc(last.stage)} · Для вас</small>
   </button>`;
  }).join('');
}
function updateParticipantStories(){
 const strip = document.querySelector('.pairs');
 if(!strip)return;
 strip.querySelectorAll('.my-story').forEach(button=>button.remove());
 strip.insertAdjacentHTML('afterbegin',participantStories());
 strip.scrollLeft = 0;
 hydrateProfileAvatars(strip);
 measureStrip();
}
function refreshStories(){
 for(const button of document.querySelectorAll('.pairs .my-story')){
  button.classList.toggle('fresh', Date.now()-Number(button.dataset.updated)<24*hour);
 }
 for(const button of document.querySelectorAll('.pairs [data-story]')){
  const fresh = isFreshStory(+button.dataset.story);
  button.classList.toggle('fresh',fresh);
 }
}
setInterval(refreshStories,60000);
document.addEventListener('visibilitychange',refreshStories);

function measureStrip(){
 const strip = document.querySelector('.project-strip');
 if(!strip)return;
 const pairs = strip.querySelector('.pairs');
 const needed = pairs.lastElementChild.offsetLeft + pairs.lastElementChild.offsetWidth - pairs.firstElementChild.offsetLeft + 6;
 strip.classList.toggle('has-overflow',needed>strip.clientWidth);
}
window.addEventListener('resize',measureStrip);
function resultSlide(text){
 const number = text.match(/^[\d ]+/)?.[0].trim() || '';
 return `<div class="stage-result"><strong>${number}</strong><span>${text.slice(number.length)}</span></div>`;
}
function campaignStory(index, slide = 0){
 const [brand,author,title] = diaries[index];
 const stages = stagesFor(index);
 const current = stages[slide];
 const isCase = !!diaries[index][5];
 const controls = stages.map(({label},step)=>`
  <button data-story="${index}" data-slide="${step}" aria-pressed="${step===slide}">${label}</button>`).join('');
 const photo = slide === 0 ? creatorPhoto(index) : framePhoto(index);
 const visual = current.label==='Итоги'
  ? resultSlide(current.text)
  : `<div class="stage-photo">${photo}</div>`;
 const next = slide + 1 < stages.length
  ? `<button class="next-stage" data-story="${index}" data-slide="${slide+1}">Далее →</button>`
  : isCase ? `<button class="next-stage" data-diary="${index}">Весь кейс →</button>` : '';
 const dialog = openEditorialDialog(brand+' × '+author,`<div class="inside campaign-story" data-index="${index}" data-current="${slide}">
  <div class="stage-tabs" role="group" aria-label="Этапы кампании">${controls}</div>
  ${visual}
  <div aria-live="polite">
   <h3>${title}</h3><p class="muted">Демонстрационная история</p>
   ${current.label==='Итоги'?'':`<p><strong>${current.by}</strong> · ${current.text}</p>`}
  </div>
  <div class="story-actions">${bookmarkButton(index)}${next}</div>
 </div>`);
 dialog.scrollTop=0;
 dialog.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
}
function bookmarkButton(index){
 const saved = !!savedCase(index);
 return `<button data-keep="${index}" aria-pressed="${saved}">${icon('saved')}${saved?'В закладках':'В закладки'}</button>`;
}
function diary(index){
 const title = diaries[index][2];
 const content = stagesFor(index).map(stage=>
  `<h3>${stage.by} · ${stage.label}</h3><p>${stage.text}</p>`).join('');
 const dialog = openEditorialDialog(title,`<div class="inside">
  <div class="still">${framePhoto(index)}</div>
  ${content}${bookmarkButton(index)}
 </div>`);
 dialog.scrollTop=0;
}
document.addEventListener('keydown',event=>{
 const story = document.querySelector('dialog[open] .campaign-story');
 if(!story || !['ArrowRight','ArrowLeft'].includes(event.key))return;
 const step = Number(story.dataset.current)+(event.key==='ArrowRight'?1:-1);
 story.querySelector(`[data-slide="${step}"]`)?.click();
});
const tone=()=>Number(localStorage.getItem('bg-tone-'+bgKey())||0);
const face=i=>`<span class="face f${i}"></span>`;
function companion(){
 const i=tone(),count=tasks().length;
 const greeting=count?['Разберём задачи вместе?','Выберем, с чего начать?','Показать текущие задачи?'][i]:'Заглянем в задачи?';
 return `<button data-bot class="pal f${i}" aria-label="Открыть помощника Bloggo"><span class="say">${greeting}</span><span class="hovering">${face(i)}</span></button>`;
}
function assistantPanel(){
 const i=tone(),rows=tasks().sort(homeTaskOrder),name=role==='advertiser'?state.company.contact:person(personId).name.split(' ')[0];
 openEditorialDialog('Bloggo',`<div class="inside"><p class="muted">Демо помощника. Выберите характер и откройте задачу из списка.</p><div class="voices">${['Заботливый','Энергичный','Деловой'].map((t,j)=>`<button data-tone="${j}" aria-pressed="${i===j}">${face(j)}${t}</button>`).join('')}</div>
 <p class="say f${i}">${esc(name)}, ${rows.length?['давай по порядку. Я поставил срочное в начало списка.','лови план! Начнём с самого срочного.','предлагаю начать с приоритетных задач.'][i]:'текущих задач нет.'}</p>
 ${rows.slice(0,3).map(t=>`<a class="bg-task" href="#${esc(t.path)}">${esc(t.text)} ↗<small>${esc(t.sub)}</small></a>`).join('')}
 <a class="button" href="#tasks">Все задачи</a> <button class="button" data-studio>Собрать кейс</button></div>`)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 const d=el.dataset;
 if(el.matches('.inside a')){document.querySelector('#dialog').close();document.querySelector('#sidebar').classList.remove('is-mobile-menu-open')}
 if(d.step){
  const strip = el.closest('.project-strip').querySelector('.pairs');
  const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
  const distance = Math.floor(strip.clientWidth / step) * step;
  strip.scrollBy({left:Number(d.step) * distance, behavior:'smooth'});
 }
 if(d.byline)authorArticles(d.byline);
 if(d.story!=null)campaignStory(+d.story,Number(d.slide||0));
 if(d.diary!=null)diary(+d.diary);
 if(d.bot!=null)assistantPanel();
 if(d.tone!=null){
  localStorage.setItem('bg-tone-'+bgKey(),d.tone);
  document.querySelector('#main').dataset.tone=d.tone;
  document.querySelector('#companion').innerHTML = companion();
  assistantPanel();
 }
 if(d.keep!=null){
  const key='bg-case-'+bgKey()+d.keep;
  if(savedCase(d.keep))localStorage.removeItem(key);
  else localStorage.setItem(key,'1');
  el.outerHTML=bookmarkButton(+d.keep);
  document.querySelector('#dialog [data-keep]').focus({preventScroll:true});
 }
 if(el.id==='favorites')openEditorialDialog('Закладки',`<div class="inside">${studioLinks(true)+diaries.map(([b,a,t],i)=>savedCase(i)?`<button class="bg-task" data-story="${i}">${t} ↗<small>${b} × ${a}</small></button>`:'').join('')||'Здесь появятся проекты, которые вы сохраните.'}</div>`)
});
const studioDeals=()=>ownDeals().filter(d=>['active','completed'].includes(d.status));
const notesFor=d=>JSON.parse(localStorage.getItem('bg-notes-'+d.id)||'[]');
const caseKey=d=>'bg-draft-'+d.id;
function studioLinks(saved){
 return studioDeals().filter(d=>!saved||localStorage.getItem(caseKey(d))).map(d=>{
 const c=campaignById(d.campaignId);
 return `<button class="bg-task" data-project="${esc(d.id)}" data-preview="${saved}">${esc(c.name)} ↗<small>${esc(c.brand||state.company.name)} × ${esc(person(d.personId).name)} · ${localStorage.getItem(caseKey(d))?'Кейс сохранён':'Заметок — '+notesFor(d).length}</small></button>`
 }).join('')
}
function studio(d,preview=false){
 const c=campaignById(d.campaignId),notes=notesFor(d);
 const stats=d.placements.map(p=>latest(p.statsVersions)).filter(s=>s?.status==='approved');
 const result=stats.length?`Принято размещений — ${stats.length} из ${d.placements.length}. Просмотры — ${stats.reduce((n,s)=>n+Number(s.views),0).toLocaleString('ru-RU')}. Реакции — ${stats.reduce((n,s)=>n+Number(s.reactions),0).toLocaleString('ru-RU')}.`:'Статистику ещё не приняли.';
 const brand=c.brand||state.company.name,author=person(d.personId).name;
 const body=`<p>${esc(brand)} × ${esc(author)}</p>${notes.map(n=>`<h3>${esc(n.by)} · ${esc(n.stage)}</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(n.text)}</p>`).join('')}<h3>Результат</h3><p>${result}</p>`;
 openEditorialDialog(c.name,`<div class="inside"><p class="say f${tone()}">${preview?'Черновик кейса. В итог вошли только принятые показатели.':'Заметки видны обоим участникам. Проект остаётся внутри кабинета.'}</p>${body}
 ${publicationControl(d)}
 ${preview?`<button class="button" data-project="${d.id}">К заметкам</button> <button class="button" data-pin="${d.id}">${localStorage.getItem(caseKey(d))?'Убрать из сохранённых':'Сохранить кейс'}</button>`:
 `<label>Этап<select id="phase">${['Старт','Задача','Идея','Съёмка','Публикация','Итоги'].map(s=>`<option>${s}</option>`).join('')}</select></label>
 <label>Заметка от ${esc(role==='advertiser'?brand:author)}<textarea id="entry" maxlength="800" required placeholder="Что решили или попробовали?"></textarea></label>
 <button class="button" data-append="${d.id}">Добавить этап</button> <button class="button" data-build="${d.id}" id="makecase">Собрать кейс</button>`}</div>`);
 document.querySelector('#dialog').scrollTop=0;document.querySelector('#entry')?.addEventListener('input',e=>document.querySelector('#makecase').textContent=e.target.value.trim()?'Добавить и собрать кейс':'Собрать кейс')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {studio:open,project,append,build,pin}=b.dataset;
 if(open!=null)return openEditorialDialog('Мои кейсы',`<div class="inside">${studioLinks(false)||'Здесь появятся согласованные сотрудничества.'}</div>`);
 const id=project||append||build||pin;if(!id)return;
 const d=studioDeals().find(x=>x.id===id);if(!d)return;
 if(append||build&&document.querySelector("#entry").value.trim()){
 const entry=document.querySelector('#entry'),text=entry.value.trim();
 if(!text){entry.value='';entry.reportValidity();return}
 const by=role==='advertiser'?campaignById(d.campaignId).brand||state.company.name:person(d.personId).name;
 localStorage.setItem('bg-notes-'+id,JSON.stringify([...notesFor(d),{by,text,stage:document.querySelector('#phase').value,at:Date.now()}]))

 }
 if(pin){const key=caseKey(d);if(localStorage.getItem(key))localStorage.removeItem(key);else localStorage.setItem(key,'1')}
 studio(d,!!(build||pin||b.dataset.preview==='true'))
})
