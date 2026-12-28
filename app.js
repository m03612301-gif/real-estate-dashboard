'use strict';
if(top!==self){document.documentElement.textContent='';throw Error('framed')}

const API_URL='https://itzzzmaro.app.n8n.cloud/webhook/real-estate-dashboard';
const IDLE_MS=30*60*1000;
const AUTO_MS=2*60*1000;
const $=id=>document.getElementById(id);
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};

let lang=pref('re-lang')||'ar';
let view=pref('re-view')||'grid';
let chartDays=+(pref('re-days')||7);
if(chartDays!==7&&chartDays!==14)chartDays=7;
let statusFilter='all';
let sortBy='newest';
let autoRefresh=false;
let autoTimer=null;

const t=(a,e)=>lang==='ar'?a:e;

const IC={
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>',
  layers:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11a3 3 0 1 0 0-6"/><path d="M18 14.5a5 5 0 0 1 3.5 5.5"/></svg>',
  key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="14" r="4"/><path d="M11.5 11.5L20 3"/><path d="M17 6l3 3"/><path d="M14.5 8.5l2 2"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.3L21 8"/><path d="M21 3v5h-5"/></svg>',
  logout:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
  sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  db:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
  grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  table:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M3 12h18M3 18h18M9 6v12"/></svg>',
  download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.6-5A8.5 8.5 0 1 1 21 11.5z"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-4.1 4.8"/><path d="M6.3 6.3A17 17 0 0 0 2 12s3.5 7 10 7c1.4 0 2.7-.3 3.9-.8"/></svg>'
};

const EN_LABEL={
  deal_type:'Listing type',
  property_type:'Property type',
  city:'City',
  area:'Area',
  price:'Price',
  price_period:'Billing period',
  price_unit:'Price basis',
  currency:'Currency',
  size_sqm:'Area (m²)',
  bedrooms:'Bedrooms',
  furnished:'Furnished',
  features:'Features',
  contact_name:'Contact name',
  contact_phone:'Contact number',
  status:'Status',
  Status:'Status',
  Name:'Tenant name',
  Unit:'Property',
  Budget:'Budget',
  Requirements:'Requirements',
  Preferred_Time:'Preferred viewing time',
  Owner_Name:'Owner name',
  Project:'Project',
  Property_Type:'Property type',
  Area:'Area (m²)',
  Rooms:'Bedrooms',
  Floor:'Floor',
  Price:'Asking price',
  Condition:'Condition',
  Location_Link:'Location'
};

const lbl=k=>lang==='ar'?(L[k]||k):(EN_LABEL[k]||k.replace(/_/g,' '));

const EN={
  'جديد':'New',
  'تم التواصل':'Contacted',
  'معاينة':'Viewing scheduled',
  'تم الاتفاق':'Agreed',
  'منقولة':'Moved',
  'محذوف':'Archived',
  'rent_offer':'For rent',
  'sale_offer':'For sale',
  'rent_request':'Rental inquiry',
  'buy_request':'Purchase inquiry',
  'monthly':'Per month',
  'weekly':'Per week',
  'daily':'Per day',
  'yearly':'Per year',
  'total':'Total price',
  'per_sqm':'Per m²',
  'per_sqft':'Per sq. ft.',
  'unknown':'Not specified',
  'new':'New',
  'removed':'Archived'
};

const opt=x=>lang==='ar'?(AR[x]||x):(EN[x]||x.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()));

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=v=>{const n=Number(String(v??'').replace(/,/g,'').replace(/[^\d.-]/g,''));return Number.isFinite(n)?n:0};
const money=v=>{
  const s=String(v??'').trim(),x=Number(s.replace(/,/g,''));
  return s&&Number.isFinite(x)?x.toLocaleString('en-US'):s;
};
const safeUrl=u=>{
  try{const x=new URL(String(u));return x.protocol==='https:'||x.protocol==='http:'?x.href:''}catch(e){return ''}
};
const waLink=raw=>{
  let d=String(raw??'').replace(/\D/g,'');
  if(d.length<7)return '';
  if(d.startsWith('01')&&d.length===11)d='2'+d;
  else if(d.startsWith('00'))d=d.slice(2);
  return 'https://wa.me/'+d;
};
const dayKey=d=>new Date(d).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const fmtDate=(d,o)=>d.toLocaleDateString(lang==='ar'?'ar-EG':'en-US',{...o,timeZone:'Africa/Cairo'});

function toast(text,type='ok'){
  const el=document.createElement('div');
  el.className='toast '+type;
  el.innerHTML=`<span class="pulse ${type==='err'?'off':'ok'}"></span><span>${esc(text)}</span>`;
  $('toast-box').appendChild(el);
  setTimeout(()=>{el.remove()},3200);
}

function paintThemeIcon(){
  const dark=document.documentElement.dataset.theme==='dark';
  $('theme').innerHTML=dark?IC.sun:IC.moon;
  $('theme').setAttribute('aria-label',dark?t('الوضع الفاتح','Light mode'):t('الوضع الداكن','Dark mode'));
}

function paintSort(){
  const opts=[
    ['newest',t('الأحدث أولاً','Newest first')],
    ['oldest',t('الأقدم أولاً','Oldest first')],
    ['price-desc',t('السعر: الأعلى','Price: High → Low')],
    ['price-asc',t('السعر: الأقل','Price: Low → High')],
    ['size-desc',t('المساحة: الأكبر','Size: Largest')]
  ];
  $('sort').innerHTML=opts.map(([v,l])=>`<option value="${v}"${sortBy===v?' selected':''}>${l}</option>`).join('');
}

function shell(){
  document.documentElement.lang=lang;
  document.documentElement.dir=t('rtl','ltr');
  $('title').textContent=document.title=t('لوحة العقارات','Real Estate Dashboard');
  $('lang').textContent=t('English','عربي');
  $('q').placeholder=t('ابحث في السجلات (اختصار /)...','Search records (press /)...');
  $('reload').innerHTML=IC.refresh+`<span>${t('تحديث','Refresh')}</span>`;
  $('out').innerHTML=IC.logout+`<span>${t('خروج','Sign out')}</span>`;
  $('export').innerHTML=IC.download+`<span>${t('تصدير CSV','Export CSV')}</span>`;
  $('view-grid').innerHTML=IC.grid;
  $('view-table').innerHTML=IC.table;
  $('view-grid').classList.toggle('on',view==='grid');
  $('view-table').classList.toggle('on',view==='table');
  $('pw-toggle').innerHTML=$('key').type==='password'?IC.eye:IC.eyeOff;
  paintSort();
  paintThemeIcon();
  document.querySelectorAll('[data-t]').forEach(n=>
    n.textContent=n.dataset.t.split('|')[lang==='ar'?0:1]
  );
}

const F={
  Listings:[
    'deal_type','property_type','city','area','price',
    'price_period','price_unit','currency','size_sqm',
    'bedrooms','furnished','features','contact_name',
    'contact_phone','status'
  ],
  Tenant_Requests:[
    'Name','Unit','Budget','Requirements',
    'Preferred_Time','Status'
  ],
  Owner_Listings:[
    'Owner_Name','Project','Property_Type','Area',
    'Rooms','Floor','Price','Condition',
    'Location_Link','Preferred_Time','Status'
  ]
};

