const products=window.WIDE_PRODUCTS;
const categories=window.WIDE_CATEGORIES;
const product=products.find(p=>p.id===new URLSearchParams(location.search).get('id'));
const {esc,icon,money,badge,card}=WideCards;
const main=document.querySelector('.detail-page-main');
const tabs=main.querySelector('.detail-tabs');
const content=document.querySelector('#product-page-content');
const store=window.profileStore;
document.querySelector('.announcement-close').onclick=()=>document.querySelector('.announcement').remove();

let toastTimer;
function notify(message){
  const toast=document.querySelector('#detail-toast');
  toast.textContent=message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('visible'),2200);
}
function updateShopping(){
  const {cart,favorites}=store.getShopping();
  const count=Object.values(cart).reduce((sum,n)=>sum+n,0);
  for(const [id,n] of [['cart',count],['favorite',favorites.length]]){
    const counter=document.querySelector('#'+id+'-count');
    counter.textContent=n;
    counter.hidden=!n;
  }
  for(const button of main.querySelectorAll('[data-favorite]')){
    button.setAttribute('aria-pressed',favorites.includes(button.dataset.favorite));
  }
}
document.addEventListener('wide-shopping-change',updateShopping);
store.watch(updateShopping);
document.addEventListener('wide-order',()=>notify(Wide.live?'Дякуємо! Замовлення оформлено.':'Дякуємо! Демозамовлення оформлено.'));
main.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {favorite,compare,add}=button.dataset;
  const {cart,favorites}=store.getShopping();
  if(favorite){
    const active=favorites.includes(favorite);
    store.saveFavorites(active?favorites.filter(id=>id!==favorite):[...favorites,favorite]);
    notify(active?'Прибрано з обраного':'Додано до обраного');
  }else if(compare){
    return WideCards.compare(products.find(p=>p.id===compare));
  }else if(add){
    const qty=Wide.nextQuantity(products.find(p=>p.id===add),cart[add]);
    if(!qty||qty===cart[add])return;
    cart[add]=qty;
    store.saveCart(cart);
    notify('Додано до кошика');
  }else return;
  updateShopping();
});

function setupGallery(photos){
  const dialog=document.querySelector('.photo-zoom');
  const thumbs=main.querySelector('.detail-thumbnails');
  const image=main.querySelector('#detail-main-image');
  let current=0;
  function show(index){
    current=(index+photos.length)%photos.length;
    image.src=photos[current];
    if(dialog.open)dialog.querySelector('img').src=image.src;
    main.querySelectorAll('.photo-count').forEach(el=>el.textContent=`${current+1} / ${photos.length}`);
    Array.from(thumbs.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===current));
    const active=thumbs.children[current];
    thumbs.scrollLeft=active.offsetLeft-(thumbs.clientWidth-active.offsetWidth)/2;
  }
  main.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>show(current+Number(btn.dataset.step)));
  Array.from(thumbs.children).forEach((btn,i)=>btn.onclick=()=>show(i));
  main.querySelector('.zoom-open').onclick=()=>{
    dialog.querySelector('img').src=image.src;
    dialog.showModal();
  };
  dialog.querySelector('.zoom-close').onclick=()=>dialog.close();
  for(const area of main.querySelectorAll('.detail-main-photo,.photo-zoom')){
    let start;
    area.addEventListener('touchstart',e=>{start=e.touches[0];},{passive:true});
    area.addEventListener('touchend',e=>{
      if(!start||e.touches.length)return;
      const end=e.changedTouches[0],dx=start.clientX-end.clientX;
      if(Math.abs(dx)>Math.max(45,Math.abs(start.clientY-end.clientY)))show(current+Math.sign(dx));
      start=null;
    });
  }
  main.querySelector('.detail-gallery-card').addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();
    show(current+(e.key==='ArrowLeft'?-1:1));
    if(thumbs.contains(e.target))thumbs.children[current].focus({preventScroll:true});
  });
}

function recommendations(){
  const others=products.filter(p=>{
    const {min,max}=Wide.limits(p);
    return p.id!==product.id&&max>=min;
  });
  const section=document.querySelector('#recommendations');
  const {favorites}=store.getShopping();
  for(const [title,items] of [
    ['Схожі товари',others.filter(p=>p.category===product.category)],
    ['Інші товари WIDE',others.filter(p=>p.category!==product.category)]
  ]){
    if(!items.length)continue;
    const block=document.createElement('section');
    block.className='related';
    block.innerHTML=`<div class="rail-heading"><h2>${title}</h2>
      <a href="index.html#products">До каталогу ${icon('arrow-right')}</a>
      <div class="rail-controls"><button aria-label="Попередні товари">${icon('chevron-left')}</button>
      <button aria-label="Наступні товари">${icon('chevron-right')}</button></div></div>
      <div class="tile-rail">${items.map(p=>card(p,favorites)).join('')}</div>`;
    section.append(block);
    const rail=block.querySelector('.tile-rail');
    const controls=block.querySelector('.rail-controls');
    const [prev,next]=controls.children;
    function update(){
      const end=rail.scrollWidth-rail.clientWidth;
      controls.hidden=end<=1;
      prev.disabled=rail.scrollLeft<=1;
      next.disabled=rail.scrollLeft>=end-1;
    }
    prev.onclick=()=>rail.scrollBy({left:-rail.clientWidth,behavior:'smooth'});
    next.onclick=()=>rail.scrollBy({left:rail.clientWidth,behavior:'smooth'});
    rail.addEventListener('scroll',update);
    new ResizeObserver(update).observe(rail);
  }
}

