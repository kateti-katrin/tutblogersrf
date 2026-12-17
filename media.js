'use strict';

const avatarURLs=new Map();
function hydrateProfileAvatars(root){
 for(const avatar of root.querySelectorAll('[data-avatar-id]:not(:has(img))')){
  const id=avatar.dataset.avatarId;
  if(!avatarURLs.has(id))avatarURLs.set(id,videoStore('get',id).then(blob=>blob?URL.createObjectURL(blob):null).catch(()=>null));
  avatarURLs.get(id).then(url=>{
   if(!url||!avatar.isConnected)return;
   const image=new Image();
   image.alt='';
   image.onload=()=>{if(avatar.isConnected)avatar.replaceChildren(image);};
   image.src=url;
  });
 }
}
function profilePhotoFile(input){
 const file=input.files[0];
 const invalid=file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024);
 input.setCustomValidity(invalid?'Выберите JPEG, PNG или WebP до 12 МБ.':'');
 return invalid?null:file;
}
document.addEventListener('change',e=>{
 const input=e.target;
 if(input.name!=='avatarFile')return;
 const file=profilePhotoFile(input);
 if(!file){input.reportValidity();return;}
 const preview=input.closest('.profile-photo-field').querySelector('.avatar'),image=new Image(),url=URL.createObjectURL(file);
 image.alt='';
 image.onload=()=>{if(input.files[0]===file)preview.replaceChildren(image);URL.revokeObjectURL(url);};
 image.onerror=()=>{URL.revokeObjectURL(url);input.setCustomValidity('Фото не открылось. Попробуйте другой файл.');input.reportValidity();};
 image.src=url;
});
document.addEventListener('submit',async e=>{
 const form=e.target,input=form.elements?.namedItem('avatarFile');
 if(!input?.files?.length)return;
 e.preventDefault();e.stopImmediatePropagation();
 const file=profilePhotoFile(input),submit=e.submitter||form.querySelector('.primary');
 if(!file){input.reportValidity();return;}
 if(!syncBeforeAction())return;
 const data=new FormData(form),id=uid();
 submit.disabled=true;
 try{
  const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
  canvas.width=320;canvas.height=320;
  drawStoryPhoto(canvas.getContext('2d'),bitmap,0,0,320,320);
  bitmap.close();
  const photo=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.9));
  if(!photo)throw Error();
  await videoStore('put',id,photo);
  if(form.isConnected){
   data.set('avatarMediaId',id);
   commit(()=>handleSubmit(form,data,e.submitter?.value),form);
  }
  if(state.company.avatarMediaId!==id&&!state.people.some(p=>p.avatarMediaId===id))await videoStore('delete',id);
 }catch{if(form.isConnected)fail(form,'Не удалось сохранить фото профиля. Попробуйте другой файл.');}
 finally{submit.disabled=false;}
},true);

