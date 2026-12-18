function publishedStoryPairs() {
 return liveProjectStories().map(({deal,story}) => `<button class="fresh" data-live-story="${esc(deal.id)}" data-story-expires="${story.expires}">
  <span class="duo"><i aria-hidden="true">${esc(story.brand[0])}</i><i>${avatar(person(deal.personId))}</i></span>
  <strong>${esc(story.brand)} × ${esc(story.author)}</strong>
 </button>`).join('');
}
function refreshPublishedStoryPairs() {
 const pairs = document.querySelector('.pairs');
 if (!pairs) return;
 pairs.querySelectorAll('[data-live-story]').forEach(tile => tile.remove());
 pairs.insertAdjacentHTML('afterbegin',publishedStoryPairs());
 hydrateProfileAvatars(pairs);
 measureStrip();
}
function homeWorkCard(){
 const advertiser=role==='advertiser',own=tasks().sort(homeTaskOrder);
 const urgent=own.find(t=>t.timing==='overdue'||t.timing==='today');
 let next;
 if(urgent){
  const c=campaignById(dealById(urgent.dealId)?.campaignId||urgent.path.split('/')[1]);
  next={label:urgent.text+(c?' · «'+c.name+'»':''),path:urgent.path,due:urgent.due,status:urgent.timing==='overdue'?'Просрочено':'Сегодня'};
 } else if(advertiser){
  const campaign=state.campaigns.find(c=>canManageCampaign(c)&&c.status==='active'&&c.request.applications.some(a=>a.status==='pending'));
  if(campaign)next={label:'Новые отклики · «'+campaign.name+'»',path:'campaign/'+campaign.id+'/recruitment',status:'Отклики'};
 } else {
  const invite=ownDeals().find(d=>d.status==='negotiation'&&d.source==='invitation'&&!currentTerms(d).approved.blogger);
  if(invite)next={label:'Приглашение от «'+campaignById(invite.campaignId).brand+'»',path:'deal/'+invite.id,status:'Приглашение'};
 }
 if(!next&&own.length)next={label:own[0].text+' · '+own[0].sub,path:own[0].path,due:own[0].due,status:'Задача'};
 if(!next){
  const emptyPortfolio=!advertiser&&!profileWorks(person(personId)).length;
  next=advertiser?{label:'Создать кампанию',path:'create',status:'Кампании'}:
   emptyPortfolio?{label:'Добавить первую работу',path:'creator-profile/edit/works',status:'Портфолио'}:
   {label:'Найти проекты',path:'requests',status:'Открытые проекты'};
 }
 return `<section class="home-work-card" aria-label="Следующее действие">
  <div class="home-work-timing">
   <span class="home-warm-label${next.status==='Просрочено'?' home-warm-label-overdue':''}">${esc(next.status)}</span>
   ${next.due?`<time datetime="${esc(next.due)}">Срок: ${next.due.slice(8,10)}.${next.due.slice(5,7)}</time>`:''}
  </div>
  <h2>${esc(next.label)}</h2>
  <a class="button home-dark-button" href="#${esc(next.path)}" aria-label="${esc('Открыть: '+next.label)}">Открыть</a>
 </section>`;
}
function homeNewsCard(){
 return `<section class="home-news-card" aria-labelledby="home-news-title">
  <span class="home-warm-label">Новости</span>
  <h2 id="home-news-title">Встречайте Bloggo!</h2>
  <p>Помощник подскажет, с какой задачи начать.</p>
  <img src="assets/home-news-agents.svg" alt="" width="241" height="144">
  <button type="button" class="button home-dark-button" data-agent-news>Прочитать</button>
 </section>`;
}
function overview(variant){
 const banner=['graphic','pool','original','editorial'].includes(variant)?variant:'star';
 requestAnimationFrame(() => {
  measureStrip();
  updateArticleControls();
 });
 return `<div class="bg-home">
 <div class="bloggo-cover-banner" data-banner="${banner}">
  <h1><img src="assets/${banner==='graphic'?'logo-wordmark.svg':'home-banner-wordmark.svg'}" width="410" height="172" alt="Bloggo"></h1>
 </div>
 <div class="home-middle">
  <div class="home-stories-and-task">
   <section class="joint"><header><h2>Сторис</h2></header>
   <div class="project-strip">
    <button class="strip-arrow previous" data-step="-1" aria-label="Предыдущие истории">${icon('arrow')}</button>
    <div class="pairs">${publishedStoryPairs()}${diaryOrder.filter(index=>diaries[index][5]).map(pairButton).join('')}</div>
    <button class="strip-arrow" data-step="1" aria-label="Следующие истории">${icon('arrow')}</button>
   </div></section>
   ${homeWorkCard()}
  </div>
  ${homeNewsCard()}
 </div>
 ${homePopular()}</div>`;
}
document.addEventListener('click',event=>{
 if(event.target.closest('[data-agent-news]')){
  openEditorialDialog('Встречайте Bloggo!',`<div class="inside home-news-detail">
   <img src="assets/home-news-agents.svg" alt="Три персонажа Bloggo" width="241" height="144">
   <p>Помощник собирает ближайшие задачи и подсказывает, с чего начать. Выберите характер, который вам ближе, и перейдите к нужному размещению из списка.</p>
   <button type="button" class="button home-dark-button" data-bot>Открыть помощника</button>
  </div>`);
 }
});
setInterval(() => {
 const now = Date.now();
 if ([...document.querySelectorAll('[data-story-expires]')].some(tile => Number(tile.dataset.storyExpires) <= now)) {
  refreshPublishedStoryPairs();
 }
}, 30000);