function navigation(actions){
  const sections=[['product-page-content','Про товар'],['description','Опис'],['specifications','Характеристики'],['recommendations','Рекомендації']]
    .filter(([id])=>document.getElementById(id)?.childElementCount);
  tabs.innerHTML=`<div class="tab-links">${sections.map(([id,title])=>`<a href="#${id}">${title}</a>`).join('')}</div>
    <div class="compact-buy" hidden><strong>${money(product.price)}</strong>${actions}</div>`;
  const compact=tabs.querySelector('.compact-buy');
  const header=document.querySelector('.site-header');
  const buy=main.querySelector('.buy-line');
  const links=Array.from(tabs.querySelectorAll('a'));
  const targets=links.map(link=>document.querySelector(link.hash));
  function update(){
    const edge=header.offsetHeight+tabs.offsetHeight;
    compact.hidden=buy.getBoundingClientRect().bottom>edge;
    let active=0;
    targets.forEach((node,i)=>{
      if(node.getBoundingClientRect().top<=edge+20)active=i;
    });
    if(Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight)active=links.length-1;
    links.forEach((a,i)=>a.classList.toggle('active',i===active));
  }
  new ResizeObserver(()=>{
    main.style.setProperty('--head',header.offsetHeight+'px');
    update();
  }).observe(header);
  window.addEventListener('scroll',update,{passive:true});
  update();
  targets.find(node=>'#'+node.id===location.hash)?.scrollIntoView();
}

