// Shared by the catalog, recently viewed grid and product suggestions.
window.WideCards=(()=>{
  const icon=name=>`<i data-lucide="${name}" aria-hidden="true"></i>`;
  const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const money=n=>Number(n).toLocaleString('uk-UA')+' ₴';
  function badge(p){
    const discount=p.oldPrice?Math.min(99,Math.round((1-p.price/p.oldPrice)*100)):0;
    if(discount>0)return `<span class="wc-tag promo">−${discount}%</span>`;
    const text=p.details?.condition && p.details.condition!=='Новий'?p.details.condition:p.badge;
    return text?`<span class="wc-tag">${esc(text)}</span>`:'';
  }
  function card(p,favorites){
    const fav=favorites.includes(p.id);
    const {min,max}=Wide.limits(p);
    const available=max>=min;
    const name=esc(p.name), href=`href="product.html?id=${p.id}" target="_blank" rel="noopener" data-product-link="${p.id}"`;
    return `<article class="product-card wide-tile">
      <div class="tile-photo"><a ${href} aria-label="Відкрити товар ${name}"><img src="${esc(Wide.photo(p.image,650))}" alt="${name}" loading="lazy">${badge(p)}</a>
        <button type="button" data-favorite="${p.id}" aria-label="Обране · ${name}" aria-pressed="${fav}">${icon('heart')}</button>
        <button type="button" data-compare="${p.id}" aria-label="Порівняти · ${name}" title="Порівняти">${icon('scale')}</button>
      </div>
      <a ${href} class="tile-name">${name}</a>
      <div class="tile-rating">${p.rating?`<span class="tile-stars" style="--fill:${p.rating*20}%" aria-label="Рейтинг ${p.rating} з 5">★★★★★</span>`:''}${icon('message-square-text')} ${p.reviews||'Без відгуків'}</div>
      <div class="tile-price"><div>${p.oldPrice?`<s>${money(p.oldPrice)}</s>`:''}<strong>${money(p.price)}</strong></div>
        <button data-add="${p.id}" type="button" aria-label="Додати в кошик · ${name}" ${available?'':'disabled'}>${icon('shopping-cart')}</button></div>
      <div class="tile-shipping ${available?'':'sold'}">${icon(available?'truck':'package-x')}${available?esc(p.delivery):'Немає в наявності'}</div>
    </article>`;
  }
  async function compare(p){
    const store=window.profileStore;
    if(!store.signedIn())return Wide.openLogin();
    const profile=store.getProfile();
    const name=window.WIDE_CATEGORIES.find(c=>c.id===p.category)?.name||'WIDE';
    const list=profile.lists.find(l=>l.name===name)||{name,items:[]};
    if(!list.items.includes(p.id)) list.items.push(p.id);
    profile.lists=[list,...profile.lists.filter(l=>l!==list)];
    store.saveProfile(profile);
    if(Wide.live)await store.flush();
    location.href=Wide.profileURL('#compare');
  }
  return {card,badge,compare,icon,esc,money};
})();