const storyStorageKey = deal => 'bg-joint-story-' + deal.id;
function storyRecord(deal) {
 try { return JSON.parse(localStorage.getItem(storyStorageKey(deal))) || {}; }
 catch { return {}; }
}
function approvedPublications(deal) {
 return deal.placements.filter(p => p.publication?.status === 'approved' && safeUrl(p.publication.url));
}
function liveProjectStories() {
 return state.deals.filter(d => ['active','completed'].includes(d.status)).map(deal => ({deal,story:storyRecord(deal).published}))
  .filter(({story}) => story && story.expires > Date.now()).sort((a,b) => b.story.expires-a.story.expires);
}
function publicationControl(deal) {
 if (!['active','completed'].includes(deal.status) || !approvedPublications(deal).length) return '';
 const {approved = {},published} = storyRecord(deal);
 if (published && published.expires <= Date.now()) return '<p>История завершилась через 24 часа.</p>';
 const confirmed = approved[role];
 const other = role === 'advertiser' ? 'блогера' : 'бренда';
 return `<section class="publish-story"><h3>Совместная история</h3>
 <p>${published ? 'История опубликована. Она доступна 24 часа.' : confirmed ? 'Ждём подтверждения от '+other+'.' : 'Размещение принято. В историю войдут название проекта, имена участников и принятые ссылки. Она появится на сутки после согласия обеих сторон.'}</p>
 <button class="button" data-confirm-story="${esc(deal.id)}">${published ? 'Снять историю с публикации' : confirmed ? 'Отозвать подтверждение' : 'Подтвердить публикацию'}</button></section>`;
}
document.addEventListener('click', event => {
 const publish = event.target.closest('[data-confirm-story]');
 const open = event.target.closest('[data-live-story]');
 if (open) {
  const match = liveProjectStories().find(({deal}) => deal.id === open.dataset.liveStory);
  if (!match) return;
  const {story} = match;
  openEditorialDialog(story.brand+' × '+story.author,`<div class="inside"><h3>${esc(story.title)}</h3><p>Кампания вышла. Бренд и автор подтвердили публикацию этой истории.</p>
  ${story.links.map(({url,label}) => external(url,esc(label),'button')).join('')}</div>`);
 }
 if (!publish) return;
 if (!syncBeforeAction()) return;
 const deal = studioDeals().find(d => d.id === publish.dataset.confirmStory);
 const placements = deal ? approvedPublications(deal) : [];
 if (!placements.length) return;
 const record = storyRecord(deal);
 record.approved ||= {};
 if (record.published?.expires <= Date.now()) return;
 if (record.published) {
  record.approved = {};
  delete record.published;
 } else if (record.approved[role]) {
  delete record.approved[role];
 } else {
  record.approved[role] = true;
  if (record.approved.advertiser && record.approved.blogger) {
   const campaign = campaignById(deal.campaignId);
   record.published = {
    title:campaign.name, brand:campaign.brand||state.company.name, author:person(deal.personId).name,
    links:placements.map(p => ({url:p.publication.url,label:'Размещение '+p.number})),
    expires:Date.now()+24*hour
   };
  }
 }
 localStorage.setItem(storyStorageKey(deal),JSON.stringify(record));
 refreshPublishedStoryPairs();
 if (publish.closest('dialog')) studio(deal,true);
 else render();
});

function updateArticleControls(track = document.querySelector('#article-track')) {
 if (!track) return;
 const remaining = track.scrollWidth - track.clientWidth - track.scrollLeft;
 const controls = track.closest('.magazine').querySelector('.magazine-controls');
 if (!controls) return;
 controls.hidden = track.scrollWidth <= track.clientWidth + 1;
 controls.querySelector('[data-article-step="-1"]').disabled = track.scrollLeft <= 1;
 controls.querySelector('[data-article-step="1"]').disabled = remaining <= 1;
}
document.addEventListener('scroll', event => {
 if (event.target.id === 'article-track') updateArticleControls(event.target);
}, {capture:true, passive:true});
window.addEventListener('resize', () => updateArticleControls());
document.addEventListener('click', event => {
 const button = event.target.closest('[data-article-step]');
 if (!button) return;
 const track = button.closest('.magazine').querySelector('#article-track');
 const first = track.children[0], second = track.children[1];
 if (!second) return;
 const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
 const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
 track.scrollBy({left: Number(button.dataset.articleStep)*distance, behavior});
});

document.addEventListener('submit',event=>{
 if(event.target.id!=='open-project-filters')return;
 event.preventDefault();
 const params=new URLSearchParams();
 for(const [name,value] of new FormData(event.target))if(value)params.set(name,value);
 const query=params.toString();
 go(query?'requests/filter/'+query:'requests');
});
window.addEventListener('storage',event=>{
 if(event.key?.startsWith('bg-joint-story-')){
  refreshPublishedStoryPairs();
  if(route()[0]==='deal'&&!dirty&&!document.querySelector('#dialog').open)render();
 }
});