function portfolioFormWork(row){
 const index=row.dataset.workIndex;
 return Object.fromEntries(Object.entries(workFieldNames).map(([suffix,key])=>[key,row.querySelector('[name="work'+suffix+index+'"]').value]));
}
function refreshPortfolioEditor(form){
 for(const row of form.querySelectorAll('.work-editor-item')){
  const work=portfolioFormWork(row);
  row.querySelector('[data-work-card]').innerHTML=work.title?portfolioCard(work,row.dataset.workIndex,'work-edit'):'';
  row.hidden=!work.title;
 }
 hydrateCompanyVideos(form);
}
function openWorkPlayer(id){
 const [personKey,index]=id.split(':'),profile=person(personKey),work=profile&&profileWorks(profile)[Number(index)];
 if(!work)return;
 showWorkPlayer(work);
}
function showWorkPlayer(work,extra=''){
 const video=workVideo(work),clip=Object.hasOwn(portfolioClips,work.clip)?portfolioClips[work.clip]:null;
 const dialog=openEditorialDialog(work.title,`
  ${video?`<video class="portfolio-player${work.orientation==='horizontal'?' is-landscape':''}" controls playsinline autoplay
   ${video.poster?`poster="${esc(video.poster)}"`:''}
   ${video.mediaId?`data-local-video="${esc(video.mediaId)}"`:`src="${esc(video.src)}"`}
   aria-label="${esc(work.title)}"></video>`:''}
  <div class="portfolio-player-copy">
   ${work.author?`<p class="muted">${esc(work.author)}</p>`:''}
   ${work.description?`<p class="brief-copy">${esc(work.description)}</p>`:''}
   ${external(work.url,'Открыть публикацию')}
   ${external(work.repostUrl,'Публикация компании')}
   ${clip?`<small>Стоковое видео · ${external(clip.source,clip.credit+' / Pexels')}</small>`:''}
   ${extra}
  </div>`);
 dialog.classList.add('work-player-dialog');
 const player=dialog.querySelector('video');
 if(player)dialog.addEventListener('close',()=>player.pause(),{once:true});
 hydrateCompanyVideos(dialog);
}
function openCompanyWorkEditor(){
 if(role!=='advertiser'||route()[0]!=='company-profile')return;
 openEditorialDialog('Добавить публикацию',companyWorkForm()).classList.add('work-edit-dialog');
}
function openCompanyWorkPlayer(id,edit){
 if(role!=='advertiser'||route()[0]!=='company-profile')return;
 const work=companyWorkItems().find(item=>item.id===id);
 if(!work)return;
 const options=edit?`<details class="work-popup-extra"><summary>Изменить публикацию</summary>
  ${form('company-repost',work.id,field('Ссылка на публикацию компании','repostUrl',work.repostUrl||'','url','required')+submit('Сохранить ссылку'))}
  ${button('Убрать из профиля','remove-company-video',work.id,'text')}</details>`:'';
 showWorkPlayer(work,options);
}
function openWorkEditor(index){
 const profileForm=document.querySelector('#main [data-form="profile"]');
 if(role!=='blogger'||route()[0]!=='creator-profile'||(index!==undefined&&!profileForm))return;
 const editor=profileForm?.querySelector('#gallery-editor'),rows=[...(editor?.querySelectorAll('.work-editor-item')||[])];
 const current=rows.find(row=>row.dataset.workIndex===index);
 const previous=current?portfolioFormWork(current):{};
 const openedPortfolio=JSON.stringify(profileWorks(person(personId)));
 const originalType=previous.type==='reel'?'video':previous.type||'video';
 const dialog=openEditorialDialog(current?'Редактировать работу':'Добавить работу',`
  <form class="form work-popup-form">
   ${field('Название','title',previous.title||'','text','required maxlength="100"')}
   ${select('Формат','type',[['video','Видео'],['post','Пост'],['story','Истории']],originalType)}
   <label class="field">Видеофайл <input type="file" name="videoFile" accept="video/mp4,video/webm,video/quicktime"></label>
   ${previous.mediaId||previous.clip?'<p class="muted">Видео уже прикреплено. Новый файл заменит его.</p>':''}
   ${field('Ссылка на публикацию','url',previous.url||'','url','placeholder="https://…"')}
   <details class="work-popup-extra"><summary>Описание и длительность</summary>
    ${area('Описание','description',previous.description||'','')}
    ${field('Длительность или объем','duration',previous.duration||'','text','maxlength="80"')}
   </details>
   <p class="media-error" role="alert" hidden></p>
   ${submit('Сохранить работу')}
  </form>`);
 dialog.classList.add('work-edit-dialog');
 const form=dialog.querySelector('form');
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  e.stopPropagation();
  const values=new FormData(form),error=form.querySelector('[role="alert"]'),saveButton=e.submitter||form.querySelector('.primary');
  const title=values.get('title').trim(),url=values.get('url').trim(),file=values.get('videoFile');
  const warn=text=>{error.textContent=text;error.hidden=false};
  if(!title){warn('Введите название работы.');return;}
  if(url&&!safeUrl(url)){warn('Укажите ссылку с http или https.');return;}
  if(file?.size&&(!['video/mp4','video/webm','video/quicktime'].includes(file.type)||file.size>100*1024*1024)){
   warn('Выберите видео MP4, WEBM или MOV до 100 МБ.');return;
  }
  let mediaId=previous.mediaId||'',clip=previous.clip||'',uploaded,stored=false;
  saveButton.disabled=true;
  try{
   if(file?.size){
    mediaId=uid();clip='';uploaded=mediaId;
    await videoStore('put',mediaId,file);
   }
   if(!dialog.open||!form.isConnected)return;
   const work={title,url,type:values.get('type'),description:values.get('description').trim(),duration:values.get('duration').trim(),mediaId,clip};
   if(!syncBeforeAction()||JSON.stringify(profileWorks(person(personId)))!==openedPortfolio){
    warn('Портфолио изменилось в другой вкладке. Откройте редактор заново, чтобы загрузить обновления.');
    return;
   }
   const works=profileForm?rows.map(row=>row===current?work:portfolioFormWork(row)).filter(item=>item.title):profileWorks(person(personId));
   if(!current)works.push(work);
   const backup=clone(state);
   saveProfilePortfolio(person(personId),works);
   if(!save()){state=backup;throw Error();}
   stored=true;
   if(!editor){
    dialog.close();
    const scroll=window.scrollY;
    render();
    window.scrollTo(0,scroll);
    document.querySelector('.profile-add-link')?.focus({preventScroll:true});
    toast('Работа сохранена в профиле');
    return;
   }
   let row=current;
   if(!row){
    const newIndex=Math.max(-1,...rows.map(item=>Number(item.dataset.workIndex)))+1;
    editor.insertAdjacentHTML('beforeend',workFields(work,newIndex));
    row=editor.querySelector('[data-work-index="'+newIndex+'"]');
   }
   for(const [suffix,key] of Object.entries(workFieldNames))row.querySelector('[name="work'+suffix+row.dataset.workIndex+'"]').value=work[key];
   refreshPortfolioEditor(profileForm);
   if(dirty)storeFormDraft(profileForm);
   dialog.close();
   row.querySelector('.work-cover').focus();
   toast('Работа сохранена в профиле');
  }catch{
   warn('Не удалось сохранить работу в браузере. Попробуйте снова.');
  }finally{
   if(uploaded&&!stored)await videoStore('delete',uploaded).catch(()=>{});
   saveButton.disabled=false;
  }
 });
}

