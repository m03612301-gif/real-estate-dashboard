'use strict';
if(top!==self){document.documentElement.textContent='';throw Error('framed')}

const API_URL='https://itzzzmaro.app.n8n.cloud/webhook/real-estate-dashboard';
const IDLE_MS=30*60*1000;
const $=id=>document.getElementById(id);
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};

let lang=pref('re-lang')||'ar';

const t=(a,e)=>lang==='ar'?a:e;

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

const lbl=k=>lang==='ar'? (L[k]||k):(EN_LABEL[k]||k.replace(/_/g,' '));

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

const opt=x=>lang==='ar'? (AR[x]||x):(EN[x]||x.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()));

function shell(){
document.documentElement.lang=lang;
document.documentElement.dir=t('rtl','ltr');

$('title').textContent=document.title=t('لوحة العقارات','Property Desk');
$('lang').textContent=t('English','عربي');
$('q').placeholder=t('ابحث في السجلات','Search listings and inquiries…');
$('reload').textContent=t('تحديث','Refresh data');
$('out').textContent=t('خروج','Sign out');

document.querySelectorAll('[data-t]').forEach(n=>
n.textContent=n.dataset.t.split('|')[lang==='ar'?0:1]
);
}

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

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
['units',['الوحدات','Listings'],'Listings',d=>d.listings.filter(offer)],
['groups',['إعلانات الجروبات','Group listings'],'Listings',d=>d.listings.filter(r=>r.source_group!=='manager')],
['tenants',['طلبات المستأجرين','Tenant inquiries'],'Tenant_Requests',d=>d.tenants],
['owners',['وحدات الملاك','Owner properties'],'Owner_Listings',d=>d.owners]
];

let D,tab=0,accessKey='',shown=[];

const get=()=>{
try{return sessionStorage.getItem('re-key')}
catch(e){return null}
};

const save=v=>{
try{
v?sessionStorage.setItem('re-key',v):sessionStorage.removeItem('re-key')
}catch(e){}
};

try{localStorage.removeItem('re-dash')}catch(e){}

function logout(){
save(null);
location.reload();
}

let idle;

function touch(){
clearTimeout(idle);
if(D)idle=setTimeout(logout,IDLE_MS);
}

['pointerdown','keydown','scroll'].forEach(n=>
addEventListener(n,touch,{passive:true})
);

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
throw Error(t('كلمة المرور غير صحيحة','That access key is not correct.'));

const j=await r.json().catch(()=>null);

if(!r.ok||!j)
throw Error(j&&j.message||t(
'السيرفر مردش، راجع سجل التنفيذ في n8n',
'The server did not respond. Check the n8n execution log.'
));

return j;
}

let busy=false;

async function run(body){
if(busy)return;

busy=true;
$('msg').textContent=t('جاري التنفيذ...','Loading your workspace…');

try{
if(body)await api(body);

D=await api({action:'load'});
save(accessKey);
touch();

$('login').hidden=true;
['app','reload','out','bot'].forEach(i=>$(i).hidden=false);
$('msg').textContent='';

draw();

}catch(e){
$('msg').textContent=
e.name==='TimeoutError'||e.name==='TypeError'
?t('مفيش اتصال بالسيرفر، جرب تاني','Could not reach the server. Try again.')
:e.message;

if(!D)save(null);
}

busy=false;
}

