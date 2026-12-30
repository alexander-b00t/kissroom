const collectionBase = new URL('collection/', document.currentScript.src);
const collectionColors = {
  burgundy:['Бордо','Бордо','Burgundy'], mocha:['Мокко','Мокко','Mocha'],
  melange:['Меланж','Меланж','Melange'], pink:['Рожевий','Розовый','Pink'],
  navy:['Темно-синій','Тёмно-синий','Navy'], lilac:['Бузковий','Сиреневый','Lilac'],
  milk:['Молочний','Молочный','Ivory'], red:['Червоний','Красный','Red'],
  chocolate:['Шоколадний','Шоколадный','Chocolate'], beige:['Бежевий','Бежевый','Beige'],
  graphite:['Графіт','Графит','Graphite'], sky:['Блакитний','Голубой','Sky blue'],
  blue:['Синій','Синий','Blue']
};
function installCollection(){
  for(const [color,labels] of Object.entries(collectionColors)){
    ['uk','ru','en'].forEach((locale,i)=>I18N[locale].colors[color]=labels[i]);
  }
  for(const p of collection){
    p.photos=Array.from({length:p.count},(_,i)=>new URL((p.gallery || p.id)+'-'+(i+1)+'.jpg',collectionBase).href);
    p.photo=p.photos[0];
    p.desc={uk:p.description};
  }
  PRODUCTS.unshift(...collection);
}
function collectionRoutes(links,titles,locale){
  for(const p of collection){
    const key='product/'+p.id;
    links[key]=links.catalog+'?item='+p.id;
    titles[key]=(p.name[locale]||p.name.uk)+' — KISS ROOM';
  }
}
function unitPrice(p,color){return p.prices?.[color] ?? p.price}
function collectionDetail(p){
  const buttons=(values,color)=>values.map((v,i)=>
    '<button class="'+(i?'':'on')+'" '+(color?'data-color="'+v+'"':'')+
    ' onclick="pick(this);collectionChoice(this)">'+esc(color?t('colors')[v]:v)+
    (color&&p.prices?' · '+money(unitPrice(p,v)):'')+'</button>').join('');
  return `<section class="blk"><div class="wrap pgrid kr-item">
    <div class="gallery"><div class="main"><img id="gMain" src="${esc(p.photo)}" alt="${esc(pname(p))}"></div>
    <div class="thumbs">${p.photos.map((src,i)=>`<button class="${i?'':'on'}" aria-label="${t('t_photo')} ${i+1}" onclick="collectionPhoto(this)"><img loading="lazy" src="${esc(src)}" alt=""></button>`).join('')}</div></div>
    <div class="pinfo"><div class="crumbs"><b onclick="go('catalog')">${t('p_crumbs')}</b> / ${p.id}</div>
    <h1>${esc(pname(p))}</h1><div class="price">${money(p.price)}</div>
    <div class="opt"><div class="lab">${t('p_size')}</div><div class="vals">${buttons(p.sizes,false)}</div></div>
    <div class="opt"><div class="lab">${t('p_color')}</div><div class="vals">${buttons(p.colors,true)}</div></div>
    <div class="buyrow"><button class="btn" onclick="buy('${p.id}')">${t('add')} · <span id="buyPr">${money(p.price)}</span></button>
    <button class="btn btn-ghost" onclick="go('catalog')">${t('back')}</button></div>
    <p class="lead" lang="uk">${esc(p.description)}</p><a href="${esc(p.source)}" target="_blank" rel="noopener">Instagram ↗</a></div>
  </div></section>`;
}
function collectionPhoto(button){
  document.getElementById('gMain').src=button.firstElementChild.src;
  button.parentElement.querySelector('.on')?.classList.remove('on');
  button.classList.add('on');
}
function collectionChoice(button){
  const color=button.dataset.color;
  if(!color)return;
  const p=collection.find(x=>x.id===curParam);
  document.querySelectorAll('.kr-item .price,#buyPr').forEach(el=>el.textContent=money(unitPrice(p,color)));
  if(p.starts?.[color])collectionPhoto(document.querySelectorAll('.kr-item .thumbs button')[p.starts[color]-1]);
}

const collectionLabels = {
  uk:{all:'Усі',dress:'Сукні',top:'Верхи',set:'Костюми',one:'Комбінезони',outer:'Верхній одяг',sleep:'Для дому'},
  ru:{all:'Все',dress:'Платья',top:'Верх',set:'Костюмы',one:'Комбинезоны',outer:'Верхняя одежда',sleep:'Для дома'},
  en:{all:'All',dress:'Dresses',top:'Tops',set:'Sets',one:'Jumpsuits',outer:'Outerwear',sleep:'Loungewear'}
};
function catalogTools(){
  const labels = collectionLabels[lang];
  const search = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>';
  const sort = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20V4m-4 4 4-4 4 4m6-4v16m-4-4 4 4 4-4"/></svg>';
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const tabs=Object.entries(labels).map(([id,label])=>{
    const active=filterCat===id;
    const count=id==='all'?PRODUCTS.length:PRODUCTS.filter(p=>p.cat===id).length;
    return `<button class="kr-tab" aria-pressed="${active}" onclick="setFilter('${id}')">${label}<sup>${count}</sup></button>`;
  }).join('');
  const options=['def','cheap','exp'].map(s=>`<option value="${s}" ${sortMode===s?'selected':''}>${t('f_sort_'+s)}</option>`).join('');
  return `<div class="kr-tools"><div class="kr-tabs">${tabs}</div>
    <div class="kr-fields"><label>${search}<input type="search" placeholder="${t('f_search')}" value="${esc(qStr).replace(/"/g,'&quot;')}" oninput="setQ(this.value)" aria-label="${t('f_search')}"></label>
    <label>${sort}<select onchange="setSort(this.value)" aria-label="${t('a_sort')}">${options}</select>${arrow}</label></div></div>`;
}
function refreshResults(){
  const grid=document.querySelector('.grid-cat');
  const list=filtered();
  grid.innerHTML=list.map(cardHTML).join('') || '<div class="empty">'+esc(t('empty'))+'</div>';
  grid.classList.remove('rv');
  window.__krLinkify?.();
}
