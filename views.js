const link=(text,path,cls='')=>`<a class="${cls}" href="#${path}">${text}</a>`;
const button=(text,action,id='',cls='')=>`<button class="${cls}" data-action="${action}" data-id="${esc(id)}">${text}</button>`;
const badge=(text,cls='')=>`<span class="badge ${cls}">${esc(text)}</span>`;
const external=(url,text)=>safeUrl(url)?`<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`:'';
const avatar=p=>`<span class="avatar" aria-hidden="true"${p?.avatarMediaId?` data-avatar-id="${esc(p.avatarMediaId)}"`:''}>${p===state.company&&p.name==='Линия'&&!p.avatarMediaId?'<img src="assets/line-avatar.webp" alt="" width="320" height="320">':esc((p?.name||'ТБ').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase())}</span>`;
const field=(label,name,value='',type='text',attrs='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const area=(label,name,value='',attrs='required')=>`<label class="field">${label}<textarea aria-label="${esc(label)}" name="${name}" maxlength="10000" ${attrs}>${esc(value)}</textarea></label>`;
const select=(label,name,options,value)=>`<label class="field">${label}<select aria-label="${esc(label)}" name="${name}">${options.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return `<option value="${v}" ${String(value)===String(v)?'selected':''}>${t}</option>`}).join('')}</select></label>`;
const empty=(title,text,action='')=>`<div class="empty"><h2>${title}</h2><p>${text}</p>${action}</div>`;
const section=(title,content,action='')=>`<section class="section"><div class="section-head"><h2>${title}</h2>${action}</div>${content}</section>`;
const head=(title,sub='',action='')=>`<header><div><h1>${esc(title)}</h1>${sub?`<p class="muted">${sub}</p>`:''}</div><div class="actions">${action}</div></header>`;
const form=(type,id,body,extra='')=>`<form class="form" data-form="${type}" data-id="${esc(id)}" ${extra}>${body}</form>`;
const submit=(text,value='',cls='primary')=>`<button type="submit" class="${cls}" ${value?`name="intent" value="${value}"`:''}>${text}</button>`;
const facts=items=>`<dl class="facts">${items.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const sidebarSymbols = {
 tasks:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m7 12 3 3 7-7"/>',
 overview: '<path d="M3 10.1c0-1 .35-1.6 1.1-2.2l6-5a3 3 0 0 1 3.8 0l6 5c.75.6 1.1 1.2 1.1 2.2v8.1a2.8 2.8 0 0 1-2.8 2.8h-3.8v-6a1 1 0 0 0-1-1h-2.8a1 1 0 0 0-1 1v6H5.8A2.8 2.8 0 0 1 3 18.2Z"/>',
 requests: '<rect x="4" y="3" width="16" height="18" rx="3.5"/><path d="M8 8h8m-8 4h8m-8 4h4"/>',
 bloggers: '<circle cx="9" cy="8" r="3.65"/><path d="M2 19.5c0-3.3 2.9-5.3 7-5.3s7 2 7 5.3M15.5 4.6a3.6 3.6 0 0 1 0 6.8m2.5 3c2.5.8 4 2.55 4 5.1"/>',
 campaigns: '<path d="M8 15H5.5A3.5 3.5 0 0 1 2 11.5v-1A3.5 3.5 0 0 1 5.5 7H8c3 0 5.9-1.5 8.5-3.5a1 1 0 0 1 1.6.8v13.4a1 1 0 0 1-1.6.8C13.9 16.5 11 15 8 15ZM8 7v8m-3 0 1.35 5a1.5 1.5 0 0 0 1.45 1.1H10l-1.5-6M21 9.2a4 4 0 0 1 0 3.6"/>',
 messages: '<path d="M21.5 11.5c0 5-4.1 8.6-9.5 8.6-1.4 0-2.6-.2-3.8-.6L3 21l1.55-4.3a8 8 0 0 1-2.05-5.2c0-4.9 4.1-8.6 9.5-8.6s9.5 3.7 9.5 8.6Z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" stroke-width="2.45"/>',
 profile: '<circle cx="12" cy="7" r="4.25"/><path d="M4 20.5c0-4 3.2-6.3 8-6.3s8 2.3 8 6.3"/>'
};
function sidebarIcon(name){
 return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sidebarSymbols[name]}</svg>`;
}

function profileNavigation(active){
 const advertiser = role === 'advertiser';
 const account = advertiser ? state.company : person(personId);
 const handle = profileHandle(account);
 const selected = ['company-profile','creator-profile','saved'].includes(active);
 return `<div class="profile-switch">
  <button type="button" class="nav account-button${selected?' active':''}" data-action="role-menu"
   aria-label="Профиль: ${esc(account.name)}" aria-expanded="false" aria-controls="role-menu"${selected?' aria-current="location"':''}>
   ${avatar(account)}<span class="profile-name">${esc(account.name)}</span>${handle ? `<span class="profile-handle" title="${esc(handle)}">${esc(handle)}</span>` : ''}
  </button>
  <div id="role-menu" class="role-menu" hidden>
   <div class="account-identity">${avatar(account)}<span>${esc(account.name)}<small>${advertiser?'Рекламодатель':'Блогер'}</small></span></div>
   ${link('Мой профиль',advertiser?'company-profile':'creator-profile')}
   ${link('Сохранённые блогеры','saved')}
   <small>Переключить кабинет</small>
   ${button('Рекламодатель','switch','advertiser')}
   ${button('Блогер','switch','blogger')}
   ${advertiser?'':select('Демо-профиль','demoPerson',state.people.map(p=>[p.id,p.name]),personId)}
  </div>
 </div>`;
}
function shell(){
 const [page,id,view]=route(),advertiser=role==='advertiser';
 const workspace=advertiser?'campaigns':'projects';
 const active=page==='deal'&&view==='chat'?'messages':
  page==='requests'&&(id==='mine'||view==='mine')&&!advertiser?'projects':({
  article:'overview',tasks:'tasks',team:'messages',campaign:'campaigns',create:'campaigns',
  profile:advertiser&&campaignById(view)?'campaigns':'bloggers',
  bloggers:advertiser&&campaignById(id)?'campaigns':'bloggers',
  compare:advertiser&&campaignById(id)?'campaigns':'bloggers',add:'campaigns',invite:'campaigns',deal:workspace,
 })[page]||page;
 const notices=state.events.filter(e=>!e.read&&canSeeEvent(e)).length;
 const unread=conversationRows().reduce((total,conversation)=>total+conversation.unread,0);
 const shared=[['overview','Главная'],advertiser?['bloggers','Блогеры']:['requests','Открытые проекты']];
 const personal=[['tasks','Задачи'],advertiser?['campaigns','Мои кампании']:['projects','Мои сотрудничества','campaigns'],['messages','Сообщения']];
 const group=(title,items,extra='')=>`<div class="nav-group" role="group" aria-label="${title}">
  <div class="nav-group-links">${items.map(([id,text,symbol=id])=>{
   const count = id==='messages' ? unread : 0;
   const accessibleLabel = count ? ` aria-label="${text}, есть непрочитанные"` : '';
   return `<a href="#${id}" class="nav ${active===id?'active':''}"${active===id?' aria-current="page"':''}${accessibleLabel}>
    <span class="nav-symbol">${sidebarIcon(symbol)}${count?`<span class="unread-dot message-dot" aria-hidden="true"></span>`:''}</span>${text}
   </a>`;
  }).join('')}${extra}</div>
 </div>`;
 const sidebar=$('#sidebar');
 sidebar.classList.remove('is-mobile-menu-open');
 sidebar.innerHTML=`<div class="sidebar-heading">${link('<img class="brand-mark" src="assets/logo-wordmark.svg" alt="Bloggo">','overview','brand')}
 <div class="sidebar-heading-actions"><button type="button" class="mobile-pal" data-bot aria-label="Открыть помощника Bloggo">${face(tone())}</button><a class="notification-button ${page==='notifications'?'active':''}" href="#notifications"${page==='notifications'?' aria-current="page"':''} aria-label="Уведомления${notices?', есть непрочитанные':''}" title="Уведомления">${icon('bell')}${notices?`<span class="unread-dot notification-dot" aria-hidden="true"></span>`:''}</a>
 <button type="button" class="sidebar-mobile-toggle" data-action="mobile-menu" aria-expanded="false" aria-controls="sidebar-nav sidebar-account" aria-label="Открыть меню" title="Открыть меню">${icon('menu')}</button></div></div>
 <nav id="sidebar-nav" data-mobile-navigation aria-label="Основная навигация">${group('Публичные страницы',shared)}${group('Личный кабинет',personal)}</nav>
 <div id="sidebar-account" class="bottom" data-mobile-navigation>
 <div id="companion">${companion()}</div>${profileNavigation(active)}<div class="sidebar-utilities">${link(icon('help')+'Помощь','help','sidebar-help')}</div></div>`;
}
function homeSection(label,content){
 return `<section class="section" aria-label="${label}">${content}</section>`;
}
function editorialAuthor(){
 return role==='blogger'?person(personId).name:state.company.contact||state.company.name;
}
const homeStoryExamples=[
 {account:'advertiser:company',text:'Три образа из нашей новой капсулы. Какой надели бы на прогулку?',cover:'style'},
 {account:'blogger:1',text:'Одна рубашка, три образа. Собрала варианты на работу, прогулку и вечер.',cover:'street'},
];
function visibleHomeStories(){
 const own=messageAccount(),latest=new Map();
 for(const story of state.stories||[]){
  if(!latest.has(story.account))latest.set(story.account,story);
 }
 for(const story of homeStoryExamples){
  if(story.account===own||latest.has(story.account))continue;
  if(story.account==='advertiser:company'&&state.company.name!=='Линия')continue;
  latest.set(story.account,story);
 }
 const entries=Array.from(latest,([account,story])=>{
  if(account==='advertiser:company')return {account,name:state.company.name,avatarMediaId:state.company.avatarMediaId,
   story,profile:role==='advertiser'?'company-profile':''};
  const author=account?.startsWith('blogger:')?person(account.slice('blogger:'.length)):null;
  return author?{account,name:author.name,avatarMediaId:author.avatarMediaId,story,profile:account===own?'creator-profile':'profile/'+author.id}:null;
 }).filter(Boolean);
 return entries.sort((a,b)=>Number(b.account===own)-Number(a.account===own));
}
function homeStories(){
 const add=`<li>${button(`<span class="avatar home-story-add-icon">${icon('plus')}</span><span>Добавить сторис</span>`,'add-story','','home-story-trigger home-story-add')}</li>`;
 const stories=visibleHomeStories().map(item=>`<li><button type="button" class="home-story-trigger" data-action="home-story" data-id="${esc(item.account)}"
  aria-label="Смотреть сторис: ${esc(item.name)}">${avatar(item)}<span>${esc(item.name)}</span></button></li>`);
 return homeSection('Сторис',`<ul class="home-story-strip">${add}${stories.join('')}</ul>`);
}
function openEditorialDialog(title,content){
 const dialog=$('#dialog');
 dialog.innerHTML=`<header class="editorial-dialog-heading"><h2 id="editorial-dialog-title">${esc(title)}</h2>${button('Закрыть','close-dialog','','text')}</header>${content}`;
 dialog.setAttribute('aria-labelledby','editorial-dialog-title');
 dialog.addEventListener('close',()=>dialog.removeAttribute('aria-labelledby'),{once:true});
 applyTypography(dialog);
 dialog.showModal();
 return dialog;
}
async function shareArticle(id){
 const article=homeArticles.find(article=>article.id===id);
 if(!article)return;
 const url=new URL(location.href);
 url.hash='article/'+id;
 if(typeof navigator.share==='function'){
  try{
   await navigator.share({title:article.title,url:url.href});
   return;
  }catch(error){if(error.name==='AbortError')return;}
 }
 try{
  await navigator.clipboard.writeText(url.href);
  toast('Ссылка на статью скопирована');
 }catch{
  const dialog=openEditorialDialog('Поделиться статьей',field('Ссылка на статью','share',url.href,'url','readonly'));
  dialog.querySelector('input').select();
 }
}

const homeArticles=[
 {
  id:'brief',author:'Катрин',hook:'Как оставить в брифе место для идеи?',tags:['совет','дляблогеров'],published:'2026-12-08',title:'Как написать бриф, в котором есть место для идеи',
  summary:'Что зафиксировать до съемки и что обсудить с автором.',
  paragraphs:[
   'Сформулируйте задачу в одном предложении. Что зритель должен понять о продукте и какое действие может сделать после просмотра?',
   'Обязательные сведения соберите отдельно. Укажите условия акции, срок и ссылку. Если промокод должен появиться в самом начале, согласуйте конкретный момент в сценарии.',
   'Попросите автора предложить сцену и реплики. Тогда до съемки можно проверить точность предложения и обсудить, как история будет звучать для его аудитории.',
  ],
 },
 {
  id:'report',author:'Катрин',hook:'Просмотров больше. А заказов?',tags:['разборкейса'],published:'2026-12-05',title:'Как сравнить результаты двух интеграций',
  summary:'Какие данные нужны, чтобы объяснить итог кампании.',
  paragraphs:[
   'В учебном примере бренд заказал два ролика. Один получил больше просмотров, другой привел больше первых заказов. Если цель кампании — новые покупатели, основание для сравнения нужно искать в данных о заказах.',
   'Сначала проверьте, за один ли период посчитаны результаты. Затем сверьте источник данных и правило учета. Например, засчитывает ли отчет отмененные и повторные заказы.',
   'Сохраните рядом с показателем ссылку на принятую публикацию. Так команда сможет объяснить, с каким выходом связан результат.',
  ],
 },
 {
  id:'version',author:'Катрин',hook:'Три версии ролика. Какая пойдёт в эфир?',tags:['история'],published:'2026-12-03',title:'Три версии ролика перед выходом',
  summary:'Как команда сверила файл и сохранила подачу автора.',
  paragraphs:[
   'Представим команду перед публикацией интеграции. В переписке лежат три монтажа. Бренд написал «согласовано», а блогер после этого дослал файл с новым титром.',
   'Менеджер открывает карточку размещения и сверяет номер версии с решением. Новый файл возвращают на проверку, поскольку в нем изменился текст, который увидит зритель.',
   'После согласования все участники могут открыть один и тот же материал. В истории остается видно, что изменилось и почему команда выбрала эту версию.',
  ],
 },
];