function draw(){

const today=new Date().toLocaleDateString('en-CA',{
timeZone:'Africa/Cairo'
});

const isToday=v=>{
const d=new Date(v);
return !isNaN(d)&&
d.toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'})===today;
};

const n=(a,k)=>a.filter(r=>isToday(r[k])).length;

const active=D.listings.filter(r=>offer(r)&&r.status!=='removed').length;
const removed=D.listings.filter(r=>r.status==='removed').length;

$('bento').innerHTML=[
[n(D.listings,'message_time'),t('إعلانات النهارده','Listings added today')],
[n(D.tenants,'Timestamp'),t('طلبات النهارده','New inquiries today')],
[n(D.owners,'Timestamp'),t('وحدات ملاك النهارده','Owner submissions today')],
[active,t('وحدات معروضة','Active listings')],
[D.listings.length+D.tenants.length+D.owners.length,t('إجمالي السجلات','Total records')]
].map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('');

$('bot').dataset.on=!!(D.bot&&D.bot.Value==='Active');

$('bot').textContent=D.bot&&D.bot.Value==='Active'
?t('● البوت شغال','● Automation active')
:t('○ البوت واقف','○ Automation paused');

$('tabs').innerHTML=T.map((x,i)=>
`<button data-tab="${i}" class="${i===tab?'on':''}">
${t(...x[1])} <span>(${x[3](D).length})</span>
</button>`
).join('');

const days=Array.from({length:7},(_,i)=>{
const d=new Date();
d.setDate(d.getDate()-(6-i));
return d;
});

const countOn=(arr,key,d)=>arr.filter(r=>{
const x=new Date(r[key]);
return !isNaN(x)&&
x.toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'})===
d.toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
}).length;

const ads=days.map(d=>countOn(D.listings,'message_time',d));

const reqs=days.map(d=>
countOn(D.tenants,'Timestamp',d)+
countOn(D.owners,'Timestamp',d)
);

const max=Math.max(1,...ads,...reqs);
const W=620,H=176,pad=24;

const pts=a=>a.map((v,i)=>
`${pad+i*(W-2*pad)/6},${H-pad-(v/max)*(H-2*pad)}`
).join(' ');

const labels=days.map(d=>
d.toLocaleDateString(lang==='ar'? 'ar-EG':'en-US',{
weekday:'short',
timeZone:'Africa/Cairo'
})
);

const hasTrend=ads.some(Boolean)||reqs.some(Boolean);

const trend=hasTrend?
`<svg class="plot" viewBox="0 0 ${W} ${H}" role="img">
${[0,1,2,3].map(i=>
`<line x1="${pad}" y1="${pad+i*(H-2*pad)/3}"
x2="${W-pad}" y2="${pad+i*(H-2*pad)/3}"
stroke="var(--line)" stroke-dasharray="3 5"/>`
).join('')}

<polyline points="${pts(ads)}" fill="none"
stroke="var(--brand)" stroke-width="3"
stroke-linecap="round" stroke-linejoin="round"/>

<polyline points="${pts(reqs)}" fill="none"
stroke="var(--accent)" stroke-width="3"
stroke-linecap="round" stroke-linejoin="round"/>

${labels.map((v,i)=>
`<text x="${pad+i*(W-2*pad)/6}" y="${H-3}"
text-anchor="middle" font-size="10"
fill="var(--muted)">${v}</text>`
).join('')}
</svg>`
:
`<div class="chart-empty">
${t('هتظهر الحركة هنا لما تبدأ البيانات توصل',
'Activity will appear here once you have listings and inquiries')}
</div>`;

const total=active+removed;
const pct=total?Math.round(active/total*100):0;

const types=[
['rent_offer',t('للإيجار','For rent')],
['sale_offer',t('للبيع','For sale')]
];

const typeRows=types.map(([key,name])=>[
name,
D.listings.filter(r=>r.deal_type===key&&r.status!=='removed').length
]);

$('charts').innerHTML=`
<div class="chart-card">
<div class="chart-head">
<strong>${t('حركة الإعلانات والطلبات','Listing & inquiry activity')}</strong>
<span>${t('آخر 7 أيام','Last 7 days')}</span>
</div>
${trend}
<div class="chart-legend">
<span><i class="legend-dot"></i>${t('الإعلانات','Listings')}</span>
<span><i class="legend-dot alt"></i>${t('الطلبات','Inquiries')}</span>
</div>
</div>

<div class="chart-card">
<div class="chart-head">
<strong>${t('حالة الوحدات','Listing status')}</strong>
<span>${t('حسب السجلات الحالية','Current data')}</span>
</div>

${total?`
<div class="donut-wrap">
<div class="donut" data-pct="${pct}">
<div class="donut-center">
${pct}%
<small>${t('نشطة','Active')}</small>
</div>
</div>

<div class="donut-legend">
<div>${t('وحدات معروضة','Active listings')} <b>${active}</b></div>
<div>${t('مزالة','Archived')} <b>${removed}</b></div>
<div>${t('للإيجار','For rent')} <b>${typeRows[0][1]}</b></div>
<div>${t('للبيع','For sale')} <b>${typeRows[1][1]}</b></div>
</div>
</div>
`:`<div class="chart-empty">
${t('لا توجد وحدات لعرض توزيعها','No listings to show yet')}
</div>`}
</div>`;

document.querySelectorAll('.donut').forEach(n=>
n.style.setProperty('--pct',n.dataset.pct+'%')
);

$('add').innerHTML=tab===0?
`<button class="go" data-do="add">
${t('＋ إضافة وحدة','＋ Add unit')}
</button>`:'';

const sheet=T[tab][2];
const q=$('q').value.trim().toLowerCase();

shown=T[tab][3](D).slice().reverse()
.filter(r=>!q||Object.values(r).join(' ').toLowerCase().includes(q))
.slice(0,100);

const money=v=>{const s=String(v??'').trim(),x=Number(s.replace(/,/g,''));return s&&Number.isFinite(x)?x.toLocaleString('en-US'):s};

$('list').innerHTML=shown.map((r,i)=>{
let tag,h,price,note='',chips,meta='',gone;

if(sheet==='Listings'){
tag=opt(String(r.deal_type||''));
h=[r.property_type,r.area||r.city].filter(Boolean).join(t('، ',', '));
price=[money(r.price),r.price&&r.currency].filter(Boolean).join(' ');
note=[r.price_period,r.price_unit].filter(x=>x&&x!=='unknown'&&x!=='total').map(x=>opt(String(x))).join(' ');
chips=[r.size_sqm&&r.size_sqm+t(' م²',' m²'),r.bedrooms&&r.bedrooms+t(' غرف',' rooms'),r.features];
meta=[r.contact_name,r.contact_phone,tab===1&&r.raw_text].filter(Boolean).join(' | ');
gone=r.status==='removed';
}else{
const ten=sheet==='Tenant_Requests';
tag=opt(String(r.Status||'جديد'));
h=[ten?r.Name:r.Owner_Name,ten?r.Unit:r.Project].filter(Boolean).join(t('، ',', '));
price=money(ten?r.Budget:r.Price);
chips=F[sheet].slice(2).filter(k=>!['Budget','Price','Status'].includes(k)).map(k=>r[k]&&lbl(k)+': '+r[k]);
meta=[r.wa_id,r.Timestamp].filter(Boolean).join(' | ');
gone=r.Status==='محذوف';
}

return`
<article class="row${gone?' gone':''}">
<span class="tag${r.deal_type==='sale_offer'?' sale':''}">${esc(tag)}</span>
<h3 dir="auto">${esc(h)}</h3>
${price?`<div class="price">${esc(price)} <small>${esc(note)}</small></div>`:''}
<div class="chips">${chips.filter(Boolean).map(c=>`<span dir="auto">${esc(c)}</span>`).join('')}</div>
<div class="meta" dir="auto">${esc(meta)}</div>
<div class="acts">
<button data-do="edit" data-i="${i}">${t('تعديل','Edit')}</button>
<button data-do="del" data-i="${i}">${gone?t('إرجاع','Restore'):t('شيل','Archive')}</button>
${sheet==='Owner_Listings'&&r.Status!=='منقولة'?`<button class="go" data-do="move" data-i="${i}">${t('انقل للوحدات المعروضة','Add to listings')}</button>`:''}
</div>
</article>`;
}).join('')||`<p>${t('مفيش بيانات هنا','No records found')}</p>`;
}