async function showHomeStory(account){
 const item=visibleHomeStories().find(entry=>entry.account===account);
 if(!item)return;
 const {story}=item;
 const cover=Object.hasOwn(portfolioClips,story.cover)?'assets/work-'+story.cover+'.jpg':'';
 const image=safeUrl(story.image)||cover,description=story.text||'';
 const dialog=openEditorialDialog(item.name,`<div class="story-view">
  ${story?.mediaId?'<div class="story-media-loading" data-story-media role="status">Загружаем сторис…</div>':
    `${image?`<img src="${esc(image)}" alt="">`:''}${description?`<p>${esc(description)}</p>`:''}`}
  <div class="story-view-credit">${story.at?esc(stamp(story.at)):''}</div>
 </div>${item.profile?link('Открыть профиль',item.profile,'button story-profile-link'):''}`);
 dialog.classList.add('story-view-dialog');
 dialog.querySelector('a')?.addEventListener('click',()=>dialog.close(),{once:true});
 const media=dialog.querySelector('[data-story-media]');
 if(media){
  let url;
  dialog.addEventListener('close',()=>{if(url)URL.revokeObjectURL(url);},{once:true});
  try{
   const blob=await videoStore('get',story.mediaId);
   if(!media.isConnected||!dialog.open)return;
   if(!blob)throw Error();
   url=URL.createObjectURL(blob);
   const photo=new Image();
   photo.src=url;
   photo.alt=story.text||'Фото сторис';
   media.replaceWith(photo);
  }catch{if(media.isConnected)media.textContent='Фото недоступно в этом браузере.';}
 }
}
function drawStoryPhoto(context,image,x,y,w,h){
 const scale=Math.max(w/(image.videoWidth||image.width),h/(image.videoHeight||image.height));
 const width=(image.videoWidth||image.width)*scale,height=(image.videoHeight||image.height)*scale;
 context.save();
 context.beginPath();context.rect(x,y,w,h);context.clip();
 context.drawImage(image,x+(w-width)/2,y+(h-height)/2,width,height);
 context.restore();
}
function drawStoryWords(context,text){
 const lines=[];
 context.font='600 32px Inter, sans-serif';
 for(const paragraph of text.trim().split('\n')){
  let line='';
  for(const word of paragraph.split(/\s+/)){
   if(context.measureText(line+' '+word).width>458&&line){lines.push(line);line='';}
   for(const letter of word){
    if(context.measureText(line+letter).width>458&&line){lines.push(line);line='';}
    line+=letter;
   }
   line+=' ';
  }
  lines.push(line.trimEnd());
 }
 const visible=lines.slice(0,17),y=960-100-visible.length*42;
 context.fillStyle='rgba(21,12,34,.78)';
 context.beginPath();context.roundRect(22,y-15,496,visible.length*42+28,15);context.fill();
 context.fillStyle='#fff';context.textBaseline='top';
 visible.forEach((line,index)=>context.fillText(line,40,y+index*42));
}
function openStoryEditor(){
 const dialog=openEditorialDialog('Новая сторис',`
  <form class="story-composer">
   <div class="story-canvas-wrap">
    <canvas width="540" height="960" aria-label="Предпросмотр сторис"></canvas>
    <video hidden playsinline muted class="story-camera"></video>
    <p class="story-empty">Добавьте фото или начните с текста</p>
   </div>
   <div class="story-tools" aria-label="Инструменты сторис">
    <button type="button" data-story-tool="photos">${icon('photo')}Фото</button>
    <button type="button" data-story-tool="camera">${icon('camera')}Камера</button>
    <button type="button" data-story-tool="collage" aria-pressed="false">${icon('layout')}Коллаж</button>
    <button type="button" data-story-tool="draw" aria-pressed="false">${icon('edit')}Рисовать</button>
    <button type="button" data-story-tool="text" aria-expanded="false" aria-controls="story-text">${icon('text')}Текст</button>
   </div>
   <input name="files" type="file" accept="image/*" multiple hidden>
   <div class="story-draw-tools" hidden>
    <label>Цвет <input name="ink" type="color" value="#ffffff"></label>
    <button type="button" data-story-tool="undo">Отменить штрих</button>
   </div>
   <div class="story-camera-tools" hidden>
    <button type="button" data-story-tool="capture">Снять фото</button>
    <button type="button" data-story-tool="stop">Закрыть камеру</button>
   </div>
   <textarea id="story-text" aria-label="Текст на сторис" maxlength="300" placeholder="Текст на сторис" hidden></textarea>
   <p class="story-feedback" role="status"></p>
   <button type="submit" class="primary">Опубликовать сторис</button>
  </form>`);
 dialog.classList.add('story-editor-dialog');
 const form=dialog.querySelector('form'),canvas=form.querySelector('canvas'),ctx=canvas.getContext('2d');
 const camera=form.querySelector('video'),files=form.elements.files,text=form.querySelector('textarea');
 const feedback=form.querySelector('.story-feedback'),empty=form.querySelector('.story-empty'),drawTools=form.querySelector('.story-draw-tools');
 const cameraTools=form.querySelector('.story-camera-tools'),publish=form.querySelector('[type="submit"]');
 let photos=[],strokes=[],drawing=false,collage=false,stroke,stream;
 const say=message=>feedback.textContent=message;
 const stopCamera=()=>{
  stream?.getTracks().forEach(track=>track.stop());stream=undefined;
  camera.srcObject=null;camera.hidden=true;cameraTools.hidden=true;
 };
 function paint(){
  const gradient=ctx.createLinearGradient(0,0,540,960);
  gradient.addColorStop(0,'#462579');gradient.addColorStop(1,'#24153c');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,540,960);
  const selected=collage?photos:photos.slice(0,1);
  const cols=selected.length>=3?2:1,rows=Math.ceil(selected.length/cols);
  selected.forEach((photo,index)=>drawStoryPhoto(ctx,photo,index%cols*540/cols,Math.floor(index/cols)*960/rows,540/cols,960/rows));
  for(const line of strokes){
   ctx.strokeStyle=line.color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=7;
   ctx.beginPath();ctx.moveTo(...line.points[0]);
   for(const point of line.points)ctx.lineTo(...point);
   if(line.points.length===1)ctx.lineTo(line.points[0][0]+.1,line.points[0][1]);
   ctx.stroke();
  }
  if(text.value.trim())drawStoryWords(ctx,text.value);
  empty.hidden=Boolean(photos.length||strokes.length||text.value.trim());
 }
 const undo=form.querySelector('[data-story-tool="undo"]');
 function drawMode(button){
  drawing=!drawing;button.setAttribute('aria-pressed',String(drawing));
  canvas.classList.toggle('is-drawing',drawing);drawTools.hidden=!drawing;
 }
 async function connectCamera(button){
  stopCamera();button.disabled=true;
  try{
   const live=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(!dialog.open||!form.isConnected){live.getTracks().forEach(track=>track.stop());return;}
   stream=live;camera.srcObject=stream;await camera.play();
   camera.hidden=false;cameraTools.hidden=false;say('');
  }catch{stopCamera();if(dialog.open)say('Камера недоступна. Выберите фото с устройства.');}
  finally{button.disabled=false;}
 }
 function toolClicked(e){
  const button=e.target.closest('[data-story-tool]');
  if(!button)return;
  switch(button.dataset.storyTool){
   case 'photos':files.click();break;
   case 'camera':connectCamera(button);break;
   case 'stop':stopCamera();break;
   case 'capture':{
    if(!camera.videoWidth)return;
    const frame=document.createElement('canvas');frame.width=540;frame.height=960;
    drawStoryPhoto(frame.getContext('2d'),camera,0,0,540,960);
    photos=collage?[...photos,frame].slice(-4):[frame];stopCamera();paint();break;
   }
   case 'collage':
    collage=!collage;button.setAttribute('aria-pressed',String(collage));
    say(collage&&photos.length<2?'Для коллажа добавьте ещё фото.':'');paint();break;
   case 'draw':drawMode(button);break;
   case 'undo':strokes.pop();undo.disabled=!strokes.length;paint();break;
   case 'text':text.hidden=!text.hidden;button.setAttribute('aria-expanded',String(!text.hidden));if(!text.hidden)text.focus();break;
  }
 }
 form.addEventListener('click',toolClicked);
 files.addEventListener('change',async()=>{
  try{
   const selected=[...files.files].slice(0,4);
   const loaded=await Promise.all(selected.map(file=>createImageBitmap(file,{resizeWidth:1080,resizeQuality:'high'})));
   if(!dialog.open){loaded.forEach(photo=>photo.close());return;}
   if(loaded.length>1){collage=true;form.querySelector('[data-story-tool="collage"]').setAttribute('aria-pressed','true');}
   const next=collage?[...photos,...loaded].slice(-4):loaded;
   photos.filter(photo=>!next.includes(photo)).forEach(photo=>photo.close?.());
   photos=next;say('');paint();
  }catch{say('Фото не открылось. Выберите изображение JPEG, PNG или WebP.');}
  finally{files.value='';}
 });
 const point=e=>{const box=canvas.getBoundingClientRect();return [(e.clientX-box.left)*540/box.width,(e.clientY-box.top)*960/box.height]};
 canvas.addEventListener('pointerdown',e=>{
  if(!drawing||e.button!==0||stroke)return;
  canvas.setPointerCapture(e.pointerId);
  stroke={pointer:e.pointerId,color:form.elements.ink.value,points:[point(e)]};
  strokes.push(stroke);undo.disabled=false;paint();
 });
 canvas.addEventListener('pointermove',e=>{if(stroke?.pointer===e.pointerId){stroke.points.push(point(e));paint();}});
 canvas.addEventListener('lostpointercapture',e=>{if(stroke?.pointer===e.pointerId)stroke=undefined;});
 text.addEventListener('input',paint);
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  e.stopPropagation();
  if(!photos.length&&!strokes.length&&!text.value.trim()){say('Добавьте фото, рисунок или текст.');return;}
  if(!syncBeforeAction())return;
  publish.disabled=true;
  const mediaId=uid();
  try{
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9));
   if(!blob)throw Error();
   await videoStore('put',mediaId,blob);
   if(!dialog.open||!form.isConnected){await videoStore('delete',mediaId);return;}
   const fd=new FormData();
   fd.set('text',text.value);fd.set('mediaId',mediaId);
   form.dataset.form='publish-story';
   commit(()=>handleSubmit(form,fd),form);
   if(!state.stories?.some(story=>story.mediaId===mediaId))await videoStore('delete',mediaId);
  }catch{say('Не удалось сохранить сторис. Попробуйте ещё раз.');}
  finally{delete form.dataset.form;publish.disabled=false;}
 });
 dialog.addEventListener('close',()=>{stopCamera();photos.forEach(photo=>photo.close?.());},{once:true});
 undo.disabled=true;paint();
}
