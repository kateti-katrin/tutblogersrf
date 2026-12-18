// Drafts are separate from shared campaign data and scoped to each form and account.
const formDraftMemory=new Map();
const savedCampaignDraftKey='tut-v4-saved-campaign-draft';
let renderedDraftScope='';
let renderedPath='';
const catalogueScroll=new Map();
function draftScope(){
 const [page,id,view,detail]=route();
 let path=route().join('/');
 if(page==='requests'&&id&&view==='mine')path='requests/'+id;
 if(page==='campaign'&&view==='recruitment')path=path.replace('/recruitment','/request');
 if(page==='deal'&&view==='placement'&&detail)path=[page,id,view,detail].join('/');
 return JSON.stringify([role,role==='blogger'?personId:null,path==='creator-profile/edit/works'?'creator-profile/edit':path]);
}
function formDraftKey(f){return 'tut-v4-draft:'+renderedDraftScope+':'+JSON.stringify(Object.entries(f.dataset).sort(([a],[b])=>a.localeCompare(b)))}
function storeFormDraft(f){if(!f?.dataset.form)return;const values=Array.from(f.elements).filter(e=>e.name&&!['submit','button','file'].includes(e.type)).map(e=>({name:e.name,type:e.type,value:e.value,checked:e.checked}));const key=formDraftKey(f),raw=JSON.stringify(values);formDraftMemory.set(key,raw);try{sessionStorage.setItem(key,raw)}catch{}return raw}
function clearFormDraft(f){const key=formDraftKey(f);formDraftMemory.delete(key);try{sessionStorage.removeItem(key)}catch{}}
const workIndex=name=>/^workTitle(\d+)$/.exec(name)?.[1];
const channelIndex=name=>/^channelPlatform(\d+)$/.exec(name)?.[1];
function restoreChannelFields(f,values){
 const indices=values.map(item=>channelIndex(item.name)).filter(index=>index!==undefined);
 if(indices.length){
  f.querySelector('#channel-editor-rows').innerHTML=indices.map((index,i)=>channelEditorRow({},index,i===0)).join('');
  return;
 }
 for(const item of values){
  const names={platform:'channelPlatform0',price:'channelPrice0',formats:'channelFormats0',formatKinds:'channelFormat0'};
  if(item.name==='audience'){
   const [audience,...regions]=audienceParts(item.value);
   item.name='channelAudience0';
   item.value=audience;
   values.push({name:'channelGeography0',value:regions.join(', '),type:'text'});
  }else if(Object.hasOwn(names,item.name))item.name=names[item.name];
 }
}
function updateChannelEditor(f){
 if(!f)return;
 const rows=[...f.querySelectorAll('.channel-editor-row')];
 const platforms=rows.map(row=>row.querySelector('select').value);
 rows.forEach((row,index)=>{
  const select=row.querySelector('select');
  row.querySelector('[data-channel-name]').textContent=select.value||'Новая площадка';
  row.querySelector('[data-channel-primary]').hidden=index!==0;
  row.querySelector('[data-action="channel-primary"]').hidden=index===0;
  row.querySelector('[data-action="channel-remove"]').disabled=rows.length===1;
  select.setCustomValidity(!select.value?'Выберите площадку.':
   platforms.filter(platform=>platform===select.value).length>1?'Эта площадка уже добавлена.':'');
 });
 f.querySelector('[data-action="channel-add"]').disabled=rows.length>=cataloguePlatforms.length;
}
function editChannelRows(button,action){
 const f=button.closest('form'),editor=f.querySelector('#channel-editor-rows');
 const row=button.closest('.channel-editor-row');
 let focus;
 if(action==='channel-add'){
  const index=Math.max(-1,...Array.from(editor.children,child=>Number(child.dataset.channelIndex)))+1;
  editor.insertAdjacentHTML('beforeend',channelEditorRow({},index));
  editor.lastElementChild.open=true;
  focus=editor.lastElementChild.querySelector('select');
 }else if(action==='channel-primary'){
  editor.prepend(row);
  focus=row.querySelector('summary');
 }else if(editor.children.length>1){row.remove();focus=f.querySelector('[data-action="channel-add"]');}
 updateChannelEditor(f);
 focus?.focus();
 dirty=true;
 storeFormDraft(f);
}
function profileChannelsFrom(fd){
 const indices=Array.from(fd.keys()).map(channelIndex).filter(index=>index!==undefined);
 assertOK(indices.length,'Добавьте хотя бы одну площадку.');
 const platformNames=new Set(),formatKeys=new Set(catalogueFormatOptions.map(([key])=>key));
 return indices.map(index=>{
  const value=field=>String(fd.get('channel'+field+index)||'').trim();
  const platform=value('Platform'),url=value('Url'),audience=value('Audience'),geography=value('Geography');
  assertOK(cataloguePlatforms.includes(platform),'Выберите площадку.');
  assertOK(!platformNames.has(platform),'Каждую площадку можно добавить один раз.');
  assertOK(!url||safeUrl(url),'Укажите ссылку на канал с http или https.');
  platformNames.add(platform);
  const metric=(field,min)=>{
   const raw=value(field);
   if(!raw)return null;
   const number=Number(raw);
   assertOK(Number.isSafeInteger(number)&&number>=min,'Введите целые числа в полях статистики и цены.');
   return number;
  };
  return {platform,url,followers:metric('Followers',0),views:metric('Views',0),price:metric('Price',1),
   audience:[audience,geography].filter(Boolean).join(' · '),formats:value('Formats'),
   formatKinds:fd.getAll('channelFormat'+index).filter(key=>formatKeys.has(key))};
 });
}
function restorePortfolioFields(f,values){
 const editor=f.querySelector('#gallery-editor'),p=person(f.dataset.id);
 const entries=new Map(values.map(item=>[item.name,item]));
 for(const item of values){
  const index=workIndex(item.name);
  if(index!==undefined&&!f.elements.namedItem(item.name)){
   editor.insertAdjacentHTML('beforeend',workFields({},index));
  }
 }
 if(Array.isArray(p.gallery))return;
 // Older drafts stored a separate description and URL above the gallery.
 for(const [oldName,workName] of [['portfolioText','workDescription0'],['portfolio','workUrl0']]){
  const oldField=entries.get(oldName),workField=entries.get(workName);
  if(oldField&&workField&&workField.value===(p[oldName]||''))workField.value=oldField.value;
 }
}
function restoreFormDrafts(){
 let unsaved=false;
 for(const f of document.querySelectorAll('#main form[data-form]')){
  const key=formDraftKey(f);
  let temporary=formDraftMemory.get(key),saved;
  try{temporary ||= sessionStorage.getItem(key)}catch{}
  if(f.dataset.form==='campaign')try{saved=localStorage.getItem(savedCampaignDraftKey)}catch{}
  const raw=temporary||saved;
  if(!raw)continue;
  try{
   const values=JSON.parse(raw);
   if(f.dataset.form==='profile'){
    restorePortfolioFields(f,values);
    restoreChannelFields(f,values);
   }
   for(const item of values){
    const grouped=['checkbox','radio'].includes(item.type);
    const field=Array.from(f.elements).find(e=>e.name===item.name&&
     (e.type===item.type||f.dataset.form==='profile'&&item.name.startsWith('work'))&&(!grouped||e.value===item.value));
    if(!field)continue;
    if(['checkbox','radio'].includes(field.type))field.checked=item.checked;
    else field.value=item.value;
   }
   if(f.dataset.form==='profile')refreshPortfolioEditor(f);
   if(f.dataset.form==='article-comment'&&f.dataset.parent)f.closest('.editorial-reply').open=true;
   unsaved ||= Boolean(temporary&&temporary!==saved);
  }catch{}
 }
 return unsaved;
}
function saveCampaignDraft(){
 const f=$('#main [data-form="campaign"]');
 if(!f)return;
 try {
  localStorage.setItem(savedCampaignDraftKey,storeFormDraft(f));
  clearFormDraft(f);
  dirty=false;
  toast('Черновик сохранён. Продолжить можно через «Создать кампанию».');
 } catch {
  fail(f,'Не удалось сохранить черновик в браузере. Введённые данные остались в форме.');
 }
}
function route(){return (location.hash.slice(1)||'overview').split('/')}
function go(path){dirty=false;conflict=false;if(location.hash.slice(1)===path)render();else location.hash=path}
function showConflict(){if($('#conflict'))return;const div=document.createElement('div');div.id='conflict';div.className='note conflict';div.setAttribute('role','alert');div.innerHTML='Данные изменены в другой вкладке. Ваш ввод сохранен на экране. Скопируйте его перед обновлением. '+button('Загрузить изменения','reload-state');$('#main').prepend(div)}
function render(){
 const [r,id,view,pid,platform]=route();
 const path=route().join('/');
 const jumpToWorks=r==='creator-profile'&&id==='edit'&&view==='works'&&renderedPath!==path;
 const jumpToApplication=r==='campaign'&&['request','recruitment'].includes(view)&&pid&&renderedPath!==path;
 const jumpToStage=r==='deal'&&view==='placement'&&platform&&renderedPath!==path;
 if(typeof markConversationRead==='function'&&(r==='team'||r==='deal'&&view==='chat'))markConversationRead(r==='team'?'team':id);shell();let content;
 const advertiser=['campaigns','campaign','create','compare','add','invite','company-profile'];
 if(advertiser.includes(r)&&role!=='advertiser')content=missing();
 else switch(r){
 case 'overview':content=['today','overdue'].includes(id)?taskPage(id):overview(id);break;
 case 'tasks':content=taskPage(id);break;
 case 'article':content=articleView(id);break;
 case 'articles':content=articlesView();break;
 case 'create':content=campaignForm();break;
 case 'company-profile':content=companyProfile(id==='edit');break;
 case 'campaigns':content=campaignsView(id);break;
 case 'campaign':content=campaignView(campaignById(id),view,pid);break;
 case 'bloggers':content=catalogue(role==='advertiser'?id:undefined);break;
 case 'saved':content=catalogue(role==='advertiser'?id:undefined,true);break;
 case 'compare':content=compareView(id,view);break;
 case 'profile':content=profileView(person(id),role==='advertiser'?view:undefined,false,role==='advertiser'||pid==='saved'?pid:undefined,platform);break;
 case 'creator-profile':content=role==='blogger'?(id==='edit'?editProfile():id==='reviews'?creatorReviewInbox():profileView(person(personId),null,true,undefined,view)):missing();break;
 case 'add':content=person(id)?addView(id,view,pid):missing();break;
 case 'invite':content=canManageCampaign(campaignById(id))?inviteView(campaignById(id),person(view)):missing();break;
 case 'requests':
  content=id==='filter'?requestList(view):id==='mine'&&role==='blogger'?creatorWorkspace('negotiation'):
   id&&id!=='mine'?requestView(campaignById(id),view==='mine'):requestList();
  break;
 case 'projects':content=role==='blogger'?creatorWorkspace(id):missing();break;
 case 'deal':content=dealView(dealById(id),view,pid);break;
 case 'messages':content=workspaceMessages();break;
 case 'notifications':content=notifications(id);break;
 case 'help':content=help();break;
 case 'team':content=workspaceMessages('team',teamView(true));break;
 default:content=missing();
 }
 const main=$('#main');
 main.dataset.page=r;
 main.dataset.role=role;
 main.dataset.tone=tone();
 main.innerHTML=(storageFailed?'<div class="form-error">Изменения не сохранены. '+button('Повторить сохранение','retry-save')+'</div>':'')+content;
 const pageTitle=r==='tasks'||r==='overview'&&['today','overdue'].includes(id)?'Задачи':r==='overview'?'Главная':$('#main h1')?.textContent||'БЛОГЕРЫ ТУТ';
 document.title=pageTitle+' · Bloggo';renderedPath=route().join('/');renderedDraftScope=draftScope();dirty=restoreFormDrafts();if(conflict)showConflict();if(typeof applyTypography==='function'){applyTypography($('#main'));applyTypography($('#sidebar'));}if(typeof hydrateCompanyVideos==='function')hydrateCompanyVideos($('#main'));hydrateProfileAvatars(document);
 updateChannelEditor($('#main form[data-form="profile"]'));
 if(jumpToWorks)requestAnimationFrame(()=>{
  if(route().join('/')!=='creator-profile/edit/works')return;
  const title=$('#portfolio-title');
  title?.focus({preventScroll:true});
  title?.scrollIntoView({block:'start'});
 });
 if(jumpToApplication)requestAnimationFrame(()=>{
  if(route().join('/')!==[r,id,view,pid].join('/'))return;
  const application=document.getElementById('application-'+pid);
  application?.focus({preventScroll:true});
  application?.scrollIntoView({block:'center'});
 });
 if(jumpToStage)requestAnimationFrame(()=>{
  if(route().join('/')!==path)return;
  const stage=document.getElementById('placement-stage-'+platform);
  stage?.focus({preventScroll:true});
  stage?.scrollIntoView({block:'start'});
 });
}
function switchRole(target){
 const [r,id,view]=route(),d=r==='deal'?dealById(id):null;
 role=target;sessionStorage.setItem('tut-v4-role',role);
 if(role==='blogger'&&d){personId=d.personId;sessionStorage.setItem('tut-v4-person',String(personId));}
 dirty=false;conflict=false;
 if(d||['profile','bloggers','notifications','messages','team','help','overview','tasks','article'].includes(r))render();
 else if(r==='campaign'&&role==='blogger'&&campaignById(id)?.request.status==='open')go('requests/'+id);
 else if(r==='requests')go(id&&id!=='mine'?'requests/'+id:'requests');
 else go('overview');
 toast(role==='advertiser'?'Кабинет рекламодателя':'Кабинет блогера: '+person(personId).name);
}
function requireRole(wanted){assertOK(role===wanted,'Это действие доступно в другом кабинете.');}
function ensureArticleInteraction(id){
 assertOK(homeArticles.some(article=>article.id===id),'Статья недоступна.');
 state.articleInteractions ||= {};
 return state.articleInteractions[id] ||= {likes:[],comments:[]};
}
function requireDeal(id){const d=dealById(id);assertOK(canSee(d),'Сотрудничество недоступно.');return d}
function termsFrom(fd){const t={price:+fd.get('price'),date:fd.get('date'),platform:fd.get('platform'),format:fd.get('format'),qty:+fd.get('qty'),scope:(fd.get('scope')||'').trim(),payment:(fd.get('payment')||'').trim(),statsDays:+fd.get('statsDays'),script:fd.get('script')==='on'};for(const k of ['orientation','refs','scriptDue','finalDue','reviewDue','paymentDue'])t[k]=(fd.get(k)||'').trim();t.duration=fd.get('duration')?+fd.get('duration'):'';t.paymentMode=fd.get('paymentMode')||'manual';t.placementPlans=[];for(const [key,value]of fd.entries())if(key.startsWith('plannedDate_')){const id=key.slice(12);t.placementPlans.push({id,plannedDate:value,scriptDue:fd.get('scriptDue_'+id)||'',finalDue:fd.get('finalDue_'+id)||'',reviewDue:fd.get('reviewDue_'+id)||''})}return t}
function validatePlans(t,d,c){for(const plan of t.placementPlans||[]){assertOK(d.placements.some(p=>p.id===plan.id),'Размещение недоступно.');assertOK(plan.plannedDate>=c.start&&plan.plannedDate<=c.end,'Дата размещения должна попадать в сроки кампании.');assertOK(!plan.scriptDue||!plan.finalDue||plan.scriptDue<=plan.finalDue,'Проверьте порядок сроков сценария и материала.');assertOK(!(plan.finalDue||t.finalDue)||(plan.finalDue||t.finalDue)<=plan.plannedDate,'Материал должен быть готов до публикации.');assertOK(!(plan.scriptDue||t.scriptDue)||(plan.scriptDue||t.scriptDue)<=plan.plannedDate,'Сценарий должен быть готов до публикации.')}}
function handleSubmit(f,fd,intent){const type=f.dataset.form,id=f.dataset.id;
 if(type==='deal-review'){
  requireRole('advertiser');
  const d=requireDeal(id),c=campaignById(d.campaignId);
  assertOK(d.status==='completed'&&!d.review,'Отзыв доступен один раз после завершения сотрудничества.');
  const rating=Number(fd.get('rating')),text=String(fd.get('text')||'').trim();
  assertOK(Number.isInteger(rating)&&rating>=1&&rating<=5&&text.length<=2000,'Поставьте оценку от 1 до 5 и проверьте длину текста.');
  d.review={rating,text,company:c.brand||state.company.name,at:now(),published:false};
  eventFor('blogger','Новый отзыв от «'+d.review.company+'» · '+c.name,'deal/'+d.id+'/review',d.personId);
  return {message:'Отзыв отправлен блогеру'};
 }
 if(type==='article-comment'){
  const text=String(fd.get('text')||'').trim();
  assertOK(text&&text.length<=1400,'Напишите комментарий до 1400 символов.');
  const {comments}=ensureArticleInteraction(id),parent=f.dataset.parent;
  const replyTo=parent&&comments.find(item=>item.id===parent);
  assertOK(!parent||replyTo,'Комментарий для ответа недоступен.');
  const comment={id:uid(),author:editorialAuthor(),text,at:now()};
  if(replyTo){
   comment.replyTo=replyTo.id;
   comment.threadId=replyTo.threadId||replyTo.id;
  }
  comments.push(comment);
  return {message:replyTo?'Ответ опубликован':'Комментарий опубликован',focusId:'article-comment-'+comment.id};
 }
 if(type==='publish-story'){
  const text=String(fd.get('text')||'').trim(),mediaId=fd.get('mediaId');
  assertOK(mediaId,'Добавьте фото, рисунок или текст.');
  state.stories ||= [];
  state.stories.unshift({account:messageAccount(),author:role==='advertiser'?state.company.name:editorialAuthor(),text,mediaId,at:now()});
  return {message:'Сторис опубликована',closeDialog:true};
 }
 if(type==='company'){requireRole('advertiser');const name=fd.get('name').trim(),industry=fd.get('industry').trim(),description=fd.get('description').trim(),contact=fd.get('contact').trim(),site=fd.get('site').trim(),email=fd.get('email').trim();assertOK(name&&industry&&description&&contact,'Заполните название, сферу деятельности, описание и контактное лицо.');assertOK(!site||safeUrl(site),'Укажите ссылку http или https.');const phone=(fd.get('phone')||'').trim(),legalType=fd.get('legalType')||'',legalName=(fd.get('legalName')||'').trim(),inn=(fd.get('inn')||'').trim(),ogrn=(fd.get('ogrn')||'').trim();assertOK(!inn||/^\d+$/.test(inn)&&inn.length===(legalType==='ИП'?12:10),'Проверьте ИНН: для ИП — 12 цифр, для ООО — 10.');assertOK(!ogrn||/^\d+$/.test(ogrn)&&ogrn.length===(legalType==='ИП'?15:13),'Проверьте регистрационный номер: ОГРНИП — 15 цифр, ОГРН — 13.');state.company={...state.company,name,industry,description,contact,site,email,phone,legalType,legalName,inn,ogrn,handle:profileHandleFrom(fd,state.company),avatarMediaId:fd.get('avatarMediaId')||state.company.avatarMediaId};return {path:'company-profile',message:'Профиль сохранён'};}
 if(type==='company-work'){requireRole('advertiser');const source=companyWorkSources().find(w=>w.id===fd.get('source')),title=(fd.get('title')||'').trim()||source?.title,author=(fd.get('author')||'').trim()||source?.author,mediaId=fd.get('mediaId'),repostUrl=(fd.get('repostUrl')||'').trim();assertOK(title&&author,'Укажите название и блогера или выберите сотрудничество.');assertOK(mediaId,'Загрузите видеофайл.');assertOK(!repostUrl||safeUrl(repostUrl),'Укажите ссылку на публикацию http или https.');const works=clone(companyWorkItems());works.push({id:uid(),title,author,url:source?.url||'',mediaId,orientation:fd.get('orientation')==='horizontal'?'horizontal':'vertical',repostUrl:repostUrl?safeUrl(repostUrl):''});state.company.works=works;return {message:'Видео добавлено в профиль компании',closeDialog:true};}
 if(type==='company-repost'){requireRole('advertiser');const works=clone(companyWorkItems()),work=works.find(w=>w.id===id),url=safeUrl(fd.get('repostUrl'));assertOK(work&&url,'Укажите ссылку на репост http или https.');work.repostUrl=url;state.company.works=works;return {message:'Ссылка на репост сохранена',closeDialog:true};}
 if(type==='campaign'){
 requireRole('advertiser');const start=fd.get('start'),end=fd.get('end'),min=+fd.get('priceMin'),max=+fd.get('priceMax'),budget=+fd.get('budget'),target=+fd.get('target');
 assertOK(start<=end,'Окончание кампании не может быть раньше начала.');assertOK(min<=max,'Минимальная оплата не должна превышать максимальную.');assertOK(min*target<=budget,'Общий бюджет меньше минимальной оплаты выбранному количеству авторов. Увеличьте бюджет или измените набор.');
 for(const name of ['name','product','audience','deliverables','requirements','provides','payment'])assertOK(fd.get(name).trim(),'Заполните все обязательные поля — текст не может состоять из пробелов.');
 const c={id:uid(),name:fd.get('name').trim(),brand:fd.get('brand')?.trim()||state.company.name,site:fd.get('site')?.trim()||'',product:fd.get('product').trim(),audience:fd.get('audience').trim(),budget,start,end,status:'active',shortlist:[],brief:{platform:fd.get('platform'),format:fd.get('format'),qty:+fd.get('qty'),priceMin:min,priceMax:max,deliverables:fd.get('deliverables').trim(),requirements:fd.get('requirements').trim(),provides:fd.get('provides').trim(),payment:fd.get('payment').trim(),script:fd.get('script')==='on',statsDays:+fd.get('statsDays'),orientation:fd.get('orientation')||'',duration:+fd.get('duration')||'',refs:(fd.get('refs')||'').trim(),scriptDue:fd.get('scriptDue')||'',finalDue:fd.get('finalDue')||'',reviewDue:fd.get('reviewDue')||'',paymentDue:fd.get('paymentDue')||'',paymentMode:fd.get('paymentMode')||'manual'},request:{status:intent==='publish'?'open':'draft',reason:'',target,applications:[]}};
 validateTerms({...c.brief,price:c.brief.priceMin,date:c.end,scope:c.brief.deliverables},c);state.campaigns.push(c);return {path:'campaign/'+c.id+'/recruitment',message:intent==='publish'?'Заявка опубликована':'Кампания создана'};
 }
 if(type==='profile'){
  requireRole('blogger');
  assertOK(Number(id)===personId,'Можно редактировать только свой профиль.');
  const p=person(personId),required=['name','bio','topic','availability'];
  for(const key of required)assertOK(fd.get(key)?.trim(),'Заполните обязательные поля.');
  const channels=profileChannelsFrom(fd);
  const works=Array.from(fd.keys()).flatMap(key=>{
   const index=workIndex(key);
   if(index===undefined)return [];
   const value=name=>(fd.get(name+index)||'').trim();
   const title=value('workTitle'),description=value('workDescription'),url=value('workUrl'),duration=value('workDuration'),mediaId=value('workMedia'),clip=value('workClip');
   if(!title&&!description&&!url&&!duration)return [];
   assertOK(title,'Укажите название работы.');
   assertOK(!url||safeUrl(url),'Укажите ссылку на работу с http или https.');
   const type=value('workType');
   return [{type:['story','post'].includes(type)?type:'video',title,description,url,duration,mediaId,clip}];
  });
  const handle=profileHandleFrom(fd,p);
  for(const key of required)p[key]=fd.get(key).trim();
  Object.assign(p,{
   ...channels[0],channels,handle,avatarMediaId:fd.get('avatarMediaId')||p.avatarMediaId,interests:(fd.get('interests')||'').trim(),
  });
  saveProfilePortfolio(p,works);
  return {path:'creator-profile',message:'Профиль сохранён'};
 }
 if(type==='shortlist'){
  requireRole('advertiser');
  const c=campaignById(fd.get('campaignId'));
  assertOK(canManageCampaign(c)&&c.status==='active'&&person(id),'Выберите активную кампанию и доступного блогера.');
  const exists=c.shortlist.includes(+id);
  if(!exists)c.shortlist.push(+id);
  return {path:f.dataset.stay?undefined:'campaign/'+c.id+'/recruitment',message:exists?'Блогер уже в подборке':'Блогер добавлен в подборку'};
 }
 if(type==='capacity'){
  requireRole('advertiser');
  const c=campaignById(id),target=Number(fd.get('target'));
  assertOK(canManageCampaign(c)&&c.status==='active','Кампания недоступна или закрыта.');
  assertOK(Number.isInteger(target)&&target>Math.max(c.request.target,reserved(c))&&target<=100,
   'Укажите новое число мест: больше текущего и не больше 100.');
  c.request.target=target;
  if(c.request.reason==='quota')c.request.reason='manual';
  return {message:'Число мест увеличено'};
 }
 if(type==='apply'){
  requireRole('blogger');
  const c=campaignById(id);
  assertOK(c?.request.status==='open'&&reserved(c)<c.request.target,'Набор уже закрыт. Выберите другую заявку.');
  const previous=c.request.applications.find(a=>a.personId===personId);
  assertOK(!previous||['withdrawn','declined'].includes(previous.status),'Вы уже отправляли отклик на эту заявку.');
  assertOK(!campaignDeals(c).some(d=>d.personId===personId&&participating(d)),'По кампании уже есть сотрудничество.');
  const text=(fd.get('text')||'').trim(),scope=(fd.get('scope')||'').trim(),price=Number(fd.get('price')),day=fd.get('date');
  assertOK(text&&scope,'Опишите предложение и состав работ.');
  assertOK(Number.isFinite(price)&&price>0,'Укажите стоимость больше нуля.');
  assertOK(day>=c.start&&day<=c.end,'Выберите дату внутри сроков кампании.');
  const application={id:uid(),personId,status:'pending',at:now(),text,scope,price,date:day};
  if(previous){
   const {history=[],...snapshot}=previous;
   Object.assign(previous,application,{reason:'',history:[...history,snapshot]});
  }else c.request.applications.push(application);
  if(c.advertiserAccess!=='external')eventFor('advertiser','Новый отклик: '+person(personId).name+' · '+c.name,campaignApplicationPath(c,application));
  return {path:'projects/negotiation',message:'Отклик отправлен'};
 }
 if(type==='invite'){
  requireRole('advertiser');
  const c=campaignById(id),p=person(f.dataset.person);
  assertOK(canManageCampaign(c)&&p&&c.status==='active','Кампания недоступна.');
  assertOK(reserved(c)<c.request.target,'Все места заняты. Увеличьте число мест в подборе авторов.');
  assertOK(!campaignDeals(c).some(d=>d.personId===p.id&&participating(d)),'Уже есть сотрудничество с этим автором.');
  const t=termsFrom(fd);
  validateTerms(t,c);
  const a=c.request.applications.find(a=>a.personId===p.id&&a.status==='pending');
  const d=makeDeal(c,p,a?'application':'invitation',t);
  if(a){a.status='selected';d.applicationId=a.id;}
  return {path:'deal/'+d.id,message:'Условия отправлены. Работа начнётся после подтверждения блогером.'};
 }
 const d=requireDeal(id),c=campaignById(d.campaignId),p=d.placements.find(p=>p.id===f.dataset.placement);
 if(type==='terms'){assertOK(['negotiation','active'].includes(d.status),'Сотрудничество закрыто.');const t=termsFrom(fd);validateTerms(t,c);if(d.status==='active'){assertOK(!d.pendingTerms,'Сначала рассмотрите текущее предложение изменений.');assertOK(t.qty===currentTerms(d).qty,'После начала работы количество размещений не меняется.');assertOK(d.payment.status==='unmarked'||t.price===currentTerms(d).price,'После отметки оплаты стоимость не меняется.');validatePlans(t,d,c);d.pendingTerms={...t,at:now(),by:role,approved:{advertiser:role==='advertiser',blogger:role==='blogger'}};activity(d,'Предложено изменение действующих условий');}else addTerms(d,t,role);tellOther(d,'Новые условия: '+c.name);return {message:d.status==='active'?'Предложение отправлено. Действуют прежние условия до подтверждения':'Новые условия отправлены на подтверждение'};}
 if(type==='cancel-request'){assertOK(d.status==='active','Запрос отмены доступен в активном сотрудничестве.');assertOK(d.cancelRequest?.status!=='pending','Запрос отмены уже ожидает ответа.');const reason=(fd.get('reason')||'').trim();assertOK(reason,'Укажите причину отмены.');d.cancelRequest={by:role,reason,status:'pending',at:now()};activity(d,'Запрошена отмена сотрудничества');tellOther(d,'Запрос отмены: '+c.name);return {message:'Запрос отправлен второй стороне. Сотрудничество пока действует'};}
 if(type==='issue'){const reason=(fd.get('reason')||'').trim(),text=(fd.get('text')||'').trim();assertOK(reason&&text,'Выберите причину и опишите проблему.');d.issues ||= [];d.issues.push({id:uid(),by:role,reason,text,status:'open',at:now()});activity(d,'Сохранено обращение: '+reason);return {message:'Обращение сохранено в прототипе. В поддержку не отправлялось'};}

 if(type==='chat'){assertOK(fd.get('text').trim(),'Введите сообщение.');d.chat.push({role,text:fd.get('text').trim(),at:now()});return {message:'Сообщение сохранено'};}
 assertOK(d.status==='active','Изменения доступны только в активном сотрудничестве.');
 if(type==='payment'){requireRole('advertiser');assertOK(['unmarked','disputed'].includes(d.payment.status),'Оплата уже отмечена.');assertOK(fd.get('reference').trim(),'Добавьте комментарий к оплате.');assertOK(fd.get('date')<=today(),'Дата оплаты не может быть в будущем.');d.paymentHistory ||= [];d.paymentHistory.push({...clone(d.payment),archivedAt:now()});d.payment={status:'sent',date:fd.get('date'),reference:fd.get('reference').trim(),at:now()};activity(d,'Отмечена внешняя оплата');tellOther(d,'Подтвердите получение оплаты: '+c.name);return {message:'Отметка отправлена блогеру. Деньги через платформу не переводились'};}
 assertOK(p,'Размещение не найдено.');
 if(type==='material'){
 requireRole('blogger');const kind=f.dataset.kind,versions=kind==='script'?p.scriptVersions:p.finalVersions,v=latest(versions);
 assertOK(['script','final'].includes(kind),'Неизвестный этап.');assertOK(!v||v.status==='revision','Материал уже отправлен или согласован.');assertOK(kind!=='script'||currentTerms(d).script,'Согласование сценария не требуется.');assertOK(kind!=='final'||!currentTerms(d).script||latest(p.scriptVersions)?.status==='approved','Сначала согласуйте сценарий.');assertOK(fd.get('text').trim(),'Добавьте текст или описание материала.');if(kind==='final'||fd.get('url'))assertOK(safeUrl(fd.get('url')),'Укажите ссылку на материал: http или https.');versions.push({id:uid(),text:fd.get('text').trim(),url:fd.get('url'),status:'submitted',at:now(),feedback:''});activity(d,(kind==='script'?'Сценарий':'Материал')+' отправлен, версия '+versions.length);tellOther(d,'На согласовании '+(kind==='script'?'сценарий':'материал')+': '+c.name);return {message:'Материал отправлен на согласование'};
 }
 if(type==='review-material'){
 requireRole('advertiser');const versions=f.dataset.kind==='script'?p.scriptVersions:p.finalVersions,v=latest(versions);assertOK(v?.status==='submitted','Эта версия уже рассмотрена.');assertOK(['approved','revision'].includes(intent),'Выберите решение.');assertOK(intent!=='revision'||fd.get('feedback').trim(),'Напишите, какие правки нужны.');v.status=intent;v.feedback=fd.get('feedback').trim();v.reviewedAt=now();activity(d,(f.dataset.kind==='script'?'Сценарий':'Материал')+(intent==='approved'?' согласован':' возвращен на доработку'));tellOther(d,(intent==='approved'?'Материал согласован: ':'Нужны правки: ')+c.name);return {message:intent==='approved'?'Версия согласована':'Замечания отправлены блогеру'};
 }
 if(type==='mark'){assertOK(fd.get('erid').trim()&&fd.get('advertiser').trim(),'Укажите erid и рекламодателя.');p.mark={erid:fd.get('erid').trim(),advertiser:fd.get('advertiser').trim(),at:now()};activity(d,'Сохранена запись маркировки для размещения '+p.number);return {message:'Запись сохранена. Подлинность erid не проверялась'};}
 if(type==='publication'){
 requireRole('blogger');assertOK(latest(p.finalVersions)?.status==='approved','Сначала согласуйте готовый материал.');assertOK(!p.publication||p.publication.status==='revision','Ссылка уже на проверке или принята.');assertOK(safeUrl(fd.get('url')),'Укажите ссылку http или https.');assertOK(fd.get('date')<=today(),'Фактическая дата публикации не может быть в будущем.');if(p.publication)p.publicationHistory.push(clone(p.publication));p.publication={url:safeUrl(fd.get('url')),date:fd.get('date'),status:'submitted',at:now(),feedback:''};activity(d,'Ссылка на публикацию добавлена');tellOther(d,'Проверьте публикацию: '+c.name);return {message:'Ссылка добавлена. Ждем проверки рекламодателя'};
 }
 if(type==='review-publication'){
 requireRole('advertiser');assertOK(p.publication?.status==='submitted','Публикация уже рассмотрена.');assertOK(['approved','revision'].includes(intent),'Выберите решение.');assertOK(intent!=='revision'||fd.get('feedback').trim(),'Опишите, что исправить в публикации.');Object.assign(p.publication,{status:intent,feedback:fd.get('feedback').trim(),reviewedAt:now()});activity(d,intent==='approved'?'Публикация принята':'Запрошено исправление публикации');tellOther(d,(intent==='approved'?'Публикация принята: ':'Исправьте публикацию: ')+c.name);return {message:intent==='approved'?'Публикация подтверждена':'Комментарий отправлен блогеру'};
 }
 if(type==='stats'){
 requireRole('blogger');assertOK(p.publication?.status==='approved','Сначала рекламодатель должен принять публикацию.');const prev=latest(p.statsVersions);assertOK(!prev||prev.status==='revision','Статистика уже отправлена или принята.');const from=fd.get('from'),to=fd.get('to'),collected=fd.get('collected');assertOK(today()>=statsDue(p,d)&&to>=statsDue(p,d),'Статистика доступна после завершения согласованного периода: '+date(statsDue(p,d))+'.');assertOK(from===p.publication.date,'Период статистики должен начинаться с даты публикации.');assertOK(from>=p.publication.date&&from<=to&&to<=collected&&collected<=today(),'Проверьте период: от даты публикации до даты сбора, не позднее сегодняшнего дня.');assertOK(safeUrl(fd.get('source')),'Добавьте ссылку на подтверждение статистики.');const views=+fd.get('views'),reactions=+fd.get('reactions');assertOK(Number.isSafeInteger(views)&&views>=0&&Number.isSafeInteger(reactions)&&reactions>=0,'Введите целые неотрицательные показатели.');p.statsVersions.push({views,reactions,from,to,collected,source:safeUrl(fd.get('source')),at:now(),status:'submitted',feedback:''});activity(d,'Статистика отправлена на проверку');tellOther(d,'Проверьте статистику: '+c.name);return {message:'Статистика отправлена с подтверждающим источником'};
 }
 if(type==='review-stats'){
 requireRole('advertiser');const s=latest(p.statsVersions);assertOK(s?.status==='submitted','Статистика уже рассмотрена.');assertOK(['approved','revision'].includes(intent),'Выберите решение.');assertOK(intent!=='revision'||fd.get('feedback').trim(),'Опишите, какие данные нужно уточнить.');Object.assign(s,{status:intent,feedback:fd.get('feedback').trim(),reviewedAt:now()});activity(d,intent==='approved'?'Результат размещения принят':'Запрошено уточнение статистики');tellOther(d,(intent==='approved'?'Результат принят: ':'Уточните статистику: ')+c.name);return {message:intent==='approved'?'Результат принят и включен в сводку кампании':'Уточнение запрошено'};
 }
 throw Error('Действие недоступно.');
}
function handleAction(action,id){
 if(action==='comment-like'||action==='comment-react'){
  const [articleId,commentId,reaction]=id.split(':');
  const comment=ensureArticleInteraction(articleId).comments.find(item=>item.id===commentId);
  assertOK(comment,'Комментарий недоступен.');
  const account=messageAccount();
  if(action==='comment-like'){
   const likes=comment.likes||[];
   comment.likes=likes.includes(account)?likes.filter(value=>value!==account):[...likes,account];
   return {focusId:'comment-like-'+commentId,keepScroll:true};
  }
  assertOK(Object.hasOwn(commentReactions,reaction),'Реакция недоступна.');
  comment.reactions ||= {};
  if(comment.reactions[account]===reaction)delete comment.reactions[account];
  else comment.reactions[account]=reaction;
  return {focusId:'comment-reactions-'+commentId,keepScroll:true};
 }
 if(action==='publish-review'||action==='hide-review'){
  requireRole('blogger');
  const deal=requireDeal(id);
  assertOK(deal.status==='completed'&&deal.review,'Отзыв пока недоступен.');
  deal.review.published=action==='publish-review';
  return {message:deal.review.published?'Отзыв показан в профиле':'Отзыв скрыт из профиля'};
 }
 if(action==='article-like'){
  const interaction=ensureArticleInteraction(id),account=messageAccount();
  interaction.likes=interaction.likes.includes(account)?interaction.likes.filter(like=>like!==account):[...interaction.likes,account];
  return {};
 }
 if(action==='close-issue'){const [did,iid]=id.split(':'),d=requireDeal(did),issue=d.issues?.find(i=>i.id===iid);assertOK(issue&&issue.by===role&&issue.status==='open','Обращение недоступно.');issue.status='closed';issue.closedAt=now();activity(d,'Обращение закрыто автором');return {message:'Обращение закрыто'};}

 if(action==='save-person'){
  const author=person(id);
  assertOK(author,'Профиль блогера недоступен.');
  const saved=savedAuthorIds(),exists=saved.includes(author.id);
  const updated=exists?saved.filter(value=>value!==author.id):[...saved,author.id];
  if(role==='advertiser')state.saved=updated;
  else{
   state.savedByBlogger ||= {};
   state.savedByBlogger[personId]=updated;
  }
  return {message:exists?'Блогер убран из сохранённых':'Блогер сохранён'};
 }
 if(action==='read-events'){state.events.filter(canSeeEvent).forEach(e=>e.read=true);return {};}
 if(['close-request','publish-request','complete-campaign','cancel-campaign'].includes(action)){
 requireRole('advertiser');const c=campaignById(id);assertOK(canManageCampaign(c)&&!['completed','cancelled'].includes(c.status),'Кампания уже закрыта.');
 if(action==='cancel-campaign'){assertOK(!campaignDeals(c).some(participating),'Сначала завершите или отклоните текущие сотрудничества.');c.status='cancelled';c.request.status='closed';c.request.reason='manual';c.cancelledAt=now();for(const a of c.request.applications.filter(a=>a.status==='pending')){a.status='declined';a.reason='campaign-cancelled';eventFor('blogger','Кампания отменена: '+c.name,'requests/'+c.id+'/mine',a.personId);}return {message:'Кампания отменена. История сохранена'};}
 if(action==='close-request'){c.request.status='closed';c.request.reason='manual';return {message:'Набор закрыт. Полученные отклики сохранены'};}
 if(action==='publish-request'){assertOK(reserved(c)<c.request.target,'Все места уже заняты.');const reopening=c.request.status==='closed';c.request.status='open';c.request.reason='';return {message:reopening?'Набор возобновлён':'Заявка опубликована'};}
 const ds=campaignDeals(c).filter(participating);assertOK(ds.length&&ds.every(d=>d.status==='completed')&&c.request.status!=='open','Сначала завершите сотрудничества и закройте набор.');c.status='completed';c.completedAt=now();for(const a of c.request.applications.filter(a=>a.status==='pending')){a.status='declined';eventFor('blogger','Кампания завершена, отклик закрыт: '+c.name,'requests/'+c.id+'/mine',a.personId);}return {message:'Кампания завершена'};
 }
 if(action==='decline-application'){
 requireRole('advertiser');const [cid,aid]=id.split(':'),c=campaignById(cid),a=c?.request.applications.find(a=>a.id===aid);assertOK(canManageCampaign(c)&&a?.status==='pending','Отклик недоступен или уже рассмотрен.');a.status='declined';eventFor('blogger','Отклик отклонен: '+c.name,'requests/'+c.id+'/mine',a.personId);return {message:'Отклик отклонен'};
 }
 if(action==='withdraw-application'){requireRole('blogger');const c=campaignById(id),a=c?.request.applications.find(a=>a.personId===personId);assertOK(a?.status==='pending','Отклик уже рассмотрен.');a.status='withdrawn';if(c.advertiserAccess!=='external')eventFor('advertiser','Блогер отозвал отклик: '+c.name,campaignApplicationPath(c,a));return {message:'Отклик отозван'};}
 const d=requireDeal(id),t=currentTerms(d),c=campaignById(d.campaignId);
 if(['accept-change','reject-change'].includes(action)){const pending=d.pendingTerms;assertOK(d.status==='active'&&pending&&!pending.approved[role],'Нет предложения для рассмотрения.');if(action==='reject-change'){d.changeHistory ||= [];d.changeHistory.push({...pending,status:'rejected',reviewedAt:now(),reviewedBy:role});d.pendingTerms=null;activity(d,'Изменение условий отклонено');tellOther(d,'Изменение условий отклонено: '+c.name);return {message:'Прежние условия сохранены'};}validateTerms(pending,c);validatePlans(pending,d,c);assertOK(d.payment.status==='unmarked'||pending.price===t.price,'После отметки оплаты стоимость не меняется.');pending.approved[role]=true;for(const p of d.placements){const plan=pending.placementPlans?.find(x=>x.id===p.id);if(plan)Object.assign(p,plan);else if(p.plannedDate===t.date)p.plannedDate=pending.date;}d.terms.push(pending);d.pendingTerms=null;activity(d,'Изменение условий подтверждено обеими сторонами');tellOther(d,'Новые условия действуют: '+c.name);return {message:'Условия обновлены. Материалы и история сохранены'};}
 if(['accept-cancel','reject-cancel'].includes(action)){const request=d.cancelRequest;assertOK(d.status==='active'&&request?.status==='pending'&&request.by!==role,'Нет запроса отмены для рассмотрения.');request.status=action==='accept-cancel'?'accepted':'rejected';request.reviewedAt=now();if(action==='accept-cancel'){d.status='cancelled';d.cancelledAt=now();d.pendingTerms=null;reconcileRecruitment(c);}activity(d,action==='accept-cancel'?'Отмена подтверждена обеими сторонами':'Запрос отмены отклонен');tellOther(d,(action==='accept-cancel'?'Сотрудничество отменено: ':'Отмена отклонена: ')+c.name);return {message:action==='accept-cancel'?'Сотрудничество отменено. Данные сохранены':'Сотрудничество продолжается'};}

 if(action==='accept-terms'){assertOK(d.status==='negotiation'&&!t.approved[role],'Условия уже подтверждены.');t.approved[role]=true;activity(d,(role==='advertiser'?'Рекламодатель':'Блогер')+' подтвердил условия');if(t.approved.advertiser&&t.approved.blogger)startDeal(d);return {message:d.status==='active'?'Условия подтверждены обеими сторонами. Можно готовить материал':'Условия подтверждены'};}
 if(action==='decline-terms'){assertOK(d.status==='negotiation','Сотрудничество уже началось.');d.status='declined';if(d.source==='application'){const application=c.request.applications.find(a=>a.personId===d.personId&&a.status==='selected');if(application){application.status='declined';application.reason='terms-declined';}}activity(d,'Условия отклонены');tellOther(d,'Условия отклонены: '+c.name);reconcileRecruitment(c);return {message:'Условия отклонены, место в наборе освобождено'};}
 assertOK(d.status==='active','Сотрудничество не активно.');
 if(action==='confirm-payment'){requireRole('blogger');assertOK(d.payment.status==='sent','Нет отметки оплаты для подтверждения.');d.paymentHistory ||= [];d.paymentHistory.push({...clone(d.payment),archivedAt:now()});d.payment.status='confirmed';d.payment.confirmedAt=now();activity(d,'Блогер подтвердил получение оплаты');tellOther(d,'Получение оплаты подтверждено: '+c.name);return {message:'Получение оплаты подтверждено'};}
 if(action==='dispute-payment'){requireRole('blogger');assertOK(d.payment.status==='sent','Нет отметки оплаты.');d.paymentHistory ||= [];d.paymentHistory.push({...clone(d.payment),archivedAt:now()});d.payment.status='disputed';d.payment.disputedAt=now();activity(d,'Блогер сообщил, что оплата не поступила');tellOther(d,'Блогер не получил оплату: '+c.name);return {message:'Рекламодатель уведомлен'};}
 if(action==='complete-deal'){requireRole('advertiser');assertOK(readyToComplete(d),'Сначала примите все результаты и дождитесь подтверждения оплаты.');d.status='completed';d.completedAt=now();activity(d,'Сотрудничество завершено');tellOther(d,'Сотрудничество завершено: '+c.name);return {message:'Сотрудничество завершено'};}
 throw Error('Действие недоступно.');
}
function commit(run,f){if(!syncBeforeAction())return;const backup=clone(state);try{const result=run()||{};if(!save()){state=backup;return;}if(f){clearFormDraft(f);if(f.dataset.form==='campaign')try{localStorage.removeItem(savedCampaignDraftKey)}catch{}}if(result.closeDialog)$('#dialog').close();dirty=false;conflict=false;if(result.path)go(result.path);else render();if(result.focusId)document.getElementById(result.focusId)?.focus({preventScroll:result.keepScroll||false});if(result.message)toast(result.message);}catch(e){state=backup;if(f)fail(f,e.message);else toast(e.message);}}
function currentCatalogue(){
 const [page,id]=route();
 return [role==='advertiser'?campaignById(id)?.id:undefined,page==='saved'];
}
function updateCatalogueResults(){
 const count=$('#catalogue-count'),results=$('#catalogue-results');
 if(!count||!results)return;
 const {count:message,cards}=catalogueResults(...currentCatalogue());
 for(const picker of document.querySelectorAll('[data-catalogue-picker]')){
  const key=picker.dataset.cataloguePicker,label=document.getElementById('catalogue-'+key+'-value');
  label.textContent=catalogueMultiLabel(key);
  label.title=catalogueMultiLabel(key);
 }
 const extraCount=catalogueExtraCount();
 $('#catalogue-extra-count').textContent=extraCount?' ('+extraCount+')':'';
 $('.catalogue-results-bar [data-action="clear-filters"]').hidden=!catalogueHasFilters();
 if(count.textContent!==message)count.textContent=message;
 results.innerHTML=cards;
 if(typeof applyTypography==='function')applyTypography(results);
}
function resetCatalogueFilters(){
 filters={...catalogueFilterDefaults};
 for(const control of document.querySelectorAll('.catalogue-filters select, [name="catalogue-viewsMin"], #search'))control.value='';
 for(const control of document.querySelectorAll('[data-catalogue-multi]'))control.checked=false;
 syncPriceControls($('.price-filter'),true);
 updateCatalogueResults();
 $('#search')?.focus({preventScroll:true});
}
function priceError(group,message=''){
 const error=group.querySelector('.price-error');
 error.textContent=message;
 error.hidden=!message;
 group.querySelector('[data-action="clear-price"]').hidden=!(message||cataloguePriceActive());
 for(const field of group.querySelectorAll('.price-fields input')){
  if(message)field.setAttribute('aria-invalid','true');
  else field.removeAttribute('aria-invalid');
 }
}
function syncPriceControls(group,writeFields){
 if(!group)return;
 const thumbs=group.querySelectorAll('[data-price-thumb]'),limit=Number(thumbs[0].max);
 const values=cataloguePriceValues(limit),fields=group.querySelectorAll('.price-fields input');
 const fill=group.querySelector('.price-range-fill');
 for(const [index,value] of values.entries()){
  thumbs[index].value=value;
  thumbs[index].setAttribute('aria-valuetext',money(value));
  if(writeFields)fields[index].value=cataloguePriceFormat.format(value);
 }
 fill.style.setProperty('--price-low',values[0]/limit*100+'%');
 fill.style.setProperty('--price-high',values[1]/limit*100+'%');
 const range=group.querySelector('.price-range');
 range.classList.toggle('is-overlapping',values[1]-values[0]<limit*.025);
 range.classList.toggle('is-active',cataloguePriceActive());
 group.querySelector('[data-action="clear-price"]').hidden=!cataloguePriceActive();
 if(writeFields)priceError(group);
}
function updatePrice(group,low,high,writeFields){
 const limit=Number(group.querySelector('[data-price-thumb]').max);
 const min=low===0?'':String(low),max=high===limit?'':String(high);
 const changed=filters.priceMin!==min||filters.priceMax!==max;
 filters.priceMin=min;
 filters.priceMax=max;
 syncPriceControls(group,writeFields);
 if(changed)updateCatalogueResults();
}
function updateExactPrice(group,commit){
 const limit=Number(group.querySelector('[data-price-thumb]').max);
 const values=Array.from(group.querySelectorAll('.price-fields input'),field=>field.value.replace(/\s/g,''));
 const [min,max]=values,low=min===''?0:Number(min),high=max===''?limit:Number(max);
 if(values.some(value=>value&&!/^\d+$/.test(value))||low>limit||high>limit){
  if(commit)priceError(group,'Введите целую сумму от 0 до '+money(limit)+'.');
  return;
 }
 if(low>high){
  if(commit)priceError(group,'Нижняя граница должна быть меньше или равна верхней.');
  return;
 }
 priceError(group);
 updatePrice(group,low,high,commit);
}
function setPriceThumb(group,index,value){
 const limit=Number(group.querySelector('[data-price-thumb]').max);
 const [low,high]=cataloguePriceValues(limit);
 if(index===0)updatePrice(group,Math.min(value,high),high,true);
 else updatePrice(group,low,Math.max(value,low),true);
}
let priceDrag;
function priceAtPointer(e,rail,limit){
 const rect=rail.querySelector('.price-range-track').getBoundingClientRect();
 return Math.round(limit*Math.min(1,Math.max(0,(e.clientX-rect.left)/rect.width)));
}
document.addEventListener('pointerdown',e=>{
 const rail=e.target.closest('.price-range');
 if(!rail||e.button!==0||priceDrag)return;
 const group=rail.closest('.price-filter'),thumbs=rail.querySelectorAll('[data-price-thumb]');
 const limit=Number(thumbs[0].max),value=priceAtPointer(e,rail,limit),[low,high]=cataloguePriceValues(limit);
 const index=low===high&&Math.abs(value-low)<limit*.025?null:Math.abs(value-low)<Math.abs(value-high)?0:1;
 priceDrag={rail,group,thumbs,limit,index,pointer:e.pointerId};
 rail.setPointerCapture(e.pointerId);
 e.preventDefault();
 if(index!==null){
  thumbs[index].focus({preventScroll:true});
  setPriceThumb(group,index,value);
 }
});
document.addEventListener('pointermove',e=>{
 if(priceDrag?.pointer!==e.pointerId)return;
 const {rail,group,thumbs,limit}=priceDrag,value=priceAtPointer(e,rail,limit);
 if(priceDrag.index===null){
  const [low]=cataloguePriceValues(limit);
  if(low===value)return;
  priceDrag.index=value<low?0:1;
  thumbs[priceDrag.index].focus({preventScroll:true});
 }
 setPriceThumb(group,priceDrag.index,value);
});
document.addEventListener('lostpointercapture',e=>{if(priceDrag?.pointer===e.pointerId)priceDrag=undefined});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset.form)return;e.preventDefault();if(conflict){showConflict();return;}commit(()=>handleSubmit(f,new FormData(f),e.submitter?.value),f)});
function setMobileMenu(open,focus=false){
 const sidebar=$('#sidebar'),toggle=$('.sidebar-mobile-toggle');
 if(!toggle)return;
 sidebar.classList.toggle('is-mobile-menu-open',open);
 const label=open?'Закрыть меню':'Открыть меню';
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',label);
 toggle.title=label;
 toggle.innerHTML=icon(open?'close':'menu');
 if(focus)toggle.focus();
}
document.addEventListener('click',e=>{
 const picker=$('.catalogue-multi-picker[open]');
 if(picker&&!picker.contains(e.target))picker.open=false;
 if(e.target.closest('#sidebar.is-mobile-menu-open [data-mobile-navigation] a, #sidebar.is-mobile-menu-open a[data-mobile-navigation]')){
  setMobileMenu(false,true);
 }
 const b=e.target.closest('[data-action]');if(!b){if(!e.target.closest('.profile-switch')){$('#role-menu')?.setAttribute('hidden','');$('.account-button')?.setAttribute('aria-expanded','false');}return;}
 const a=b.dataset.action,id=b.dataset.id;
 if(a==='mobile-menu'){setMobileMenu(b.getAttribute('aria-expanded')!=='true');return;}
 if(a==='catalogue-multi-done'){
  const picker=b.closest('.catalogue-multi-picker');
  picker.open=false;
  picker.querySelector('summary')?.focus();
  return;
 }
 if(['channel-add','channel-primary','channel-remove'].includes(a)){editChannelRows(b,a);return;}
 if(a==='campaign-form-section'){
  const heading=document.getElementById(id);
  if(heading?.closest('.campaign-create')){
   heading.focus({preventScroll:true});
   heading.scrollIntoView({block:'start'});
  }
  return;
 }
 if(a==='home-story'){showHomeStory(id);return;}
 if(a==='add-story'){openStoryEditor();return;}
 if(a==='article-share'){shareArticle(id);return;}
 if(a==='deal-option'){
  const panel=document.getElementById(b.getAttribute('aria-controls'));
  panel.hidden=!panel.hidden;
  b.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden)panel.querySelector('select,textarea,button')?.focus();
  return;
 }
 if(a==='gallery-add'||a==='work-edit'){openWorkEditor(a==='work-edit'?id:undefined);return;}
 if(a==='work-play'){openWorkPlayer(id);return;}
 if(a==='company-work-add'){openCompanyWorkEditor();return;}
 if(a==='company-work-play'||a==='company-work-edit'){openCompanyWorkPlayer(id,a==='company-work-edit');return;}
 if(a==='role-menu'){const menu=$('#role-menu');menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden));return;}
 if(a==='switch'){if(dirty){$('#dialog').innerHTML='<h2>Есть несохраненный текст</h2><p>Ввод сохранен в черновике. Можно отправить форму сейчас или вернуться к ней после переключения.</p><div class="actions">'+button('Остаться','close-dialog')+button('Переключить кабинет','confirm-switch',id)+'</div>';$('#dialog').showModal();}else switchRole(id);return;}
 if(a==='close-dialog'){$('#dialog').close();return;}
 if(a==='confirm-switch'){$('#dialog').close();switchRole(id);return;}
 if(a==='reload-state'){try{const next=JSON.parse(localStorage.getItem(STORE));if(next){state=next;normalizeState();}}catch{}conflict=false;render();return;}
 if(a==='retry-save'){if(save()){render();toast('Данные сохранены')}return;}
 if(a==='save-campaign-draft'){saveCampaignDraft();return;}
 if(a==='clear-filters'){resetCatalogueFilters();return;}
 if(a==='clear-price'){
  const group=b.closest('.price-filter');
  group.querySelector('.price-fields input').focus({preventScroll:true});
  updatePrice(group,0,Number(group.querySelector('[data-price-thumb]').max),true);
  return;
 }
 if(conflict){showConflict();return;}
 if(a==='save-person'){
  const inCatalogue=Boolean(b.closest('#catalogue-results'));
  commit(()=>handleAction(a,id));
  if(!b.isConnected){
   const actions=[...document.querySelectorAll('#main [data-action="save-person"]')];
   const target=actions.find(action=>action.dataset.id===id)||actions[0]||(inCatalogue?$('#catalogue-count'):null);
   target?.focus({preventScroll:true});
  }
  return;
 }
 commit(()=>handleAction(a,id));
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){filters.q=e.target.value;updateCatalogueResults();return;}
 if(e.target.dataset.priceThumb!==undefined){
  setPriceThumb(e.target.closest('.price-filter'),Number(e.target.dataset.priceThumb),Number(e.target.value));
  return;
 }
 if(e.target.matches('.price-fields input')){updateExactPrice(e.target.closest('.price-filter'),false);return;}
 if(e.target.closest('form[data-form]')){dirty=true;storeFormDraft(e.target.closest('form[data-form]'));}
});
document.addEventListener('change',e=>{
 if(e.target.matches('.price-fields input')){updateExactPrice(e.target.closest('.price-filter'),true);return;}
 const multi=e.target.dataset.catalogueMulti;
 if(multi==='platforms'||multi==='topics'){
  const value=e.target.value;
  filters[multi]=e.target.checked?[...filters[multi],value]:filters[multi].filter(item=>item!==value);
  updateCatalogueResults();return;
 }
 if(e.target.name?.startsWith('channelPlatform'))updateChannelEditor(e.target.form);
 const filter=e.target.name?.startsWith('catalogue-')?e.target.name.slice('catalogue-'.length):'';
 if(Object.hasOwn(catalogueFilterDefaults,filter)&&filter!=='q'){
  const value=e.target.value;
  filters[filter]=e.target.type==='number'&&value?String(Math.max(0,Number(value))):value;
  updateCatalogueResults();return;
 }
 if(e.target.dataset.compare){
  const id=+e.target.dataset.compare;
  if(e.target.checked&&selected.length>=3){e.target.checked=false;toast('Можно сравнить до трех авторов');return;}
  selected=e.target.checked?[...selected,id]:selected.filter(x=>x!==id);
  $('#catalogue-comparison').innerHTML=catalogueComparison(...currentCatalogue());
  return;
 }
 if(e.target.name==='demoPerson'){personId=+e.target.value;sessionStorage.setItem('tut-v4-person',String(personId));go('overview');render();return;}
 if(e.target.closest('form[data-form]')){dirty=true;storeFormDraft(e.target.closest('form[data-form]'));}
});
document.addEventListener('invalid',e=>{
 const settings=e.target.closest('.profile-settings,.channel-editor-row');
 if(settings&&e.target.form.querySelector(':invalid')===e.target)settings.open=true;
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  const roleMenu=$('#role-menu:not([hidden])'),picker=$('.catalogue-multi-picker[open]');
  if(roleMenu){
   roleMenu.hidden=true;
   const account=$('.account-button');
   account?.setAttribute('aria-expanded','false');account?.focus();
  }else if(picker){picker.open=false;picker.querySelector('summary')?.focus();}
  else if($('#sidebar.is-mobile-menu-open'))setMobileMenu(false,true);
 }
 if(e.key==='Enter'&&e.target.matches('.price-fields input'))updateExactPrice(e.target.closest('.price-filter'),true);
});
document.addEventListener('focusout',e=>{if(e.target.matches('.price-fields input'))updateExactPrice(e.target.closest('.price-filter'),true)});
window.addEventListener('scroll',()=>{
 if(renderedPath===route().join('/')&&$('#catalogue-results'))catalogueScroll.set(renderedPath,window.scrollY);
 },{passive:true});
function profileScrollKey(path){
 const [page,id]=path.split('/');
 if(page==='profile')return 'profile/'+id;
 if(page==='creator-profile'&&(!id||id==='channel'))return page;
 return '';
}
window.addEventListener('hashchange',()=>{
 const path=route().join('/'),profileKey=profileScrollKey(path);
 const sameProfile=profileKey&&profileKey===profileScrollKey(renderedPath);
 const hadChannelFocus=sameProfile&&document.activeElement?.closest('.profile-channel-header nav');
 const y=sameProfile?window.scrollY:catalogueScroll.get(path)||0;
 render();
 window.scrollTo(0,y);
 if(hadChannelFocus)$('.profile-channel-header nav [aria-current="page"]')?.focus({preventScroll:true});
});
window.addEventListener('beforeunload',e=>{if(dirty||storageFailed){e.preventDefault();e.returnValue='';}});
window.addEventListener('storage',e=>{if(e.key!==STORE||!e.newValue)return;try{const next=JSON.parse(e.newValue);if(next.revision<=state.revision)return;if(dirty){conflict=true;showConflict();return;}state=next;normalizeState();render();}catch{}});
render();