function form(sheet,val,done){

$('fields').innerHTML=F[sheet].map(k=>{
const v=String(val[k]??'');

if(O[k]){
const o=v&&!O[k].includes(v)?[v,...O[k]]:O[k];

return`
<label>${lbl(k)}
<select name="${k}">
${o.map(x=>
`<option value="${esc(x)}"${x===v?' selected':''}>
${esc(opt(x))}
</option>`
).join('')}
</select>
</label>`;
}

return`
<label>${lbl(k)}
<input name="${k}" value="${esc(v)}">
</label>`;
}).join('');

$('dlg').returnValue='';

$('dlg').onclose=()=>{
if($('dlg').returnValue==='save')
done(Object.fromEntries(new FormData($('f'))));
};

$('dlg').showModal();
}

const upd=(sheet,r,data)=>({
action:'update',
sheet,
row:r.row_number,
orig:r,
data
});

document.addEventListener('click',async e=>{

const b=e.target.closest('button');
if(!b||!D)return;

if(b.dataset.tab){
tab=+b.dataset.tab;
draw();
return;
}

const sheet=T[tab][2];
const r=shown[b.dataset.i];
const act=b.dataset.do;

if(act==='add')
form('Listings',{
deal_type:'rent_offer',
price_period:'monthly',
price_unit:'total',
status:'new'
},data=>run({
action:'add',
sheet:'Listings',
data
}));

if(act==='edit')
form(sheet,r,data=>{
const changed={};

for(const k in data)
if(data[k]!==String(r[k]??''))changed[k]=data[k];

if(Object.keys(changed).length)
run(upd(sheet,r,changed));
});

if(act==='del'){
const k=sheet==='Listings'?'status':'Status';
const on=sheet==='Listings'?'removed':'محذوف';
const off=sheet==='Listings'?'new':'جديد';

if(confirm(r[k]===on?
t('ترجعها؟','Restore this listing?'):
t('تشيلها؟','Archive this listing?')))
run(upd(sheet,r,{[k]:r[k]===on?off:on}));
}

if(act==='move')
form('Listings',{
deal_type:'rent_offer',
price_period:'monthly',
price_unit:'total',
status:'new',
property_type:r.Property_Type,
area:r.Project,
price:r.Price,
size_sqm:r.Area,
bedrooms:r.Rooms,
features:[
r.Condition,
r.Floor&&'الدور '+r.Floor,
r.Location_Link
].filter(Boolean).join('، '),
contact_name:r.Owner_Name,
contact_phone:r.wa_id
},async data=>{
if(busy)return;

try{
await api({action:'add',sheet:'Listings',data});
await run(upd(sheet,r,{Status:'منقولة'}));
}catch(err){
$('msg').textContent=err.message;
}
});

if(b.id==='bot'&&D.bot&&confirm(t('تغير حالة البوت؟','Change automation status?')))
run(upd('Settings',D.bot,{
Value:D.bot.Value==='Active'?'Paused':'Active'
}));

if(b.id==='reload')run();
if(b.id==='out')logout();

});

$('lang').onclick=()=>{
lang=t('en','ar');
pref('re-lang',lang);
shell();
if(D)draw();
};

const setTheme=v=>{
document.documentElement.dataset.theme=v;
pref('re-theme',v);
};

setTheme(pref('re-theme')||
(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));

$('theme').onclick=()=>{
setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
};

shell();

$('q').oninput=()=>draw();

$('login').onsubmit=e=>{
e.preventDefault();
accessKey=$('key').value;
$('key').value='';
run();
};

if(accessKey=get()||'')run();