const L={
  deal_type:'نوع العرض',
  property_type:'نوع الوحدة',
  city:'المدينة',
  area:'المنطقة / المساحة',
  price:'السعر',
  price_period:'الفترة',
  price_unit:'وحدة السعر',
  currency:'العملة',
  size_sqm:'المساحة م²',
  bedrooms:'الغرف',
  furnished:'مفروش',
  features:'المميزات',
  contact_name:'اسم التواصل',
  contact_phone:'رقم التواصل',
  status:'الحالة',
  Status:'الحالة',
  Name:'الاسم',
  Unit:'الوحدة',
  Budget:'الميزانية',
  Requirements:'المطلوب',
  Preferred_Time:'الميعاد',
  Owner_Name:'المالك',
  Project:'المشروع',
  Property_Type:'نوع الوحدة',
  Area:'المساحة',
  Rooms:'الغرف',
  Floor:'الدور',
  Price:'السعر',
  Condition:'حالة الوحدة',
  Location_Link:'اللوكيشن'
};

const O={
  deal_type:['rent_offer','sale_offer','rent_request','buy_request'],
  price_period:['monthly','weekly','daily','yearly','total','unknown'],
  price_unit:['total','per_sqm','per_sqft'],
  status:['new','removed'],
  Status:['جديد','تم التواصل','معاينة','تم الاتفاق','منقولة','محذوف']
};

const AR={
  rent_offer:'للإيجار',
  sale_offer:'للبيع',
  rent_request:'طلب إيجار',
  buy_request:'طلب شراء',
  monthly:'شهريًا',
  weekly:'أسبوعيًا',
  daily:'يوميًا',
  yearly:'سنويًا',
  per_sqm:'للمتر',
  per_sqft:'للقدم',
  total:'الإجمالي',
  unknown:'غير محدد',
  new:'جديد',
  removed:'مؤرشف'
};

const offer=r=>/_offer$/.test(r.deal_type);

const T=[
  ['units',['الوحدات','Listings'],'Listings',d=>d.listings.filter(offer),IC.home],
  ['groups',['إعلانات الجروبات','Group listings'],'Listings',d=>d.listings.filter(r=>r.source_group!=='manager'),IC.layers],
  ['tenants',['طلبات المستأجرين','Tenant inquiries'],'Tenant_Requests',d=>d.tenants,IC.users],
  ['owners',['وحدات الملاك','Owner properties'],'Owner_Listings',d=>d.owners,IC.key]
];

let D,tab=0,accessKey='',shown=[],lastSync=null,sel=chartDays-1;

// Login throttle. Browser-side only: it slows guessing through this page, not direct API calls.
const MAX_TRIES=5,LOCK_MS=5*60*1000,MAX_LOCK_MS=60*60*1000;
let lockMem={fails:0,rounds:0,until:0},lockTimer;
const lockState=()=>{try{return JSON.parse(pref('re-lock'))||lockMem}catch(e){return lockMem}};
const setLock=v=>{lockMem=v;pref('re-lock',JSON.stringify(v))};
const locked=()=>lockState().until>Date.now();
function failAuth(){
  const s={...lockState()};
  s.fails++;
  if(s.fails>=MAX_TRIES){
    s.rounds++;s.fails=0;
    s.until=Date.now()+Math.min(MAX_LOCK_MS,LOCK_MS*2**(s.rounds-1));
  }
  setLock(s);
  return MAX_TRIES-s.fails;
}
function showLock(){
  clearInterval(lockTimer);
  const btn=$('login').querySelector('.go');
  const tick=()=>{
    const s=Math.ceil((lockState().until-Date.now())/1000);
    btn.disabled=s>0;
    if(s<=0){clearInterval(lockTimer);$('msg').textContent='';return}
    const time=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
    $('msg').textContent=t('محاولات غلط كتير. جرب تاني بعد ','Too many wrong attempts. Try again in ')+time;
  };
  lockTimer=setInterval(tick,1000);
  tick();
}

const get=()=>{try{return sessionStorage.getItem('re-key')}catch(e){return null}};
const save=v=>{try{v?sessionStorage.setItem('re-key',v):sessionStorage.removeItem('re-key')}catch(e){}};
try{localStorage.removeItem('re-dash')}catch(e){}

function stopAuto(){clearInterval(autoTimer);autoTimer=null}
function startAuto(){
  stopAuto();
  if(autoRefresh&&D)autoTimer=setInterval(()=>{if(!busy&&document.visibilityState==='visible')run(null,true)},AUTO_MS);
}
function logout(){stopAuto();save(null);location.reload()}

let idle;
function touch(){clearTimeout(idle);if(D)idle=setTimeout(logout,IDLE_MS)}
['pointerdown','keydown','scroll'].forEach(n=>addEventListener(n,touch,{passive:true}));

async function api(body){
  const r=await fetch(API_URL,{
    method:'POST',
    credentials:'omit',
    referrerPolicy:'no-referrer',
    redirect:'error',
    cache:'no-store',
    signal:AbortSignal.timeout(20000),
    headers:{
      'Content-Type':'application/json',
      'x-dashboard-key':accessKey
    },
    body:JSON.stringify(body)
  });
  if(r.status===401||r.status===403)
    throw Object.assign(Error(t('كلمة المرور غير صحيحة','That access key is not correct.')),{auth:true});
  const j=await r.json().catch(()=>null);
  if(!r.ok||!j)
    throw Error(j&&j.message||t(
      'السيرفر مردش، راجع سجل التنفيذ في n8n',
      'The server did not respond. Check the n8n execution log.'
    ));
  return j;
}

let busy=false;
async function run(body,silent=false,successMsg=''){
  if(busy)return;
  if(!D&&locked()){showLock();return}
  busy=true;
  $('reload').classList.add('spinning');
  if(!silent)$('msg').textContent=t('جاري التنفيذ...','Syncing workspace…');
  try{
    if(body)await api(body);
    const wasLoaded=!!D;
    D=await api({action:'load'});
    setLock({fails:0,rounds:0,until:0});
    lastSync=new Date();
    save(accessKey);
    touch();
    $('login').hidden=true;
    ['app','reload','out','bot','head-meta'].forEach(i=>$(i).hidden=false);
    $('ingest').hidden=!D.ingest;
    $('msg').textContent='';
    draw();
    if(successMsg)toast(successMsg,'ok');
    else if(body)toast(t('تم التحديث والحفظ في الشيت','Saved & synced to Google Sheets'),'ok');
    else if(!silent&&wasLoaded)toast(t('تم تحديث البيانات','Data refreshed'),'ok');
    startAuto();
  }catch(e){
    const errText=e.name==='TimeoutError'||e.name==='TypeError'
      ?t('مفيش اتصال بالسيرفر، جرب تاني','Could not reach the server. Try again.')
      :e.message;
    $('msg').textContent=errText;
    toast(errText,'err');
    if(e.auth){
      const left=failAuth();
      save(null);
      if(D){location.reload();return}
      if(locked())showLock();
      else $('msg').textContent=errText+t(`. فاضل ${left} محاولات`,` ${left} attempts left.`);
    }else if(!D)save(null);
  }finally{
    busy=false;
    $('reload').classList.remove('spinning');
  }
}