function articleTags(article){
 return `<span class="editorial-tags">${article.tags.map(tag=>`<span>#${esc(tag)}</span>`).join('')}</span>`;
}
function editorialSignature(name){
 return `<span class="editorial-signature">${avatar({name})}<strong>${esc(name)}</strong></span>`;
}
const articleDate = value => value.split('-').reverse().join('/');
function homePopular(all=false){
 const categories = {brief:'Совет', report:'Разбор кейса', version:'За кадром'};
 return `<section class="magazine" aria-labelledby="magazine-title">
  <header class="magazine-header"><h2 id="magazine-title">Статьи</h2>
   <div class="magazine-tools">${all?'':link('Все статьи','articles','magazine-more')}
   ${all?'':`
   <div class="magazine-controls">
    <button type="button" class="article-back" data-article-step="-1" aria-controls="article-track" aria-label="Предыдущие статьи" disabled>${icon('arrow')}</button>
    <button type="button" data-article-step="1" aria-controls="article-track" aria-label="Следующие статьи" disabled>${icon('arrow')}</button>
   </div>
  `}</div></header>
  <div class="covers" id="article-track">${homeArticles.map(article => `
   <article>
    <a class="cover cover-${article.id}" href="#article/${article.id}">
     <span class="cover-type">${categories[article.id]}</span>
     <h3>${esc(article.hook)}</h3>
    </a>
    <footer class="byline">
     <button data-byline="${article.id}" aria-label="Все статьи автора ${esc(article.author)}">
      <span class="editorial-signature"><img class="author-photo" src="assets/article-author.webp" alt="" width="34" height="34"><strong>${esc(article.author)}</strong></span>
     </button>
     <time datetime="${article.published}">${articleDate(article.published)}</time>
    </footer>
   </article>`).join('')}
  </div></section>`;
}
function articlesView(){
 return link('← На главную','overview','crumb')+`<div class="bg-home article-directory">${homePopular(true)}</div>`;
}
function authorArticles(id){
 const {author} = homeArticles.find(article => article.id === id);
 const links = homeArticles.filter(article => article.author === author).map(article =>
  link(`${esc(article.title)}<small>${articleDate(article.published)}</small>`, 'article/'+article.id, 'bg-task')
 );
 openEditorialDialog('Статьи · '+author,`<div class="inside">${links.join('')}</div>`);
}
const commentReactions={useful:['👍','Полезно'],support:['👏','Поддерживаю'],thanks:['✨','Спасибо']};
function articleComment(id,item,parent){
 const current=messageAccount(),likes=item.likes||[],reactions=item.reactions||{},liked=likes.includes(current);
 const keys=Object.values(reactions),counts=Object.entries(commentReactions).map(([key,[emoji,label]])=>
  ({key,emoji,label,count:keys.filter(value=>value===key).length}));
 const picked=counts.filter(reaction=>reaction.count);
 const commentId=esc(item.id),target=esc(id+':'+item.id);
 return `<article class="editorial-comment" id="article-comment-${commentId}" tabindex="-1">
  <div class="editorial-meta">${editorialSignature(item.author)}<time datetime="${esc(item.at)}">${stamp(item.at)}</time>${item.example?'<small>Пример комментария</small>':''}</div>
  ${parent?`<p class="editorial-comment-parent">В ответ · ${esc(parent.author)}</p>`:''}
  <p class="editorial-comment-text">${esc(item.text)}</p>
  <div class="editorial-comment-actions">
   <button type="button" class="editorial-comment-like" id="comment-like-${commentId}" data-action="comment-like" data-id="${target}" aria-pressed="${liked}" aria-label="Нравится комментарий · ${esc(item.author)}" title="Нравится">${icon('heart')}${likes.length?`<span>${likes.length}</span>`:''}</button>
   <details class="editorial-reactions">
    <summary id="comment-reactions-${commentId}" aria-label="Реакции на комментарий · ${esc(item.author)}${keys.length?', всего '+keys.length:''}" title="Реакции">
     ${icon('smile')}${picked.map(reaction=>`<span>${reaction.emoji} ${reaction.count}</span>`).join('')}
    </summary>
    <div class="editorial-reaction-options" role="group" aria-label="Выбрать реакцию">
     ${counts.map(reaction=>`<button type="button" data-action="comment-react" data-id="${target}:${reaction.key}" aria-pressed="${reactions[current]===reaction.key}">${reaction.emoji} ${reaction.label}</button>`).join('')}
    </div>
   </details>
   <details class="editorial-reply">
    <summary aria-label="Ответить на комментарий · ${esc(item.author)}">Ответить</summary>
    ${form('article-comment',id,area('Ваш ответ','text','','required maxlength="1400"')+submit('Отправить ответ'),`data-parent="${commentId}"`)}
   </details>
  </div>
 </article>`;
}
function articleComments(id,comments){
 const byId=new Map(comments.map(comment=>[comment.id,comment])),replies=new Map(),roots=[];
 for(const item of comments){
  if(item.threadId&&byId.has(item.threadId)){
   if(!replies.has(item.threadId))replies.set(item.threadId,[]);
   replies.get(item.threadId).push(item);
  }else roots.push(item);
 }
 const list=roots.length?`<ul class="editorial-comment-list">${roots.map(root=>{
  const thread=replies.get(root.id)||[];
  return `<li>${articleComment(id,root)}${thread.length?`<ul class="editorial-thread-replies">${thread.map(item=>
   `<li>${articleComment(id,item,byId.get(item.replyTo))}</li>`).join('')}</ul>`:''}</li>`;
 }).join('')}</ul>`:'<p class="muted">Комментариев пока нет. Можно оставить первый.</p>';
 return section('Комментарии',list+form('article-comment',id,
  area('Ваш комментарий','text','','required maxlength="1400"')+submit('Отправить комментарий')
 ));
}
function articleView(id){
 const article=homeArticles.find(item=>item.id===id);
 if(!article)return missing();
 const interaction=state.articleInteractions?.[id],likes=interaction?.likes||[],comments=interaction?.comments||[];
 const liked=likes.includes(messageAccount());
 const related=homeArticles.filter(item=>item.id!==id).map(item=>
  link(`<div class="home-article-cover" aria-hidden="true"></div><div class="home-article-copy">${articleTags(item)}<h3>${esc(item.title)}</h3></div>`,
   'article/'+item.id,'home-article-card home-article-card--'+item.id)
 );
 return link('← Все статьи','articles','crumb')+`<div class="editorial-layout">
  <article class="editorial-article home-article-card--${article.id}">
   <header><div><h1>${esc(article.title)}</h1>
   <div class="editorial-meta">${editorialSignature(article.author)}<time datetime="${article.published}">${articleDate(article.published)}</time></div>${articleTags(article)}</div></header>
   <div class="home-article-cover" aria-hidden="true"></div>
   <div class="editorial-article-body">${article.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</div>
   <div class="editorial-actions" aria-label="Действия со статьей">
    <button type="button" class="editorial-like" data-action="article-like" data-id="${article.id}" aria-pressed="${liked}" aria-label="Нравится" title="Нравится">${icon('heart')}<span>${likes.length}</span></button>
    <button type="button" class="editorial-share" data-action="article-share" data-id="${article.id}" aria-label="Поделиться статьёй" title="Поделиться статьёй">${icon('send')}</button>
   </div>
   ${articleComments(id,comments)}
  </article>
  <section class="editorial-related" aria-label="Другие статьи"><h2>Рекомендуем</h2>${related.join('')}</section>
 </div>`;
}

function taskPage(current=''){
 const advertiser=role==='advertiser',name=advertiser?(state.company.contact||state.company.name):person(personId).name;
 const all=tasks().sort(homeTaskOrder);
 const actionable=all.filter(t=>current?t.timing===current:t.timing!=='later');
 const upcoming=all.filter(t=>t.timing==='later');
 const waiting=waitingItems().sort(homeTaskOrder),done=completedToday();
 const allFilters=[['','Все'],['today','Сегодня'],['overdue','Просрочено']];
 const filters=`<nav class="workspace-filters task-filters" aria-label="Фильтр задач">${allFilters.map(([id,label])=>
  `<a class="task-filter ${id===current?'active':''}" href="#tasks${id?'/'+id:''}"${id===current?' aria-current="page"':''}>${label}</a>`
 ).join('')}</nav>`;
 const cards=items=>`<div class="home-actions">${items.map(simpleActionCard).join('')}</div>`;
 const taskList=actionable.length?cards(actionable):`<div class="home-empty"><p>${current?'В этом списке пока нет задач.':'Сейчас нет задач, требующих вашего действия.'}</p></div>`;
 const activityList=done.length?`<ul class="home-done-list">${done.map(item=>`<li>${link(esc(item.text),item.path)}</li>`).join('')}</ul>`:'<p class="muted">Здесь появятся выполненные вами действия.</p>';
 return `<div class="home-simple tasks-page">
  <header class="home-greeting"><h1>${esc(name)}, привет!</h1></header>
  <div class="home-workspace">
   <div class="home-main"><section aria-label="Задачи к выполнению">${filters}${taskList}</section>${!current?section('Предстоит', (upcoming.length?cards(upcoming):'')+publicationAgenda(ownDeals())):''}${personalWorkSummary()}</div>
   <div class="home-aside">
    <section class="home-side-panel"><h2>Сделано сегодня</h2>${activityList}</section>
    ${waiting.length?section('Жду ответа',`<div class="home-wait-list">${waiting.map(simpleWaitingRow).join('')}</div>`):''}
    ${link('Новости проекта','team','home-side-link')}
   </div>
  </div>
 </div>`;
}
function homeTaskOrder(a,b){const rank={overdue:0,today:1,unscheduled:2,later:3};return (rank[a.timing]??2)-(rank[b.timing]??2)||(a.due&&b.due?a.due.localeCompare(b.due):0)||dashboardTaskRank(a)-dashboardTaskRank(b)}
function homeTaskTiming(item){if(!item.due)return '';return `<span class="home-stage-timing">${item.timing==='today'?badge('Сегодня','workspace-today'):(item.timing==='overdue'?badge('Просрочено','amber'):'')+'<span>Срок: '+shortHomeDate(item.due)+'</span>'}</span>`}
function shortHomeDate(day){if(!day)return '';const d=new Date(day+'T12:00:00'),months=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];return d.getDate()+' '+months[d.getMonth()]+(d.getFullYear()!==new Date(today()+'T12:00:00').getFullYear()?' '+d.getFullYear():'')}
function simpleActionCard(t){
 const [,id]=t.path.split('/'),d=dealById(t.dealId||id),c=campaignById(d?.campaignId||id);
 if(!c)return '';
 const action=t.text.replace('Проверить неполучение оплаты','Уточнить оплату').replace('Подтвердить условия','Согласовать условия').replace('Проверить и отметить оплату','Отметить оплату');
 const terms=d&&currentTerms(d);
 const contact=role==='advertiser'?d&&person(d.personId)?.name:c.brand;
 const amount=terms&&t.path.endsWith('/payment')?money(terms.price):'';
 return `<a class="home-action-card compact-task-card" href="#${esc(t.path)}">
  <div class="compact-task-copy">
   <h3>${esc(action)}</h3>
   <p class="compact-task-project">${esc([c.name,contact].filter(Boolean).join(' · '))}</p>
   <div class="compact-task-meta">
    ${homeTaskTiming(t)}
    ${amount?`<span class="compact-task-amount">${amount}</span>`:''}
   </div>
  </div>
  <span class="workspace-row-arrow" aria-hidden="true">${icon('arrow')}</span>
 </a>`;
}
function simpleWaitingRow(item){
 const parts=item.path.split('/'),d=item.dealId?dealById(item.dealId):parts[0]==='deal'?dealById(parts[1]):null,c=d?campaignById(d.campaignId):campaignById(parts[1]),p=d?.placements.find(p=>p.id===item.placementId),detail=d?(role==='advertiser'?person(d.personId).name:(c.brand||'Рекламодатель'))+(p?' · Размещение '+p.number:''):'';
 return `<a class="home-wait-row" href="#${esc(item.path)}"><div class="home-wait-copy"><h3>${esc(c?.name||item.sub)}</h3><p>${esc(item.text)}</p>${detail?`<small>${esc(detail)}</small>`:''}${homeTaskTiming(item)}</div><span class="home-wait-arrow" aria-hidden="true">${icon('arrow')}</span></a>`;
}

function progressOf(d){const t=currentTerms(d),total=3+t.qty*(t.script?4:3);let done=(d.status==='completed'?1:0)+(t.approved.advertiser&&t.approved.blogger?1:0)+(d.payment.status==='confirmed'?1:0);for(const p of d.placements){if(t.script&&latest(p.scriptVersions)?.status==='approved')done++;if(latest(p.finalVersions)?.status==='approved')done++;if(p.publication?.status==='approved')done++;if(latest(p.statsVersions)?.status==='approved')done++;}return {done,total,percent:Math.round(done/total*100)}}
function widgetProgress(ds){const values=ds.map(progressOf),done=values.reduce((n,p)=>n+p.done,0),total=values.reduce((n,p)=>n+p.total,0);return total?`<div class="widget-progress-label"><span>Этапы выполнены</span><strong>${done} из ${total}</strong></div><div class="widget-progress" role="progressbar" aria-label="Выполнение этапов" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span style="width:${Math.round(done/total*100)}%"></span></div>`:'<p class="muted">Подбор авторов · работа еще не началась</p>'}
function campaignWidget(c){const ds=campaignDeals(c).filter(participating),needs=tasks().filter(t=>t.path.includes(c.id)||ds.some(d=>t.path.includes(d.id))).length,published=ds.flatMap(d=>d.placements).filter(p=>p.publication?.status==='approved').length;return `<article class="dashboard-project"><div class="widget-top"><span>${esc(c.brand||state.company.name)}</span>${badge(needs?'Действий: '+needs:'В работе',needs?'purple':'')}</div><h3>${link(esc(c.name),'campaign/'+c.id)}</h3><p class="widget-date">${date(c.start)} — ${date(c.end)}</p>${widgetProgress(ds)}<div class="widget-footer"><span>Авторов: ${ds.length} из ${c.request.target} · Публикаций принято: ${published}</span>${link('К кампании →','campaign/'+c.id)}</div></article>`}
function collaborationWidget(d){const c=campaignById(d.campaignId),task=tasks().find(t=>t.path.includes(d.id)),p=d.placements.find(p=>latest(p.statsVersions)?.status!=='approved');return `<article class="dashboard-project"><div class="widget-top"><span>${esc(c.brand||'Рекламодатель')}</span>${badge(d.status==='negotiation'?'Условия':'В работе',d.status==='negotiation'?'purple':'')}</div><h3>${link(esc(c.name),'deal/'+d.id)}</h3><p class="widget-date">Публикация: ${date(currentTerms(d).date)}</p>${widgetProgress([d])}<p class="widget-next">${esc(task?task.text:d.status==='negotiation'?dealStatus(d):p?placementStatus(p,d):d.payment.status==='sent'?'Подтвердите получение оплаты':'Ожидаем завершения сотрудничества')}</p><div class="widget-footer"><span>${money(currentTerms(d).price)} · ${currentTerms(d).qty} размещ.</span>${link('Открыть →',task?.path||'deal/'+d.id)}</div></article>`}
function dashboardTask(t){return `<a class="dashboard-task" href="#${t.path}"><span><strong>${esc(t.text)}</strong><small>${esc(t.sub)}</small></span>${icon('arrow')}</a>`}
function dashboardWaiting(ds,ts){const waiting=ds.filter(d=>!ts.some(t=>t.path.includes(d.id)));return waiting.length?`<div class="dashboard-waiting">${waiting.slice(0,3).map(d=>`<a href="#deal/${d.id}"><strong>${esc(campaignById(d.campaignId).name)}</strong><small>${role==='advertiser'?esc(person(d.personId).name):esc(campaignById(d.campaignId).brand||'Рекламодатель')} · ${d.status==='negotiation'?esc(dealStatus(d)):role==='advertiser'?'Ждем блогера':'Ждем рекламодателя'}</small></a>`).join('')}</div>${waiting.length>3?link('Все сотрудничества →',role==='advertiser'?'campaigns':'projects'):''}`:'<p class="dashboard-quiet">Нет ожидающих ответов.</p>'}
function publicationAgenda(ds){const entries=ds.filter(d=>d.status==='active').flatMap(d=>d.placements.filter(p=>!p.publication).map(p=>({d,p,date:p.plannedDate||currentTerms(d).date}))).sort((a,b)=>a.date.localeCompare(b.date));return entries.length?`<div class="publication-agenda">${entries.slice(0,5).map(({d,p,date:day})=>`<a href="#deal/${d.id}/placement/${p.id}" class="agenda-entry"><time datetime="${day}"><strong>${new Date(day+'T12:00:00').getDate()}</strong><span>${new Date(day+'T12:00:00').toLocaleDateString('ru-RU',{month:'short'})}</span></time><span class="agenda-copy"><strong>${esc(campaignById(d.campaignId).name)}</strong><small>${esc(role==='advertiser'?person(d.personId).name:campaignById(d.campaignId).brand||'Рекламодатель')} · ${esc(currentTerms(d).format)} · Размещение ${p.number}</small></span>${day<today()?badge('Дата прошла','amber'):badge(day===today()?'Сегодня':date(day))}${icon('arrow')}</a>`).join('')}</div><p class="muted agenda-note">Плановые даты из согласованных условий. При переносе нужно обновить договоренность.</p>`:'<p class="dashboard-quiet">Нет публикаций, ожидающих выхода.</p>'}

