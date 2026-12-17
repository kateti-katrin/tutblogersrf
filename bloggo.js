'use strict';
// Photo studies from the supplied board. Keep the original intact.
const frames=[[976,504,411,357],[152,105,427,318],[611,30,593,393],[535,456,410,520],[282,455,232,325]];
function framePhoto(n){
 const [x,y,w,h]=frames[n];
 return `<svg class="shot" aria-hidden="true" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="${n===0||n===1?"xMidYMin":"xMidYMid"} slice"><image href="assets/mood.png" width="2580" height="1660"/></svg>`
}
const diaries=[
 ['Линия','Анна','Три образа, один дубль','Снять новую капсулу так, чтобы в движении было видно, как сидит одежда.','Позвала друзей. Пока камера идёт по кругу, каждый успевает показать свой образ. Оставили даже момент, где мы столкнулись.','48 200 просмотров за первые 7 дней по статистике VK Клипов.'],
 ['Пульс','Михаил','Утро в городе','Показать наушники на пробежке.','Снимаем маршрут от дома до парка. В финале оставим звук улицы.'],
 ['Форма','Мария','Вне студии','Показать очки при разном освещении.','Вышли из студии на солнце одним непрерывным планом.','620 переходов за 7 дней по ссылке с меткой в отчёте бренда.'],
 ['Мята','Дарья','Уход без спешки','Показать текстуру крема крупным планом.','Проверяю, как выглядит кожа у окна и под вспышкой.'],
 ['Место','Вера','Выходные рядом','Познакомить гостей с новым пространством.','Собрала друзей и дала каждому камеру на полчаса.','83 регистрации по промокоду за неделю по данным площадки.']
];
const marks=['Л','P','Ф','м','М'];
const bgKey=()=>role==='advertiser'?'brand':'author'+personId;
const savedCase=i=>localStorage.getItem('bg-case-'+bgKey()+i);
function overview(){
 return `<div class="bg-home">
 <section class="feature"><div class="leadshot">${framePhoto(0)}</div>
 <div class="featcopy"><span>Линия × Анна Морозова</span><h1>Три образа,<br>один дубль</h1>
 <button data-diary="0">Смотреть кейс <span>↗</span></button></div></section>
 <section class="joint"><header><h2>Совместные проекты</h2><div class="joint-tools"><button data-studio>Мои проекты</button><button id="favorites">Сохранённые</button></div></header>
 <div class="pairs">${diaries.map(([b,a,t,p,c,r],i)=>`<button data-diary="${i}"><span class="duo"><i>${marks[i]}</i><i>${framePhoto(i)}</i></span><strong>${b} × ${a}</strong><small>${r?'Готовый кейс':'Идут съёмки'}</small></button>`).join('')}</div></section>
 ${homePopular()}</div>`
}
function diary(i){
 const [b,a,title,brief,idea,result]=diaries[i];
 openEditorialDialog(title,`<div class="inside"><div class="still">${framePhoto(i)}</div><h3>${b} · Задача</h3><p>${brief}</p><h3>${a} · Со съёмки</h3><p>${idea}</p>${result?`<h3>Результат</h3><p>${result}</p>`:'<p>Съёмки продолжаются</p>'}
 <button class="button" data-keep="${i}">${savedCase(i)?'Убрать из сохранённых':result?'Сохранить кейс':'Сохранить проект'}</button></div>`)
}
const tone=()=>Number(localStorage.getItem('bg-tone-'+bgKey())||0);
const face=i=>`<span class="face f${i}"></span>`;
function companion(){
 const i=tone(),n=tasks().length;
 const greeting=['Дорогуууша! Помочь?','Ну что, погнали?','Чем могу помочь?'][i];
 return `<button data-bot class="pal f${i}" aria-label="Bloggo. ${greeting} Задач в работе — ${n}"><span class="say">${greeting}</span><span class="hovering">${face(i)}</span></button>`
}
function assistantPanel(){
 const i=tone(),rows=tasks().sort(homeTaskOrder),name=role==='advertiser'?state.company.contact:person(personId).name.split(' ')[0];
 openEditorialDialog('Bloggo',`<div class="inside"><div class="voices">${['Заботливый','Энергичный','Деловой'].map((t,j)=>`<button data-tone="${j}" aria-pressed="${i===j}">${face(j)}${t}</button>`).join('')}</div>
 <p class="say f${i}">${esc(name)}, ${rows.length?['давай по порядку. Я поставил срочное в начало списка.','лови план! Начнём с самого срочного.','предлагаю начать с приоритетных задач.'][i]:'все задачи выполнены.'}</p>
 ${rows.slice(0,3).map(t=>`<a class="bg-task" href="#${esc(t.path)}">${esc(t.text)} ↗<small>${esc(t.sub)}</small></a>`).join('')}
 <a class="button" href="#tasks">Все задачи</a> <button class="button" data-studio>Собрать кейс</button></div>`)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 const d=el.dataset;
 if(el.matches('.inside a')){document.querySelector('#dialog').close();document.querySelector('#sidebar').classList.remove('is-mobile-menu-open')}
 if(d.diary!=null)diary(+d.diary);
 if(d.bot!=null)assistantPanel();
 if(d.tone!=null){localStorage.setItem('bg-tone-'+bgKey(),d.tone);document.querySelector('#companion').innerHTML=companion();assistantPanel()}
 if(d.keep!=null){const k='bg-case-'+bgKey()+d.keep;if(savedCase(d.keep))localStorage.removeItem(k);else localStorage.setItem(k,'1');diary(+d.keep)}
 if(el.id==='favorites')openEditorialDialog('Сохранённые проекты',`<div class="inside">${studioLinks(true)+diaries.map(([b,a,t],i)=>savedCase(i)?`<button class="bg-task" data-diary="${i}">${t} ↗<small>${b} × ${a}</small></button>`:'').join('')||'Здесь появятся проекты, которые вы сохраните.'}</div>`)
});
const studioDeals=()=>ownDeals().filter(d=>['active','completed'].includes(d.status));
const notesFor=d=>JSON.parse(localStorage.getItem('bg-notes-'+d.id)||'[]');
const caseKey=d=>'bg-draft-'+d.id;
function studioLinks(saved){
 return studioDeals().filter(d=>!saved||localStorage.getItem(caseKey(d))).map(d=>{
 const c=campaignById(d.campaignId);
 return `<button class="bg-task" data-project="${esc(d.id)}">${esc(c.name)} ↗<small>${esc(c.brand||state.company.name)} × ${esc(person(d.personId).name)} · ${localStorage.getItem(caseKey(d))?'Кейс сохранён':'Заметок — '+notesFor(d).length}</small></button>`
 }).join('')
}
function studio(d,preview=false){
 const c=campaignById(d.campaignId),notes=notesFor(d);
 const stats=d.placements.map(p=>latest(p.statsVersions)).filter(s=>s?.status==='approved');
 const result=stats.length?`Принято размещений — ${stats.length} из ${d.placements.length}. Просмотры — ${stats.reduce((n,s)=>n+Number(s.views),0).toLocaleString('ru-RU')}. Реакции — ${stats.reduce((n,s)=>n+Number(s.reactions),0).toLocaleString('ru-RU')}.`:'Статистику ещё не приняли.';
 const brand=c.brand||state.company.name,author=person(d.personId).name;
 const body=`<p>${esc(brand)} × ${esc(author)}</p>${notes.map(n=>`<h3>${esc(n.by)} · ${esc(n.stage)}</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(n.text)}</p>`).join('')}<h3>Результат</h3><p>${result}</p>`;
 openEditorialDialog(c.name,`<div class="inside"><p class="say f${tone()}">${preview?'Черновик кейса. В итог вошли только принятые показатели.':'Заметки видны обоим участникам. Проект остаётся внутри кабинета.'}</p>${body}
 ${preview?`<button class="button" data-project="${d.id}">К заметкам</button> <button class="button" data-pin="${d.id}">${localStorage.getItem(caseKey(d))?'Убрать из сохранённых':'Сохранить кейс'}</button>`:
 `<label>Этап<select id="phase">${['Задача','Идея','Съёмка','Публикация','Итоги'].map(s=>`<option>${s}</option>`).join('')}</select></label>
 <label>Заметка от ${esc(role==='advertiser'?brand:author)}<textarea id="entry" maxlength="800" required placeholder="Что решили или попробовали?"></textarea></label>
 <button class="button" data-append="${d.id}">Добавить заметку</button> <button class="button" data-build="${d.id}" id="makecase">Собрать кейс</button>`}</div>`);
 document.querySelector('#dialog').scrollTop=0;document.querySelector('#entry')?.addEventListener('input',e=>document.querySelector('#makecase').textContent=e.target.value.trim()?'Добавить и собрать кейс':'Собрать кейс')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {studio:open,project,append,build,pin}=b.dataset;
 if(open!=null)return openEditorialDialog('Мои проекты',`<div class="inside">${studioLinks(false)||'Здесь появятся согласованные сотрудничества.'}</div>`);
 const id=project||append||build||pin;if(!id)return;
 const d=studioDeals().find(x=>x.id===id);if(!d)return;
 if(append||build&&document.querySelector("#entry").value.trim()){
 const entry=document.querySelector('#entry'),text=entry.value.trim();
 if(!text){entry.value='';entry.reportValidity();return}
 const by=role==='advertiser'?campaignById(d.campaignId).brand||state.company.name:person(d.personId).name;
 localStorage.setItem('bg-notes-'+id,JSON.stringify([...notesFor(d),{by,text,stage:document.querySelector('#phase').value}]))
 }
 if(pin){const key=caseKey(d);if(localStorage.getItem(key))localStorage.removeItem(key);else localStorage.setItem(key,'1')}
 studio(d,!!(build||pin||b.closest("#dialog")?.querySelector("h2")?.textContent.includes("Сохран")))
})