function askConfirm(title,text,okLabel){
  return new Promise(res=>{
    $('cf-title').textContent=title;
    $('cf-text').textContent=text;
    $('cf-ok').textContent=okLabel;
    $('confirm-dlg').returnValue='';
    $('confirm-dlg').onclose=()=>res($('confirm-dlg').returnValue==='ok');
    $('confirm-dlg').showModal();
  });
}

function rowTimestamp(sheet,r){
  const v=sheet==='Listings'?r.message_time:r.Timestamp;
  const d=new Date(v);
  return isNaN(d)?0:d.getTime();
}

function rowPrice(sheet,r){
  if(sheet==='Listings')return num(r.price);
  if(sheet==='Tenant_Requests')return num(r.Budget);
  return num(r.Price);
}

function rowSize(sheet,r){
  if(sheet==='Listings')return num(r.size_sqm);
  if(sheet==='Owner_Listings')return num(r.Area);
  return 0;
}

function matchFilter(sheet,r,f){
  if(f==='all')return true;
  if(sheet==='Listings'){
    if(f==='rent')return r.deal_type==='rent_offer';
    if(f==='sale')return r.deal_type==='sale_offer';
    if(f==='active')return r.status!=='removed';
    if(f==='removed')return r.status==='removed';
    return true;
  }
  return (r.Status||'جديد')===f;
}

function buildFilterChips(sheet,baseRows){
  if(sheet==='Listings'){
    return [
      ['all',t('الكل','All')],
      ['active',t('نشطة','Active')],
      ['rent',t('للإيجار','For rent')],
      ['sale',t('للبيع','For sale')],
      ['removed',t('مؤرشفة','Archived')]
    ].map(([k,l])=>[k,l,baseRows.filter(r=>matchFilter(sheet,r,k)).length]);
  }
  const statuses=tab===3
    ?['جديد','تم التواصل','معاينة','تم الاتفاق','منقولة','محذوف']
    :['جديد','تم التواصل','معاينة','تم الاتفاق','محذوف'];
  return [
    ['all',t('الكل','All'),baseRows.length],
    ...statuses.map(st=>[st,opt(st),baseRows.filter(r=>matchFilter(sheet,r,st)).length])
  ];
}

function summaryText(sheet,r){
  if(sheet==='Listings'){
    return [
      opt(String(r.deal_type||'')),
      [r.property_type,r.area||r.city].filter(Boolean).join(' - '),
      r.price?`${money(r.price)} ${r.currency||''}`.trim():'',
      r.size_sqm?`${r.size_sqm} م²`:'',
      r.bedrooms?`${r.bedrooms} غرف`:'',
      r.features||'',
      r.contact_phone?`تواصل: ${r.contact_phone}`:''
    ].filter(Boolean).join(' | ');
  }
  if(sheet==='Tenant_Requests'){
    return [
      t('طلب مستأجر','Tenant inquiry'),
      r.Name,r.Unit,
      r.Budget?`${t('الميزانية','Budget')}: ${money(r.Budget)}`:'',
      r.Requirements,
      r.Preferred_Time?`${t('الميعاد','Time')}: ${r.Preferred_Time}`:'',
      r.wa_id
    ].filter(Boolean).join(' | ');
  }
  return [
    t('وحدة مالك','Owner unit'),
    r.Owner_Name,r.Project,r.Property_Type,
    r.Area?`${r.Area} م²`:'',
    r.Rooms?`${r.Rooms} غرف`:'',
    r.Price?money(r.Price):'',
    r.Condition,r.Location_Link,r.wa_id
  ].filter(Boolean).join(' | ');
}