if(!product){
  document.title='Товар не знайдено — WIDE';
  tabs.hidden=true;
  document.querySelector('#specifications').hidden=true;
  content.innerHTML='<section class="detail-missing"><h2>Товар не знайдено</h2><a href="index.html#products">Повернутися до каталогу →</a></section>';
}else{
  store.recordView(product.id);
  const d=product.details||{};
  const gallery=(d.photos?.length?d.photos:[product.image]).map(path=>Wide.photo(path,1500));
  const {min,max}=Wide.limits(product);
  const available=max>=min;
  const categoryName=categories.find(c=>c.id===product.category)?.name||'WIDE';
  document.title=product.name+' — WIDE';
  const category=document.querySelector('#detail-category');
  category.textContent=categoryName;
  category.href='index.html?category='+encodeURIComponent(product.category)+'#products';
  document.querySelector('#spec-category').textContent=categoryName;
  document.querySelector('#spec-rating').textContent=product.rating?product.rating+' з 5':'Ще немає оцінок';
  document.querySelector('#spec-delivery').textContent=product.delivery;
  const arrows=gallery.length>1?`<button class="gallery-arrow gallery-prev" data-step="-1" aria-label="Попереднє фото">${icon('chevron-left')}</button>
    <button class="gallery-arrow gallery-next" data-step="1" aria-label="Наступне фото">${icon('chevron-right')}</button>
    <span class="photo-count" aria-live="polite">1 / ${gallery.length}</span>`:'';
  const actions=primary=>`<button ${primary?'id="detail-add-cart"':''} class="buy" data-add="${product.id}" ${available?'':'disabled'}>${icon('shopping-cart')} ${available?'Купити':'Недоступно'}</button>
    <button ${primary?'id="detail-favorite"':''} data-favorite="${product.id}" aria-label="Обране" title="Обране">${icon('heart')}</button>
    <button data-compare="${product.id}" aria-label="Порівняти" title="Порівняти">${icon('scale')}</button>`;
  content.innerHTML=`
    <section class="detail-gallery-card" aria-label="Галерея товару">
      <div class="detail-main-photo">
        <button class="zoom-open" aria-label="Збільшити фото"><img id="detail-main-image" src="${esc(gallery[0])}" alt="${esc(product.name)}">${icon('expand')}</button>
        ${badge(product)}${arrows}
      </div>
      <div class="detail-thumbnails">${gallery.map((src,i)=>`<button class="detail-thumbnail" aria-pressed="${i===0}" aria-label="Фото ${i+1}"><img src="${esc(src)}" alt=""></button>`).join('')}</div>
      <dialog class="photo-zoom" aria-label="Перегляд фото"><img alt="${esc(product.name)}">${arrows}
        <button class="zoom-close" aria-label="Закрити фото">${icon('x')}</button></dialog>
    </section>
    <div class="detail-purchase-column">
      <section class="detail-title-card">
        <h1>${esc(product.name)}</h1>
        <div class="detail-meta">
          <span class="detail-stock ${available?'':'sold'}">${icon(available?'check-circle':'package-x')} ${available?'Є в наявності':'Немає в наявності'}</span>
          ${product.rating?`<span class="score">${icon('star')} ${product.rating}/5</span>`:''}
          <a href="profile/index.html#reviews?product=${product.id}" title="Відгук у кабінеті">${icon('message-square-text')} ${product.reviews||'Залишити відгук'}</a>
          <span class="detail-code" title="Код товару ${esc(product.id)}">Код: ${esc(d.sku||product.id.slice(0,8).toUpperCase())}</span>
        </div>
      </section>
      <section class="detail-buy-card">
        <div class="seller">Продавець <img src="assets/wide-mark.png" alt=""><strong>WIDE</strong></div>
        <div class="buy-line">
          <div class="buy-price">${product.oldPrice?`<s>${money(product.oldPrice)}</s>`:''}<strong>${money(product.price)}</strong></div>
          ${actions(true)}
        </div>
        <div class="delivery-highlight">${icon('truck')}<strong>${esc(available?product.delivery:'Доставка тимчасово недоступна')}</strong>
          <a href="#delivery-info">Деталі ${icon('chevron-down')}</a></div>
        ${min>1?`<p>Мінімальне замовлення — ${min} шт.</p>`:''}
      </section>
      <section class="shipping" id="delivery-info">
        <h2>${icon('map-pin')} Способи доставки</h2>
        <div>${icon('package')} До відділення <span>Самовивіз</span></div>
        <div>${icon('truck')} Кур’єром <span>На вашу адресу</span></div>
      </section>
      <section class="conditions">
        <details><summary>${icon('wallet')} Оплата ${icon('chevron-down')}</summary><p>Оплатити товар можна під час отримання.</p></details>
        <details><summary>${icon('shield-check')} Обмін і повернення ${icon('chevron-down')}</summary><p>Термін обміну та повернення — 14 днів. Збережіть чек і комплектацію товару.</p></details>
      </section>
    </div>`;
  const specs=document.querySelector('#specifications');

  for(const [key,val] of [['Стан',d.condition],['Бренд',d.brand],['Серія',d.series],['Артикул',d.sku],
    ['Кількість у замовленні',min>1||d.max<999?min+'–'+d.max:null],...(d.specs||[]).filter(row=>Array.isArray(row))]){
    if(!val) continue;
    const row=document.createElement('div');
    row.className='specification-row';
    const label=document.createElement('span'),value=document.createElement('strong');
    label.textContent=key;value.textContent=val;row.append(label,value);specs.append(row);
  }
  if(product.description||d.short){
    const description=document.createElement('section');
    description.className='detail-specifications';
    description.innerHTML='<h2>Опис товару</h2>';
    for(const line of [d.short,product.description].filter(Boolean).join('\n').split('\n')){
      const el=document.createElement(line.startsWith('## ')?'h3':'p');
      line.replace(/^## /,'').split('**').forEach((str,i)=>{
        const node=document.createElement(i%2?'strong':'span');node.textContent=str;el.append(node);
      });
      description.append(el);
    }
    description.id='description';
    specs.before(description);
  }
  setupGallery(gallery);
  recommendations();
  navigation(actions(false));
}
window.lucide?.createIcons();
updateShopping();
document.querySelector('#favorites-button').onclick=()=>location.href=Wide.profileURL('#favorites');
const searchInput=document.querySelector('#search-input');
const clear=document.querySelector('#search-clear');
for(const prefix of ['','mobile-']){
  const field=document.querySelector('#'+prefix+'search-input');
  document.querySelector('#'+prefix+'search-form').onsubmit=e=>{
    e.preventDefault();location.href='index.html?q='+encodeURIComponent(field.value.trim())+'#products';
  };
}
searchInput.oninput=()=>clear.hidden=!searchInput.value;
clear.onclick=()=>{searchInput.value='';clear.hidden=true;searchInput.focus();};
const trigger=document.querySelector('#catalog-trigger');
const popover=document.querySelector('#catalog-popover');
for(const c of [{id:'',name:'Усі товари'},...categories]){
  const link=document.createElement('a');
  link.textContent=c.name;
  link.href='index.html?category='+encodeURIComponent(c.id)+'#products';
  popover.append(link);
}
trigger.onclick=()=>{popover.hidden=!popover.hidden;trigger.setAttribute('aria-expanded',String(!popover.hidden));};
document.addEventListener('click',e=>{
  if(!popover.hidden&&!e.target.closest('.catalog-wrap')) trigger.click();
});
document.querySelector('#mobile-menu-button').onclick=()=>location.href='index.html#products';
