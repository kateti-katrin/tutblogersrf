const icons={play:'<path d="m9 5 12 7-12 7z"/>',edit:'<path d="m14 5 5 5M4 20l4-1 12-12a3.5 3.5 0 0 0-5-5L3 16l1 4z"/>',photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m3 17 5-4 4 4 3-5 6 5"/>',camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3"/>',layout:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18m-9-9h9"/>',text:'<path d="M4 5h16m-8 0v14m-4 0h8"/>',heart:'<path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/>',share:'<path d="M12 16V3m-5 5 5-5 5 5M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/>',tasks:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 11 2 2 5-5M8 17h8"/>',overview:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',campaigns:'<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11H3Z"/>',bloggers:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',saved:'<path d="M6 3h12v18l-6-4-6 4Z"/>',messages:'<path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5h-1a8.5 8.5 0 0 1-3.5-.75L3.5 20l.75-4A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8.5 11.5h7"/>',marking:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 2v1"/>',plus:'<path d="M12 4v16M4 12h16"/>',arrow:'<path d="m9 5 7 7-7 7"/>'};
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]||icons.arrow}</svg>`;

const demoPeople=[{id:1,name:'Анна Морозова',topic:'Мода и стиль',platform:'VK',audience:'Женщины 25–34 · Москва',followers:'48,2 тыс.',views:'12,4 тыс.',price:18000,color:'#eee2f7',bio:'Повседневный стиль, локальные бренды и осознанный гардероб.'},{id:2,name:'Михаил Волков',topic:'Лайфстайл',platform:'Telegram',audience:'Мужчины и женщины 25–44 · Россия',followers:'32,6 тыс.',views:'9,8 тыс.',price:14000,color:'#e4eddf',bio:'Городские открытия, вещи и места, которые делают жизнь интереснее.'},{id:3,name:'Мария Орлова',topic:'Красота',platform:'VK',audience:'Женщины 18–34 · Санкт-Петербург',followers:'61,5 тыс.',views:'17,1 тыс.',price:22000,color:'#f4e4dc',bio:'Уход за собой, обзоры косметики и привычки на каждый день.'},{id:4,name:'Илья Соколов',topic:'Лайфстайл',platform:'Telegram',audience:'Мужчины и женщины 25–34 · Москва',followers:'27,8 тыс.',views:'8,2 тыс.',price:12000,color:'#e3e9f5',bio:'Дизайн, городская среда и повседневная жизнь.'},{id:5,name:'Дарья Белова',topic:'Мода и стиль',platform:'VK',audience:'Женщины 18–34 · Россия',followers:'39,1 тыс.',views:'10,6 тыс.',price:16000,color:'#ede9d9',bio:'Простые сочетания и находки российских дизайнеров.'},{id:6,name:'Полина Лебедева',topic:'Красота',platform:'Telegram',audience:'Женщины 25–44 · Россия',followers:'21,4 тыс.',views:'6,9 тыс.',price:10000,color:'#eadff0',bio:'Честные заметки об уходе и личном опыте.'}];
demoPeople.push({id:7,name:'Катрин',topic:'Лайфстайл',platform:'VK',audience:'Женщины 25–34 · Москва',followers:'24,8 тыс.',views:'7,2 тыс.',price:15000,color:'#eee2f7',bio:'Рассказываю о городской жизни, локальных брендах и повседневном стиле.'});
for (const p of demoPeople) Object.assign(p,{availability:'Готова обсудить проекты на ноябрь',portfolio:'',portfolioText:'Три повседневных образа: показываю сочетания вещей, посадку и детали. Демонстрационный пример работы.',formats:p.platform==='VK'?'Видео до 60 секунд, пост с фотографиями':'Пост с фотографиями',updated:'2026-10-21'});
const cataloguePlatforms=['VK','Telegram','YouTube','RUTUBE','Instagram','TikTok','Дзен','Одноклассники'];
const catalogueTopics=['Мода и стиль','Красота','Лайфстайл','Технологии','Образование','Путешествия','Спорт','Дом и сад','Кулинария','Семья','Бизнес','Культура','Игры','Авто','Здоровье'];
const catalogueAudienceGroups=[
 ['Семья и дети',[
  ['pregnant','Беременные','pregnant'],['parents','Родители','parents'],
  ['children','Дети до 13 лет','children',0,12],['teens','Подростки 13–17 лет','teens',13,17],
 ]],
 ['Женщины',[
  ['women-young','Женщины 18–34 года','women',18,34],
  ['women-adult','Женщины 35–64 лет','women',35,64],
  ['women-senior','Женщины 65 лет и старше','women',65,Infinity],
 ]],
 ['Мужчины',[
  ['men-young','Мужчины 18–34 года','men',18,34],
  ['men-adult','Мужчины 35–64 лет','men',35,64],
  ['men-senior','Мужчины 65 лет и старше','men',65,Infinity],
 ]],
];
const catalogueAudienceSegments=catalogueAudienceGroups.flatMap(([,segments])=>segments);
const catalogueFormatGroups=[
 ['Видео', [['video','Любое видео'],['vertical','Вертикальное видео'],['horizontal','Горизонтальное видео']]],
 ['Посты', [['post','Любой пост'],['text','Текстовый пост'],['single-photo','Пост с одним фото'],['carousel','Пост-карусель']]],
 ['Истории', [['stories','Сторис']]],
];
const catalogueFormatOptions=catalogueFormatGroups.flatMap(([,items])=>items);
const catalogueSearchFormats=[['reels','Reels'],['horizontal','Горизонтальное видео'],['stories','Сторис'],
 ['post','Пост'],['carousel','Пост-карусель']];
// Fictional profiles give each filter a meaningful result in the local catalogue.
const catalogueExamplePeople=[
 {id:8,name:'Алексей Романов',topic:'Технологии',platform:'YouTube',audience:'Мужчины 25–44 · Екатеринбург',followers:'43,2 тыс.',views:'14,1 тыс.',price:26000,bio:'Тестирую гаджеты и объясняю, кому они пригодятся.',formats:'Горизонтальные видео: обзоры и сравнения',formatKinds:['horizontal']},
 {id:9,name:'Вера Соколова',topic:'Образование',platform:'RUTUBE',audience:'Дети 6–12; родители 25–44 · Казань',followers:'29,4 тыс.',views:'8,7 тыс.',price:18000,bio:'Снимаю познавательные выпуски для детей и родителей.',formats:'Горизонтальные видео: опыты и обучающие выпуски',formatKinds:['horizontal']},
 {id:10,name:'София Миронова',topic:'Путешествия',platform:'Instagram',audience:'Женщины 18–34 · Краснодар',followers:'37,2 тыс.',views:'11,6 тыс.',price:19000,bio:'Показываю короткие маршруты и идеи для поездок.',formats:'Вертикальные видео (Reels), посты-карусели и сторис',formatKinds:['vertical','carousel','stories']},
 {id:11,name:'Денис Карпов',topic:'Спорт',platform:'TikTok',audience:'Подростки 13–17; мужчины 18–24 · Новосибирск',followers:'31,7 тыс.',views:'10,8 тыс.',price:13000,bio:'Короткие видео об уличном спорте и тренировках.',formats:'Вертикальные видео с разбором движений',formatKinds:['vertical']},
 {id:12,name:'Елена Крылова',topic:'Дом и сад',platform:'Дзен',audience:'Женщины 45–64 · Нижний Новгород',followers:'18,8 тыс.',views:'6,4 тыс.',price:11000,bio:'Делюсь практическими идеями для дома и сада.',formats:'Текстовые посты и посты с одним фото',formatKinds:['text','single-photo']},
 {id:13,name:'Олег Лебедев',topic:'Кулинария',platform:'Одноклассники',audience:'Мужчины и женщины 55+ · Пермь',followers:'28,1 тыс.',views:'9,1 тыс.',price:12000,bio:'Готовлю простые блюда и объясняю рецепт по шагам.',formats:'Посты с одним фото и горизонтальные видео',formatKinds:['single-photo','horizontal']},
].map(p=>({...p,availability:'Открыт к новым проектам',interests:p.topic}));

icons.bell='<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>';
icons.company='<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-5h6v5M8 7h1m6 0h1M8 11h1m6 0h1"/>';
icons.trophy='<path d="M8 4h8v6a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 1h8"/>';
icons.star='<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>';
icons.send='<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>';
icons.smile='<circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01m6.99 0h.01M8 14a5 5 0 0 0 8 0"/>';

icons.menu='<path d="M4 6h16M4 12h16M4 18h16"/>';
icons.close='<path d="m6 6 12 12M18 6 6 18"/>';
icons.search='<circle cx="10.8" cy="10.8" r="5.8"/><path d="m15 15 4 4"/>';