function exportCsv(){
  if(!shown.length){toast(t('مفيش سجلات للتصدير','No records to export'),'err');return}
  const sheet=T[tab][2];
  const cols=F[sheet];
  const safeCell=v=>{
    let s=String(v??'').replace(/\r?\n/g,' ');
    if(/^[=+\-@\t\r]/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  };
  const header=cols.map(k=>safeCell(lbl(k))).join(',');
  const lines=shown.map(r=>cols.map(k=>safeCell(r[k])).join(','));
  const csv='\uFEFF'+[header,...lines].join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=`${T[tab][0]}-${dayKey(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast(t('تم تصدير ملف CSV','CSV exported'),'ok');
}

function renderList(){
  const sheet=T[tab][2];
  const baseRows=T[tab][3](D);
  const chips=buildFilterChips(sheet,baseRows);
  if(!chips.some(c=>c[0]===statusFilter))statusFilter='all';

  $('chips-bar').innerHTML=chips.map(([k,l,c])=>
    `<button type="button" class="fchip${statusFilter===k?' on':''}" data-filter="${esc(k)}">${esc(l)} <span>(${c})</span></button>`
  ).join('');

  const q=$('q').value.trim().toLowerCase();
  $('q-clear').hidden=!q;

  const filtered=baseRows
    .filter(r=>matchFilter(sheet,r,statusFilter))
    .filter(r=>!q||Object.values(r).join(' ').toLowerCase().includes(q));

  const sorted=filtered.slice();
  if(sortBy==='oldest')sorted.sort((a,b)=>rowTimestamp(sheet,a)-rowTimestamp(sheet,b));
  else if(sortBy==='price-desc')sorted.sort((a,b)=>rowPrice(sheet,b)-rowPrice(sheet,a));
  else if(sortBy==='price-asc')sorted.sort((a,b)=>(rowPrice(sheet,a)||Infinity)-(rowPrice(sheet,b)||Infinity));
  else if(sortBy==='size-desc')sorted.sort((a,b)=>rowSize(sheet,b)-rowSize(sheet,a));
  else sorted.reverse();

  shown=sorted.slice(0,120);

  $('list').className=view==='table'?'table-view':'grid-view';

  if(!shown.length){
    $('list').innerHTML=`<div class="empty-state"><strong>${t('مفيش سجلات مطابقة','No matching records')}</strong><span>${t('جرّب تغيّر البحث أو الفلتر، أو أضف وحدة جديدة.','Try adjusting your search or filter, or add a new unit.')}</span></div>`;
    $('list-foot').textContent='';
    return;
  }

  if(view==='table'){
    const isList=sheet==='Listings';
    const headers=isList
      ?[t('النوع','Type'),t('الوحدة / المنطقة','Property / Area'),t('السعر','Price'),t('المواصفات','Specs'),t('التواصل','Contact'),t('الحالة','Status'),t('إجراءات','Actions')]
      :[t('الحالة','Status'),sheet==='Tenant_Requests'?t('العميل / الوحدة','Tenant / Unit'):t('المالك / المشروع','Owner / Project'),sheet==='Tenant_Requests'?t('الميزانية','Budget'):t('السعر','Price'),t('التفاصيل','Details'),t('التواصل','Contact'),t('إجراءات','Actions')];

    const bodyRows=shown.map((r,i)=>{
      const gone=isList?r.status==='removed':r.Status==='محذوف';
      const phone=isList?r.contact_phone:r.wa_id;
      const wa=waLink(phone);
      const stVal=String(r.Status||'جديد');
      const stOpts=stVal&&!O.Status.includes(stVal)?[stVal,...O.Status]:O.Status;
      const statusCtrl=isList
        ?`<span class="tag${gone?' muted':r.deal_type==='sale_offer'?' sale':''}">${esc(opt(String(r.status||'new')))}</span>`
        :`<select class="inline-status" data-qstatus="${i}" aria-label="${lbl('Status')}">${stOpts.map(x=>`<option value="${esc(x)}"${x===stVal?' selected':''}>${esc(opt(x))}</option>`).join('')}</select>`;

      const title=isList
        ?[r.property_type,r.area||r.city].filter(Boolean).join(t('، ',', '))
        :[sheet==='Tenant_Requests'?r.Name:r.Owner_Name,sheet==='Tenant_Requests'?r.Unit:r.Project].filter(Boolean).join(t('، ',', '));
      const priceVal=isList?r.price:(sheet==='Tenant_Requests'?r.Budget:r.Price);
      const priceStr=priceVal?[money(priceVal),isList&&r.currency].filter(Boolean).join(' '):'—';
      const priceSub=isList?[r.price_period,r.price_unit].filter(x=>x&&x!=='unknown'&&x!=='total').map(x=>opt(String(x))).join(' '):'';
      const specs=isList
        ?[r.size_sqm&&r.size_sqm+t(' م²',' m²'),r.bedrooms&&r.bedrooms+t(' غرف',' rm')].filter(Boolean).join(' • ')||'—'
        :F[sheet].slice(2).filter(k=>!['Budget','Price','Status'].includes(k)&&r[k]).slice(0,2).map(k=>r[k]).join(' • ')||'—';
      const contact=isList?[r.contact_name,phone].filter(Boolean).join(' — ')||'—':[phone,r.Timestamp?fmtDate(new Date(r.Timestamp),{day:'numeric',month:'numeric'}):''].filter(Boolean).join(' • ')||'—';

      return `<tr class="${gone?'gone':''}">
        ${isList?`<td><span class="tag${r.deal_type==='sale_offer'?' sale':''}">${esc(opt(String(r.deal_type||'')))}</span></td>`:`<td>${statusCtrl}</td>`}
        <td class="td-title" dir="auto">${esc(title||'—')}</td>
        <td class="td-price">${esc(priceStr)}${priceSub?`<small>${esc(priceSub)}</small>`:''}</td>
        <td dir="auto">${esc(specs)}</td>
        <td dir="auto">${esc(contact)}</td>
        ${isList?`<td>${statusCtrl}</td>`:''}
        <td>
          <div class="td-acts">
            ${wa?`<a class="wa-btn" href="${esc(wa)}" target="_blank" rel="noopener noreferrer" title="WhatsApp">${IC.wa}</a>`:''}
            <button type="button" data-do="copy" data-i="${i}" title="${t('نسخ','Copy')}">${IC.copy}</button>
            ${r.archived?'':`<button type="button" data-do="edit" data-i="${i}">${t('تعديل','Edit')}</button>`}
            <button type="button" data-do="del" data-i="${i}">${gone?t('إرجاع','Restore'):t('أرشفة','Archive')}</button>
            ${sheet==='Owner_Listings'&&r.Status!=='منقولة'?`<button type="button" class="go" data-do="move" data-i="${i}">${t('نقل','Move')}</button>`:''}
          </div>
        </td>
      </tr>`;
    }).join('');

    $('list').innerHTML=`<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table></div>`;
  }else{
    $('list').innerHTML=shown.map((r,i)=>{
      let tag,h,price,note='',chips,metaHtml='',gone,tagCls='',topRight='';
      const isList=sheet==='Listings';
      const phone=isList?r.contact_phone:r.wa_id;
      const wa=waLink(phone);

      if(isList){
        tag=opt(String(r.deal_type||''));
        gone=r.status==='removed';
        tagCls=gone?' muted':r.deal_type==='sale_offer'?' sale':'';
        h=[r.property_type,r.area||r.city].filter(Boolean).join(t('، ',', '));
        price=[money(r.price),r.price&&r.currency].filter(Boolean).join(' ');
        note=[r.price_period,r.price_unit].filter(x=>x&&x!=='unknown'&&x!=='total').map(x=>opt(String(x))).join(' ');
        chips=[r.size_sqm&&r.size_sqm+t(' م²',' m²'),r.bedrooms&&r.bedrooms+t(' غرف',' rooms'),r.furnished,r.features];
        metaHtml=esc([r.contact_name,r.contact_phone,tab===1&&r.raw_text].filter(Boolean).join(' | '));
        if(gone)topRight=`<span class="tag muted">${t('مؤرشف','Archived')}</span>`;
      }else{
        const ten=sheet==='Tenant_Requests';
        const st=String(r.Status||'جديد');
        const stOpts=st&&!O.Status.includes(st)?[st,...O.Status]:O.Status;
        tag=opt(st);
        if(st==='تم الاتفاق'||st==='منقولة')tagCls=' ok';
        else if(st==='معاينة')tagCls=' sale';
        else if(st==='محذوف')tagCls=' muted';
        h=[ten?r.Name:r.Owner_Name,ten?r.Unit:r.Project].filter(Boolean).join(t('، ',', '));
        price=money(ten?r.Budget:r.Price);
        chips=F[sheet].slice(2).filter(k=>!['Budget','Price','Status','Location_Link'].includes(k)).map(k=>r[k]&&lbl(k)+': '+r[k]);
        const loc=safeUrl(r.Location_Link);
        const parts=[r.wa_id,r.Timestamp].filter(Boolean).map(esc);
        if(loc)parts.push(`<a href="${esc(loc)}" target="_blank" rel="noopener noreferrer">${t('عرض اللوكيشن','Open location')}</a>`);
        metaHtml=parts.join(' | ');
        gone=st==='محذوف';
        topRight=`<select class="inline-status" data-qstatus="${i}" aria-label="${lbl('Status')}">${stOpts.map(x=>`<option value="${esc(x)}"${x===st?' selected':''}>${esc(opt(x))}</option>`).join('')}</select>`;
      }

      return `
      <article class="row${gone?' gone':''}">
        <div class="row-top">
          <span class="tag${tagCls}">${esc(tag)}</span>
          ${topRight}
        </div>
        <h3 dir="auto">${esc(h||'—')}</h3>
        ${price?`<div class="price">${esc(price)} <small>${esc(note)}</small></div>`:''}
        <div class="chips">${chips.filter(Boolean).map(c=>`<span dir="auto">${esc(c)}</span>`).join('')}</div>
        <div class="meta" dir="auto">${metaHtml}</div>
        <div class="acts">
          ${wa?`<a class="wa-btn" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${IC.wa}<span>${t('واتساب','WhatsApp')}</span></a>`:''}
          <button type="button" data-do="copy" data-i="${i}" title="${t('نسخ الملخص','Copy summary')}">${IC.copy}</button>
          ${r.archived?'':`<button type="button" data-do="edit" data-i="${i}">${t('تعديل','Edit')}</button>`}
          <button type="button" data-do="del" data-i="${i}">${gone?t('إرجاع','Restore'):t('أرشفة','Archive')}</button>
          ${sheet==='Owner_Listings'&&r.Status!=='منقولة'?`<button type="button" class="go" data-do="move" data-i="${i}">${t('انقل للوحدات','Add to listings')}</button>`:''}
        </div>
      </article>`;
    }).join('');
  }

  $('list-foot').textContent=
    t(`عرض ${shown.length} من أصل ${filtered.length} سجل`,`Showing ${shown.length} of ${filtered.length} records`)+
    (filtered.length>120?t(' (أول 120 نتيجة)',' (first 120)'):'');
}

function draw(){
  const today=dayKey(new Date());
  const isToday=v=>{const d=new Date(v);return !isNaN(d)&&dayKey(d)===today};
  const n=(a,k)=>a.filter(r=>isToday(r[k])).length;

  const active=D.listings.filter(r=>offer(r)&&r.status!=='removed').length;
  const removed=D.listings.filter(r=>r.status==='removed').length;
  const totalRecords=D.listings.length+D.tenants.length+D.owners.length;
  const forRent=D.listings.filter(r=>r.deal_type==='rent_offer'&&r.status!=='removed').length;
  const forSale=D.listings.filter(r=>r.deal_type==='sale_offer'&&r.status!=='removed').length;
  const otherActive=Math.max(0,active-forRent-forSale);
  const newTenants=D.tenants.filter(r=>(r.Status||'جديد')==='جديد').length;
  const botOn=!!(D.bot&&D.bot.Value==='Active');
  const syncText=lastSync?lastSync.toLocaleTimeString(lang==='ar'?'ar-EG':'en-US',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Cairo'}):'--:--';

  $('overview-date').textContent=fmtDate(new Date(),{weekday:'long',day:'numeric',month:'long',year:'numeric'});

  $('head-meta').innerHTML=
    `<span class="pulse ${botOn?'ok':'off'}"></span>`+
    `<span>${t('آخر مزامنة','Synced')} <b>${esc(syncText)}</b></span>`+
    `<span class="sep">•</span>`+
    `<span>${t('السجلات','Records')} <b>${totalRecords}</b></span>`;

  const totalOffers=active+removed;
  const activePct=totalOffers?Math.round(active/totalOffers*100):0;

  $('bento').innerHTML=[
    [n(D.listings,'message_time'),t('إعلانات النهارده','Listings today'),IC.layers,false,`${D.listings.length} ${t('إجمالي الإعلانات','total listings')}`],
    [n(D.tenants,'Timestamp'),t('طلبات النهارده','Inquiries today'),IC.users,false,`${newTenants} ${t('طلب جديد بانتظار رد','new awaiting reply')}`],
    [n(D.owners,'Timestamp'),t('وحدات ملاك النهارده','Owner units today'),IC.key,false,`${D.owners.length} ${t('إجمالي عروض الملاك','total owner units')}`],
    [active,t('وحدات معروضة','Active listings'),IC.home,true,`${forRent} ${t('إيجار','rent')} • ${forSale} ${t('بيع','sale')} • ${activePct}% ${t('نشط','active')}`],
    [totalRecords,t('إجمالي السجلات','Total records'),IC.db,false,`${removed} ${t('مؤرشف','archived')}`]
  ].map(x=>`<div class="kpi${x[3]?' featured':''}"><div class="kpi-top"><span>${x[1]}</span><span class="kpi-ico">${x[2]}</span></div><b>${x[0]}</b><small>${x[4]}</small></div>`).join('');

  $('bot').dataset.on=botOn;
  $('bot').innerHTML=`<span class="pulse ${botOn?'ok':'off'}"></span><span>${botOn?t('رد العملاء شغال','Agent replies on'):t('رد العملاء واقف','Agent replies off')}</span>`;
  const inOn=!!(D.ingest&&D.ingest.Value==='Active');
  $('ingest').dataset.on=inOn;
  $('ingest').innerHTML=`<span class="pulse ${inOn?'ok':'off'}"></span><span>${inOn?t('سحب الجروبات شغال','Group ingest on'):t('سحب الجروبات واقف','Group ingest off')}</span>`;

  $('tabs').innerHTML=T.map((x,i)=>
    `<button type="button" data-tab="${i}" class="${i===tab?'on':''}">
      <span class="tab-main">${x[4]}<span>${t(...x[1])}</span></span>
      <span class="tab-cnt">${x[3](D).length}</span>
    </button>`
  ).join('');

  $('side-foot').innerHTML=`
    <button type="button" class="go side-add" data-do="add">${IC.plus}<span>${t('إضافة وحدة','Add unit')}</span></button>
    <div class="side-mini">
      <div><b>${active}</b>${t('معروض','Active')}</div>
      <div><b>${removed}</b>${t('مؤرشف','Archived')}</div>
    </div>
    <div class="sync-card">
      <div class="sync-top"><span class="pulse ok"></span><span>n8n • Google Sheets</span></div>
      <small>${t('آخر مزامنة: ','Last sync: ')}${esc(syncText)}</small>
      <button type="button" class="auto-btn${autoRefresh?' on':''}" id="auto-toggle">
        <span>${t('تحديث تلقائي (2 د)','Auto-refresh (2m)')}</span>
        <span>${autoRefresh?t('مفعّل','ON'):t('متوقف','OFF')}</span>
      </button>
    </div>`;

  // Activity chart (7 or 14 days)
  const days=Array.from({length:chartDays},(_,i)=>{
    const d=new Date();
    d.setDate(d.getDate()-(chartDays-1-i));
    return d;
  });
  if(sel>=days.length)sel=days.length-1;
  const on=(arr,k,d)=>arr.filter(r=>!isNaN(new Date(r[k]))&&dayKey(r[k])===dayKey(d));
  const sets=[
    [D.listings,'message_time',t('إعلانات','Listings'),'s1',0],
    [D.tenants,'Timestamp',t('طلبات','Tenant inquiries'),'s2',2],
    [D.owners,'Timestamp',t('ملاك','Owner properties'),'s3',3]
  ];
  const counts=days.map(d=>sets.map(s=>on(s[0],s[1],d).length));
  const max=Math.max(4,...counts.flat());
  const W=660,H=226,PadL=30,B=186,Tpad=28,col=(W-PadL)/days.length;
  const bw=chartDays===14?7:13;
  const gap=chartDays===14?2:4;
  const grpW=bw*3+gap*2;

  const grid=[0,.5,1].map(f=>{
    const y=B-f*(B-Tpad);
    return `<line class="grid" x1="${PadL}" x2="${W}" y1="${y}" y2="${y}"/><text class="axis" x="12" y="${y+4}" text-anchor="middle">${Math.round(f*max)}</text>`;
  }).join('');

  const bars=days.map((d,i)=>{
    const x=PadL+i*col,sum=counts[i].reduce((p,c)=>p+c,0);
    const maxDay=Math.max(0,...counts[i]);
    const rects=counts[i].map((v,k)=>{
      const h=v?Math.max(5,v/max*(B-Tpad)):0;
      const rx=x+(col-grpW)/2+k*(bw+gap);
      return `<rect class="${sets[k][3]}" x="${rx.toFixed(1)}" y="${(B-h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3"/>`;
    }).join('');
    const topLabel=sum?`<text class="day-sum" x="${(x+col/2).toFixed(1)}" y="${(B-(maxDay/max*(B-Tpad))-7).toFixed(1)}" text-anchor="middle">${sum}</text>`:'';
    const showWeekday=chartDays===7||i%2===0||i===days.length-1;
    return `<g class="day${i===sel?' on':''}" data-day="${i}" tabindex="0" role="button" aria-label="${fmtDate(d,{weekday:'long',day:'numeric',month:'long'})}: ${sum}">
      <rect class="hit" x="${(x+2).toFixed(1)}" y="8" width="${(col-4).toFixed(1)}" height="${H-12}" rx="10"/>
      ${rects}${topLabel}
      ${showWeekday?`<text class="axis" x="${(x+col/2).toFixed(1)}" y="${B+18}" text-anchor="middle">${fmtDate(d,{weekday:'short'})}</text>`:''}
      <text class="axis" x="${(x+col/2).toFixed(1)}" y="${B+32}" text-anchor="middle">${fmtDate(d,{day:'numeric',month:'numeric'})}</text>
    </g>`;
  }).join('');

  const found=sets.map(s=>on(s[0],s[1],days[sel]));
  const detailItems=found.flatMap((a,k)=>a.map(r=>({
    cls:sets[k][3],
    targetTab:sets[k][4],
    text:sets[k][2]+': '+([r.property_type||r.Name||r.Owner_Name,r.area||r.Unit||r.Project].filter(Boolean).join(' - ')||'-')
  })));

  const detail=`<div class="detail" aria-live="polite">
    <div class="detail-head">
      <strong>${fmtDate(days[sel],{weekday:'long',day:'numeric',month:'long'})}</strong>
      <span>${detailItems.length} ${t('سجل','records')}</span>
    </div>
    <div class="nums">${sets.map((s,k)=>`<div class="${s[3]}"><b>${found[k].length}</b>${s[2]}</div>`).join('')}</div>
    ${detailItems.length
      ?`<ul class="detail-list">${detailItems.slice(0,4).map(x=>`<li data-jump="${x.targetTab}"><i class="legend-dot ${x.cls}"></i><span class="dl-text" dir="auto">${esc(x.text)}</span><span class="dl-act">${t('عرض','View')}</span></li>`).join('')}</ul>${detailItems.length>4?`<small class="meta">+${detailItems.length-4}</small>`:''}`
      :`<small class="detail-empty">${t('مفيش بيانات متسجلة في اليوم ده','No records logged on this day')}</small>`}
  </div>`;

  // Multi-segment SVG Donut
  const R=46,C=2*Math.PI*R;
  let offset=0;
  const segs=[[forRent,'seg-rent'],[forSale,'seg-sale'],[otherActive,'seg-other']].map(([val,cls])=>{
    if(!val||!totalOffers)return '';
    const len=(val/totalOffers)*C;
    const out=`<circle class="donut-seg ${cls}" cx="60" cy="60" r="${R}" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"/>`;
    offset+=len;
    return out;
  }).join('');

  // Rent vs Sale stacked bar
  const activeSum=Math.max(1,forRent+forSale);
  const rentW=forRent?Math.round(forRent/activeSum*200):0;
  const saleW=forSale?200-rentW:0;
  const rentPct=active?Math.round(forRent/activeSum*100):0;
  const salePct=active?Math.round(forSale/activeSum*100):0;

  // Pipeline counts
  const pipeAll=[...D.tenants,...D.owners];
  const stCount=name=>pipeAll.filter(r=>(r.Status||'جديد')===name).length;

  // Top Areas from active listings
  const areaMap=new Map();
  D.listings.filter(r=>offer(r)&&r.status!=='removed').forEach(r=>{
    const a=String(r.area||r.city||'').trim();
    if(a)areaMap.set(a,(areaMap.get(a)||0)+1);
  });
  const topAreas=[...areaMap.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3);
  const areaMax=topAreas.length?topAreas[0][1]:1;

  // Latest 3 items
  const recent=[
    ...D.listings.map(r=>({ts:r.message_time,cls:'s1',tabIdx:0,title:[r.property_type||t('وحدة','Listing'),r.area||r.city].filter(Boolean).join(' • '),sub:opt(String(r.deal_type||''))})),
    ...D.tenants.map(r=>({ts:r.Timestamp,cls:'s2',tabIdx:2,title:[r.Name||t('عميل','Tenant'),r.Unit].filter(Boolean).join(' • '),sub:opt(String(r.Status||'جديد'))})),
    ...D.owners.map(r=>({ts:r.Timestamp,cls:'s3',tabIdx:3,title:[r.Owner_Name||t('مالك','Owner'),r.Project||r.Property_Type].filter(Boolean).join(' • '),sub:opt(String(r.Status||'جديد'))}))
  ].filter(x=>x.ts&&!isNaN(new Date(x.ts)))
   .sort((a,b)=>new Date(b.ts)-new Date(a.ts))
   .slice(0,3);

  $('charts').innerHTML=`
  <div class="chart-card">
    <div class="chart-head">
      <strong>${t('حركة الإعلانات والطلبات','Listing & inquiry activity')}</strong>
      <div class="range-seg">
        <button type="button" data-days="7" class="${chartDays===7?'on':''}">${t('7 أيام','7 days')}</button>
        <button type="button" data-days="14" class="${chartDays===14?'on':''}">${t('14 يوم','14 days')}</button>
      </div>
    </div>
    <svg class="plot" viewBox="0 0 ${W} ${H}">${grid}${bars}</svg>
    ${detail}
    <div class="chart-legend">${sets.map(x=>`<span><i class="legend-dot ${x[3]}"></i>${x[2]}</span>`).join('')}</div>
  </div>

  <div class="chart-card">
    <div class="chart-head">
      <strong>${t('حالة الوحدات','Listing status')}</strong>
      <span>${t('حسب السجلات الحالية','Current data')}</span>
    </div>

    ${totalOffers?`
    <div class="donut-wrap">
      <div class="donut-svg-wrap">
        <svg class="donut-svg" viewBox="0 0 120 120">
          <g transform="rotate(-90 60 60)">
            <circle class="donut-track" cx="60" cy="60" r="${R}"/>
            ${segs}
          </g>
        </svg>
        <div class="donut-center">${activePct}%<small>${t('نشطة','Active')}</small></div>
      </div>
      <div class="donut-legend">
        <div><span><i class="legend-dot s1"></i>${t('للبيع','For sale')}</span><b>${forSale}</b></div>
        <div><span><i class="legend-dot s2"></i>${t('للإيجار','For rent')}</span><b>${forRent}</b></div>
        <div><span><i class="legend-dot s-muted"></i>${t('مؤرشفة','Archived')}</span><b>${removed}</b></div>
        <div><span>${t('إجمالي المعروض','Total active')}</span><b>${active}</b></div>
      </div>
    </div>

    <div class="card-sec">
      <div class="sec-head">
        ${t('توزيع الإعلانات النشطة','Active mix')}
        <span>${forRent+forSale} ${t('وحدة','units')}</span>
      </div>
      <svg class="split-svg" viewBox="0 0 200 10" preserveAspectRatio="none">
        ${rentW?`<rect class="s2" x="0" y="0" width="${rentW}" height="10"/>`:''}
        ${saleW?`<rect class="s1" x="${rentW}" y="0" width="${saleW}" height="10"/>`:''}
      </svg>
      <div class="split-meta">
        <span>${t('إيجار','Rent')} <b>${rentPct}%</b></span>
        <span>${t('بيع','Sale')} <b>${salePct}%</b></span>
      </div>
    </div>
    `:`<div class="chart-empty">${t('لا توجد وحدات لعرض توزيعها','No listings to show yet')}</div>`}

    <div class="card-sec">
      <div class="sec-head">
        ${t('متابعة الطلبات والملاك','Follow-up pipeline')}
        <span>${t('اضغط للتصفية','Click to filter')}</span>
      </div>
      <div class="pipe-grid">
        <button type="button" class="pipe-item" data-pipe="جديد"><span>${t('جديد','New')}</span><b>${stCount('جديد')}</b></button>
        <button type="button" class="pipe-item" data-pipe="تم التواصل"><span>${t('تم التواصل','Contacted')}</span><b>${stCount('تم التواصل')}</b></button>
        <button type="button" class="pipe-item" data-pipe="معاينة"><span>${t('معاينة','Viewing')}</span><b>${stCount('معاينة')}</b></button>
        <button type="button" class="pipe-item win" data-pipe="تم الاتفاق"><span>${t('تم الاتفاق','Agreed')}</span><b>${stCount('تم الاتفاق')}</b></button>
      </div>
    </div>

    ${topAreas.length?`
    <div class="card-sec">
      <div class="sec-head">
        ${t('أكثر المناطق','Top areas')}
        <span>${t('وحدات نشطة','Active units')}</span>
      </div>
      <div class="area-list">
        ${topAreas.map(([name,cnt])=>`<div class="area-row">
          <div class="area-top"><span dir="auto">${esc(name)}</span><b>${cnt}</b></div>
          <svg class="area-bar" viewBox="0 0 100 6" preserveAspectRatio="none"><rect class="s1" x="0" y="0" width="${Math.max(8,Math.round(cnt/areaMax*100))}" height="6" rx="3"/></svg>
        </div>`).join('')}
      </div>
    </div>`:''}

    ${recent.length?`
    <div class="card-sec">
      <div class="sec-head">
        ${t('أحدث النشاط','Latest activity')}
        <span>${t('آخر الإضافات','Most recent')}</span>
      </div>
      <ul class="recent-list">
        ${recent.map(r=>`<li data-jump="${r.tabIdx}">
          <span class="recent-dot ${r.cls}"></span>
          <div class="recent-body">
            <strong dir="auto">${esc(r.title)}</strong>
            <small>${esc(r.sub)}</small>
          </div>
          <span class="recent-time">${esc(fmtDate(new Date(r.ts),{day:'numeric',month:'numeric'}))}</span>
        </li>`).join('')}
      </ul>
    </div>`:''}
  </div>`;

  $('add').innerHTML=tab===0?`<button type="button" class="go" data-do="add">${IC.plus}<span>${t('إضافة وحدة','Add unit')}</span></button>`:'';
  renderList();
}

