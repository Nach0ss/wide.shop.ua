(() => {
'use strict';
const $=s=>document.querySelector(s);
const panel=$('#panel'), modal=$('#modal'), section=document.body.dataset.section;
const owner=Wide.account?.role==='SUPER_ADMIN';
const permitted=owner||Wide.account?.role==='ADMIN';
const menu={
  dashboard:['Огляд','layout-dashboard'],shop:['Магазин','store'],products:['Товари','package'],categories:['Категорії','layers'],
  orders:['Замовлення','shopping-bag'],users:['Користувачі','users'],
  ...(owner?{roles:['Керування ролями','shield-check'],audit:['Журнал дій','history'],settings:['Системні налаштування','settings']}: {})
};
const url=page=>'admin/'+(page==='dashboard'?'':page+'/')+'index.html';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const price=n=>n.toLocaleString('uk-UA')+' ₴';
const date=x=>new Date(x).toLocaleString('uk-UA');
const api=(task,payload={})=>Wide.rpc('admin',{task,payload});
const params=new URLSearchParams(location.search);
const editing=section==='shop' && (params.has('new')||params.has('edit'));
const importing=section==='shop'&&!editing&&params.has('import');
let products=window.WIDE_PRODUCTS;
const categories=window.WIDE_CATEGORIES;
const roles=['USER','ADMIN','SUPER_ADMIN'];
const statuses=['В обробці','Підтверджено','Відправлено','Отримано','Скасовано'];
const button=(cmd,label,id='',style='link')=>`<button type="button" class="${style}" data-action="${cmd}" data-id="${esc(id)}">${label}</button>`;
const input=(name,label,val='',attrs='required')=>`<label>${label}<input name="${name}" value="${esc(val)}" ${attrs}></label>`;
const options=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
const table=(titles,rows)=>`<div class="matrix"><table><thead><tr>${titles.map(t=>'<th>'+t+'</th>').join('')}</tr></thead>
  <tbody>${rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table>
  ${rows.length?'':'<p>Немає записів</p>'}</div>`;
let users=[], orders=[], selected;
function error(err){
  const box=modal.open?$('#modal output'):$('#failure');
  if(box) box.textContent=err.message;
  else panel.textContent=err.message;
}
function edit(title,fields,save){
  modal.innerHTML=`<div class="dialog-top"><h2 id="modal-title">${title}</h2>${button('close','×','','close-button')}</div>
    <form><div class="fields">${fields}</div><div class="buttons"><button class="primary">Зберегти</button>${button('close','Скасувати')}</div><output></output></form>`;
  modal.showModal();
  modal.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    const btn=e.submitter;
    btn.disabled=true;
    try{await save(Object.fromEntries(new FormData(e.target)));location.reload();}
    catch(err){error(err);btn.disabled=false;}
  };
}
const productForm=id=>location.assign(url('shop')+(id?'?edit='+encodeURIComponent(id):'?new=1'));
const userName=u=>esc([u.first,u.last].filter(Boolean).join(' ')||'Покупець WIDE');
function userTable(list){
  return table(['Користувач','WIDE ID','Роль','Статус',''],list.map(u=>[userName(u),u.code,u.role,
    u.active?'Активний':'Призупинено',button('user','Профіль',u.code)]));
}
function showUser(u){
  selected=u;
  const canChange=section==='roles' && owner && u.code!==Wide.account.code;
  $('#result').innerHTML=`<section class="user-box"><h2>${userName(u)}</h2>
    <p>${u.code} · ${u.role} · ${u.active?'Активний':'Призупинено'}</p><p>Реєстрація · ${date(u.joined)}</p>
    ${canChange?`<div class="buttons"><select aria-label="Нова роль" id="role">${options(roles,u.role)}</select>
      ${button('role','Призначити роль','','primary')}${button('active',u.active?'Призупинити акаунт':'Активувати акаунт')}</div>`:
    (owner && section!=='roles'?`<a class="outline" href="${url('roles')}?id=${encodeURIComponent(u.code)}">Керування ролями</a>`:'')}</section>`;
  $('#result').scrollIntoView({block:'center'});
}
async function lookup(code){
  const id=code.trim().toUpperCase().replace(/^#?/,'#');
  const [person]=await api('users',{id});
  if(!person){$('#result').textContent='Користувача не знайдено';return;}
  showUser(person);
}
async function changeAccess(toggle) {
  const u=selected, desired=toggle?u.role:$('#role').value;
  if(!toggle && desired===u.role) throw Error('Виберіть іншу роль.');
  const prompt=toggle?`${u.active?'Призупинити':'Активувати'} акаунт ${u.code}?`:
    `Ви впевнені, що хочете змінити роль цього користувача з ${u.role} на ${desired}?`;
  if(!confirm(prompt)) return;
  const {result}=await Wide.rpc('access',{target_id:u.code,expected_role:u.role,desired_role:desired,expected_active:u.active,enabled:toggle?!u.active:u.active});
  if(result!=='ok') throw Error(result);
  location.href=url('roles')+'?id='+encodeURIComponent(u.code);
  if(new URLSearchParams(location.search).get('id')===u.code) location.reload();
}
async function content(){
  switch(section){
    case 'dashboard': {
      const d=await api('dashboard');
      return `<div class="metrics">${Object.entries({products:'Товарів',orders:'Замовлень',new:'Нових замовлень',users:'Користувачів',empty:'Закінчились на складі'})
        .map(([k,title])=>`<a href="${url(['new','orders'].includes(k)?'orders':k==='users'?'users':'products')}">${title}<strong>${d[k]}</strong></a>`).join('')}</div>`;
    }
    case 'shop':
      if(editing||importing) return '<div id="editor"></div>';
      return WideShop.dashboard(products,await api('orders'),statuses,url);
    case 'products':{
      const filter=params.get('status');
      const types={active:'Активні',review:'На модерації',inactive:'Неактивні'};
      const visible=products.filter(p=>!filter||filter===p.publication||(filter==='empty'&&!p.stock));
      return '<div class="buttons">'+WideShop.addMenu(url)+
        '<input type="search" id="inventory-search" placeholder="Назва або артикул" aria-label="Пошук товару"></div>'+
        table(['Товар','Ціна','Залишок','Статус','Дії'],visible.map(p=>[
          `<a class="product-ref" href="${p.publication==='active'?'product.html?id='+p.id:url('shop')+'?edit='+p.id}"><img alt="" src="${Wide.photo(p.image,150)}"><span>${esc(p.name)}<small>${esc(p.details?.sku)}</small></span></a>`,
          (p.oldPrice?'<s>'+price(p.oldPrice)+'</s><br>':'')+price(p.price),p.stock,types[p.publication],
          button('product','Редагувати',p.id)+' '+button('delete-product','Видалити',p.id,'link danger')]));
    }
    case 'categories':return button('category','+ Додати категорію','','primary')+table(['Назва','Товарів','Дії'],categories.map(c=>[
      esc(c.name),products.filter(p=>p.category===c.id).length,button('category','Редагувати',c.id)+' '+button('delete-category','Видалити',c.id,'link danger')]));
    case 'orders':
      orders=await api('orders');
      return orders.map(o=>`<details class="fold" id="order-${o.number}"><summary>№ ${o.number} · ${price(o.total)} · ${o.status}</summary>
        <div class="inside"><p>${date(o.created)} · ${o.code}</p><p>${esc(o.recipient)} · ${esc(o.address)} · ${esc(o.receipt)}</p>
        ${Object.values(o.snapshot).map(p=>`<p>${esc(p.name)} · ${p.qty} × ${price(p.price)}</p>`).join('')}
        ${statuses.slice(-2).includes(o.status)?'':`<div class="buttons"><select aria-label="Статус">${options(statuses,o.status)}</select>${button('status','Змінити статус',o.number,'primary')}</div>`}</div></details>`).join('')||'Замовлень ще немає';
    case 'users':case 'roles':
      users=await api('users');
      return `<form id="find" class="buttons">${input('code','WIDE ID','','placeholder="#AA010101XOA" required')}<button class="primary">Знайти користувача</button></form>
        <div id="result" aria-live="polite"></div>`+(section==='users'?userTable(users):['SUPER_ADMIN','ADMIN'].map(role=>'<h2>'+role+'</h2>'+userTable(users.filter(u=>u.role===role))).join(''));
    case 'audit':return table(['Дата','Хто','Операція','Об’єкт','Було','Стало','Результат'],(await api('audit')).map(a=>
      [date(a.moment),a.actor,a.operation,a.target,a.previous,a.next,a.result].map(esc)));
    case 'settings':return `<label class="tick"><input type="checkbox" id="accept" ${window.WIDE_ACCEPTING?'checked':''}>Приймати нові замовлення</label><br>`+button('save','Зберегти','','primary');
  }
}

function setupHeader(side,toggle){
  const icon=name=>`<i data-lucide="${name}" aria-hidden="true"></i>`;
  const form=$('#lookup'), field=form.querySelector('input');
  const account=$('.site-header .back');
  $('.site-header .catalog-trigger').insertAdjacentHTML('afterbegin',icon('layout-grid'));
  account.insertAdjacentHTML('afterbegin',icon('circle-user-round'));
  account.insertAdjacentHTML('beforeend',icon('arrow-up-right'));
  toggle.setAttribute('aria-controls',side.id);
  if(window.lucide) toggle.innerHTML=icon('menu');
  const setMenu=open=>{
    side.classList.toggle('expanded',open);
    toggle.setAttribute('aria-expanded',String(open));
  };
  toggle.onclick=()=>setMenu(!side.classList.contains('expanded'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !modal.open && side.classList.contains('expanded')){
      setMenu(false);
      toggle.focus();
    }
  });
  form.hidden=false;
  form.setAttribute('role','search');
  form.insertAdjacentHTML('afterbegin',icon('search'));
  field.type='search';
  field.autocomplete='off';
  field.onfocus=()=>setMenu(false);
  field.oninput=()=>field.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    const code=field.value.trim();
    if(!code){
      field.setCustomValidity('Введіть WIDE ID');
      field.reportValidity();
      return;
    }
    location.href=url('users')+'?id='+encodeURIComponent(code);
  };
  window.lucide?.createIcons();
}
async function start(){
  const side=$('#side'), toggle=$('#menu');
  if(!permitted || !Object.hasOwn(menu,section)){
    toggle.hidden=true;
    panel.innerHTML=`<h1>Доступ обмежено</h1><p>${!Wide.live?'Адміністрація недоступна в деморежимі.':!Wide.account?'Увійдіть до свого акаунту.':'Для цього розділу потрібні додаткові права.'}</p>
      <a class="outline" href="profile/index.html">Мій кабінет</a>`;
    return;
  }
  document.body.classList.add('manager');
  setupHeader(side,toggle);
  products=await api('inventory');
  side.hidden=false;
  side.innerHTML=`<a class="shop-brand" href="index.html"><img src="assets/wide-horizontal-holiday-white.png" alt="WIDE"></a><a class="identity" href="profile/index.html"><i data-lucide="user"></i><span>${Wide.account.code}<small>${Wide.account.role}</small></span></a><input id="nav-search" type="search" placeholder="Пошук розділу" aria-label="Пошук розділу">`+
    Object.entries(menu).map(([key,[label,icon]])=>(key==='roles'?'<h3>Головна адміністрація</h3>':'')+
    `<a href="${url(key)}" ${key===section?'aria-current="page"':''}><i data-lucide="${icon}"></i>${label}</a>`).join('');
  const link=side.querySelector('a[href="'+url('products')+'"]');
  const groups=[['','Усі товари'],['active','Активні'],['inactive','Неактивні'],['review','На модерації']];
  link.insertAdjacentHTML('afterend',`<div class="shop-links"><a href="${url('shop')}?new=1">＋ Додати вручну</a><a href="${url('shop')}?import=1">Імпорт з Excel</a>`+
    groups.map(([k,t])=>`<a href="${url('products')}${k?'?status='+k:''}" ${section==='products'&&(params.get('status')||'')===k?'aria-current="page"':''}>${t}<b>${products.filter(p=>!k||k===p.publication).length}</b></a>`).join('')+'</div>');
  $('#nav-search').oninput=e=>side.querySelectorAll('a:not(.identity,.shop-brand),h3').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()));
  const heading=importing?'Імпорт з Excel':editing?(params.has('edit')?'Редагування товару':'Додавання товару'):section==='shop'?'Панель управління магазином':menu[section][0];
  document.title=heading+' — Адміністрація WIDE';
  panel.innerHTML=`<h1>${heading}</h1><div role="alert" id="failure"></div>${await content()}`;
  if(section==='orders'&&/^#order-\d+$/.test(location.hash)){
    const order=$(location.hash);
    if(order){order.open=true;order.scrollIntoView({block:'center'});}
  }
  WideShop.bindMenu();
  if(importing) WideImport({products,categories,url,api});
  if(editing) WideShop.editor({products,categories,url,params,api});
  if($('#inventory-search')) $('#inventory-search').oninput=e=>panel.querySelectorAll('tbody tr').forEach(r=>r.hidden=!r.cells[0].textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()));
  window.lucide?.createIcons();
  const find=$('#find');
  if(find){
    const field=find.elements.namedItem('code');
    find.onsubmit=e=>{e.preventDefault();lookup(field.value).catch(error);};
    field.value=new URLSearchParams(location.search).get('id')||'';
    if(field.value) await lookup(field.value);
  }
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-action]');
  if(!b||!permitted)return;
  const {action,id}=b.dataset;
  $('#failure').textContent='';
  b.disabled=true;
  try{
    switch(action){
      case 'close':modal.close();break;
      case 'product':productForm(id);break;
      case 'category':
        edit(id?'Редагування категорії':'Нова категорія',input('name','Назва',categories.find(c=>c.id===id)?.name,'required maxlength="80"'),
          v=>api('category',{id:id||undefined,name:v.name.trim()}));break;
      case 'delete-product':case 'delete-category':
        if(confirm(action==='delete-product'?'Видалити товар із каталогу?':'Видалити категорію?')){
          await api(action,{id});location.reload();
        }
        break;
      case 'user':await lookup(id);break;
      case 'role':case 'active':await changeAccess(action==='active');break;
      case 'status':
        await Wide.rpc('status',{order_no:Number(id),wanted:b.parentElement.querySelector('select').value});
        location.reload();break;
      case 'save':
        await api('settings',{accepting:$('#accept').checked});
        $('#notice').textContent='Налаштування збережено';
        setTimeout(()=>$('#notice').textContent='',2400);break;
    }
  } catch(err){error(err);}
  finally{b.disabled=false;}
});
start().catch(error);
})();
