const fs=require('fs');
const products=require('./products.json');
let L=0;
const SITE='https://www.mediihk.com/';
const PRE=['','en-','cn-'];
const HL=['zh-Hant-HK','en','zh-Hans'];
const ORG=['麥廸科技有限公司','MEDii Technology Limited','麦廸科技有限公司'];

function t(tc,en,sc){return [tc,en,sc][L];}
function file(slug,l){return PRE[l]+slug+'.html';}
function href(slug){const i=slug.indexOf('#');return i<0?file(slug,L):file(slug.slice(0,i),L)+slug.slice(i);}
function product(id){return products.find(p=>p.id===id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

const ICONS={
  arrow:'<path d="M7 17 17 7M8 7h9v9"/>',
  right:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  left:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  heart:'<path d="M12 20.5S3.5 15.4 3.5 9.2A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.3c0 6.2-8.5 11.3-8.5 11.3z"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>'
};
function icon(n){return '<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[n]||'')+'</svg>';}

function card(p){
  const key=[p.name,category(p.cat),...p.label,...p.desc].concat(p.specs.map(s=>s[L])).join(' ').toLowerCase();
  return '<article class="card" data-id="'+esc(p.id)+'" data-cat="'+esc(p.cat)+'" data-key="'+esc(key)+'">'
    +'<a href="'+href(p.id)+'"><div class="photo"><img src="assets/'+esc(p.id)+'.webp" alt="'+esc(p.name)+'" loading="lazy" width="600" height="600"></div>'
    +'<h3>'+esc(p.name)+'</h3><p>'+esc(p.label[L])+'</p></a>'
    +'<button class="heart" type="button" data-save="'+esc(p.id)+'" aria-pressed="false" aria-label="'+esc(t('收藏','Save','收藏')+' '+p.name)+'">'+icon('heart')+'</button></article>';
}

const CATS={
  index:['首頁','Home','首页'],
  catalogue:['產品目錄','Catalogue','产品目录'],
  wellbeing:['美容與健康','Wellbeing','美容与健康'],
  beauty:['美容儀器','Beauty Devices','美容仪器'],
  care:['院線護膚','Skincare','院线护肤'],
  health:['健康與衛生','Health & Hygiene','健康与卫生'],
  testing:['材料測試','Materials Testing','材料测试'],
  education:['教育器材','Education','教育器材'],
  about:['關於我們','About','关于我们'],
  saved:['收藏清單','Saved','收藏清单']
};
function category(slug){const c=CATS[slug];return c?c[L]:'';}

const DESCS={
  index:['麥廸科技有限公司於香港供應專業美容儀器、護膚、健康、測試及教學設備。','MEDii Technology Limited supplies professional beauty devices, skincare, health, testing and education equipment in Hong Kong.','麦廸科技有限公司于香港供应专业美容仪器、护肤、健康、测试及教学设备。'],
  catalogue:['瀏覽及搜尋麥廸科技產品型號與技術規格。','Search MEDii products by model, application or specification.','浏览及搜索麦廸科技产品型号与技术规格。'],
  wellbeing:['美容儀器、專業護膚及健康產品一覽。','An overview of beauty devices, professional skincare and health products.','美容仪器、专业护肤及健康产品一览。'],
  beauty:['專業美容院適用的美容儀器系列。','Beauty devices for professional salons and clinics.','专业美容院适用的美容仪器系列。'],
  care:['OxygenCeuticals 專業護膚產品系列。','The OxygenCeuticals professional skincare range.','OxygenCeuticals 专业护肤产品系列。'],
  health:['麥廸科技健康產品系列。','The MEDii range of health products.','麦廸科技健康产品系列。'],
  testing:['實驗室及工業用測試儀器。','Testing instruments for laboratory and industrial use.','实验室及工业用测试仪器。'],
  education:['學校及培訓機構適用的教學設備。','Education equipment for schools and training institutions.','学校及培训机构适用的教学设备。'],
  about:['認識麥廸科技有限公司，並與我們的銷售團隊聯絡。','Learn about MEDii Technology Limited and contact our sales team.','认识麦廸科技有限公司，并与我们的销售团队联络。'],
  saved:['檢視您已收藏的產品，方便查詢。','Review the products you have saved for enquiry.','查看您已收藏的产品，方便查询。']
};

function layout(slug,body){
  const p=product(slug), org=ORG[L];
  const title=p?p.name+' — '+p.label[L]+' | '+org
    :slug==='index'?org+t(' — 專業美容、測試及教學設備',' — Beauty, Testing & Education Equipment',' — 专业美容、测试及教学设备')
    :category(slug)+' | '+org;
  const desc=p?p.desc[L]:DESCS[slug][L];
  const alts=[0,1,2].map(l=>'<link rel="alternate" hreflang="'+HL[l]+'" href="'+SITE+file(slug,l)+'">').join('\n')
    +'\n<link rel="alternate" hreflang="x-default" href="'+SITE+file(slug,0)+'">';
  const ld=[{'@context':'https://schema.org','@type':'Organization',name:'MEDii Technology Limited',alternateName:'麥廸科技有限公司',url:SITE,logo:SITE+'assets/logo.webp',email:'sales@medii.com.hk',telephone:'+852 2722 6181'}];
  if(p)ld.push({'@context':'https://schema.org','@type':'Product',name:p.name,category:category(p.cat),description:p.desc[L],image:SITE+'assets/'+p.id+'.webp',url:SITE+file(slug,L),sameAs:p.url});
  const cur=p?p.cat:slug;
  const link=s=>'<a href="'+href(s)+'"'+(s===cur?' aria-current="page"':'')+'>'+esc(category(s))+'</a>';
  const nav=['catalogue','beauty','care','testing','education','about'].map(link).join('');
  const foot=['catalogue','wellbeing','beauty','care','health','testing','education','about','saved'].map(link).join('');
  const opts=['繁','EN','简'].map((n,l)=>'<option value="'+l+'"'+(l===L?' selected':'')+'>'+n+'</option>').join('');
  return '<!doctype html>\n<html lang="'+HL[L]+'" data-lang="'+L+'" data-page="'+esc(slug)+'">\n<head>\n<meta charset="utf-8">\n'
    +'<meta name="viewport" content="width=device-width,initial-scale=1">\n'
    +'<title>'+esc(title)+'</title>\n<meta name="description" content="'+esc(desc)+'">\n'
    +'<meta name="robots" content="noindex">\n'
    +'<link rel="canonical" href="'+SITE+file(slug,L)+'">\n'+alts+'\n'
    +'<link rel="icon" href="assets/logo.webp">\n<link rel="stylesheet" href="style.css">\n'
    +'<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</script>\n'
    +'<script src="app.js" defer></script>\n</head>\n<body>\n'
    +'<header class="header"><div class="wrap">'
    +'<a class="brand" href="'+href('index')+'" aria-label="'+esc(org)+'"><img src="assets/logo.webp" alt="MEDii" width="44" height="44"></a>'
    +'<nav class="nav" aria-label="'+t('主要導覽','Main','主要导航')+'">'+nav+'</nav>'
    +'<div class="tools">'
    +'<a href="'+href('catalogue#search')+'" aria-label="'+t('搜尋','Search','搜索')+'">'+icon('search')+'</a>'
    +'<a href="'+href('saved')+'" aria-label="'+esc(category('saved'))+'">'+icon('heart')+'<span data-count>0</span></a>'
    +'<select data-language aria-label="'+t('語言','Language','语言')+'">'+opts+'</select>'
    +'<a class="btn" href="'+href('about#contact')+'">'+t('聯絡我們','Contact','联系我们')+'</a>'
    +'<button type="button" data-menu aria-expanded="false" aria-label="'+t('選單','Menu','菜单')+'">'+icon('menu')+'</button>'
    +'</div></div></header>\n'
    +'<main id="main">\n'+body+'\n</main>\n'
    +'<footer class="footer"><div class="wrap">'
    +'<div><img src="assets/logo.webp" alt="" width="44" height="44" loading="lazy"><p><strong>'+esc(org)+'</strong></p>'
    +'<p><a href="mailto:sales@medii.com.hk">sales@medii.com.hk</a><br><a href="tel:+85227226181">+852 2722 6181</a></p></div>'
    +'<nav aria-label="'+t('頁尾導覽','Footer','页脚导航')+'">'+foot+'</nav>'
    +'<p class="copy">© '+new Date().getFullYear()+' '+esc(org)+t('　版權所有','. All rights reserved.','　版权所有')+'</p>'
    +'</div></footer>\n</body>\n</html>\n';
}

// Render loop (home, catalogue, detail, about, saved are hoisted from later modules)
for(L=0;L<3;L++){
  const out=(slug,body)=>fs.writeFileSync(require('path').join(__dirname,file(slug,L)),layout(slug,body));
  out('index',home());
  ['catalogue','wellbeing','beauty','care','health','testing','education'].forEach(s=>out(s,catalogue(s)));
  products.forEach(p=>out(p.id,detail(p)));
  out('about',about());
  out('saved',saved());
}


function home() {
  const slides = [
    { id: 'astro', a: 'AstrodomeFacial', b: 'O₂ PLUS⁺',
      eye: t('OxygenCeuticals　專業美容儀器', 'OxygenCeuticals · Aesthetics', 'OxygenCeuticals　专业美容仪器'),
      sub: t('穹頂式高濃度氧氣面部護理系統', 'Dome oxygen facial system', '穹顶式高浓度氧气面部护理系统'),
      copy: t('結合脈衝光、855 nm 近紅外線及 50% 氧氣噴霧。', 'Pulsed light, 855 nm near infrared and 50% oxygen mist.', '结合脉冲光、855 nm 近红外线及 50% 氧气喷雾。'),
      tech: '855 nm  ·  50% O₂' },
    { id: 'way', a: 'WayBalm', b: 'Shockwave',
      eye: t('非熱能衝擊波', 'Non-thermal Shockwave', '非热能冲击波'),
      sub: t('非熱能衝擊波美容儀器', 'Non-thermal shockwave device', '非热能冲击波美容仪器'),
      copy: t('配備六款可更換的能量治療頭，適用於面部及身體護理。', 'Six interchangeable applicators for face and body care.', '配备六款可更换的能量治疗头，适用于面部及身体护理。'),
      tech: t('非熱能衝擊波', 'Non-thermal shockwave', '非热能冲击波') },
    { id: 'tri', a: 'Plami-Tri', b: 'Cold Plasma',
      eye: t('冷等離子 × 超聲波', 'Cold Plasma × Ultrasound', '冷等离子 × 超声波'),
      sub: t('冷等離子及雙超聲波儀器', 'Cold plasma with dual ultrasound', '冷等离子及双超声波仪器'),
      copy: t('兩支雙頻手柄分別提供 1／3 MHz 及 3／10 MHz。', 'Two ultrasound handpieces with 1/3 MHz and 3/10 MHz settings.', '两支双频手柄分别提供 1／3 MHz 及 3／10 MHz。'),
      tech: t('冷等離子 · 雙超聲波', 'Cold plasma · Dual ultrasound', '冷等离子 · 双超声波') }
  ];
  const svg = d => `<svg class="gate-icon" viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const gates = [
    { slug: 'wellbeing', h: t('美容與健康', 'Beauty & Wellbeing', '美容与健康'),
      s: t('美容儀器 · 護膚產品 · 健康設備', 'Beauty devices · Skincare · Health equipment', '美容仪器 · 护肤产品 · 健康设备'),
      i: svg('<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="8"/><path d="M24 3v8M24 37v8M3 24h8M37 24h8"/>') },
    { slug: 'testing', h: t('建築材料測試', 'Materials Testing', '建筑材料测试'),
      s: t('混凝土抗壓測試 · 土壤含水量測試', 'Concrete compression · Soil moisture', '混凝土抗压测试 · 土壤含水量测试'),
      i: svg('<path d="M6 40h36M12 40V28M20 40V16M28 40V22M36 40V10"/><circle cx="36" cy="7" r="3"/><path d="M6 12h8"/>') },
    { slug: 'education', h: t('教育方案', 'Education Solutions', '教育方案'),
      s: t('充電櫃 · 充電車 · 同步設備', 'Charging cabinets · Trolleys · Sync', '充电柜 · 充电车 · 同步设备'),
      i: svg('<path d="M4 18 24 8l20 10-20 10z"/><path d="M12 23v10c6 5 18 5 24 0V23M44 18v12"/>') }
  ];
  return `
<section class="hero" aria-roledescription="carousel" aria-label="${esc(t('重點產品', 'Featured products', '重点产品'))}">
${slides.map((s, i) => {
    const p = product(s.id);
    const H = i ? 'h2' : 'h1';
    return `<div class="slide${i ? '' : ' is-active'}" data-slide="${i}"${i ? ' inert' : ''}>
  <div class="wrap">
    <div class="hero-copy">
      <p class="eyebrow"><i class="dash"></i>${esc(s.eye)}</p>
      <${H} class="hero-title" lang="en"><span>${s.a}</span> <span class="blue">${s.b}</span></${H}>
      <p class="hero-sub">${esc(s.sub)}</p>
      <p class="hero-text">${esc(s.copy)}</p>
      <p class="hero-actions">
        <a class="btn" href="${href(s.id)}">${esc(t('查看產品', 'View product', '查看产品'))} ${icon('arrow')}</a>
        <a class="textlink" href="${href('catalogue')}">${esc(t('全部產品', 'All products', '全部产品'))}</a>
      </p>
    </div>
    <div class="stage">
      <img src="assets/${s.id}.webp" alt="${esc(p.name)}" width="600" height="1200"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>
      <p class="callout"><i class="dot"></i><i class="line"></i><span>${esc(s.tech)}</span></p>
    </div>
  </div>
</div>`;
  }).join('\n')}
  <div class="wrap controls">
    <button type="button" data-prev aria-label="${esc(t('上一張', 'Previous', '上一张'))}">${icon('left')}</button>
    <button type="button" data-next aria-label="${esc(t('下一張', 'Next', '下一张'))}">${icon('right')}</button>
    <span data-num aria-live="polite">01</span>
    <span class="track"><i></i></span>
    <span>03</span>
  </div>
</section>

<section class="gates">
  <div class="wrap">
${gates.map(g => `    <a class="gate reveal" href="${href(g.slug)}">
      ${g.i}
      <span class="gate-text"><strong>${esc(g.h)}</strong><small>${esc(g.s)}</small></span>
      ${icon('right')}
    </a>`).join('\n')}
  </div>
</section>

<section class="features">
  <div class="wrap">
    <header class="section-head reveal">
      <div>
        <p class="kicker">${esc(t('精選設備', 'Selected Equipment', '精选设备'))}</p>
        <h2>${esc(t('專業院線儀器', 'Professional salon devices', '专业院线仪器'))}</h2>
      </div>
      <p class="shortcuts">
        <a class="textlink" href="${href('beauty')}">${esc(t('美容儀器', 'Beauty devices', '美容仪器'))}</a>
        <a class="textlink" href="${href('care')}">${esc(t('護膚產品', 'Skincare', '护肤产品'))}</a>
      </p>
    </header>
    <div class="grid reveal">
${['way', 'tri', 'deep', 'bella'].map(id => card(product(id))).join('\n')}
    </div>
  </div>
</section>

<section class="exhibitions">
  <div class="wrap">
    <header class="section-head reveal">
      <div>
        <p class="kicker">${esc(t('展覽', 'Exhibitions', '展览'))}</p>
        <h2>${esc(t('展覽現場', 'On the exhibition floor', '展览现场'))}</h2>
      </div>
      <a class="textlink" href="${href('about')}">${esc(t('關於 MEDii', 'About MEDii', '关于 MEDii'))}</a>
    </header>
    <div class="expo">
      <figure class="expo-main reveal">
        <img src="assets/about_2.webp" alt="${esc(t('MEDii 於第 20 屆 Sisters BeautyPro 美容展 2022', 'MEDii at the 20th Sisters BeautyPro Expo 2022', 'MEDii 于第 20 届 Sisters BeautyPro 美容展 2022'))}" loading="lazy">
        <figcaption><b>2022</b> ${esc(t('第 20 屆 Sisters BeautyPro 美容展', '20th Sisters BeautyPro Expo', '第 20 届 Sisters BeautyPro 美容展'))} · MEDii</figcaption>
      </figure>
      <figure class="expo-side reveal">
        <img src="assets/ex2.webp" alt="${esc(t('OxygenCeuticals 示範存檔照片', 'OxygenCeuticals demonstration, archive photo', 'OxygenCeuticals 示范存档照片'))}" loading="lazy">
        <figcaption>${esc(t('OxygenCeuticals 示範 · 存檔照片', 'OxygenCeuticals demonstration · Archive', 'OxygenCeuticals 示范 · 存档照片'))}</figcaption>
      </figure>
    </div>
    <p class="expo-next reveal">
      <span class="kicker">${esc(t('展覽紀錄', 'Exhibition archive', '展览记录'))}</span>
      <span>${esc(t('Cosmoprof Asia · 2026 年 11 月 11–13 日 · 香港會議展覽中心', 'Cosmoprof Asia · 11–13 November 2026 · HKCEC', 'Cosmoprof Asia · 2026 年 11 月 11–13 日 · 香港会议展览中心'))}</span>
      <a class="textlink" href="https://oxygenceuticals.com.hk/pages/world-exhibitions" target="_blank" rel="noopener">${esc(t('展覽日程', 'Exhibition schedule', '展览日程'))} ${icon('arrow')}</a>
    </p>
    ${seminar()}
  </div>
</section>

<section class="partner">
  <div class="wrap reveal">
    <div>
      <p class="kicker">${esc(t('合作品牌', 'Partnership', '合作品牌'))}</p>
      <h2 lang="en">OxygenCeuticals</h2>
    </div>
    <div>
      <p>${esc(t('MEDii 為 OxygenCeuticals 護膚品香港獨家代理。', 'MEDii is the exclusive Hong Kong distributor of OxygenCeuticals skincare.', 'MEDii 为 OxygenCeuticals 护肤品香港独家代理。'))}</p>
      <p class="hero-actions">
        <a class="btn" href="${href('care')}">${esc(t('瀏覽護膚系列', 'Browse skincare', '浏览护肤系列'))} ${icon('arrow')}</a>
        <a class="textlink" href="https://oxygenceuticals.com.hk/" target="_blank" rel="noopener">oxygenceuticals.com.hk ${icon('arrow')}</a>
      </p>
    </div>
  </div>
</section>`;
}


function catalogue(slug){
  const all=['beauty','care','health','testing','education'];
  const cats=slug==='catalogue'?all:slug==='wellbeing'?['beauty','care','health']:[slug];
  const nm=s=>s==='catalogue'?t('全部產品','All products','全部产品'):category(s);
  const G={
    catalogue:['請先按用途選擇類別，再把合適型號加入查詢清單，以便一併索取報價。','Choose a category by intended use first, then save suitable models so that one quote request covers them all.','请先按用途选择类别，再把合适型号加入查询清单，以便一次索取报价。'],
    wellbeing:['請先確定需要的是療程儀器、專業護膚品還是健康設備，再比較各型號的規格。','Decide first whether you need a treatment device, professional skincare or health equipment, then compare specifications.','请先确定需要的是疗程仪器、专业护肤品还是健康设备，再比较各型号的规格。'],
    beauty:['選購儀器時，請按療程項目核對能量技術及探頭配置，並於報價時查詢培訓及保養安排。','When choosing a device, match its energy technology and handpieces to your treatment menu, and ask about training and maintenance in your quote request.','选购仪器时，请按疗程项目核对能量技术及探头配置，并于报价时查询培训及保养安排。'],
    care:['請按膚質及療程後護理步驟挑選產品，並於查詢時註明所需容量及數量。','Select by skin type and post-treatment step, and state the sizes and quantities you need when enquiring.','请按肤质及疗程后护理步骤挑选产品，并于查询时注明所需容量及数量。'],
    health:['請先確認使用對象、場地空間及電源要求，再索取報價。','Confirm the intended users, available space and power requirements before requesting a quote.','请先确认使用对象、场地空间及电源要求，再索取报价。'],
    testing:['請先核對適用的測試標準、量度範圍及校正安排，並於查詢時說明測試物料。','Check the applicable test standard, measuring range and calibration arrangements, and describe the material to be tested in your enquiry.','请先核对适用的测试标准、量度范围及校正安排，并于查询时说明测试物料。'],
    education:['請於查詢時說明裝置數量、螢幕尺寸及同步需求，以便建議合適配置。','State the device count, screen sizes and sync requirements so that a suitable configuration can be proposed.','请于查询时说明设备数量、屏幕尺寸及同步需求，以便建议合适配置。']
  };
  const list=products.filter(p=>cats.includes(p.cat));
  const trail=['catalogue'].concat(all.slice(0,3).includes(slug)?['wellbeing']:[],slug==='catalogue'?[]:[slug]);
  return `<section class="wrap">
<nav class="crumbs"><a href="${href('index')}">${t('主頁','Home','主页')}</a>${trail.map(s=>s===slug?` / <span>${esc(nm(s))}</span>`:` / <a href="${href(s)}">${esc(nm(s))}</a>`).join('')}</nav>
<p class="kicker">${t('產品目錄','Catalogue','产品目录')} · ${list.length}</p>
<h1>${esc(nm(slug))}</h1>
<p class="lead">${t(...G[slug])}</p>
<nav class="filters">${['catalogue','wellbeing'].concat(all).map(s=>`<a href="${href(s)}"${s===slug?' aria-current="page"':''}>${esc(nm(s))}</a>`).join('')}</nav>
<label class="search">${icon('search')}<input id="search" type="search" placeholder="${t('搜尋型號或用途','Search model or use','搜索型号或用途')}" aria-label="${t('搜尋產品','Search products','搜索产品')}"></label>
<div class="grid">${list.map(card).join('')}</div>
<p data-none role="status" hidden>${t('找不到相符的產品，請嘗試其他關鍵字。','No matching products. Please try another keyword.','找不到相符的产品，请尝试其他关键字。')}</p>
</section>`;
}

function detail(p){
  const rel=products.filter(x=>x.cat===p.cat&&x.id!==p.id).slice(0,4);
  return `<section class="wrap">
<nav class="crumbs"><a href="${href('index')}">${t('主頁','Home','主页')}</a> / <a href="${href('catalogue')}">${t('產品目錄','Catalogue','产品目录')}</a> / <a href="${href(p.cat)}">${esc(category(p.cat))}</a> / <span>${esc(p.name)}</span></nav>
<div class="product">
<div class="product-visual"><img src="assets/${esc(p.id)}.webp" alt="${esc(p.name)}"></div>
<div class="product-info">
<p class="kicker">${esc(category(p.cat))}</p>
<h1>${esc(p.name)}</h1>
<p class="lead">${esc(p.label[L])}</p>
<p>${esc(p.desc[L])}</p>
<ul class="specs">${p.specs.map(s=>`<li>${esc(s[L])}</li>`).join('')}</ul>
<p><a class="textlink" href="${esc(p.url)}" target="_blank" rel="noopener">${t('查看產品資料來源','View product source','查看产品资料来源')} ${icon('arrow')}</a></p>
<p class="actions"><a class="btn" href="${href('saved')}?add=${encodeURIComponent(p.id)}">${t('索取報價','Request a quote','索取报价')} ${icon('right')}</a>
<button class="save" type="button" data-save="${esc(p.id)}">${icon('heart')}<span data-save-label>${t('收藏','Save','收藏')}</span></button></p>
</div></div>
${rel.length?`<h2>${t('同類產品','Related products','同类产品')}</h2><div class="grid">${rel.map(card).join('')}</div>`:''}
</section>`;
}

function about(){
  return `<section class="wrap">
<nav class="crumbs"><a href="${href('index')}">${t('主頁','Home','主页')}</a> / <span>${t('關於我們','About','关于我们')}</span></nav>
<p class="kicker">MEDii Technology Limited</p>
<h1>${t('香港專業儀器供應商','Professional equipment from Hong Kong since 2004','香港专业仪器供应商')}</h1>
<p class="lead">${t('MEDii 於 2004 年在香港成立，從日本、韓國、歐洲及美國採購產品，服務香港、內地及澳門的客戶。','Founded in Hong Kong in 2004, MEDii sources products from Japan, Korea, Europe and the USA for customers in Hong Kong, the Mainland and Macau.','MEDii 于 2004 年在香港成立，从日本、韩国、欧洲及美国采购产品，服务香港、内地及澳门的客户。')}</p>
<figure><img src="assets/about_9.webp" alt="${t('MEDii 與韓國製造商於亞太區美容展','MEDii with Korean manufacturers at Cosmoprof Asia','MEDii 与韩国制造商于亚太区美容展')}"><figcaption>${t('MEDii 與韓國製造商攝於亞太區美容展 Cosmoprof Asia。','MEDii with Korean manufacturers at Cosmoprof Asia.','MEDii 与韩国制造商摄于亚太区美容展 Cosmoprof Asia。')}</figcaption></figure>
<h2>${t('項目參與','Project participation','项目参与')}</h2>
<p>${t('麥廸參與過的基建項目包括港珠澳大橋及香港機場第三跑道。','Our infrastructure projects include the Hong Kong-Zhuhai-Macao Bridge and the Hong Kong airport third runway.','麦迪曾参与的基建项目包括港珠澳大桥及香港机场第三跑道。')}</p>
<h2>${t('售後支援','After-sales support','售后支持')}</h2>
<p>${t('MEDii 為所售產品提供售後支援，詳情請於查詢時向銷售團隊確認。','MEDii provides after-sales support for the products it supplies. Please confirm the details with the sales team when you enquire.','MEDii 为所售产品提供售后支持，详情请于查询时向销售团队确认。')}</p>
<div id="contact"><h2>${t('聯絡我們','Contact','联系我们')}</h2>
<p><a class="textlink" href="mailto:sales@medii.com.hk">sales@medii.com.hk</a><br><a class="textlink" href="tel:+85227226181">+852 2722 6181</a></p>
<address>${t('香港尖沙咀東麼地道 75 號南洋中心第一座 5 樓 502 室','Office 502, 5/F, Tower 1, South Seas Centre, 75 Mody Rd, Tsim Sha Tsui East, Hong Kong','香港尖沙咀东么地道 75 号南洋中心第一座 5 楼 502 室')}</address>
<p><a class="btn" href="${href('saved')}">${t('準備報價查詢','Prepare a quote enquiry','准备报价查询')} ${icon('right')}</a></p></div>
</section>`;
}

function seminar(){
  return `<section class="seminar"><div class="wrap">
<p class="kicker">${t('活動回顧 · 2025 年 8 月 25 日','Event recap · 25 August 2025','活动回顾 · 2025 年 8 月 25 日')}</p>
<h2>${t('Lapeau.an 專業護膚研討會 · 香港唯港薈','Lapeau.an skincare seminar at Hotel ICON, Hong Kong','Lapeau.an 专业护肤研讨会 · 香港唯港荟')}</h2>
<p>${t('MEDii 當日主辦研討會，Lapeau.an 創辦人 Dr Kim 介紹 Expert Booster 及 RÉJUVIQUE NMN 護膚系列，並示範 Plami 及 Bellasonic 2X Plus。','MEDii hosted a seminar at which Lapeau.an founder Dr Kim introduced the Expert Booster and RÉJUVIQUE NMN skincare ranges and demonstrated Plami and Bellasonic 2X Plus.','MEDii 当日主办研讨会，Lapeau.an 创办人 Dr Kim 介绍 Expert Booster 及 RÉJUVIQUE NMN 护肤系列，并示范 Plami 及 Bellasonic 2X Plus。')}</p>

<p><a class="textlink" href="${href('bella')}">${t('查看 Bellasonic 產品頁','View the Bellasonic product page','查看 Bellasonic 产品页')} ${icon('right')}</a></p>
</div></section>`;
}

function saved(){
  return `<section class="wrap">
<nav class="crumbs"><a href="${href('index')}">${t('主頁','Home','主页')}</a> / <span>${t('查詢清單','Saved items','查询清单')}</span></nav>
<h1>${t('查詢清單及報價','Saved items and quote','查询清单及报价')}</h1>
<div class="saved-list">${products.map(p=>`<div class="saved-row" data-item="${esc(p.id)}" hidden><img src="assets/${esc(p.id)}.webp" alt="" width="72" height="72"><a href="${href(p.id)}"><strong>${esc(p.name)}</strong><span>${esc(p.label[L])}</span></a><button type="button" data-save="${esc(p.id)}">${t('移除','Remove','移除')}</button></div>`).join('')}</div>
<p data-empty>${t('清單暫時沒有產品。您可以先瀏覽','No saved products yet. You can browse the','清单暂时没有产品。您可以先浏览')} <a class="textlink" href="${href('catalogue')}">${t('產品目錄','catalogue','产品目录')}</a>${t('，亦可直接草擬一般查詢。',', or simply write a general enquiry below.','，也可直接起草一般查询。')}</p>
<form id="quote">
<h2>${t('草擬查詢','Draft your enquiry','草拟查询')}</h2>
<label>${t('機構名稱','Organisation','机构名称')}<input name="org" required autocomplete="organization"></label>
<label>${t('電郵','Email','电邮')}<input name="email" type="email" required autocomplete="email"></label>
<label>${t('備註（可選）','Notes (optional)','备注（可选）')}<textarea name="notes" rows="4"></textarea></label>
<p class="note">${t('此為示範網站，表格不會傳送任何資料。草稿只會在您的瀏覽器內產生，收藏紀錄亦只儲存在本機。','This is a demo site and the form sends nothing. The draft is created only in your browser, and saved items are stored only on this device.','此为示范网站，表格不会传送任何资料。草稿只会在您的浏览器内生成，收藏记录也只存储在本机。')}</p>
<button class="btn" type="submit">${t('產生草稿','Create draft','生成草稿')}</button>
</form>
<div id="draft" hidden>
<h2>${t('查詢草稿','Enquiry draft','查询草稿')}</h2>
<textarea rows="12" aria-label="${t('查詢草稿','Enquiry draft','查询草稿')}"></textarea>
<p><button type="button" data-copy>${t('複製','Copy','复制')}</button> <button type="button" data-download>${t('下載文字檔','Download text file','下载文本文件')}</button> <span data-status role="status"></span></p>
<p class="note">${t('請自行把草稿電郵至 sales@medii.com.hk。','Please email the draft to sales@medii.com.hk yourself.','请自行把草稿电邮至 sales@medii.com.hk。')}</p>
</div>
</section>`;
}