function campaignsView(current=''){
 const campaigns=state.campaigns.filter(canManageCampaign);
 const active=campaigns.filter(c=>c.status==='active');
 const archived=campaigns.filter(c=>c.status!=='active');
 const withReplies=active.filter(c=>c.request.applications.some(a=>a.status==='pending'));
 const completed=current==='archive',shown=completed?archived:active;
 const tabs=`<nav class="workspace-filters" aria-label="Статус кампании">
  <a href="#campaigns"${completed?'':' aria-current="page"'}>В работе <span>${active.length}</span></a>
  <a href="#campaigns/archive"${completed?' aria-current="page"':''}>Архив <span>${archived.length}</span></a>
 </nav>`;
 const replySignal=withReplies.length?`<p class="campaign-reply-signal">Кампаний с новыми откликами · ${withReplies.length}</p>`:'';
 return head('Мои кампании','',link('Создать кампанию','create','button primary'))+
  `<div class="campaign-list-toolbar">${tabs}${completed?'':replySignal}</div>`+
  (shown.length?`<div class="campaign-register">${shown.map(c=>{
   const deals=campaignDeals(c);
   const working=deals.filter(d=>d.status==='active').length;
   const pending=c.request.applications.filter(a=>a.status==='pending').length;
   const path='campaign/'+c.id;
   const label=c.status==='cancelled'?'Отменена':c.status==='completed'?'Завершена':working?'Сотрудничеств в работе · '+working:'Подбор авторов';
   return `<article class="campaign-entry">
    <div class="campaign-identity"><span class="campaign-glyph" aria-hidden="true">${icon('campaigns')}</span><div>
     <h2>${link(esc(c.name),path,'campaign-entry-link')}</h2><p>${esc(c.brand||state.company.name)} · ${shortHomeDate(c.start)} — ${shortHomeDate(c.end)}</p>
    </div></div>
    <div class="campaign-entry-status">${pending&&!completed?link('Отклики · '+pending,path+'/recruitment','campaign-reply-label'):`<span>${label}</span>`}</div>
    <div class="campaign-entry-budget"><span>Бюджет</span><strong>${money(c.budget)}</strong></div>
    <span class="workspace-row-arrow" aria-hidden="true">${icon('arrow')}</span>
   </article>`;
  }).join('')}</div>`:
  empty(completed?'Архив пуст':'Пока нет кампаний',completed?'Завершённые и отменённые кампании появятся здесь.':'Создайте кампанию, чтобы пригласить блогеров или открыть набор.'));
}
function campaignForm(){
 const menu=[
  ['campaign-goal','Задача и бюджет'],
  ['campaign-brief','Бриф для блогеров'],
  ['campaign-terms','Оплата и согласование'],
 ];
 const sections=`<nav class="campaign-form-menu" aria-label="Разделы кампании">
  <h2>Разделы кампании</h2>
  ${menu.map(([id,label])=>button(label,'campaign-form-section',id,'campaign-form-jump')).join('')}
 </nav>`;
 const content=`<section class="campaign-form-section" aria-labelledby="campaign-goal">
  <h2 id="campaign-goal" tabindex="-1">${menu[0][1]}</h2>
  <div class="form-grid">
   ${field('Название кампании','name','','text','required maxlength="80"')}
   ${field('Название бренда','brand','','text','required maxlength="100"')}
  </div>
  ${area('Продукт и цель кампании','product')}
  <div class="form-grid">
   ${field('Ссылка на продукт или сайт','site','','url')}
   ${field('Аудитория и география','audience','','text','required maxlength="300"')}
  </div>
  <div class="form-grid">
   ${field('Общий бюджет кампании, ₽','budget','','number','min="1" max="100000000" required')}
   ${field('Количество блогеров','target',1,'number','min="1" max="100" required')}
  </div>
  <div class="form-grid">
   ${field('Начало кампании','start','','date','required')}
   ${field('Окончание кампании','end','','date','required')}
  </div>
 </section>
 <section class="campaign-form-section" aria-labelledby="campaign-brief">
  <h2 id="campaign-brief" tabindex="-1">${menu[1][1]}</h2>
  <div class="form-grid campaign-form-three">
   ${select('Площадка','platform',cataloguePlatforms,'VK')}
   ${select('Формат','format',['Видео','Пост','Истории'],'Видео')}
   ${field('Размещений на одного блогера','qty',1,'number','min="1" max="10" required')}
  </div>
  <div class="form-grid video-fields">
   ${select('Ориентация видео','orientation',[['','Не указана'],['vertical','Вертикальное 9:16'],['horizontal','Горизонтальное 16:9'],['square','Квадратное 1:1']],'')}
   ${field('Длительность видео, сек.','duration','','number','min="1" max="3600"')}
  </div>
  <div class="form-grid">
   ${area('Состав работ','deliverables','Показать продукт в использовании.')}
   ${area('Требования к автору и контенту','requirements','Аудитория соответствует задаче кампании. Материал согласовывается до публикации.')}
  </div>
  <div class="form-grid">
   ${area('Что предоставляет бренд','provides','Информация о продукте и материалы бренда. Условия передачи продукта согласуем отдельно.')}
   ${area('Референсы: по одной ссылке на строку','refs','','')}
  </div>
 </section>
 <section class="campaign-form-section" aria-labelledby="campaign-terms">
  <h2 id="campaign-terms" tabindex="-1">${menu[2][1]}</h2>
  <div class="form-grid">
   ${field('Оплата одному блогеру: от, ₽','priceMin',10000,'number','min="1" required')}
   ${field('Оплата одному блогеру: до, ₽','priceMax',20000,'number','min="1" required')}
  </div>
  <div class="form-grid">
   ${area('Порядок и срок оплаты','payment','Оплата в течение 5 рабочих дней после приемки публикации.')}
   ${field('Через сколько дней после публикации нужна статистика','statsDays',7,'number','min="1" max="90" required')}
  </div>
  <label class="check"><input type="checkbox" name="script" checked>Сначала согласовать сценарий, затем готовый материал</label>
 </section>
 <div class="actions">${submit('Создать без публикации','draft','')}${submit('Создать и опубликовать заявку','publish')}</div>
 <p class="notice">Заявка нужна для открытого набора. Приглашать авторов из каталога можно и без публикации заявки.</p>`;
 return head('Новая кампания','',button('Сохранить черновик','save-campaign-draft'))+`<div class="campaign-create">${sections}${form('campaign','',content)}</div>`;
}
function briefDetails(c){
 const b=c.brief;
 const rows=[['Бренд',c.brand||'Катрин · бренд'],['Задача',c.product],['Аудитория',c.audience],
  ['Состав работ',b.deliverables],['Требования',b.requirements],['Бренд предоставляет',b.provides],
  ['Оплата',b.payment],['Согласование',b.script?'Сценарий → готовый материал':'Готовый материал'],
  ['Статистика','Через '+b.statsDays+' дней после публикации']];
 return `${c.site?`<p>${external(c.site,'Сайт бренда')}</p>`:''}
  <dl class="brief-list">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd class="brief-copy">${esc(value)}</dd></div>`).join('')}</dl>`;
}
function briefView(c){
 const b=c.brief;
 return facts([['Площадка и формат',esc(b.platform+' · '+b.format)],['Оплата одному блогеру',money(b.priceMin)+' — '+money(b.priceMax)],
  ['Объем',esc(b.qty)+' размещ. на автора']])+briefDetails(c);
}
function requestStatus(c){return {draft:'Не опубликована',open:'Набор открыт',closed:c.request.reason==='quota'?'Все места заняты':'Набор закрыт'}[c.request.status]}
function campaignView(c,tab='overview',applicationId=''){
 if(!canManageCampaign(c))return missing();
 const ds=campaignDeals(c),active=ds.filter(participating);
 const placements=active.flatMap(d=>d.placements.map(p=>({d,p})));
 const committed=active.filter(d=>d.status!=='negotiation').reduce((n,d)=>n+currentTerms(d).price,0);
 const paid=active.filter(d=>d.payment.status==='confirmed').reduce((n,d)=>n+currentTerms(d).price,0);
 const path='campaign/'+c.id,closed=c.status!=='active';
 if(['request','bloggers'].includes(tab))tab='recruitment';
 if(tab==='placements')tab='results';
 const status={active:'В работе',completed:'Завершена',cancelled:'Отменена'}[c.status];
 const tabs=[['overview','Сводка'],['recruitment','Подбор авторов'],['collaborations','Сотрудничества'],['results','Результаты']];
 const nav=`<nav class="workspace-filters campaign-tabs" aria-label="Разделы кампании">${tabs.map(([id,label])=>
  `<a href="#${path}/${id}"${tab===id?' aria-current="page"':''}>${label}</a>`
 ).join('')}</nav>`;
 const top=link('← Мои кампании','campaigns','crumb')+head(c.name,date(c.start)+' — '+date(c.end),badge(status,c.status==='completed'?'green':''))+nav;
 if(tab==='recruitment')return top+campaignRecruitment(c,ds,applicationId);
 if(tab==='collaborations'){
  const allDone=!closed&&active.length&&active.every(d=>d.status==='completed');
  const finish=allDone?section('Завершение кампании',c.request.status==='open'
   ?'<p>Все сотрудничества завершены. Закройте набор, чтобы завершить кампанию.</p>'+button('Закрыть набор','close-request',c.id)
   :button('Завершить кампанию','complete-campaign',c.id,'primary')):'';
  return top+finish+dealRows(ds);
 }
 if(tab==='results')return top+campaignResults(placements);
 const pending=c.request.applications.filter(a=>a.status==='pending').length;
 const dealIds=new Set(ds.map(d=>d.id));
 const next=tasks().sort(homeTaskOrder).find(t=>dealIds.has(t.dealId)||t.path.startsWith(path+'/'));
 const budget=facts([['Общий бюджет',money(c.budget)],['Согласовано с авторами',money(committed)],['Оплату подтвердили',money(paid)]]);
 const recruitment=section('Набор авторов',`<p>${requestStatus(c)} · Занято ${reserved(c)} из ${c.request.target}</p>`,
  link(pending?'Отклики · '+pending:'Подбор авторов',path+'/recruitment','button'));
 const upcoming=next?`<section class="campaign-next-step">
  <span class="home-warm-label">Следующий шаг</span>
  <h2>${link(esc(next.text),next.path)}</h2>
  ${homeTaskTiming(next)}
 </section>`:'';
 return top+budget+
  (committed>c.budget?'<div class="note">Согласованные расходы превышают бюджет кампании.</div>':'')+
  `<div class="campaign-overview-grid">
   ${section('Бриф кампании',briefView(c))}
   <div class="campaign-overview-side">${upcoming}${recruitment}</div>
  </div>`+
  (!closed&&!active.length?section('Управление кампанией',button('Отменить кампанию','cancel-campaign',c.id)):'');
}
function campaignRecruitment(c,deals,applicationId){
 const closed=c.status!=='active',open=c.request.status==='open',used=reserved(c);
 const pending=c.request.applications.filter(a=>a.status==='pending');
 const history=c.request.applications.filter(a=>a.status!=='pending');
 const busy=new Set([...pending,...deals.filter(participating)].map(item=>item.personId));
 const shortlist=c.shortlist.map(person).filter(p=>p&&!busy.has(p.id));
 const negotiating=deals.filter(d=>d.status==='negotiation');
 const declined=deals.filter(d=>d.status==='declined');
 const hasSpace=used<c.request.target;
 const requestAction=closed?'':open?button('Закрыть набор','close-request',c.id):
  hasSpace?button(c.request.status==='draft'?'Опубликовать заявку':'Возобновить набор','publish-request',c.id,'primary'):'';
 const publicRequest=open?link('Посмотреть публичную заявку','requests/'+c.id,'button'):'';
 const minCapacity=Math.max(c.request.target,used)+1;
 const capacity=!closed&&minCapacity<=100?`<details class="reopen-recruitment">
  <summary>Увеличить число мест</summary>
  ${form('capacity',c.id,field('Всего нужно блогеров','target',minCapacity,'number',`min="${minCapacity}" max="100" required`)+submit('Сохранить число мест'))}
 </details>`:'';
 return section('Публичная заявка',
   `<p>${requestStatus(c)} · Занято ${used}/${c.request.target}</p>
   ${requestAction||publicRequest?`<div class="actions">${requestAction}${publicRequest}</div>`:''}
   ${!closed&&!hasSpace?`<p class="muted">${capacity?'Чтобы выбрать ещё автора, увеличьте число мест.':'Достигнут лимит в 100 мест.'}</p>`:''}${capacity}`)+
  section('Новые отклики',pending.length?applicationRows(c,pending):`<p class="muted">${!open&&!closed?'Чтобы получать отклики, откройте набор.':'Новых откликов нет.'}</p>`)+
  section('Подборка',shortlist.length?`<div class="panel">${shortlist.map(p=>`<div class="row">${avatar(p)}<div class="grow">
   <h3>${link(esc(p.name),profilePath(p.id,c.id,'shortlist'))}</h3><small>${esc(p.platform+' · '+p.topic)}</small></div>
   ${!closed&&used<c.request.target?link('Пригласить','invite/'+c.id+'/'+p.id,'button primary'):''}</div>`).join('')}</div>`:
   '<p class="muted">В подборке нет блогеров, ожидающих приглашения.</p>',
   !closed?link('Открыть каталог','bloggers/'+c.id,'button'):'')+
  (negotiating.length?section('Условия на согласовании',dealList(negotiating)):'')+
  (history.length?`<details class="section recruitment-history"${history.some(a=>a.id===applicationId)?' open':''}>
   <summary>История откликов (${history.length})</summary>${applicationRows(c,history)}</details>`:'')+
  (declined.length?`<details class="section recruitment-history"><summary>Отклонённые условия (${declined.length})</summary>${dealList(declined)}</details>`:'');
}
function applicationRows(c,applications){
 const ordered=applications.slice().sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));
 const ds=campaignDeals(c);
 return `<div class="panel">${ordered.map(a=>{
  const p=person(a.personId);
  const deal=a.status==='selected'?ds.find(d=>d.personId===a.personId&&dealApplication(d)?.id===a.id):
   null;
  const status=deal?dealStatus(deal):{selected:'Условия отправлены',declined:'Отклик отклонён',withdrawn:'Отклик отозван'}[a.status];
  const actions=a.status==='pending'?`${c.status==='active'&&reserved(c)<c.request.target?link('Предложить условия','invite/'+c.id+'/'+p.id,'button primary'):''}
   ${button('Отклонить отклик','decline-application',c.id+':'+a.id)}`:
   `${status?badge(status):''}${deal?link(deal.status==='negotiation'?'Открыть условия':'К сотрудничеству','deal/'+deal.id,'button'):''}`;
  return `<div class="row application-row" id="application-${esc(a.id)}" tabindex="-1">${avatar(p)}<div class="grow">
   <h3>${link(esc(p.name),profilePath(p.id,c.id,'applications'))}</h3><p class="brief-copy">${esc(a.text)}</p>
   <small>${money(a.price)} · ${date(a.date)} · ${esc(a.scope)}</small>
   </div><div class="actions">${actions}</div></div>`;
 }).join('')}</div>`;
}
function campaignResults(placements){
 if(!placements.length)return empty('Результатов пока нет','Здесь будет общая статистика размещений кампании.');
 const accepted=placements.filter(({p})=>latest(p.statsVersions)?.status==='approved');
 return facts([['Результаты приняты',accepted.length+' из '+placements.length],
  ['Сумма просмотров',accepted.reduce((n,{p})=>n+latest(p.statsVersions).views,0).toLocaleString('ru-RU')],
  ['Сумма реакций',accepted.reduce((n,{p})=>n+latest(p.statsVersions).reactions,0).toLocaleString('ru-RU')]])+
  `<p class="notice">Суммируются только принятые результаты. Просмотры разных публикаций не равны уникальному охвату. ${accepted.length<placements.length?'Отчёт пока неполный.':''}</p>
  <div class="panel table-wrap"><table class="results-table"><thead><tr><th>Размещение</th><th>Просмотры / реакции</th><th>Источник и период</th><th>Статус</th></tr></thead>
  <tbody>${placements.map(({d,p})=>{
   const stats=latest(p.statsVersions);
   return `<tr><td>${link(esc(person(d.personId).name)+' · '+p.number,'deal/'+d.id+'/placement/'+p.id)}
    <br><small>${date(p.plannedDate||currentTerms(d).date)}</small></td>
    <td data-label="Просмотры / реакции">${stats?`${stats.views} / ${stats.reactions}`:'—'}</td>
    <td data-label="Источник и период">${stats?`${external(stats.source,'Источник')}<br>${date(stats.from)} — ${date(stats.to)}<br><small>Внесено блогером · ${date(stats.collected)}</small>`:'Ожидаем статистику'}</td>
    <td data-label="Статус">${badge(placementStatus(p,d))}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}
const demoCataloguePortraits=new Map([[1,0],[2,1],[5,3],[9,4]]);
function profileCard(p,context,origin,matches=creatorChannels(p)){
 const channel=matches[0],advertiser=role==='advertiser',saved=savedAuthorIds().includes(p.id),path=profilePath(p.id,context,origin,channel.platform);
 const [audience,...locations]=audienceParts(channel.audience);
 const added=matches.length-2;
 const portrait=demoCataloguePortraits.get(p.id);
 const catalogueAvatar=p.avatarMediaId||portrait===undefined?avatar(p):
  `<span class="avatar" aria-hidden="true">${creatorPhoto(portrait)}</span>`;
 return `<article class="creator creator-compact"><div class="creator-heading">${catalogueAvatar}<div class="creator-identity"><h3>${link(esc(p.name),path)}</h3>
 <div class="creator-tags">${matches.slice(0,2).map(item=>`<span class="creator-platform-tag">${esc(item.platform)}</span>`).join('')}${added>0?`<span title="${esc(matches.slice(2).map(item=>item.platform).join(', '))}">+${added}</span>`:''}<span>${esc(p.topic)}</span></div></div>
 <button type="button" class="bookmark-button ${saved?'is-saved':''}" data-action="save-person" data-id="${p.id}" aria-label="${saved?'Убрать из сохраненных':'Сохранить блогера'}: ${esc(p.name)}" aria-pressed="${saved}">${icon('saved')}</button></div>
 <div class="creator-audience"><span>${matches.length>1?'Аудитория · '+esc(channel.platform):'Аудитория'}</span>${audience?`<p>${esc(audience)}</p>`:''}${locations.length?`<p class="creator-geography">${esc(locations.join(' · '))}</p>`:''}</div><div class="stats"><div><strong>${channelMetricDisplay(channel.followers)}</strong><small>подписчиков</small></div><div><strong>${channelMetricDisplay(channel.views)}</strong><small>средние просмотры</small></div></div>
 <p class="creator-price"><strong>${channel.price==null?'Цена по запросу':'От '+money(channel.price)}</strong></p><div class="creator-bottom"><a href="#${path}" class="button profile-open" aria-label="Открыть профиль: ${esc(p.name)}">Открыть профиль</a>
 ${advertiser?`<label class="check"><input type="checkbox" data-compare="${p.id}" ${selected.includes(p.id)?'checked':''}>Сравнить</label>`:''}</div></article>`;
}
function catalogueFormats(p){
 const description=String(p.formats||'').toLowerCase();
 const gallery=(p.gallery||[]).map(work=>work.type);
 const derived=[
  [/видео|клип|рилс/.test(description)||gallery.some(type=>type==='video'||type==='reel'),'video'],
  [/вертикальн|рилс|reels|shorts|шортс|клип/.test(description)||gallery.includes('reel'),'vertical'],
  [/горизонтальн/.test(description),'horizontal'],
  [/пост/.test(description.replace(/пост[а-яё]*[\s-]*карусел[а-яё]*/g,''))||gallery.includes('post'),'post'],
  [/текстов.{0,8}пост|пост.{0,12}без фото/.test(description),'text'],
  [/од[н][иоятм]{1,3} фото|одн.{0,4} картинк/.test(description),'single-photo'],
  [/карусел/.test(description),'carousel'],
  [/сторис|истори/.test(description)||gallery.includes('story'),'stories'],
 ];
 const kinds=new Set(p.formatKinds?.length?p.formatKinds:derived.filter(([matches])=>matches).map(([,key])=>key));
 if(kinds.has('vertical')||kinds.has('horizontal'))kinds.add('video');
 if(['text','single-photo'].some(format=>kinds.has(format)))kinds.add('post');
 if((p.platform==='Instagram'&&kinds.has('vertical'))||/reels|рилс/.test(description))kinds.add('reels');
 return kinds;
}
function profileFormatSettings(p,index){
 const stored=p.formatKinds;
 const inferred=catalogueFormats(p);
 if(inferred.has('vertical')||inferred.has('horizontal'))inferred.delete('video');
 if(['text','single-photo','carousel'].some(key=>inferred.has(key)))inferred.delete('post');
 const chosen=new Set(stored?.length?stored:inferred);
 const generic={video:'Видео без уточнения',post:'Пост без уточнения'};
 return `<details class="profile-filter-formats"><summary>Форматы для поиска</summary>
  <div class="profile-format-options">
  ${catalogueFormatOptions.map(([key,label])=>`<label class="check"><input type="checkbox" name="channelFormat${index}" value="${key}"${chosen.has(key)?' checked':''}>${generic[key]||label}</label>`).join('')}
  </div></details>`;
}
function audienceBands(audience){
 return audience.split(/[;/]/).map(part=>{
  const text=part.toLowerCase(),groups=[];
  if(/женщин|девуш/.test(text))groups.push('women');
  if(/мужчин|парн/.test(text))groups.push('men');
  if(groups.length===2||/смешан/.test(text))groups.push('both');
  if(/дети|детск|реб[её]н/.test(text))groups.push('children');
  if(/подрост/.test(text))groups.push('teens');
  if(/родител|мам[аы]|отц/.test(text))groups.push('parents');
  if(/беременн/.test(text))groups.push('pregnant');
  const age=text.match(/(\d{1,2})(?:\s*[-–—]\s*(\d{1,2})|(\+))?/);
  const band={groups,min:null,max:null};
  if(age){
   band.min=/до\s+\d/.test(text)?0:Number(age[1]);
   band.max=age[3]?Infinity:Number(age[2]||age[1]);
  }
  return band;
 });
}
function matchesAudience(bands,segment){
 if(!segment)return true;
 const [,,group,from,to]=segment;
 const youth=group==='children'||group==='teens';
 return bands.some(({groups,min,max})=>{
  const ageMatches=min!==null&&min<=to&&max>=from;
  if(!groups.includes(group))return youth&&ageMatches&&max<=17;
  return from===undefined||(youth&&min===null)||ageMatches;
 });
}
function channelMetricDisplay(value){
 if(value===null||value===undefined||value==='')return '—';
 if(typeof value!=='number')return esc(value);
 return value.toLocaleString('ru-RU',{notation:'compact',maximumFractionDigits:1});
}
const audienceParts=value=>String(value||'').split(/\s*·\s*/).map(part=>part.trim());
function catalogueSource(){
 return state.people.map(person=>({person,channels:creatorChannels(person).map(channel=>{
  const [audience,...locations]=audienceParts(channel.audience);
  return {channel,bands:audienceBands(audience),geography:locations.flatMap(location=>location.split(/[;,]/).map(value=>value.trim())),formats:catalogueFormats(channel)};
 })}));
}
const catalogueHasFilters=()=>Object.values(filters).some(value=>Array.isArray(value)?value.length:Boolean(value));
const catalogueExtraCount=()=>['format','geography','audience','viewsMin'].filter(key=>filters[key]).length;
const cataloguePriceFormat=new Intl.NumberFormat('ru-RU');
function matchingChannels({person:p,channels}){
 const query=filters.q.trim().toLowerCase().replace(/ё/g,'е');
 const segment=catalogueAudienceSegments.find(([key])=>key===filters.audience);
 const selectedPlatforms=filters.platforms;
 if(filters.topics.length&&!filters.topics.includes(p.topic))return [];
 const matches=channels.filter(({channel,bands,geography,formats})=>
  (!selectedPlatforms.length||selectedPlatforms.includes(channel.platform))&&
  (!query||[p.name,p.topic,channel.platform,channel.audience].join(' ').toLowerCase().replace(/ё/g,'е').includes(query))&&
  (!filters.format||formats.has(filters.format))&&(!filters.geography||geography.includes(filters.geography))&&
  matchesAudience(bands,segment)&&
  (!filters.priceMin||channel.price!=null&&channel.price>=Number(filters.priceMin))&&
  (!filters.priceMax||channel.price!=null&&channel.price<=Number(filters.priceMax))&&
  (!filters.viewsMin||(channelMetricValue(channel.views)??-1)>=Number(filters.viewsMin)));
 if(selectedPlatforms.some(platform=>!matches.some(item=>item.channel.platform===platform)))return [];
 return matches.map(item=>item.channel);
}
function catalogueResults(context,saved,source=catalogueSource()){
 const savedIds=saved?savedAuthorIds():[];
 const list=source.flatMap(row=>{
  if(saved&&!savedIds.includes(row.person.id))return [];
  const matches=matchingChannels(row);
  return matches.length?[{person:row.person,matches}]:[];
 });
 return {
  count:`Найдено: ${list.length}`,
  cards:list.length?`<div class="grid">${list.map(({person,matches})=>profileCard(person,context,saved?'saved':'catalogue',matches)).join('')}</div>`:
   catalogueHasFilters()?empty('Нет подходящих авторов','Измените поиск или сбросьте фильтры.'):
   saved?empty('Пока нет сохранённых блогеров','Отметьте подходящих авторов в каталоге.',link('В каталог','bloggers','button')):
   empty('В каталоге пока нет авторов','Здесь появятся профили блогеров.')
 };
}
function catalogueComparison(context,saved){
 if(role!=='advertiser'||!selected.length)return '';
 const title=`Выбрано для сравнения: ${selected.length} из 3`;
 const suffix=saved?'/'+(context||'-')+'/saved':context?'/'+context:'';
 return `<div class="comparebar"><span>${title}</span>${selected.length>=2?link('Сравнить авторов','compare'+suffix,'button'):'<small>Выберите ещё одного автора</small>'}</div>`;
}
function cataloguePriceLimit(){
 return Math.max(1000,Math.ceil(Math.max(0,...state.people.flatMap(p=>creatorChannels(p).map(channel=>Number(channel.price)||0)))/1000)*1000);
}
const cataloguePriceActive=()=>filters.priceMin!==''||filters.priceMax!=='';
function cataloguePriceValues(limit){
 const low=Math.min(limit,Number(filters.priceMin)||0);
 return [low,filters.priceMax===''?limit:Math.max(low,Math.min(limit,Number(filters.priceMax)))];
}
function cataloguePriceFilter(){
 const limit=cataloguePriceLimit(),[low,high]=cataloguePriceValues(limit);
 const priceInput=(label,key,value)=>`<label class="price-field">
  <span>${label}</span><input type="text" name="catalogue-${key}" value="${cataloguePriceFormat.format(value)}"
    inputmode="numeric" aria-label="${label}, ₽" aria-describedby="price-filter-error" autocomplete="off">
 </label>`;
 return `<div class="price-filter" role="group" aria-labelledby="price-filter-label">
  <div class="price-heading"><span id="price-filter-label">Стартовая цена, ₽</span>
   <button type="button" class="text" data-action="clear-price"${cataloguePriceActive()?'':' hidden'}>Сбросить цену</button></div>
  <div class="price-fields">${priceInput('От','priceMin',low)}${priceInput('До','priceMax',high)}</div>
  <div class="price-range${cataloguePriceActive()?' is-active':''}${high-low<limit*.025?' is-overlapping':''}">
   <div class="price-range-track" aria-hidden="true"></div>
   <div class="price-range-fill" aria-hidden="true" style="--price-low:${low/limit*100}%;--price-high:${high/limit*100}%"></div>
   <input type="range" min="0" max="${limit}" value="${low}" data-price-thumb="0" aria-label="Нижняя граница цены" aria-valuetext="${money(low)}">
   <input type="range" min="0" max="${limit}" value="${high}" data-price-thumb="1" aria-label="Верхняя граница цены" aria-valuetext="${money(high)}">
  </div>
  <p id="price-filter-error" class="price-error" aria-live="polite" hidden></p>
 </div>`;
}
const catalogueMultiPlaceholder={platforms:'Все площадки',topics:'Все тематики'};
function catalogueMultiLabel(key){
 return filters[key].join(key==='platforms'?' + ':', ')||catalogueMultiPlaceholder[key];
}
function catalogueMultiPicker(key,label,values,hint){
 const choices=[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
 const id='catalogue-'+key;
 return `<div class="catalogue-multi-control field"><span id="${id}-label">${label}</span>
  <details class="catalogue-multi-picker" data-catalogue-picker="${key}">
   <summary aria-labelledby="${id}-label ${id}-value"><span id="${id}-value" title="${esc(catalogueMultiLabel(key))}">${esc(catalogueMultiLabel(key))}</span>${icon('arrow')}</summary>
   <div class="catalogue-multi-options" role="group" aria-labelledby="${id}-label">
    <p class="muted">${hint}</p>
    ${choices.map(value=>`<label class="check"><input type="checkbox" data-catalogue-multi="${key}" value="${esc(value)}"${filters[key].includes(value)?' checked':''}>${esc(value)}</label>`).join('')}
    <button type="button" class="text" data-action="catalogue-multi-done">Готово</button>
   </div>
  </details>
 </div>`;
}
function catalogue(context,saved=false){
 const campaign=campaignById(context),source=catalogueSource();
 const results=catalogueResults(campaign?.id,saved,source);
 const extraCount=catalogueExtraCount();
 const byLabel=(key,label,options,emptyLabel)=>select(label,'catalogue-'+key,[['',emptyLabel],...options],filters[key]);
 const control=(key,label,values,emptyLabel)=>{
  const choices=[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
  return byLabel(key,label,choices.map(value=>[esc(value),esc(value)]),emptyLabel);
 };
 const back=saved?link('← К каталогу','bloggers'+(campaign?'/'+campaign.id:''),'crumb'):
  campaign?link('← К подбору авторов','campaign/'+campaign.id+'/recruitment','crumb'):'';
 return back+head(saved?'Сохранённые блогеры':'Блогеры',campaign?'Подбор для кампании «'+esc(campaign.name)+'»':'')+
 `<section class="catalogue-filters" aria-label="Фильтры блогеров">
  <label class="catalogue-search">${icon('search')}<input id="search" type="search" aria-label="Поиск блогеров" placeholder="Имя, тематика или город" value="${esc(filters.q)}"></label>
  <div class="catalogue-filter-grid">
   ${catalogueMultiPicker('platforms','Площадки',source.flatMap(row=>row.channels.map(({channel})=>channel.platform)),'Автор должен быть на каждой выбранной площадке.')}
   ${catalogueMultiPicker('topics','Тематики',source.map(row=>row.person.topic),'Подойдёт любая из выбранных тематик.')}
   ${cataloguePriceFilter()}
  </div>
  <details class="catalogue-extra"${extraCount?' open':''}>
   <summary>Другие фильтры<span id="catalogue-extra-count">${extraCount?' ('+extraCount+')':''}</span></summary>
   <div class="catalogue-filter-grid catalogue-filter-grid-extra">
    ${byLabel('format','Формат',catalogueSearchFormats,'Все форматы')}
    <label class="field">Аудитория<select name="catalogue-audience">
     <option value="">Любая аудитория</option>
     ${catalogueAudienceGroups.map(([label,segments])=>`<optgroup label="${label}">
      ${segments.map(([key,text])=>`<option value="${key}"${filters.audience===key?' selected':''}>${text}</option>`).join('')}</optgroup>`).join('')}
    </select></label>
    ${control('geography','География аудитории',source.flatMap(row=>row.channels.flatMap(item=>item.geography)),'Любой регион')}
    ${field('Средние просмотры от','catalogue-viewsMin',filters.viewsMin,'number','min="0" placeholder="Без порога"')}
   </div>
  </details>
 </section>
 <div class="catalogue-results-bar">
  <p id="catalogue-count" class="muted" role="status" tabindex="-1">${results.count}</p>
  <button type="button" class="text" data-action="clear-filters"${catalogueHasFilters()?'':' hidden'}>Сбросить все фильтры</button>
 </div>
 <div id="catalogue-results">${results.cards}</div>
 <div id="catalogue-comparison">${catalogueComparison(campaign?.id,saved)}</div>`;
}
function profilePath(id,context,origin,platform){
 return 'profile/'+id+'/'+(context||'-')+'/'+(origin||'-')+(platform?'/'+encodeURIComponent(platform):'');
}
function profileBack(context,origin){
 const campaign=campaignById(context),suffix=campaign?'/'+campaign.id:'';
 if(origin==='comparison')return link('← К сравнению','compare'+suffix,'crumb');
 if(origin==='saved-comparison')return link('← К сравнению','compare/'+(campaign?.id||'-')+'/saved','crumb');
 if(origin==='saved')return link('← Сохранённые блогеры','saved'+suffix,'crumb');
 if(origin==='catalogue'||!campaign)return link('← К каталогу','bloggers'+suffix,'crumb');
 if(origin?.startsWith('deal-')&&dealById(origin.slice(5))?.campaignId===campaign.id)
  return link('← К сотрудничеству','deal/'+origin.slice(5),'crumb');
 return link('← К подбору авторов','campaign/'+campaign.id+'/recruitment','crumb');
}
function profilePrimaryAction(p,context,own,origin){
 if(own)return profileEditLink('creator-profile/edit');
 if(role!=='advertiser')return '';
 const campaign=campaignById(context);
 if(!campaign)return link('Добавить в подборку','add/'+p.id+(origin?'/-/'+origin:''),'button primary');
 const collaboration=campaignDeals(campaign).find(d=>d.personId===p.id&&participating(d));
 if(collaboration)return link('Открыть сотрудничество','deal/'+collaboration.id,'button primary');
 if(campaign.request.applications.some(a=>a.personId===p.id&&a.status==='pending')){
  return reserved(campaign)<campaign.request.target?
   link('Предложить условия','invite/'+campaign.id+'/'+p.id,'button primary'):
   link('К подбору авторов','campaign/'+campaign.id+'/recruitment','button');
 }
 if(campaign.shortlist.includes(p.id)){
  return `${badge('В подборке','purple')}${link('Открыть подборку','campaign/'+campaign.id+'/recruitment','button')}`;
 }
 if(campaign.status!=='active')return '';
 return form('shortlist',p.id,`<input type="hidden" name="campaignId" value="${esc(campaign.id)}">${submit('Добавить в подборку')}`,'data-stay="true"');
}
const profileEditLink=path=>link(icon('edit')+'Редактировать профиль',path,'profile-edit-link');
const addPublication=(action,tile=false)=>`<button type="button" class="${tile?'work-add-tile':'profile-add-link'}" data-action="${action}"
 aria-label="Добавить публикацию">${icon('plus')}${tile?'<span>Новая публикация</span>':'<span>Добавить</span>'}</button>`;
function profileHero(account,description,tags,own,actions){
 const handle=profileHandle(account),creator=own&&role==='blogger';
 const portrait=creator&&account.id===7&&!account.avatarMediaId
  ? '<span class="avatar" aria-hidden="true"><img src="assets/article-author.webp" alt="" width="34" height="34"></span>'
  : avatar(account);
 return `<section class="profile-hero${creator?' own-creator-profile':''}">
  <div class="profile-banner" aria-hidden="true"></div>
  <div class="profile-identity">
   <div class="profile-portrait">${portrait}
   </div>
   <div class="profile-identity-copy">
    <div class="profile-name"><h1>${esc(account.name)}</h1>${handle?`<span>@${esc(handle)}</span>`:''}</div>
    ${description?`<p class="profile-description brief-copy">${esc(description)}</p>`:''}
    ${tags?'<div class="profile-tags">'+tags+'</div>':''}
   </div>
   ${actions?`<div class="profile-hero-actions">${actions}</div>`:''}
  </div>
 </section>`;
}
function profileVerification(account){
 if(account.verificationStatus!=='sample-confirmed'&&account.verificationStatus!=='confirmed')return '';
 return `<div class="profile-verified">${approvalIcon(true)}<div><strong>Профиль подтверждён</strong>
  ${account.verificationStatus==='sample-confirmed'?'<small>Статус в прототипе</small>':''}</div></div>`;
}
function profileSideBlock(title,content){
 return `<section class="profile-side-block"><h2>${title}</h2>${content}</section>`;
}
function profileDetails(rows,cls=''){
 return `<dl class="profile-details ${cls}">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}
function creatorFormats(p,channel){
 const lines=[
  ['play','Форматы',channel.formats],
  ['bloggers','Аудитория',channel.audience],
  ['campaigns','Доступность для проектов',p.availability],
 ];
 return lines.some(([, ,value])=>value)?section('Форматы и условия',`<dl class="profile-format-list">${lines.filter(([, ,value])=>value).map(([symbol,label,value])=>
  `<div>${icon(symbol)}<dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`):'';
}
function creatorChannelOverview(channels,current,pathFor){
 const metrics=facts([['Подписчики',channelMetricDisplay(current.followers)],['Средние просмотры',channelMetricDisplay(current.views)],
  [current.price==null?'Стоимость':'Цена от',current.price==null?'По запросу':money(current.price)]]);
 return `<section class="profile-channels" aria-label="Площадки блогера">
  <div class="profile-channel-header">
   <nav class="workspace-filters" aria-label="Площадки">${channels.map((channel,index)=>`<a href="#${pathFor(channel.platform)}"${channel===current?' aria-current="page"':''}>
    ${esc(channel.platform)}${index===0&&channels.length>1?' <small>Основная</small>':''}</a>`).join('')}</nav>
   ${external(current.url,'Канал')}
  </div>${metrics}
 </section>`;
}
function creatorMilestones(profile,firstWork){
 const awards=Array.isArray(profile.awards)?profile.awards.filter(award=>award?.title):[];
 const milestones=[...(firstWork?[{title:'Первое сотрудничество',date:firstWork.slice(0,10)}]:[]),...awards];
 return milestones.length?`<ul class="profile-milestones">${milestones.map(item=>`<li>
  <span class="profile-trophy">${icon('trophy')}</span><span><strong>${esc(item.title)}</strong>${item.date?`<small>${date(item.date.slice(0,10))}</small>`:''}</span>
 </li>`).join('')}</ul>`:'';
}
function reviewStars(rating){
 return `<span class="review-stars" role="img" aria-label="Оценка ${rating} из 5">${Array.from({length:5},(_,i)=>
  `<span class="${i<rating?'is-filled':''}">${icon('star')}</span>`).join('')}</span>`;
}
function reviewCard(deal){
 const review=deal.review,c=campaignById(deal.campaignId);
 const completed=(deal.completedAt||currentTerms(deal).date).slice(0,10);
 return `<article class="profile-review">
  <header><div><h3>${esc(review.company||c.brand||'Рекламодатель')}</h3><p class="muted">${esc(c.name)}</p></div>
    ${reviewStars(review.rating)}</header>
  ${review.text?`<p class="brief-copy">${esc(review.text)}</p>`:''}
  <small>Сотрудничество завершено <time datetime="${esc(completed)}">${date(completed)}</time></small>
 </article>`;
}
function profileReviews(deals,own){
 const published=deals.filter(d=>d.review?.published).sort((a,b)=>b.review.at.localeCompare(a.review.at));
 const action=own&&deals.some(d=>d.review)?link('Управлять отзывами','creator-profile/reviews','profile-add-link'):'';
 return section('Отзывы компаний',published.length?`<div class="profile-reviews">${published.map(reviewCard).join('')}</div>`:
  '<p class="muted">Пока нет опубликованных отзывов.</p>',action);
}
function reviewVisibility(deal){
 return `<div class="review-visibility">${badge(deal.review.published?'В профиле':'Скрыт из профиля',deal.review.published?'green':'')}
  ${button(deal.review.published?'Скрыть из профиля':'Показать в профиле',deal.review.published?'hide-review':'publish-review',deal.id,deal.review.published?'':'primary')}</div>`;
}
function creatorReviewInbox(){
 const deals=ownDeals().filter(d=>d.review).sort((a,b)=>b.review.at.localeCompare(a.review.at));
 return link('← К профилю','creator-profile','crumb')+
  head('Отзывы компаний','Выберите отзывы, которые будут видны в профиле.')+
  (deals.length?`<div class="profile-reviews">${deals.map(d=>`<div class="review-inbox-item">${reviewCard(d)}${reviewVisibility(d)}</div>`).join('')}</div>`:
   empty('Пока нет отзывов','Компании могут оставить отзыв после завершения сотрудничества.'));
}
function dealReviewView(deal){
 if(deal.status!=='completed')return missing();
 if(deal.review){
  return section('Отзыв о сотрудничестве',reviewCard(deal)+(role==='blogger'?reviewVisibility(deal):
   '<p class="muted">Отзыв отправлен блогеру. Он решает, показать ли его в своём профиле.</p>'));
 }
 if(role!=='advertiser')return empty('Отзыва пока нет','Здесь появится отзыв компании.');
 const rating=`<fieldset class="review-rating"><legend>Оценка</legend><div>${[1,2,3,4,5].map(value=>
  `<label><input type="radio" name="rating" value="${value}" aria-label="${value} из 5" required><span>${icon('star')} ${value}</span></label>`).join('')}</div></fieldset>`;
 return section('Отзыв о сотрудничестве',form('deal-review',deal.id,rating+
  area('Комментарий','text','','maxlength="2000"')+
  '<p class="muted">Блогер получит отзыв в уведомлениях и сможет показать его в профиле.</p>'+submit('Отправить отзыв')));
}
function profileView(p,context,own=false,origin,platform){
 if(!p)return missing();
 const channels=creatorChannels(p),current=channels.find(channel=>encodeURIComponent(channel.platform)===platform)||channels[0];
 const pathFor=platform=>own?'creator-profile/channel/'+encodeURIComponent(platform):profilePath(p.id,context==='-'?undefined:context,origin,platform);
 const ds=state.deals.filter(d=>d.personId===p.id);
 const completed=ds.filter(d=>d.status==='completed').length;
 const accepted=ds.flatMap(d=>d.placements).filter(placement=>latest(placement.statsVersions)?.status==='approved');
 const views=accepted.reduce((n,placement)=>n+(Number(latest(placement.statsVersions).views)||0),0);
 const firstWork=ds.flatMap(d=>(d.history||[]).filter(entry=>entry.text.startsWith('Обе стороны подтвердили условия')).map(entry=>entry.at)).filter(Boolean).sort()[0]
  ||ds.filter(d=>['active','completed'].includes(d.status)).flatMap(d=>d.terms.filter(t=>t.approved.advertiser&&t.approved.blogger).map(t=>t.at)).filter(Boolean).sort()[0];
 const tags=[p.topic,...(p.interests||'Город, Локальные бренды').split(',')];
 const hashtags=[...new Set(tags.map(value=>value.trim().toLowerCase().replace(/^#+/,'').replace(/\s+/g,'_')).filter(Boolean))];
 const tagMarkup=hashtags.map(tag=>`<span>#${esc(tag)}</span>`).join('');
 const achievements=profileDetails([
  ['Завершено сотрудничеств',completed],['Принято размещений',accepted.length],
  ['<span title="Сумма просмотров по статистике, которую принял рекламодатель">Просмотры публикаций</span>',views.toLocaleString('ru-RU')],
 ],'profile-metrics');
 return (own?'':profileBack(context,origin))+profileHero(p,p.bio,tagMarkup,own,profilePrimaryAction(p,context,own,origin))+
  `<div class="profile-layout"><div class="profile-main">
   ${creatorChannelOverview(channels,current,pathFor)}
   ${portfolioView(profileWorks(p),own,p)}${profileReviews(ds,own)}${creatorFormats(p,current)}
   ${!own?button(savedAuthorIds().includes(p.id)?'Убрать из сохраненных':'Сохранить блогера','save-person',p.id):''}
   </div><aside class="profile-side" aria-label="Информация о блогере">
   ${profileSideBlock('Достижения',achievements+creatorMilestones(p,firstWork))}
   ${profileVerification(p)}
  </aside></div>`;
}
function profilePhotoField(account){
 return `<div class="profile-photo-field">${avatar(account)}
   <label class="field">Фото профиля <input type="file" name="avatarFile" accept="image/jpeg,image/png,image/webp"></label>
 </div>`;
}
function profileHandleField(account){
 return field('Ник','handle',profileHandle(account),'text','maxlength="33" placeholder="@имя" autocapitalize="none" spellcheck="false"');
}
const portfolioClips={
 street:{poster:'assets/work-street-cover.webp',credit:'Ali Alcántara',source:'https://www.pexels.com/video/people-walking-on-sidewalk-in-a-narrow-street-15202165/'},
 style:{poster:'assets/work-style-cover.webp',credit:'Miriam Alonso',source:'https://www.pexels.com/video/woman-crossing-the-pedestrian-7578131/'},
};
function profileWorks(p){
 let works=Array.isArray(p.gallery)?p.gallery.filter(w=>w?.title):[];
 if(!Array.isArray(p.gallery)&&(p.portfolioText||p.portfolio)){
  const description=p.portfolioText||'',separator=description.indexOf(':');
  const title=separator>0&&separator<=60?description.slice(0,separator):'Пример работы';
  works=[{type:p.platform==='Telegram'?'post':'video',title,description,url:p.portfolio||''}];
 }
 if(p.id!==7)return works;
 const attachClip=work=>work.title==='Один день в городе'&&work.description?.startsWith('Один день в городе: утренняя прогулка')&&!work.url&&!work.mediaId&&!work.clip;
 if(works.length===1&&attachClip(works[0])){
  return [{...works[0],clip:'street',duration:works[0].duration||'7 сек.'},
   {title:'Образ в движении',type:'video',clip:'style',duration:'10 сек.'}];
 }
 return works.map(work=>attachClip(work)?{...work,clip:'street',duration:work.duration||'7 сек.'}:work);
}
function workTypeLabel(type){return {story:'Истории',post:'Пост',video:'Видео',reel:'Видео'}[type]||'Материал'}
function workMeta(w){return [workTypeLabel(w.type),w.duration].filter(Boolean).join(' · ')}
function workVideo(w){
 if(Object.hasOwn(portfolioClips,w.clip))return {src:'assets/work-'+w.clip+'.mp4',poster:portfolioClips[w.clip].poster};
 if(w.mediaId)return {mediaId:w.mediaId};
 const url=safeUrl(w.url);
 return url&&/\.(mp4|webm|ogv)$/i.test(new URL(url).pathname)?{src:url}:null;
}
function workCover(w){
 const video=workVideo(w);
 if(video?.poster)return `<img src="${esc(video.poster)}" alt="" loading="lazy">`;
 if(video)return `<video ${video.mediaId?`data-local-video="${esc(video.mediaId)}"`:`src="${esc(video.src)}"`} muted playsinline preload="metadata" aria-hidden="true"></video>`;
 return `<span class="work-cover-type">${esc(workTypeLabel(w.type))}</span>`;
}
function portfolioCard(w,id,action,meta=workMeta(w)){
 const editing=action.endsWith('-edit'),playing=!editing&&workVideo(w);
 const cover=workCover(w)+(playing?`<span class="work-play-icon">${icon('play')}</span>`:editing?`<span class="work-play-icon">${icon('edit')}</span>`:'');
 return `<article class="portfolio-card">
  <button type="button" class="work-cover" data-action="${action}" data-id="${esc(id)}" aria-label="${esc((editing?'Редактировать: ':playing?'Смотреть: ':'Открыть: ')+(w.title||'Новая работа'))}">${cover}</button>
  <h3>${esc(w.title||'Новая работа')}</h3><p class="muted">${esc(meta)}</p>
 </article>`;
}
function portfolioView(works,own,p){
 const content=works.length?`<div class="portfolio-grid">${works.map((w,i)=>portfolioCard(w,p.id+':'+i,'work-play')).join('')}</div>`:
  `<p class="muted">${own?'Добавьте работу, которую хотите показать рекламодателям.':'Блогер пока не добавил примеры работ.'}</p>`;
 return section('Примеры работ',content,own?addPublication('gallery-add'):'');
}
const workFieldNames={Title:'title',Type:'type',Url:'url',Duration:'duration',Description:'description',Media:'mediaId',Clip:'clip'};
function workFields(w,i){
 return `<div data-work-index="${i}" class="work-editor-item">
  ${Object.entries(workFieldNames).map(([suffix,key])=>`<input type="hidden" name="work${suffix}${i}" value="${esc(w[key]||'')}">`).join('')}
  <div data-work-card>${w.title?portfolioCard(w,i,'work-edit'):''}</div>
 </div>`;
}
function channelEditorRow(channel,index,primary=false){
 const [audience,...regions]=audienceParts(channel.audience);
 return `<details class="channel-editor-row" data-channel-index="${index}"${primary?' open':''}>
  <summary><span data-channel-name>${esc(channel.platform||'Новая площадка')}</span> <small data-channel-primary${primary?'':' hidden'}>Основная</small></summary>
  <div class="channel-editor-fields">
   <div class="form-grid">${select('Площадка','channelPlatform'+index,[['','Выберите площадку'],...cataloguePlatforms],channel.platform||'')}
    ${field('Ссылка на канал','channelUrl'+index,channel.url||'','url','maxlength="400"')}</div>
   <div class="channel-editor-metrics">
    ${field('Подписчики','channelFollowers'+index,channelMetricValue(channel.followers)??'','number','min="0" step="1"')}
    ${field('Средние просмотры','channelViews'+index,channelMetricValue(channel.views)??'','number','min="0" step="1"')}
    ${field('Стартовая цена, ₽','channelPrice'+index,channel.price??'','number','min="1" step="1"')}</div>
   <div class="form-grid">${field('Возраст и состав аудитории','channelAudience'+index,audience,'text','maxlength="200" placeholder="Например, женщины 25–34"')}
    ${field('География аудитории','channelGeography'+index,regions.join(', '),'text','maxlength="200" placeholder="Например, Москва, Казань"')}</div>
   ${field('Форматы работы','channelFormats'+index,channel.formats||'','text','maxlength="300"')}
   ${profileFormatSettings(channel,index)}
   <div class="actions">
    <button type="button" class="text" data-action="channel-primary"${primary?' hidden':''}>Сделать основной</button>
    <button type="button" class="text" data-action="channel-remove">Убрать площадку</button>
   </div>
  </div>
 </details>`;
}
function channelEditor(profile){
 const channels=creatorChannels(profile);
 return `<section class="channel-editor" aria-labelledby="channel-editor-title">
  <div class="section-head"><h2 id="channel-editor-title">Площадки</h2>
   <button type="button" data-action="channel-add"${channels.length>=cataloguePlatforms.length?' disabled':''}>${icon('plus')} Добавить площадку</button></div>
  <div id="channel-editor-rows">${channels.map((channel,index)=>channelEditorRow(channel,index,index===0)).join('')}</div>
 </section>`;
}
function editProfile(){
 const p=person(personId),works=profileWorks(p);
 const portfolio=`<section class="portfolio-editor" aria-labelledby="portfolio-title">
  <h2 id="portfolio-title" tabindex="-1">Примеры работ</h2>
  <div class="portfolio-grid" id="gallery-editor">
   ${addPublication('gallery-add',true)}
   ${works.map((w,i)=>workFields(w,i)).join('')}
  </div>
 </section>`;
 return head('Редактировать профиль','',link('Вернуться к профилю','creator-profile','profile-edit-link'))+
  form('profile',p.id,profilePhotoField(p)+
   `<div class="form-grid">`+field('Имя','name',p.name,'text','required maxlength="80"')+profileHandleField(p)+'</div>'+area('О себе','bio',p.bio)+
   field('Интересы через запятую','interests',p.interests||p.topic+', Город, Локальные бренды','text','maxlength="300"')+
   `<div class="form-grid">`+select('Тематика','topic',catalogueTopics,p.topic)+
   field('Доступность для проектов','availability',p.availability,'text','required')+`</div>`+channelEditor(p)+portfolio+`<div class="actions">${submit('Сохранить профиль')}</div>`);
}

function compareView(context,origin){
 const rowsByAuthor=new Map(catalogueSource().map(row=>[row.person.id,row]));
 const ps=selected.map(id=>rowsByAuthor.get(id)).filter(Boolean).map(row=>{
  const channel=matchingChannels(row)[0]||row.channels[0].channel;
  return {...row.person,...channel};
 }),campaign=campaignById(context);
 const fromSaved=origin==='saved';
 const cataloguePath=(fromSaved?'saved':'bloggers')+(campaign?'/'+campaign.id:'');
 const fromCompare=fromSaved?'saved-comparison':'comparison';
 const rows=[['platform','Площадка'],['topic','Тематика'],['audience','Аудитория'],['formats','Форматы'],['followers','Подписчики'],['views','Средние просмотры'],['price','Цена от']];
 return link(fromSaved?'← Сохранённые блогеры':'← К каталогу',cataloguePath,'crumb')+
  head('Сравнение блогеров','Сравните аудиторию, форматы и цены за размещение')+
  (ps.length>=2?`<p class="muted compare-scroll-hint" data-authors="${ps.length}">Прокрутите таблицу вправо, чтобы увидеть всех авторов.</p>
   <div class="panel table-wrap comparison-table" tabindex="0" role="region" aria-label="Таблица сравнения блогеров">
    <table><thead><tr><th scope="col">Параметр</th>${ps.map(p=>`<th scope="col">${link(esc(p.name),profilePath(p.id,campaign?.id,fromCompare,p.platform))}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([key,label])=>`<tr><th scope="row">${label}</th>${ps.map(p=>`<td>${key==='price'?(p.price==null?'По запросу':money(p.price)):['followers','views'].includes(key)?channelMetricDisplay(p[key]):esc(p[key])}</td>`).join('')}</tr>`).join('')}
    <tr><th scope="row">Профиль</th>${ps.map(p=>`<td>${link('Посмотреть профиль',profilePath(p.id,campaign?.id,fromCompare,p.platform))}</td>`).join('')}</tr></tbody></table>
   </div><p class="notice">Цены разных форматов нельзя сравнивать напрямую.</p>`:
   empty('Выберите хотя бы двух авторов','Отметьте в каталоге до трёх блогеров.'));
}
function addView(pid,context,origin){
 const p=person(pid);
 const campaigns=state.campaigns.filter(c=>c.status==='active'&&!c.shortlist.includes(p.id));
 const existing=state.campaigns.filter(c=>c.shortlist.includes(p.id));
 return link('← К профилю',origin?profilePath(pid,context==='-'?undefined:context,origin):'profile/'+pid,'crumb')+head('Добавить в подборку',esc(p.name))+
  (campaigns.length?form('shortlist',pid,select('Кампания','campaignId',campaigns.map(c=>[c.id,esc(c.name)]),context)+submit('Добавить в подборку')+'<p class="muted">Автор появится в подборке. Отправить приглашение можно из неё.</p>'):
   existing.length?empty('Автор уже в подборке','Откройте кампанию, чтобы перейти к приглашению.',existing.map(c=>link(esc(c.name),'campaign/'+c.id+'/recruitment','button')).join(' ')):
   empty('Сначала создайте кампанию','После создания вернитесь к профилю автора.',link('Создать кампанию','create','button primary')));
}
function requestParticipation(c){
 const application=c.request.applications.find(a=>a.personId===personId);
 const deals=campaignDeals(c).filter(d=>d.personId===personId);
 const deal=deals.find(participating)||(application?.status==='selected'?deals.find(d=>dealApplication(d)?.id===application.id):null);
 const label=deal?dealStatus(deal):
  {pending:'Отклик на рассмотрении',selected:'Выбраны для согласования',declined:'Отклик отклонён',withdrawn:'Отклик отозван'}[application?.status];
 return {application,deal,label};
}
function requestPay(c){
 const {priceMin,priceMax}=c.brief;
 return priceMin===priceMax?money(priceMin):money(priceMin).replace(/ ₽$/,'')+'–'+money(priceMax);
}
function requestEntry(c){
 const participation=role==='blogger'?requestParticipation(c):null;
 const d=participation?.deal;
 const approval=d?.status==='negotiation'?currentTerms(d).approved:null;
 const status=approval?(approval.blogger?'Ждём ответа бренда':'Условия на согласовании'):participation?.label;
 return `<a class="request-card workspace-request-card" href="#requests/${esc(c.id)}">
  <div class="request-card-main">
   <h2>${esc(c.name)}</h2>
   <p class="request-card-brand">${esc(c.brand||'Рекламодатель')}</p>
   <p class="request-card-task">${esc(c.product)}</p>
   <div class="open-project-tags">${[c.brief.platform,c.brief.format].filter(Boolean).map(tag=>`<span>${esc(tag)}</span>`).join('')}</div>
  </div>
  <div class="request-card-side"><div class="request-card-price">
   <strong>${requestPay(c)}</strong><span>Одному автору</span>
  </div><span class="request-card-meta">${shortHomeDate(c.start)} — ${shortHomeDate(c.end)}</span>
  ${status?`<span class="request-participation-status">${esc(status)}</span>`:''}</div>
  <span class="workspace-row-arrow" aria-hidden="true">${icon('arrow')}</span>
 </a>`;
}
function requestList(query=''){
 if(query)sessionStorage.setItem('bloggo-open-projects-filter',query);
 else sessionStorage.removeItem('bloggo-open-projects-filter');
 const values=new URLSearchParams(query),platform=values.get('platform')||'',format=values.get('format')||'';
 const fee=values.get('fee')||'',deadline=values.get('deadline')||'';
 const open=state.campaigns.filter(c=>c.request.status==='open').reverse();
 const matching=open.filter(c=>(!platform||c.brief.platform===platform)&&(!format||c.brief.format===format)&&
  (!fee||c.brief.priceMax>=Number(fee))&&(!deadline||c.end<=deadline));
 const controls=role==='blogger'&&open.length?`<form class="open-project-filters" id="open-project-filters">
  ${select('Площадка','platform',[['','Все площадки'],...new Set(open.map(c=>c.brief.platform))],platform)}
  ${select('Формат','format',[['','Все форматы'],...new Set(open.map(c=>c.brief.format))],format)}
  ${field('Гонорар от, ₽','fee',fee,'number','min="0"')}
  ${field('Окончание кампании до','deadline',deadline,'date')}
  <div class="actions"><button type="submit" class="button primary">Применить</button>${query?link('Сбросить','requests'):''}</div>
 </form>`:'';
 return head('Открытые проекты')+controls+
  (matching.length?`<div class="request-list">${matching.map(requestEntry).join('')}</div>`:
   open.length?empty('Подходящих проектов нет','Попробуйте изменить фильтры.'):
   empty('Открытых проектов пока нет','Здесь появятся кампании, которые набирают авторов.'));
}
function requestView(c,mine=false){
 if(!c||c.request.status==='draft')return missing();
 const path='requests/'+c.id,open=c.request.status==='open';
 const advertiser=role==='advertiser';
 const participation=advertiser?null:requestParticipation(c);
 if(mine&&!advertiser&&(open||participation.application))return requestResponse(c,participation);
 const action=advertiser?(canManageCampaign(c)?link('Управлять набором','campaign/'+c.id+'/recruitment','button'):''):
  participation.deal?link(participation.deal.status==='negotiation'?'К условиям':'К сотрудничеству','deal/'+participation.deal.id,'button primary'):
   participation.application?link('К моему отклику',path+'/mine','button primary'):
    open?link('Откликнуться',path+'/mine','button primary'):'';
 const filter=sessionStorage.getItem('bloggo-open-projects-filter');
 const back=link('← Открытые проекты',filter?'requests/filter/'+filter:'requests','crumb');
 if(!open)return back+head('Набор закрыт','',action);
 return back+head(c.name,esc(c.brand||'Рекламодатель'),action)+
  `<div class="actions request-detail-status">${badge(requestStatus(c),open?'green':'')}</div>`+
  facts([['Одному автору',requestPay(c)],['Площадка и формат',esc(c.brief.platform+' · '+c.brief.format)],
   ['Период кампании',`<span class="date-range"><time datetime="${esc(c.start)}">${shortHomeDate(c.start)}</time> – <time datetime="${esc(c.end)}">${shortHomeDate(c.end)}</time></span>`],['Размещений на автора',esc(c.brief.qty)],['Нужно авторов',c.request.target]])+
  section('Бриф',briefDetails(c));
}
function requestResponse(c,{application:a,deal,label}){
 const open=c.request.status==='open',canApply=open&&(!a||['withdrawn','declined'].includes(a.status));
 const stateLabel=label?badge(label,'purple'):'';
 let response=a?`<p class="brief-copy">${esc(a.text)}</p><p>${money(a.price)} · ${date(a.date)}</p><p class="brief-copy">${esc(a.scope)}</p>`:'';
 if(deal)response+=link(deal.status==='negotiation'?'Открыть условия':'К сотрудничеству','deal/'+deal.id,'button primary');
 else if(a?.status==='pending')response+='<p class="muted">Рекламодатель рассматривает отклик.</p>'+button('Отозвать отклик','withdraw-application',c.id);
 else if(a&&canApply)response+=applyAgain(c,a);
 else if(!open)response+='<p>Набор закрыт. Новые отклики не принимаются.</p>';
 else if(!a)response=form('apply',c.id,area('Почему вам подходит задача','text')+
  field('Предлагаемая стоимость за весь объём, ₽','price',channelPriceFor(person(personId),c.brief.platform)??c.brief.priceMin,'number','min="1" required')+
  field('Предлагаемая дата публикации','date',c.start,'date',`min="${c.start}" max="${c.end}" required`)+
  area('Что входит в стоимость','scope',c.brief.deliverables)+submit('Отправить отклик'));
 return link('← Отклики и приглашения','projects/negotiation','crumb')+
  head(a?'Мой отклик':'Отклик на заявку',esc(c.name+' · '+(c.brand||'Рекламодатель')),open?link('Посмотреть заявку','requests/'+c.id,'button'):'')+
  (stateLabel?`<div class="actions">${stateLabel}</div>`:'')+`<div class="section request-response">${response}</div>`+
  (!open&&a?`<details class="section"><summary>Бриф заявки</summary>${briefView(c)}</details>`:'');
}
function creatorApplications(records){
 const pending=records.filter(row=>row.application.status==='pending');
 const history=records.filter(row=>row.application.status!=='pending');
 const list=rows=>`<div class="panel">${rows.map(({campaign:c,application:a,label})=>`
  <div class="row"><div class="grow"><h3>${link(esc(c.name),'requests/'+c.id+'/mine')}</h3>
   <small>${esc(c.brand||'Рекламодатель')} · ${money(a.price)} · ${date(a.date)}</small></div>
   ${badge(label||'Отклик отправлен')}</div>`).join('')}</div>`;
 return section('Мои отклики',pending.length?list(pending):'<p class="muted">Нет откликов на рассмотрении.</p>',
  link('Найти проекты','requests','button'))+
  (history.length?`<details class="section recruitment-history"><summary>История откликов (${history.length})</summary>${list(history)}</details>`:'');
}
function termsFields(t,c,d=null){return `<h3>Материал</h3><div class="form-grid">${select('Площадка','platform',cataloguePlatforms,t.platform)}${select('Формат','format',['Видео','Пост','Истории'],t.format)}</div><div class="form-grid video-fields">${select('Ориентация видео','orientation',[['','Не указана'],['vertical','Вертикальное 9:16'],['horizontal','Горизонтальное 16:9'],['square','Квадратное 1:1']],t.orientation||'')}${field('Длительность видео, сек.','duration',t.duration||'','number','min="1" max="3600"')}</div>${field('Количество размещений','qty',t.qty,'number','min="1" max="10" required')}${area('Состав работ','scope',t.scope)}${area('Референсы: по одной ссылке на строку','refs',Array.isArray(t.refs)?t.refs.join('\n'):t.refs||'','')}<h3>Сроки и согласование</h3><label class="check"><input name="script" type="checkbox" ${t.script?'checked':''}>Согласовать сценарий перед готовым материалом</label><div class="form-grid">${field('Сценарий до','scriptDue',t.scriptDue||'','date')}${field('Готовый материал до','finalDue',t.finalDue||'','date')}</div><div class="form-grid">${field('Ответ рекламодателя до','reviewDue',t.reviewDue||'','date')}${field('Публикация','date',t.date,'date',`min="${c.start}" max="${c.end}" required`)}</div><h3>Оплата</h3><div class="form-grid">${field('Стоимость сотрудничества, ₽','price',t.price,'number','min="1" required')}${field('Оплатить до','paymentDue',t.paymentDue||'','date')}</div>${select('Порядок оплаты','paymentMode',[['manual','По условиям'],['prepay','Предоплата'],['postpay','После публикации']],t.paymentMode||'manual')}${area('Порядок и срок оплаты','payment',t.payment)}<h3>Статистика</h3>${field('Через сколько дней после публикации','statsDays',t.statsDays,'number','min="1" max="90" required')}${d&&d.placements.length?placementPlanFields(t,c,d):''}`}

function inviteView(c,p){
 if(!c||!p)return missing();
 const a=c.request.applications.find(a=>a.personId===p.id&&a.status==='pending');
 const deal=campaignDeals(c).find(d=>d.personId===p.id&&participating(d));
 if(deal)return head('Условия уже отправлены','',link(deal.status==='negotiation'?'Открыть условия':'К сотрудничеству','deal/'+deal.id,'button'));
 const back=link('← К подбору авторов','campaign/'+c.id+'/recruitment','crumb');
 if(c.status!=='active')return back+head('Кампания закрыта');
 if(reserved(c)>=c.request.target)return back+head('Все места заняты','Увеличьте число мест в подборе авторов, чтобы отправить новые условия.');
 const terms=briefTerms(c,p);
 if(a)Object.assign(terms,{price:a.price,date:a.date,scope:a.scope});
 return back+head(a?'Условия по отклику':'Приглашение блогеру',esc(c.name+' · '+p.name))+
  form('invite',c.id,termsFields(terms,c)+submit('Отправить условия')+
   '<p class="notice">После отправки место будет занято. Работа начнётся, когда блогер подтвердит условия.</p>',`data-person="${p.id}"`);
}
function dealList(ds){
 const ts=tasks(),waiting=waitingItems(),advertiser=role==='advertiser';
 return `<div class="collaboration-list">${ds.map(d=>{
  const campaign=campaignById(d.campaignId),terms=currentTerms(d),path='deal/'+d.id;
  const task=ts.find(t=>t.dealId===d.id);
  const wait=!task?waiting.find(item=>item.dealId===d.id):null;
  const status=dealStatus(d),label=advertiser?person(d.personId).name:campaign.name;
  return `<article class="collaboration-entry">
   <div class="collaboration-entry-copy"><h3>${link(esc(label),path,'collaboration-entry-link')}</h3>
    <p>${esc(advertiser?campaign.name:campaign.brand||'Рекламодатель')} · ${esc(terms.format)}</p>
   </div>
   <div class="collaboration-entry-status">${badge(status,d.status==='completed'?'green':'')}
    ${task?link(esc(task.text),task.path,'collaboration-next-link'):wait&&wait.text!==status?`<span>${esc(wait.text)}</span>`:''}</div>
   <div class="collaboration-entry-price"><strong>${money(terms.price)}</strong><span>${shortHomeDate(terms.date)}</span></div>
   <span class="workspace-row-arrow" aria-hidden="true">${icon('arrow')}</span>
  </article>`;
 }).join('')}</div>`;
}
function dealRows(ds){
 const active=ds.filter(d=>d.status==='active');
 const finished=ds.filter(d=>['completed','cancelled'].includes(d.status));
 if(!active.length&&!finished.length)return empty('Пока нет подтверждённых сотрудничеств','Когда обе стороны согласуют условия, сотрудничество появится здесь.');
 return (active.length?section('В работе',dealList(active)):'')+(finished.length?section('История',dealList(finished)):'');
}
function creatorWorkspace(filter){
 const ds=ownDeals(),active=ds.filter(d=>d.status==='active'),negotiation=ds.filter(d=>d.status==='negotiation');
 const applications=state.campaigns.map(c=>({campaign:c,...requestParticipation(c)}))
  .filter(row=>row.application&&!row.deal)
  .sort((a,b)=>String(b.application.at||'').localeCompare(String(a.application.at||'')));
 const incoming=negotiation.filter(d=>!currentTerms(d).approved.blogger).length;
 const history=ds.filter(d=>!['active','negotiation'].includes(d.status));
 const waiting=negotiation.length||applications.some(row=>row.application.status==='pending');
 const defaultTab=!active.length&&waiting?'negotiation':'active';
 const selected=['active','negotiation','completed'].includes(filter)?filter:defaultTab;
 const groups=[['active','В работе',active.length],['negotiation','Отклики и приглашения',incoming],['completed','История',history.length]];
 const tabs=`<nav class="workspace-filters project-tabs" aria-label="Разделы сотрудничеств">${groups.map(([id,label,count])=>
  `<a href="#projects/${id}"${id===selected?' aria-current="page"':''}>${label}${count?' ('+count+')':''}</a>`
 ).join('')}</nav>`;
 const header=head('Мои сотрудничества','',link('Все задачи','tasks','button'))+tabs;
 if(selected==='negotiation')return header+
  section('На согласовании',negotiation.length?dealList(negotiation):'<p class="muted">Пока нет условий на согласовании.</p>')+
  creatorApplications(applications);
 if(selected==='completed')return header+(history.length?dealList(history):empty('История пока пуста','Здесь появятся завершённые и отменённые сотрудничества и отклонённые приглашения.'));
 return header+(active.length?dealList(active):empty('Пока нет сотрудничеств в работе','Работа начинается, когда обе стороны подтвердили условия.',
  link('К откликам и условиям','projects/negotiation','button')));
}
function termsSummary(t){const refs=(Array.isArray(t.refs)?t.refs:String(t.refs||'').split(/\n/)).filter(Boolean);return `<div class="terms-sections"><section class="terms-part"><h3>Материал</h3>${facts([['Формат',termFormat(t)],['Объем',t.qty+' размещ.'],['Публикация',date(t.date)]])}<p class="brief-copy">${esc(t.scope)}</p>${refs.length?`<h4>Референсы</h4><ul>${refs.map((url,i)=>`<li>${external(url,'Референс '+(i+1))||esc(url)}</li>`).join('')}</ul>`:''}</section><section class="terms-part"><h3>Согласование</h3><p>${t.script?'Сценарий → готовый материал':'Готовый материал'}</p>${termDates(t,['scriptDue','finalDue','reviewDue'])}${(t.placementPlans||[]).length?`<h4>Сроки размещений</h4>${t.placementPlans.map((plan,i)=>`<div><strong>Размещение ${i+1}</strong><p>Публикация ${date(plan.plannedDate)}</p>${termDates(plan,['scriptDue','finalDue','reviewDue'])}</div>`).join('')}`:''}</section><section class="terms-part"><h3>Оплата</h3><p><strong>${money(t.price)}</strong> за сотрудничество</p><p class="brief-copy">${esc(t.payment)}</p>${t.paymentDue?`<p>Оплатить до ${date(t.paymentDue)}</p>`:''}</section><section class="terms-part"><h3>Статистика</h3><p>Через ${t.statsDays} дней после публикации</p></section></div>`}
function termFormat(t){return esc([t.platform,t.format,{vertical:'Вертикальное 9:16',horizontal:'Горизонтальное 16:9',square:'Квадратное 1:1'}[t.orientation],t.duration?'до '+t.duration+' сек.':''].filter(Boolean).join(' · '))}
function termDates(t,keys){const labels={scriptDue:'Сценарий до',finalDue:'Материал до',reviewDue:'Ответ до'};return keys.filter(k=>t[k]&&(k!=='scriptDue'||t.script)).map(k=>`<p>${labels[k]} ${date(t[k])}</p>`).join('')}
function compactTerms(t){return facts([['Стоимость',money(t.price)],['Публикация',date(t.date)],['Материал',termFormat(t)+' · '+t.qty+' размещ.']])}

function termsView(d){const t=currentTerms(d),c=campaignById(d.campaignId),pending=d.pendingTerms,application=dealApplication(d);let body=compactTerms(t)+button('Подробнее об условиях','deal-details',d.id,'text')+`<div class="term-approvals"><p>${approvalIcon(t.approved.advertiser)} ${t.approved.advertiser?'Рекламодатель подтвердил':'Ожидаем рекламодателя'}</p><p>${approvalIcon(t.approved.blogger)} ${t.approved.blogger?'Блогер подтвердил':'Ожидаем блогера'}</p></div>`;if(d.status==='negotiation')body+=`<p class="muted">Работа начнётся после подтверждения условий обеими сторонами.</p><div class="actions">${!t.approved[role]?button('Подтвердить условия','accept-terms',d.id,'primary'):''}${button('Отклонить условия','decline-terms',d.id)}</div>`;if(pending)body+=`<section class="pending-terms"><h3>Предложены изменения</h3>${compactTerms(pending)}${button('Подробнее об изменениях','deal-details',d.id+':pending','text')}<p>До подтверждения действуют прежние условия.</p>${pending.by!==role?`<div class="actions">${button('Принять изменения','accept-change',d.id,'primary')}${button('Отклонить изменения','reject-change',d.id)}</div>`:'<p class="muted">Ожидаем подтверждения второй стороны.</p>'}</section>`;if(['negotiation','active'].includes(d.status)&&!pending)body+=`<details class="section"><summary>Предложить изменения</summary>${form('terms',d.id,termsFields(t,c,d)+submit('Отправить условия'))}</details>`;if(d.terms.length>1)body+=`<details class="section"><summary>История условий (${d.terms.length})</summary>${d.terms.map((v,i)=>`<article class="version"><h3>Версия ${i+1}</h3><small>${stamp(v.at)}</small>${termsSummary(v)}</article>`).join('')}</details>`;if(application)body+=`<details class="section"><summary>Отклик блогера</summary><p class="brief-copy">${esc(application.text)}</p><p>${money(application.price)} · ${date(application.date)}</p><p class="brief-copy">${esc(application.scope)}</p></details>`;return section('Условия',body)}

function placementTitle(d,p){
 const t=currentTerms(d);
 return [t.format,t.platform,d.placements.length>1?'публикация '+p.number+' из '+d.placements.length:''].filter(Boolean).join(' · ');
}
function placementSteps(d,p){
 const script=latest(p.scriptVersions)?.status, material=latest(p.finalVersions)?.status;
 const publication=p.publication?.status, stats=latest(p.statsVersions)?.status;
 return [
  ...(currentTerms(d).script?[['script','Сценарий',script==='approved']]:[]),
  ['final','Материал',material==='approved'],
  ['publication','Публикация',publication==='approved'],
  ['stats','Статистика',['submitted','approved'].includes(stats)],
  ['acceptance','Приёмка',stats==='approved'],
 ];
}
function dealProgress(d,p){
 if(!p)return '';
 const steps=placementSteps(d,p),done=steps.filter(step=>step[2]).length,current=steps.find(step=>!step[2]);
 return `<aside class="deal-progress-panel" aria-label="Прогресс публикации">
  <div class="deal-progress-heading"><h2>Прогресс</h2><span>${done} из ${steps.length} этапов</span></div>
  <progress max="${steps.length}" value="${done}" aria-label="Выполненные этапы"></progress>
  <p class="deal-progress-status">${esc(placementStatus(p,d))}</p>
  <ol>${steps.map(([id,label,complete])=>`<li class="${complete?'is-complete':id===current?.[0]?'is-current':''}"${id===current?.[0]?' aria-current="step"':''}><span class="deal-step-dot" aria-hidden="true"></span><span>${label}</span>${complete?'<small>Готово</small>':''}</li>`).join('')}</ol>
 </aside>`;
}
function dealView(d,view='',pid=''){
 if(!canSee(d))return missing();
 const c=campaignById(d.campaignId),path='deal/'+d.id,advertiser=role==='advertiser';
 const negotiating=['negotiation','declined'].includes(d.status);
 const workLabel=negotiating?'К условиям':'К сотрудничеству';
 const workspace=advertiser?'campaign/'+c.id+(negotiating?'/recruitment':'/collaborations'):
  'projects/'+(d.status==='active'?'active':d.status==='negotiation'?'negotiation':'completed');
 const nav=view?link('← '+workLabel,path,'crumb'):
  link(advertiser?(negotiating?'← К подбору авторов':'← Сотрудничества кампании'):'← Мои сотрудничества',workspace,'crumb');
 if(view==='review')return nav+head(c.name,esc(advertiser?person(d.personId).name:c.brand||'Рекламодатель'))+dealReviewView(d);
 const placementOpen=view==='placement';
 const p=placementOpen?d.placements.find(item=>item.id===pid):null;
 let content='';
 if(placementOpen)content=p?placementView(d,p):missing();
 else if(view==='payment')content=paymentView(d);
 else if(view!=='chat'){
  const task=d.status==='active'?tasks().find(item=>item.dealId===d.id):null;
  const canFinish=advertiser&&readyToComplete(d);
  const action=canFinish?button('Завершить сотрудничество','complete-deal',d.id,'primary'):
   task&&!task.placementId&&task.path!==path?link(esc(task.text),task.path,'button primary'):'';
  const next=action?`<section class="deal-next-action"><span class="home-warm-label">Следующий шаг</span>${action}</section>`:'';
  const placements=section('Размещения',`<div class="panel">${d.placements.map(item=>{
   const nextHere=task?.placementId===item.id,status=placementStatus(item,d);
   const mainLink=nextHere?link(esc(task.text),task.path,'button primary'):
    link('Открыть размещение',path+'/placement/'+item.id,'button');
   return `<div class="row"><div class="grow"><h3>${esc(placementTitle(d,item))}</h3>
    <small>${item.plannedDate?'По плану '+date(item.plannedDate):'Дата согласуется'}</small></div>
    ${nextHere&&status===task.text?'':badge(status,'purple')}${mainLink}</div>`;
  }).join('')}</div>`);
  const paymentLink=task?.path===path+'/payment'?'':link('Перейти к оплате',path+'/payment','button');
  const review=d.status==='completed'&&(d.review||advertiser)?
   section('Отзыв',link(d.review?'Открыть отзыв':'Оставить отзыв',path+'/review','button')):'';
  const payment=section('Оплата',`<p>${paymentLabel(d)}</p>`,paymentLink);
  const terms=termsView(d);
  content=d.placements.length?next+`<div class="deal-summary-columns">
   <div class="deal-summary-stages">${d.pendingTerms?terms+placements:placements+terms}</div>
   <div class="deal-summary-side">${payment}${review}</div>
  </div>`:terms;
 }
 const counterpart=advertiser?person(d.personId).name:c.brand||'Рекламодатель';
 if(view==='chat'){
  const thread=head(counterpart,esc(c.name),link(workLabel,path,'button'))+chatView(d);
  return workspaceMessages(d.id,thread);
 }
 const unread=conversationRows().find(conversation=>conversation.id===d.id)?.unread||0;
 const actions=badge(dealStatus(d),d.status==='completed'?'green':'purple')+
  link('Переписка'+(unread?' ('+unread+')':''),path+'/chat','button')+
  (advertiser&&!view?link('Профиль блогера',profilePath(d.personId,c.id,'deal-'+d.id),'button'):'');
 const problems=!view?dealProblems(d):'';
 const waitingForDecision=d.issues?.some(issue=>issue.status==='open')||d.cancelRequest?.status==='pending';
 return nav+head(c.name,esc(counterpart),actions)+
  `<div class="deal-workspace${p?' has-progress':''}">
   <div class="deal-work-main">${waitingForDecision?problems:''}${content}${!view?publicationControl(d):''}${!view?`<details class="section"><summary>История сотрудничества</summary>
   ${d.history.map(h=>`<p><small>${stamp(h.at)}</small> · ${esc(h.text)}</p>`).join('')}</details>`:''}${waitingForDecision?'':problems}</div>
   ${dealProgress(d,p)}</div>`;
}
function materialBlock(d,p,kind){const versions=kind==='script'?p.scriptVersions:p.finalVersions,v=latest(versions),title=kind==='script'?'Сценарий':'Готовый материал',allowed=d.status==='active'&&(kind==='script'||!currentTerms(d).script||latest(p.scriptVersions)?.status==='approved');
 let body=v?`<article class="version"><h3>Версия ${versions.length} ${badge({submitted:'На согласовании',revision:'Нужны правки',approved:'Согласовано'}[v.status],'purple')}</h3><small>${stamp(v.at)}</small><p class="brief-copy">${esc(v.text)}</p>${external(v.url,'Открыть материал')}${v.feedback?`<div class="note"><strong>Комментарий рекламодателя</strong><p>${esc(v.feedback)}</p></div>`:''}</article>`:'<p class="muted">Пока не отправлен.</p>';
 if(!allowed&&kind==='final'&&d.status==='active')body+='<p class="note">Сначала согласуйте сценарий.</p>';
 if(allowed&&role==='blogger'&&(!v||v.status==='revision'))body+=form('material',d.id,area(kind==='script'?'Текст сценария':'Описание готового материала','text',v?.text||'')+field(kind==='script'?'Ссылка на сценарий (необязательно)':'Ссылка на готовый материал','url',v?.url||'','url',kind==='final'?'required':'')+submit(kind==='script'?'Отправить сценарий':'Отправить готовый материал'),`data-placement="${p.id}" data-kind="${kind}"`);
 if(allowed&&role==='advertiser'&&v?.status==='submitted')body+=form('review-material',d.id,area('Комментарий','feedback','','')+`<div class="actions">${submit('Согласовать','approved')}${submit('На доработку','revision','')}</div>`,`data-placement="${p.id}" data-kind="${kind}"`);
 if(versions.length>1)body+=`<details class="section"><summary>Предыдущие версии (${versions.length-1})</summary><div class="version-comparison">${versions.slice(0,-1).map((v,i)=>`<article class="version"><h3>Версия ${i+1}</h3><small>${stamp(v.at)}</small><p class="brief-copy">${esc(v.text)}</p>${external(v.url,'Материал')}<p><strong>Комментарий:</strong> ${esc(v.feedback||'Без замечаний')}</p></article>`).join('')}</div></details>`;
 return `<section class="section"><details class="material-stage" ${allowed&&v?.status!=='approved'?'open':''}><summary id="placement-stage-${kind}">${title} ${v?badge({submitted:'На согласовании',revision:'Нужны правки',approved:'Согласовано'}[v.status],v.status==='approved'?'green':'purple'):badge(allowed?(kind==='script'?(role==='blogger'?'Нужно подготовить':'Ждём сценарий'):(role==='blogger'?'Нужно подготовить':'Ждём материал')):'После сценария')}</summary>${body}</details></section>`;
}
function placementView(d,p){const active=d.status==='active',f=latest(p.finalVersions),s=latest(p.statsVersions),pub=p.publication;let body=`<section class="placement-context"><h2>${esc(placementTitle(d,p))}</h2>
 <p class="muted">${p.plannedDate?'Публикация по плану '+date(p.plannedDate):'Дата публикации согласуется'}</p>
 ${currentTerms(d).scope?`<details${!p.scriptVersions.length&&!p.finalVersions.length?' open':''}><summary>Задача и состав работ</summary><p class="brief-copy">${esc(currentTerms(d).scope)}</p></details>`:''}</section>`+(currentTerms(d).script?materialBlock(d,p,'script'):'')+materialBlock(d,p,'final');
 body+=section('Учет маркировки',p.mark?`<p>erid: <strong>${esc(p.mark.erid)}</strong> · ${esc(p.mark.advertiser)}</p><small>Запись добавлена ${stamp(p.mark.at)}. Подлинность не проверена.</small>`:'<p class="muted">Данные маркировки пока не внесены.</p>');
 if(active)body+=`<details><summary>${p.mark?'Изменить запись':'Добавить данные маркировки'}</summary>${form('mark',d.id,field('Идентификатор erid','erid',p.mark?.erid||'','text','required maxlength="150"')+field('Рекламодатель','advertiser',p.mark?.advertiser||'','text','required maxlength="150"')+submit('Сохранить запись'),`data-placement="${p.id}"`)}</details>`;
 body+='';
 let publication=pub?`${external(pub.url,'Открыть публикацию')}<p>Опубликовано автором: ${date(pub.date)} · ${badge({submitted:'Ссылка добавлена — ждем проверки',approved:'Публикация принята',revision:'Нужны исправления'}[pub.status],'purple')}</p>${pub.feedback?`<div class="note">${esc(pub.feedback)}</div>`:''}`:'<p class="muted">Ссылка пока не добавлена.</p>';
 if(active&&f?.status==='approved'&&role==='blogger'&&(!pub||pub.status==='revision'))publication+=form('publication',d.id,field('Ссылка на публикацию','url',pub?.url||'','url','required')+field('Фактическая дата публикации','date',pub?.date||today(),'date','required')+submit('Отправить ссылку на проверку'),`data-placement="${p.id}"`);
 else if(!pub&&f?.status!=='approved')publication+='<p class="note">Добавить ссылку можно после согласования готового материала.</p>';
 if(active&&role==='advertiser'&&pub?.status==='submitted')publication+=form('review-publication',d.id,area('Комментарий к публикации','feedback','','')+`<div class="actions">${submit('Подтвердить публикацию','approved')}${submit('Запросить исправление','revision','')}</div>`,`data-placement="${p.id}"`);
 if(p.publicationHistory.length)publication+=`<details><summary>Предыдущие ссылки и замечания</summary>${p.publicationHistory.map(x=>`<p>${external(x.url,'Публикация')} · ${esc(x.feedback||'Без комментария')}</p>`).join('')}</details>`;
 body+=`<section class="section"><h2 class="section-head" id="placement-stage-publication" tabindex="-1">Публикация</h2>${publication}</section>`;
 let stats=s?facts([['Просмотры',s.views],['Реакции',s.reactions],['Статус',{submitted:'На проверке',revision:'Нужно уточнение',approved:'Результат принят'}[s.status]]])+`<p>Период: ${date(s.from)} — ${date(s.to)}. Собрано ${date(s.collected)}.</p><p>${external(s.source,'Подтверждение статистики')} · Внесено блогером</p>${s.feedback?`<div class="note">${esc(s.feedback)}</div>`:''}`:'<p class="muted">Статистика пока не добавлена.</p>';
 if(active&&role==='blogger'&&pub?.status==='approved'&&statsDue(p,d)>today()&&!s)stats+=`<p class="note">Статистика будет нужна ${date(statsDue(p,d))}.</p>`;
 if(active&&role==='blogger'&&pub?.status==='approved'&&statsDue(p,d)<=today()&&(!s||s.status==='revision'))stats+=form('stats',d.id,`<p>Передайте статистику через ${currentTerms(d).statsDays} дней после публикации.</p><div class="form-grid">${field('Просмотры','views',s?.views??'','number','min="0" step="1" required')}${field('Реакции','reactions',s?.reactions??'','number','min="0" step="1" required')}</div><div class="form-grid">${field('Начало периода','from',s?.from||pub.date,'date','required')}${field('Конец периода','to',s?.to||today(),'date','required')}</div>${field('Дата сбора статистики','collected',s?.collected||today(),'date','required')}${field('Ссылка на статистику или скриншот','source',s?.source||'','url','required')}${submit('Отправить статистику')}`,`data-placement="${p.id}"`);
 if(active&&role==='advertiser'&&s?.status==='submitted')stats+=form('review-stats',d.id,area('Комментарий к статистике','feedback','','')+`<div class="actions">${submit('Принять результат','approved')}${submit('Запросить уточнение','revision','')}</div>`,`data-placement="${p.id}"`);
 if(p.statsVersions.length>1)stats+=`<details><summary>История статистики</summary>${p.statsVersions.slice(0,-1).map(x=>`<p>${x.views} просмотров · ${x.reactions} реакций · ${esc(x.feedback||'Без замечаний')} · ${external(x.source,'Источник')}</p>`).join('')}</details>`;
 body+=`<section class="section"><h2 class="section-head" id="placement-stage-stats" tabindex="-1">Статистика и приёмка</h2>${stats}</section>`;
 return body;
}
function paymentLabel(d){return {unmarked:'Оплата еще не отмечена',sent:'Рекламодатель отметил оплату — ждем подтверждения блогера',confirmed:'Получение оплаты подтверждено',disputed:'Блогер сообщил: оплата не поступила'}[d.payment.status]}
function paymentView(d){const t=currentTerms(d);let body=facts([['Сумма',money(t.price)],['Срок',t.paymentDue?date(t.paymentDue):'По условиям'],['Статус',paymentLabel(d)]])+`<p class="brief-copy">${esc(t.payment)}</p><p class="notice">${role==='advertiser'?'Оплатите напрямую и отметьте платеж. Блогер подтвердит получение.':'После отметки рекламодателя подтвердите получение оплаты.'}</p>`;if(d.payment.reference)body+=`<p>Комментарий: ${esc(d.payment.reference)} · ${date(d.payment.date)}</p>`;
 if(d.status==='active'&&role==='advertiser'&&['unmarked','disputed'].includes(d.payment.status))body+=form('payment',d.id,field('Дата внешней оплаты','date',today(),'date','required')+field('Комментарий или номер платежа','reference','','text','required maxlength="200"')+submit('Отметить оплату вне платформы'));
 if(d.status==='active'&&role==='blogger'&&d.payment.status==='sent')body+=`<div class="actions">${button('Подтвердить оплату','confirm-payment',d.id,'primary')}${button('Оплата не поступила','dispute-payment',d.id)}</div>`;
 if(d.paymentHistory?.length)body+=`<details><summary>История отметок оплаты</summary>${d.paymentHistory.map(x=>`<p>${esc({unmarked:'Оплата не отмечена',sent:'Отправка отмечена',confirmed:'Получение подтверждено',disputed:'Оплата не поступила'}[x.status]||x.status)}${x.date?' · '+date(x.date):''}${x.reference?' · '+esc(x.reference):''}</p>`).join('')}</details>`;return section('Оплата',body);
}
function chatView(d){const messages=dealMessages(d);return `<div class="chat"><div class="chat-history">${messages.length?messages.map(m=>`<div class="bubble ${m.role===role?'mine':''}"><strong>${m.role===role?'Вы':m.role==='advertiser'?'Рекламодатель':'Блогер'}</strong><p class="brief-copy">${esc(m.text)}</p><small>${stamp(m.at)}</small></div>`).join(''):'<p class="muted">Обсудите детали сотрудничества.</p>'}</div>${form('chat',d.id,area('Сообщение','text','','required maxlength="2000"')+submit('Отправить'))}</div>`}
function dealProblems(d){
 const cr=d.cancelRequest,active=d.status==='active',pending=active&&cr?.status==='pending';
 const hasOpenIssue=d.issues?.some(issue=>issue.status==='open');
 return `<section class="section deal-problems" aria-label="Проблемы и отмена">
  <div class="actions">
   <button type="button" data-action="deal-option" aria-expanded="${Boolean(hasOpenIssue)}" aria-controls="deal-issue">${hasOpenIssue?'Открытые вопросы':'Сообщить о проблеме'}</button>
   ${active?`<button type="button" data-action="deal-option" aria-expanded="${Boolean(pending)}" aria-controls="deal-cancel">${pending?'Запрос на отмену':'Запросить отмену'}</button>`:''}
  </div>
  <div id="deal-issue" class="deal-option-panel"${hasOpenIssue?'':' hidden'}>
   <p class="muted">Обращение сохранится в истории сотрудничества.</p>
   ${form('issue',d.id,select('Причина','reason',['Условия сотрудничества','Материал или публикация','Оплата','Другое'],'Условия сотрудничества')+area('Что произошло','text')+submit('Сохранить обращение'))}
   ${(d.issues||[]).map(i=>`<article class="version"><h3>${esc(i.reason)}</h3><p>${esc(i.text)}</p><small>${date(i.at.slice(0,10))} · ${i.status==='closed'?'Закрыто':'Открыто'}</small>${i.by===role&&i.status==='open'?button('Закрыть обращение','close-issue',d.id+':'+i.id,'text'):''}</article>`).join('')}
  </div>
  ${active?`<div id="deal-cancel" class="deal-option-panel"${pending?'':' hidden'}>
   ${pending?`<p>${esc(cr.reason)}</p>${cr.by!==role?`<div class="actions">${button('Согласовать отмену','accept-cancel',d.id)}${button('Продолжить сотрудничество','reject-cancel',d.id)}</div>`:'<p class="muted">Ожидаем ответа на запрос отмены.</p>'}`:
   `<p class="muted">Сотрудничество завершится после согласия второй стороны.</p>${form('cancel-request',d.id,area('Причина отмены','reason')+submit('Отправить запрос'))}`}
  </div>`:''}
 </section>`;
}

function notifications(mode=''){
 const all=state.events.filter(canSeeEvent),unread=all.filter(event=>!event.read);
 const filtered=mode==='unread',events=filtered?unread:all;
 const tabs=`<nav class="workspace-filters" aria-label="Фильтр уведомлений">
  <a href="#notifications"${filtered?'':' aria-current="page"'}>Все</a>
  <a href="#notifications/unread"${filtered?' aria-current="page"':''}>Непрочитанные${unread.length?` <span>${unread.length}</span>`:''}</a>
 </nav>`;
 return head('Уведомления','',unread.length?button('Отметить прочитанными','read-events','','button'):'')+tabs+
  (events.length?`<div class="notification-list">${events.map(e=>`<a class="notification-entry${e.read?'':' is-unread'}" href="#${esc(e.path)}">
   <span class="notification-entry-symbol" aria-hidden="true">${icon('bell')}</span>
   <div><h2>${esc(e.text)}</h2><p>${stamp(e.at)}</p></div>
   ${e.read?'':`<span class="notification-entry-dot" aria-label="Новое"></span>`}
   <span class="workspace-row-arrow" aria-hidden="true">${icon('arrow')}</span>
  </a>`).join('')}</div>`:
  empty(filtered?'Непрочитанных уведомлений нет':'Уведомлений пока нет',filtered?'':'Здесь появятся отклики, изменения условий и материалы.'));
}
function help(){return head('Помощь')+`<div class="reading"><h2>Как устроена работа</h2><p><strong>Кампания</strong> — общая рекламная задача, бюджет и подбор блогеров.</p><p><strong>Сотрудничество</strong> — работа с одним блогером: условия, материалы, публикации и оплата.</p><p><strong>Размещение</strong> — отдельная публикация со своими материалами и статистикой.</p><h2>Как начать</h2><p>${role==='advertiser'?'Создайте кампанию и откройте «Подбор авторов». Опубликуйте заявку или добавьте авторов из каталога. Отправьте условия выбранному блогеру.':'Найдите заявку и отправьте отклик. Следите за ответом в разделе «Мои сотрудничества», на вкладке «Отклики и приглашения». Там же появятся приглашения.'}</p><h2>Как проходит сотрудничество</h2><p>Согласуйте условия и материалы. После публикации добавьте ссылку и статистику. Оплата проходит напрямую: рекламодатель отмечает отправку, блогер подтверждает получение.</p><h2>Если возникла проблема</h2><p>Откройте сотрудничество и выберите «Сообщить о проблеме». Изменение условий и отмена требуют согласия второй стороны.</p></div>`}

function missing(){return head('Страница недоступна')+link('Вернуться на главную','overview')}

function applyAgain(c,a){return `<details class="section"><summary>Изменить и отправить повторно</summary>${form('apply',c.id,area('Почему вам подходит задача','text',a.text)+field('Предлагаемая стоимость за весь объем, ₽','price',a.price,'number','min="1" required')+field('Предлагаемая дата публикации','date',a.date,'date',`min="${c.start}" max="${c.end}" required`)+area('Что входит в стоимость','scope',a.scope)+submit('Отправить отклик'))}</details>`}
function workspaceMessages(activeId='',content=''){
 const unreadOnly=!activeId&&route()[1]==='unread',all=conversationRows();
 const unread=all.reduce((total,row)=>total+row.unread,0);
 const rows=unreadOnly?all.filter(row=>row.unread):all;
 const tabs=`<nav class="workspace-filters" aria-label="Фильтр сообщений">
  <a href="#messages"${unreadOnly?'':' aria-current="page"'}>Все</a>
  <a href="#messages/unread"${unreadOnly?' aria-current="page"':''}>Непрочитанные${unread?` <span>${unread}</span>`:''}</a>
 </nav>`;
 const list=rows.map(row=>{
  const selected=row.id===activeId;
  const deal=dealById(row.id);
  return `<a class="conversation-item${row.unread?' conversation-unread':''}" href="#${esc(row.path)}"${selected?' aria-current="page"':''}>
   ${avatar(deal&&role==='advertiser'?person(deal.personId):{name:row.name})}
   <div class="conversation-copy">
    <div><strong>${esc(row.name)}</strong><time datetime="${esc(row.at)}">${stamp(row.at)}</time></div>
    <div><span>${esc(row.context||'Закреплённый диалог')}</span>${row.unread?`<span class="conversation-count" aria-label="Непрочитанных сообщений: ${row.unread}">${row.unread}</span>`:''}</div>
    <p>${esc(row.preview)}</p>
   </div>
  </a>`;
 }).join('');
 const shown=content||`<div class="conversation-empty"><span aria-hidden="true">${icon('messages')}</span><h2>Выберите диалог</h2><p>Здесь появится переписка по кампании.</p></div>`;
 return head('Сообщения','',unread?button('Отметить все прочитанными','read-conversations','','button'):'')+
  `<div class="messages-workspace${activeId?' conversation-selected':''}">
   <div class="conversation-list">${tabs}<div class="conversation-items">${list||'<p class="conversation-no-unread">Непрочитанных сообщений нет.</p>'}</div></div>
   <div class="conversation-detail">${activeId?link('← Все сообщения','messages','conversation-back'):''}${shown}</div>
  </div>`;
}

function waitingView(){const rows=ownDeals().filter(d=>d.status==='negotiation'?currentTerms(d).approved[role]:d.status==='active'&&!tasks().some(t=>t.path.includes(d.id)));return rows.length?section('Ожидаете ответа',`<div class="panel">${rows.map(d=>`<div class="row"><div class="grow"><h3>${esc(campaignById(d.campaignId).name)}</h3><small>${d.status==='negotiation'?esc(dealStatus(d)):role==='advertiser'?'Ждем блогера':'Ждем рекламодателя'}</small></div>${link('Открыть →','deal/'+d.id)}</div>`).join('')}</div>`):''}

function taskRow(t){return `<div class="row"><div class="grow"><h3>${esc(t.text)}</h3><small>${esc(t.sub)}</small></div>${link("Открыть →",t.path)}</div>`}

function companyProfile(edit=false){
 const c=state.company;
 if(edit)return head('Редактировать профиль','',link('Вернуться к профилю','company-profile','profile-edit-link'))+
  form('company','',profilePhotoField(c)+`<div class="form-grid">`+
   field('Название компании','name',c.name,'text','required maxlength="100"')+profileHandleField(c)+'</div>'+
   field('Сфера деятельности','industry',c.industry,'text','required maxlength="150"')+area('О компании','description',c.description)+
   `<details class="profile-settings"><summary>Контакты</summary><div class="profile-settings-fields">`+
   field('Сайт компании','site',c.site,'url')+field('Контактное лицо','contact',c.contact,'text','required maxlength="100"')+
   field('Телефон менеджера','phone',c.phone||'','tel','maxlength="30"')+field('Рабочая почта','email',c.email,'email')+
   `</div></details><details class="profile-settings"><summary>Юридическая информация</summary><div class="profile-settings-fields">`+
   select('Форма организации','legalType',[['','Не указана'],['ООО','ООО'],['ИП','ИП']],c.legalType||'')+
   field('Полное наименование ООО или ФИО ИП','legalName',c.legalName||'','text','maxlength="200"')+
   field('ИНН','inn',c.inn||'','text','inputmode="numeric" maxlength="12"')+
   field('ОГРН / ОГРНИП','ogrn',c.ogrn||'','text','inputmode="numeric" maxlength="15"')+
   `</div></details><div class="actions">${submit('Сохранить профиль')}</div>`)+companyWorksView(true);
 const campaigns=state.campaigns.filter(canManageCampaign);
 const active=campaigns.filter(c=>c.status==='active').length,completed=campaigns.filter(c=>c.status==='completed').length;
 const contacts=[['Менеджер',esc(c.contact)],['Телефон менеджера',esc(c.phone||'Не указан')]];
 if(c.email)contacts.push(['Почта',`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`]);
 if(c.site)contacts.push(['Сайт',external(c.site,'Сайт компании')]);
 const legal=[
  [c.legalType==='ИП'?'Индивидуальный предприниматель':'Юридическое лицо',esc(c.legalName||'Не указано')],
  ['ИНН',esc(c.inn||'Не указан')],[c.legalType==='ИП'?'ОГРНИП':'ОГРН',esc(c.ogrn||'Не указан')],
 ];
 return profileHero(c,c.description,c.industry?`<span>${esc(c.industry)}</span>`:'',true,profileEditLink('company-profile/edit'))+
  `<div class="profile-layout"><div class="profile-main">
   ${facts([['Активные кампании',active],['Завершенные кампании',completed],['Сотрудничества с авторами',ownDeals().filter(d=>d.status==='completed').length]])}
   ${companyWorksView()}
   ${link('Перейти к кампаниям','campaigns','button')}
  </div><aside class="profile-side" aria-label="Информация о компании">
   ${profileSideBlock('Контакты',profileDetails(contacts))}
   ${profileSideBlock('Юридическая информация',profileDetails(legal))}
   ${profileVerification(c)}
  </aside></div>`;
}

function dashboardTaskRank(t){return /Исправить|Уточнить|неполучение/.test(t.text)?0:/Проверить|Подтвердить|Завершить/.test(t.text)?1:2}

function personalWorkSummary(){const ds=ownDeals().filter(d=>['active','completed'].includes(d.status)&&currentTerms(d).approved.advertiser&&currentTerms(d).approved.blogger),received=ds.filter(d=>d.payment.status==='confirmed').reduce((n,d)=>n+currentTerms(d).price,0),remaining=ds.filter(d=>d.payment.status!=='confirmed').reduce((n,d)=>n+currentTerms(d).price,0),completed=ds.filter(d=>d.status==='completed').length,active=ds.filter(d=>d.status==='active').length,advertiser=role==='advertiser';return `<section class="personal-work-summary" aria-label="${advertiser?'Итоги работы компании':'Мои итоги работы'}"><div class="personal-total"><strong>${money(received)}</strong><span>${advertiser?'Оплату подтвердили':'Получено'}</span></div><div class="personal-total"><strong>${money(remaining)}</strong><span>${advertiser?'Осталось по условиям':'Ожидается по условиям'}</span></div><div class="personal-track"><p><strong>${active}</strong> в работе <span aria-hidden="true">·</span> <strong>${completed}</strong> завершено</p>${link(advertiser?'Мои кампании →':'Мои сотрудничества →',advertiser?'campaigns':'projects')}</div></section>`}

function approvalIcon(approved){return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${approved?'<path d="m5 12 4 4L19 6"/>':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'}</svg>`}
function placementPlanFields(t,c,d){return `<h3>Сроки отдельных размещений</h3>${d.placements.map((p,i)=>{const plan=t.placementPlans?.find(x=>x.id===p.id)||p;return `<fieldset><legend>Размещение ${p.number||i+1}</legend>${field('Публикация','plannedDate_'+p.id,plan.plannedDate||t.date,'date',`min="${c.start}" max="${c.end}" required`)}<div class="form-grid">${field('Сценарий до','scriptDue_'+p.id,plan.scriptDue||t.scriptDue||'','date')}${field('Материал до','finalDue_'+p.id,plan.finalDue||t.finalDue||'','date')}</div>${field('Ответ до','reviewDue_'+p.id,plan.reviewDue||t.reviewDue||'','date')}</fieldset>`}).join('')}`}

function companyWorkSources(){return ownDeals().filter(d=>!['cancelled','declined'].includes(d.status)&&currentTerms(d).format==='Видео').flatMap(d=>d.placements.filter(p=>p.publication?.status==='approved'&&latest(p.finalVersions)?.status==='approved').map(p=>({id:d.id+':'+p.id,title:campaignById(d.campaignId).name,author:person(d.personId).name,url:p.publication.url,repostUrl:''})));}
function companyWorkItems(){return state.company.works||[];}
function companyWorkForm(){
 const sources=companyWorkSources();
 return form('company-work','',select('Связать с сотрудничеством','source',[['','Без привязки'],...sources.map(w=>[w.id,esc(w.author+' · '+w.title)])],'')+
  field('Название ролика','title','','text','maxlength="100"')+field('Блогер','author','','text','maxlength="100"')+
  select('Формат видео','orientation',[['vertical','Вертикальное · 9:16'],['horizontal','Горизонтальное · 16:9']],'vertical')+
  `<label class="field">Видеофайл<input type="file" name="videoFile" accept="video/mp4,video/webm" required></label>`+
  field('Ссылка на публикацию компании','repostUrl','','url')+submit('Сохранить публикацию'));
}
function companyWorksView(edit=false){
 const items=companyWorkItems();
 const cards=items.map(w=>portfolioCard({...w,type:'video'},w.id,edit?'company-work-edit':'company-work-play',w.author)).join('');
 return section('Сотрудничество с блогерами',
  cards||edit?`<div class="portfolio-grid">${edit?addPublication('company-work-add',true):''}${cards}</div>`:
  '<p class="muted">Здесь будут видео блогеров, которые компания добавила в свой профиль.</p>',
  edit?'':addPublication('company-work-add'));
}