function form(title,sheet,val,done){
  $('dlg-title').textContent=title;
  $('fields').innerHTML=F[sheet].map(k=>{
    const v=String(val[k]??'');
    if(O[k]){
      const o=v&&!O[k].includes(v)?[v,...O[k]]:O[k];
      return `<label>${lbl(k)}<select name="${k}">${o.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(opt(x))}</option>`).join('')}</select></label>`;
    }
    return `<label>${lbl(k)}<input name="${k}" value="${esc(v)}"></label>`;
  }).join('');
  $('dlg').returnValue='';
  $('dlg').onclose=()=>{
    if($('dlg').returnValue==='save')
      done(Object.fromEntries(new FormData($('f'))));
  };
  $('dlg').showModal();
}

const upd=(sheet,r,data)=>({action:'update',sheet,row:r.row_number,orig:r,data});

$('charts').addEventListener('click',e=>{
  const dBtn=e.target.closest('[data-days]');
  if(dBtn){chartDays=+dBtn.dataset.days;pref('re-days',chartDays);sel=chartDays-1;draw();return}
  const pipe=e.target.closest('[data-pipe]');
  if(pipe){
    const st=pipe.dataset.pipe;
    const inTen=D.tenants.some(r=>(r.Status||'جديد')===st);
    const inOwn=D.owners.some(r=>(r.Status||'جديد')===st);
    tab=!inTen&&inOwn?3:2;
    statusFilter=st;
    draw();
    $('work-head').scrollIntoView({behavior:'smooth'});
    return;
  }
  const jump=e.target.closest('[data-jump]');
  if(jump){tab=+jump.dataset.jump;statusFilter='all';draw();$('work-head').scrollIntoView({behavior:'smooth'});return}
  const g=e.target.closest('[data-day]');
  if(g){
    sel=+g.dataset.day;
    draw();
    const target=$('charts').querySelector(`[data-day="${sel}"]`);
    if(target)target.focus({preventScroll:true});
  }
});
$('charts').onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){
    const g=e.target.closest('[data-day]');
    if(g){e.preventDefault();sel=+g.dataset.day;draw();const t2=$('charts').querySelector(`[data-day="${sel}"]`);if(t2)t2.focus({preventScroll:true})}
  }
};

document.addEventListener('change',e=>{
  const s=e.target.closest('[data-qstatus]');
  if(!s||!D)return;
  const r=shown[+s.dataset.qstatus];
  const sheet=T[tab][2];
  if(!r||s.value===String(r.Status||'جديد'))return;
  run(upd(sheet,r,{Status:s.value}),false,t(`تم تغيير الحالة إلى ${opt(s.value)}`,`Status updated to ${opt(s.value)}`));
});

document.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b)return;

  if(b.id==='dlg-x'){$('dlg').close('x');return}
  if(b.id==='pw-toggle'){
    $('key').type=$('key').type==='password'?'text':'password';
    $('pw-toggle').innerHTML=$('key').type==='password'?IC.eye:IC.eyeOff;
    return;
  }
  if(b.id==='q-clear'){$('q').value='';renderList();$('q').focus();return}
  if(b.id==='view-grid'||b.id==='view-table'){
    view=b.id==='view-table'?'table':'grid';
    pref('re-view',view);
    $('view-grid').classList.toggle('on',view==='grid');
    $('view-table').classList.toggle('on',view==='table');
    if(D)renderList();
    return;
  }
  if(b.id==='export'){exportCsv();return}
  if(b.id==='auto-toggle'){
    autoRefresh=!autoRefresh;
    autoRefresh?startAuto():stopAuto();
    toast(autoRefresh?t('تم تفعيل التحديث التلقائي كل دقيقتين','Auto-refresh enabled (every 2m)'):t('تم إيقاف التحديث التلقائي','Auto-refresh paused'),'ok');
    if(D)draw();
    return;
  }

  if(!D)return;
  if(b.dataset.tab){tab=+b.dataset.tab;statusFilter='all';draw();return}
  if(b.dataset.filter){statusFilter=b.dataset.filter;renderList();return}

  const sheet=T[tab][2];
  const r=shown[+b.dataset.i];
  const act=b.dataset.do;

  if(act==='add')
    form(t('إضافة وحدة جديدة','Add new unit'),'Listings',{deal_type:'rent_offer',price_period:'monthly',price_unit:'total',status:'new'},data=>run({action:'add',sheet:'Listings',data},false,t('تمت إضافة الوحدة وحفظها','Unit added & saved')));

  if(act==='edit'&&r)
    form(t('تعديل السجل','Edit record'),sheet,r,data=>{
      const changed={};
      for(const k in data)if(data[k]!==String(r[k]??''))changed[k]=data[k];
      if(Object.keys(changed).length)run(upd(sheet,r,changed),false,t('تم حفظ التعديلات','Changes saved'));
      else toast(t('مفيش تعديلات جديدة','No changes detected'),'ok');
    });

  if(act==='copy'&&r){
    try{
      await navigator.clipboard.writeText(summaryText(sheet,r));
      toast(t('تم نسخ الملخص','Summary copied'),'ok');
    }catch(err){
      toast(t('تعذر النسخ، انسخ يدوياً','Could not copy automatically'),'err');
    }
  }

  if(act==='del'&&r){
    const k=sheet==='Listings'?'status':'Status';
    const on=sheet==='Listings'?'removed':'محذوف';
    const off=sheet==='Listings'?'new':'جديد';
    const restore=r[k]===on;
    const listing=sheet==='Listings';
    const ok=await askConfirm(
      restore?t('إرجاع السجل','Restore record'):t('أرشفة السجل','Archive record'),
      restore?t('هيرجع السجل يظهر ضمن القائمة النشطة في الشيت.','This will restore the record to active listings in the sheet.'):listing?t('الوحدة هتتشال من شيت Listings وتتنقل لشيت Archived.','This moves the unit from the Listings sheet to the Archived sheet.'):t('هيتنقل السجل إلى الأرشيف ومش هيتمسح من الشيت.','This will mark the record as archived without deleting it from the sheet.'),
      restore?t('إرجاع','Restore'):t('أرشفة','Archive')
    );
    // Listings move between sheets. Rows archived the old way are still in Listings and only change status.
    let req=upd(sheet,r,{[k]:restore?off:on});
    if(listing&&r.archived)req={action:'restore',sheet:'Archived',row:r.row_number,orig:r};
    else if(listing&&!restore)req={action:'archive',sheet:'Listings',row:r.row_number,orig:r};
    if(ok)run(req,false,restore?t('تم إرجاع السجل','Record restored'):t('تمت أرشفة السجل','Record archived'));
  }

  if(act==='move'&&r)
    form(t('نقل الوحدة إلى المعروض','Add owner unit to listings'),'Listings',{
      deal_type:'rent_offer',
      price_period:'monthly',
      price_unit:'total',
      status:'new',
      property_type:r.Property_Type,
      area:r.Project,
      price:r.Price,
      size_sqm:r.Area,
      bedrooms:r.Rooms,
      features:[r.Condition,r.Floor&&'الدور '+r.Floor,r.Location_Link].filter(Boolean).join('، '),
      contact_name:r.Owner_Name,
      contact_phone:r.wa_id
    },async data=>{
      if(busy)return;
      busy=true;
      $('reload').classList.add('spinning');
      try{
        await api({action:'add',sheet:'Listings',data});
      }catch(err){
        busy=false;
        $('reload').classList.remove('spinning');
        $('msg').textContent=err.message;
        toast(err.message,'err');
        return;
      }
      busy=false;
      await run(upd(sheet,r,{Status:'منقولة'}),false,t('تم نقل الوحدة إلى القائمة المعروضة','Owner unit moved to listings'));
    });

  const sw={
    bot:{row:D&&D.bot,name:t('رد العملاء','agent replies')},
    ingest:{row:D&&D.ingest,name:t('سحب الجروبات','group ingest')}
  }[b.id];
  if(sw&&sw.row){
    const next=sw.row.Value==='Active'?'Paused':'Active';
    const on=next==='Active';
    const label=(on?t('تشغيل ','Start '):t('إيقاف ','Pause '))+sw.name;
    const note=b.id==='ingest'&&!on?t('رسائل الجروبات اللي هتوصل وهو واقف مش هتتسجل.','Group messages received while paused will not be saved.'):'';
    const ok=await askConfirm(label,note||t('متأكد؟','Are you sure?'),label);
    if(ok)run(upd('Settings',sw.row,{Value:next}),false,(on?t('تم تشغيل ','Started '):t('تم إيقاف ','Paused '))+sw.name);
  }

  if(b.id==='reload')run();
  if(b.id==='out')logout();
});

$('lang').onclick=()=>{lang=t('en','ar');pref('re-lang',lang);shell();if(D)draw()};
$('sort').onchange=()=>{sortBy=$('sort').value;if(D)renderList()};
$('q').oninput=()=>{if(D)renderList()};

addEventListener('keydown',e=>{
  if(!D||$('dlg').open||$('confirm-dlg').open)return;
  const tag=(e.target&&e.target.tagName)||'';
  if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')return;
  if(e.key==='/'){e.preventDefault();$('q').focus()}
  if((e.key==='r'||e.key==='R')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();run()}
});

const setTheme=v=>{
  document.documentElement.dataset.theme=v;
  pref('re-theme',v);
  paintThemeIcon();
};
setTheme(pref('re-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');

// GitHub Pages cannot send frame-ancestors, so refuse to run inside another site's frame.
if(top!==self){document.body.textContent='';throw Error('framed')}
shell();
if(locked())showLock();
$('login').onsubmit=e=>{
  e.preventDefault();
  accessKey=$('key').value;
  $('key').value='';
  run();
};
if(accessKey=get()||'')run();
