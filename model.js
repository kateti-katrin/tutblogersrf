'use strict';
const STORE = 'bloggo-home-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = x => JSON.parse(JSON.stringify(x));
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const money = n => new Intl.NumberFormat('ru-RU').format(Number(n)||0)+' ₽';
const starterHandles={1:'anna_morozova',2:'mikhail_volkov',3:'maria_orlova',4:'ilya_sokolov',5:'daria_belova',6:'polina_lebedeva',7:'katrin'};
function profileHandle(account){
 return account.handle??starterHandles[account.id]??(account.name==='Линия'?'liniya':'');
}
function profileHandleFrom(fd,account){
 if(!fd.has('handle'))return profileHandle(account);
 const handle=String(fd.get('handle')).trim().replace(/^@/,'');
 assertOK(!handle||/^[a-z\d_.]{2,32}$/i.test(handle),'Укажите ник из 2–32 латинских букв, цифр, точек или знаков подчёркивания.');
 return handle;
}
const date = s => s ? new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}) : 'Не указана';
const stamp = s => new Date(s).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function safeUrl(s){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}}
function initial(){return {version:4,revision:0,people:clone(demoPeople),campaigns:[],deals:[],saved:[],events:[]}}
let state;
try {state=JSON.parse(localStorage.getItem(STORE))||initial(); if(state.version!==4)throw Error('version');} catch {state=initial();}
if(typeof addExamples==='function'&&addExamples(state)){try{state.revision++;localStorage.setItem(STORE,JSON.stringify(state));}catch{}}
for(const p of state.people){if(p.interests===undefined)p.interests=p.topic+', Город, Локальные бренды';if(p.mediaAchievements===undefined)p.mediaAchievements=p.id===7?'Авторская серия коротких видео о городской жизни и локальных брендах. В портфолио — обзоры, репортажи и рекламные интеграции.':'';}
state.company ||= {name:'Линия',industry:'Одежда и аксессуары',description:'Создаем одежду для повседневной жизни. Сотрудничаем с авторами, которые рассказывают о стиле, городе и локальных брендах.',site:'',contact:'Катрин',email:''};
// Example contact details belong to the fictional starter company only.
if(!state.company.contactDetailsVersion){if(state.company.name==='Линия'){state.company.site ||= 'https://example.com';state.company.email ||= 'manager@example.com';state.company.phone ||= '+7 (000) 000-00-00';}state.company.contactDetailsVersion=1;}
// Apply the updated account name to existing local profiles.
const renamedProfile=state.people.find(p=>p.id===7);
if(renamedProfile?.name==='Екатерина Титова'){renamedProfile.name='Катрин';try{localStorage.setItem(STORE,JSON.stringify(state));}catch{}}
let role=sessionStorage.getItem('tut-v4-role')||'advertiser';
let personId=Number(sessionStorage.getItem('tut-v4-person'))||7;
const catalogueFilterDefaults={q:'',topics:[],platforms:[],format:'',geography:'',audience:'',priceMin:'',priceMax:'',viewsMin:''};
let selected=[], filters={...catalogueFilterDefaults}, dirty=false, conflict=false, storageFailed=false;
const person = id => state.people.find(p=>p.id===Number(id));
const savedAuthorIds=()=>role==='advertiser'?state.saved:(state.savedByBlogger?.[personId]||[]);
const campaignById = id => state.campaigns.find(c=>c.id===id);
// The local advertiser manages its own campaigns and assigned demo campaigns.
const canManageCampaign = c => role==='advertiser' && Boolean(c) && c.advertiserAccess!=='external';
const dealById = id => state.deals.find(d=>d.id===id);
const campaignDeals = c => state.deals.filter(d=>d.campaignId===c.id);
const campaignApplicationPath=(c,a)=>'campaign/'+c.id+'/recruitment/'+a.id;
function dealApplication(d){
 if(d.source!=='application')return undefined;
 const entry=campaignById(d.campaignId)?.request.applications.find(a=>a.personId===d.personId);
 if(!entry)return undefined;
 const candidates=[entry,...(entry.history||[])];
 if(d.applicationId)return candidates.find(a=>a.id===d.applicationId);
 const first=d.chat[0];
 return candidates.find(a=>first?.role==='blogger'&&first.at===a.at&&first.text===a.text);
}
function dealMessages(d){
 const application=dealApplication(d),first=d.chat[0];
 return application&&first?.role==='blogger'&&first.at===application.at&&first.text===application.text?d.chat.slice(1):d.chat;
}
const participating = d => !['declined','cancelled'].includes(d.status);
const reserved = c => campaignDeals(c).filter(participating).length;
const currentTerms = d => d.terms[d.terms.length-1];
const latest = versions => versions[versions.length-1];
const canSee = d => d && (role==='advertiser'?canManageCampaign(campaignById(d.campaignId)):d.personId===personId);
const ownDeals = () => state.deals.filter(canSee);
function canSeeEvent(event){
 if(event.target!==role)return false;
 if(role==='blogger')return event.personId===personId;
 const [page,id]=event.path.split('/');
 if(page==='campaign')return canManageCampaign(campaignById(id));
 if(page==='deal')return canSee(dealById(id));
 return true;
}
function eventFor(target,text,path,id){state.events.unshift({id:uid(),target,personId:id||null,text,path,at:now(),read:false});state.events=state.events.slice(0,200)}
function tellOther(d,text){eventFor(role==='advertiser'?'blogger':'advertiser',text,'deal/'+d.id,d.personId)}
function activity(d,text,kind='completed'){d.history.push({at:now(),role,text,kind})}
function reconcileRecruitment(c){
  if(['completed','cancelled'].includes(c.status)){c.request.status='closed';return;}
  if(c.request.status==='open'&&reserved(c)>=c.request.target){c.request.status='closed';c.request.reason='quota';}
  else if(c.request.status==='closed'&&c.request.reason==='quota'&&reserved(c)<c.request.target){c.request.status='open';c.request.reason='';}
}
function creatorChannels(profile){
 if(profile.channels?.length)return profile.channels;
 const {platform,followers,views,price,audience,formats,formatKinds,gallery}=profile;
 return [{platform,followers,views,price,audience,formats,formatKinds,gallery}];
}
function channelMetricValue(value){
 const input=String(value??'').replace(/\s/g,'').replace(',','.');
 if(!input)return null;
 const number=parseFloat(input);
 if(!Number.isFinite(number)||number<0)return null;
 return Math.round(number*(input.includes('млн')?1000000:input.includes('тыс')?1000:1));
}
function channelPriceFor(p,platform){
 return creatorChannels(p).find(channel=>channel.platform===platform)?.price;
}
function briefTerms(c,p){return {price:channelPriceFor(p,c.brief.platform)??c.brief.priceMin,date:c.start,...clone(c.brief),scope:c.brief.deliverables}}
function addTerms(d,terms,by){d.terms.push({...terms,at:now(),by,approved:{advertiser:by==='advertiser',blogger:by==='blogger'}});activity(d,'Предложена версия условий '+d.terms.length)}
function makeDeal(c,p,source,terms){const d={id:uid(),campaignId:c.id,personId:p.id,source,status:'negotiation',terms:[],placements:[],chat:[],history:[],payment:{status:'unmarked'},completedAt:null};addTerms(d,terms,'advertiser');state.deals.push(d);if(!c.shortlist.includes(p.id))c.shortlist.push(p.id);reconcileRecruitment(c);eventFor('blogger','Подтвердите условия: '+c.name,'deal/'+d.id,p.id);return d}
function startDeal(d){d.status='active';d.placements=Array.from({length:currentTerms(d).qty},(_,i)=>({id:uid(),number:i+1,plannedDate:currentTerms(d).date,scriptVersions:[],finalVersions:[],publication:null,publicationHistory:[],statsVersions:[],mark:null}));activity(d,'Обе стороны подтвердили условия. Началась подготовка');tellOther(d,'Условия подтверждены: '+campaignById(d.campaignId).name);reconcileRecruitment(campaignById(d.campaignId));}
function placementStatus(p,d){
 const advertiser=role==='advertiser',st=latest(p.statsVersions),f=latest(p.finalVersions),s=latest(p.scriptVersions);
 if(d.status==='completed')return 'Завершено';
 if(d.status==='cancelled')return 'Отменено';
 if(p.publication?.status==='revision')return advertiser?'Ждем исправления публикации':'Исправить публикацию';
 if(p.publication?.status==='submitted')return advertiser?'Проверить публикацию':'Ждем проверки публикации';
 if(st?.status==='approved')return 'Результат принят';
 if(st?.status==='revision')return advertiser?'Ждем уточнения статистики':'Уточнить статистику';
 if(st?.status==='submitted')return advertiser?'Проверить статистику':'Ждем проверки статистики';
 if(p.publication?.status==='approved')return statsDue(p,d)>today()?'Статистика '+date(statsDue(p,d)):advertiser?'Ждем статистику':'Добавить статистику';
 if(f?.status==='approved')return advertiser?'Ждем ссылку на публикацию':'Добавить ссылку';
 if(f?.status==='submitted')return advertiser?'Проверить материал':'Ждем согласования материала';
 if(f?.status==='revision')return advertiser?'Ждем исправления материала':'Исправить материал';
 if(currentTerms(d).script&&s?.status!=='approved')return s?.status==='submitted'?(advertiser?'Проверить сценарий':'Ждем согласования сценария'):s?.status==='revision'?(advertiser?'Ждем исправления сценария':'Исправить сценарий'):(advertiser?'Ждем сценарий':'Подготовить сценарий');
 return advertiser?'Ждем готовый материал':'Подготовить материал';
}
function dealStatus(d){if(d.status==='active'&&d.issues?.some(i=>i.status==='open'))return 'Открыт вопрос';if(d.status==='active'&&d.placements.length&&d.placements.every(p=>p.publication?.status==='approved'&&latest(p.statsVersions)?.status==='approved'))return d.payment.status==='confirmed'?(readyToComplete(d)?'Можно завершить':'Работы приняты'):'Работы приняты · Ожидается оплата';if(d.status==='negotiation')return currentTerms(d).approved.advertiser?'Ждем блогера':'Ждем рекламодателя';return {completed:'Завершено',declined:'Условия отклонены',cancelled:'Отменено',active:'В работе'}[d.status]||d.status}
function readyToComplete(d){return d.status==='active'&&!d.pendingTerms&&d.cancelRequest?.status!=='pending'&&!d.issues?.some(i=>i.status==='open')&&d.placements.length>0&&d.placements.every(p=>p.publication?.status==='approved'&&latest(p.statsVersions)?.status==='approved')&&d.payment.status==='confirmed'}
function addDays(day,n){if(!day)return '';const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+Number(n));return d.toISOString().slice(0,10)}
function statsDue(p,d){return addDays(p.publication?.date,currentTerms(d).statsDays)}
function deadlineState(day){return !day?'unscheduled':day<today()?'overdue':day===today()?'today':'later'}
function deadlineLabel(day){return !day?'Срок не согласован':deadlineState(day)==='overdue'?'Просрочено · '+date(day):deadlineState(day)==='today'?'Сегодня':date(day)}
function placementDue(p,d,stage){const t=currentTerms(d);return stage==='script'?(p.scriptDue||t.scriptDue||''):stage==='final'?(p.finalDue||t.finalDue||''):stage==='review'?(p.reviewDue||t.reviewDue||''):stage==='publication'?(p.plannedDate||t.date):stage==='stats'?statsDue(p,d):''}
function taskEntry(text,sub,path,due='',extra={}){return {text,sub,path,due,timing:deadlineState(due),...extra}}
function tasks(){const rows=[];
 if(role==='advertiser')for(const c of state.campaigns.filter(c=>canManageCampaign(c)&&c.status==='active'))for(const a of c.request.applications.filter(a=>a.status==='pending'))rows.push(taskEntry('Рассмотреть отклик',c.name+' · '+person(a.personId).name,campaignApplicationPath(c,a),a.responseDue||''));
 for(const d of ownDeals()){
 const c=campaignById(d.campaignId),t=currentTerms(d),sub=c.name+' · '+(role==='advertiser'?person(d.personId).name:(c.brand||'Рекламодатель')),base={dealId:d.id};
 const push=(text,path='deal/'+d.id,due='',extra={})=>rows.push(taskEntry(text,sub,path,due,{...base,...extra}));
 if(d.status==='negotiation'&&!t.approved[role])push('Подтвердить условия','deal/'+d.id,t.acceptDue||'');
 if(d.status!=='active')continue;
 if(d.issues?.some(i=>i.status==='open'&&i.by===role))push('Проверить открытый вопрос');
 if(d.pendingTerms&&!d.pendingTerms.approved[role])push('Рассмотреть изменение условий');
 if(d.cancelRequest?.status==='pending'&&d.cancelRequest.by!==role)push('Рассмотреть запрос отмены');
 for(const p of d.placements){const s=latest(p.scriptVersions),f=latest(p.finalVersions),st=latest(p.statsVersions);let text='',stage='',review=false;
 if(role==='advertiser'){if(s?.status==='submitted'){text='Проверить сценарий';stage='script';review=true}else if(f?.status==='submitted'){text='Проверить материал';stage='final';review=true}else if(p.publication?.status==='submitted'){text='Проверить публикацию';stage='publication';review=true}else if(st?.status==='submitted'){text='Проверить статистику';stage='stats';review=true}}
 else {if(t.script&&(!s||s.status==='revision')){text=s?'Исправить сценарий':'Подготовить сценарий';stage='script'}else if((!t.script||s?.status==='approved')&&(!f||f.status==='revision')){text=f?'Исправить материал':'Подготовить материал';stage='final'}else if(f?.status==='approved'&&(!p.publication||p.publication.status==='revision')){text=p.publication?'Исправить публикацию':'Добавить ссылку';stage='publication'}else if(p.publication?.status==='approved'&&(!st||st.status==='revision')&&(st?.status==='revision'||statsDue(p,d)<=today())){text=st?'Уточнить статистику':'Добавить статистику';stage='stats'}}
 if(text)rows.push(taskEntry(text,sub+' · Размещение '+p.number,'deal/'+d.id+'/placement/'+p.id+'/'+stage,placementDue(p,d,review?'review':stage),{dealId:d.id,placementId:p.id,placementNumber:p.number,stage}));
 }
 if(role==='blogger'&&d.payment.status==='sent')push('Подтвердить оплату','deal/'+d.id+'/payment',d.payment.confirmBy||'');
 if(role==='advertiser'&&d.payment.status==='disputed')push('Уточнить оплату','deal/'+d.id+'/payment');
 if(role==='advertiser'&&d.payment.status==='unmarked'&&(t.paymentMode==='prepay'||t.paymentDue||d.placements.some(p=>p.publication?.status==='approved')))push('Отметить оплату','deal/'+d.id+'/payment',t.paymentDue||'');
 if(role==='advertiser'&&readyToComplete(d))push('Завершить сотрудничество');
 }
 return rows.sort((a,b)=>({overdue:0,today:1,unscheduled:2,later:3}[a.timing]-{overdue:0,today:1,unscheduled:2,later:3}[b.timing])||(a.due||'').localeCompare(b.due||''));
}
function waitingItems(){const rows=[],ts=tasks();
 for(const d of ownDeals().filter(d=>['active','negotiation'].includes(d.status))){const c=campaignById(d.campaignId),sub=c.name,has=(pid)=>ts.some(t=>t.dealId===d.id&&t.placementId===pid),push=(text,due='',p=null)=>rows.push(taskEntry(text,sub,'deal/'+d.id+(p?'/placement/'+p.id:''),due,{dealId:d.id,placementId:p?.id}));
 if(d.status==='negotiation'&&currentTerms(d).approved[role])push(dealStatus(d),currentTerms(d).acceptDue||'');
 if(d.pendingTerms?.approved[role])push('Ждем подтверждения новых условий');
 if(d.cancelRequest?.status==='pending'&&d.cancelRequest.by===role)push('Ждем ответа на запрос отмены');
 if(d.status!=='active')continue;
 if(d.issues?.some(i=>i.status==='open'&&i.by!==role))push('Открыт вопрос по сотрудничеству');
 for(const p of d.placements){if(has(p.id)||latest(p.statsVersions)?.status==='approved')continue;const future=p.publication?.status==='approved'&&!latest(p.statsVersions)&&statsDue(p,d)>today(),t=currentTerms(d),stage=role==='blogger'?'review':t.script&&latest(p.scriptVersions)?.status!=='approved'?'script':latest(p.finalVersions)?.status!=='approved'?'final':p.publication?.status!=='approved'?'publication':'stats';push(future?'Статистика будет нужна '+date(statsDue(p,d)):placementStatus(p,d),future?statsDue(p,d):placementDue(p,d,stage),p)}
 if(d.payment.status==='sent'&&role==='advertiser')push('Ждем подтверждения получения оплаты',d.payment.confirmBy||'');
 if(d.payment.status==='unmarked'&&role==='blogger'&&(currentTerms(d).paymentMode==='prepay'||currentTerms(d).paymentDue||d.placements.some(p=>p.publication?.status==='approved')))push('Ждем отметку оплаты рекламодателем',currentTerms(d).paymentDue||'');
 if(role==='blogger'&&readyToComplete(d))push('Ждем завершения рекламодателем');
 }
 return rows;
}
function completedToday(){return ownDeals().flatMap(d=>(d.history||[]).filter(h=>h.role===role&&new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date(h.at))===today()&&(h.kind==='completed'||(!h.kind&&/отправлен|согласован|подтвердил|принят|завершен|добавлен|отмечена/i.test(h.text)))).map(h=>({...h,path:'deal/'+d.id,dealId:d.id}))).sort((a,b)=>b.at.localeCompare(a.at))}
function saveProfilePortfolio(profile,works){
 profile.gallery=works;
 profile.portfolioText=works[0]?.description||'';
 profile.portfolio=works[0]?.url||'';
}
function normalizeState(){
 // Reschedule only the original demo records, including profiles saved before this update.
 if(!state.december18DemoSchedule){
  const reviewDates=[
   ['wardrobe-1','2026-12-18'],['care-7','2026-12-17'],
   ['weekend-7','2026-12-21'],['home-7','2026-12-22'],
  ];
  for(const [key,due] of reviewDates){
   const deal=dealById('ex-deal-'+key);
   if(deal?.status==='active'&&deal.terms.length===1){
    const placement=deal.placements.find(p=>p.id==='ex-placement-'+key);
    if(placement){
     currentTerms(deal).reviewDue=due;
     placement.reviewDue=due;
    }
   }
  }
  for(const [key,due] of [['care-3','2026-12-21'],['home-7','2026-12-23']]){
   const deal=dealById('ex-deal-'+key);
   if(deal?.status==='active'&&deal.terms.length===1&&deal.payment.status==='unmarked')currentTerms(deal).paymentDue=due;
  }
  for(const [slug,author,due] of [['wardrobe',3,'2026-12-21'],['coffee',6,'2026-12-22']]){
   const application=campaignById('ex-campaign-'+slug)?.request.applications.find(a=>a.id==='ex-application-pending-'+slug+'-'+author);
   if(application?.status==='pending')application.responseDue=due;
  }
  const coffee=dealById('ex-deal-coffee-7');
  const script=coffee?.placements.find(p=>p.id==='ex-placement-coffee-7');
  if(coffee?.status==='active'&&coffee.terms.length===1&&latest(script?.scriptVersions||[])?.status==='revision'){
   script.scriptDue='2026-12-18';
   currentTerms(coffee).scriptDue='2026-12-18';
  }
  const invitation=dealById('ex-deal-wardrobe-7');
  if(invitation?.status==='negotiation')currentTerms(invitation).acceptDue='2026-12-21';
  const city=dealById('ex-deal-city-7');
  if(city?.status==='active'&&city.payment.status==='sent')city.payment.confirmBy='2026-12-17';
  state.december18DemoSchedule=true;
 }
 const externalExample=campaignById('ex-campaign-studio');
 if(externalExample)externalExample.advertiserAccess ??= 'external';
 state.articleInteractions ||= {};
 if(!state.articleCommentExamplesVersion){
  const discussion=state.articleInteractions.brief ||= {likes:[],comments:[]};
  discussion.comments ||= [];
  if(!discussion.comments.some(item=>item.id==='brief-example-comment')){
   discussion.comments.push({id:'brief-example-comment',author:'Анна Морозова',at:'2026-12-08T09:00:00+03:00',example:true,
    text:'Люблю, когда в брифе отдельно указано, что обязательно, а что можно предложить самой. Так проще сразу придумать свою подачу.'});
  }
  state.articleCommentExamplesVersion=1;
 }
 for(const thread of Object.values(state.articleInteractions)){
  (thread.comments||[]).forEach((comment,index)=>{comment.id ||= 'legacy-comment-'+(index+1);});
 }
 if(!state.catalogueExamplesVersion){
  for(const example of catalogueExamplePeople){
   if(!state.people.some(p=>p.id===example.id))state.people.push(clone(example));
  }
  for(const p of state.people){
   if([1,7].includes(p.id))p.verificationStatus??='sample-confirmed';
  }
  if(state.company.name==='Линия')state.company.verificationStatus??='sample-confirmed';
  state.catalogueExamplesVersion=1;
 }
 if(!state.channelExamplesVersion){
  const example=state.people.find(p=>p.id===10&&p.name==='София Миронова'&&p.platform==='Instagram');
  if(example&&!example.channels)example.channels=[
   creatorChannels(example)[0],
   {platform:'Telegram',followers:9100,views:2300,price:11000,
    audience:'Женщины 35–44 · Казань',formats:'Авторский пост с фотографиями',formatKinds:['post']},
  ];
  state.channelExamplesVersion=1;
 }
 const testNames=[
  ['Демо UX — подбор авторов','Капсула на каждый день'],
  ['Демо UX — декабрьская подборка','Декабрьская капсула'],
 ];
 for(const [oldName,name] of testNames){
  const campaign=state.campaigns.find(c=>c.name===oldName&&c.brand==='Демо бренд');
  if(!campaign)continue;
  campaign.name=name;
  campaign.brand='Линия';
  for(const event of state.events){
   if(event.path?.includes(campaign.id)||state.deals.some(d=>d.campaignId===campaign.id&&event.path?.includes(d.id))){
    event.text=event.text.replace(oldName,name);
   }
  }
 }
 for(const d of state.deals){
  d.paymentHistory ||= [];d.issues ||= [];d.changeHistory ||= [];
  for(const p of d.placements){p.plannedDate ||= currentTerms(d).date;p.publicationHistory ||= []}
 }
}
normalizeState();
function save(){normalizeState();try{state.revision++;localStorage.setItem(STORE,JSON.stringify(state));storageFailed=false;return true}catch{storageFailed=true;toast('Не удалось сохранить данные в браузере. Освободите место и повторите сохранение.');return false}}
function syncBeforeAction(){try{const next=JSON.parse(localStorage.getItem(STORE));if(next&&next.revision>state.revision){if(dirty){conflict=true;showConflict();return false}state=next;normalizeState();}}catch{}return true}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),4000)}
function fail(f,text){let e=f.querySelector('.form-error');if(!e){e=document.createElement('p');e.className='form-error';e.setAttribute('role','alert');f.prepend(e)}e.textContent=text;e.tabIndex=-1;e.focus();return false}
function assertOK(condition,message){if(!condition)throw Error(message)}
function validateTerms(t,c){assertOK(t.price>0&&Number.isFinite(t.price),'Укажите стоимость больше нуля.');assertOK(t.date>=c.start&&t.date<=c.end,'Дата публикации должна попадать в сроки кампании.');assertOK(t.qty>=1&&t.qty<=10&&Number.isInteger(t.qty),'Укажите от 1 до 10 размещений.');assertOK(t.scope.trim()&&t.payment.trim(),'Опишите состав работ и порядок оплаты.');for(const k of ['scriptDue','finalDue','reviewDue','paymentDue'])assertOK(!t[k]||/^\d{4}-\d{2}-\d{2}$/.test(t[k]),'Проверьте дату этапа.');assertOK(!t.scriptDue||!t.finalDue||t.scriptDue<=t.finalDue,'Сценарий должен быть готов не позднее материала.');assertOK(!t.finalDue||t.finalDue<=t.date,'Материал должен быть готов не позднее публикации.');assertOK(!t.scriptDue||t.scriptDue<=t.date,'Сценарий должен быть готов не позднее публикации.');assertOK(!t.duration||(t.duration>0&&t.duration<=3600),'Длительность: от 1 до 3600 секунд.');assertOK(!t.refs||t.refs.split(/\n/).filter(x=>x.trim()).every(x=>safeUrl(x.trim())),'Референсы: укажите ссылки http или https, по одной в строке.');assertOK(t.statsDays>=1&&t.statsDays<=90,'Срок статистики: от 1 до 90 дней.');}
