window.WideShop=(()=>{
  const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const money=n=>Number(n).toLocaleString('uk-UA')+' ₴';
  const icon=n=>`<i data-lucide="${n}" aria-hidden="true"></i>`;
  function addMenu(url){
    return `<div class="add-menu">
      <button class="primary" id="choose-add" aria-expanded="false" aria-controls="add-options">${icon('plus')}Додати товари ${icon('chevron-down')}</button>
      <div id="add-options" hidden>
        <a href="${url('shop')}?new=1">${icon('file-pen-line')}<span>Вручну<small>Форма для одного товару</small></span></a>
        <a href="${url('shop')}?import=1">${icon('sheet')}<span>Імпорт з Excel<small>Багато товарів за шаблоном</small></span></a>
      </div></div>`;
  }
  function bindMenu(){
    const button=document.querySelector('#choose-add');
    if(!button)return;
    const list=document.querySelector('#add-options');
    const open=show=>{list.hidden=!show;button.setAttribute('aria-expanded',String(show));};
    button.onclick=()=>open(list.hidden);
    document.addEventListener('click',e=>{if(!button.parentElement.contains(e.target))open(false);});
    document.addEventListener('focusin',e=>{if(!button.parentElement.contains(e.target))open(false);});
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!list.hidden){open(false);button.focus();}
    });
  }
  const formats={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'};
  async function remotePhoto(value){
    try{
      const src=new URL(value);
      if(src.protocol!=='https:')throw Error();
      const res=await fetch(src,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
      if(!res.ok||Number(res.headers.get('content-length'))>10485760)throw Error();
      return await res.blob();
    }catch{throw Error('Не вдалося завантажити фото. Перевірте пряме HTTPS-посилання або виберіть файл.');}
  }
  async function upload(file){
    if(!formats[file.type]||file.size>10485760)throw Error('Перевірте формат і розмір фото.');
    const path=Wide.userId+'/'+crypto.randomUUID()+'.'+formats[file.type];
    const {error}=await Wide.client.storage.from('wide-products').upload(path,file);
    if(error)throw error;
    return path;
  }
  function dashboard(items,orders,statuses,url){
    const active=items.filter(p=>p.publication==='active');
    const count=s=>orders.filter(o=>o.status===s).length;
    const sum=list=>money(list.reduce((n,o)=>n+o.total,0));
    const review=items.filter(p=>p.publication==='review').length;
    const empty=active.filter(p=>!p.stock).length;
    const colors=['#f2a315','#3da2d8','#573492','#9113f3','#e94854'];
    return `<div class="shop-board">
      <div>
        <section><div class="shop-heading"><h2>Продажі</h2>${addMenu(url)}</div>
          <div class="figures"><div>Завершені замовлення<strong>${sum(orders.filter(o=>o.status==='Отримано'))}</strong>${count('Отримано')} отримано</div>
          <div>Очікують завершення<strong>${sum(orders.filter(o=>statuses.slice(0,3).includes(o.status)))}</strong>${orders.length-count('Отримано')-count('Скасовано')} у роботі</div></div>
          <small>За весь час, без скасованих замовлень</small></section>
        <section><div class="shop-heading"><h2>Замовлення</h2><a href="${url('orders')}">Дивитися всі →</a></div>
          <div class="order-counts">${statuses.map((s,i)=>`<div><i style="background:${colors[i]}"></i>${s}<strong>${count(s)}</strong>${Math.round(count(s)*100/(orders.length||1))}%</div>`).join('')}</div>
          <div class="distribution">${statuses.map((s,i)=>`<span style="background:${colors[i]};flex:${count(s)}"></span>`).join('')}</div></section>
        <section><div class="shop-heading"><h2>Останні замовлення</h2></div>${orders.slice(0,5).map(o=>`<a class="order-item" href="${url('orders')}#order-${o.number}">№ ${o.number}<span>${o.status}</span><b>${money(o.total)}</b></a>`).join('')||'Замовлень поки немає'}</section>
      </div>
      <div><section><h2>Корисні рекомендації</h2>
        <a class="tip" href="${url('products')}?status=review">${icon('clipboard-check')}${review?'Перевірте товари на модерації ('+review+')':'Переглянути чергу модерації'} →</a>
        <a class="tip" href="${url('products')}?status=empty">${icon('package')}${empty?'Поповніть залишки товарів ('+empty+')':'Перевірити залишки товарів'} →</a></section>
        <section><div class="shop-heading"><h2>WIDE</h2><a href="index.html">На вітрину ↗</a></div>
        <p class="shop-state">${window.WIDE_ACCEPTING?'Приймаємо замовлення':'Приймання замовлень зупинено'}</p>
        <div class="shop-stats">${[['','Усього'],['active','Активні'],['inactive','Неактивні']].map(([k,t])=>`<a href="${url('products')}?status=${k}">${t}<strong>${items.filter(p=>!k||p.publication===k).length}</strong></a>`).join('')}</div>
        </section><a href="index.html"><img src="assets/wide-holiday-ideas-banner.png" alt="Вітрина WIDE"></a></div></div>`;
  }
  function editor({products,categories,url,params,api}){
    const host=document.querySelector('#editor');
    const editing=params.has('edit');
    const p=editing?products.find(x=>x.id===params.get('edit')):{};
    if(!p)throw Error('Товар уже недоступний.');
    const d=p.details||{},photos=(d.photos||[p.image].filter(Boolean)).map(path=>({path,src:Wide.photo(path,640)}));
    const field=(key,title,value='',attrs='')=>`<label>${title}<input name="${key}" aria-label="${title}" placeholder="${title}" value="${esc(value)}" ${attrs}></label>`;
    const num=(key,title,n,attrs='min="1"')=>field(key,title,n??'',`type="number" ${attrs}`);
    const block=(title,html)=>`<details open class="shop-block"><summary>${title}${icon('chevron-up')}</summary><div>${html}</div></details>`;
    const textField=(key,title,text,limit=50000)=>`<div class="writer"><label for="write-${key}">${title}</label>
      <div class="toolbar">${[['bold','Жирний'],['list-ordered','Нумерація'],['list','Список'],['heading','Заголовок'],['undo','Скасувати'],['redo','Повторити']].map(([cmd,t],i)=>`<button type="button" data-format="${cmd}" title="${t}" aria-label="${t}">${icon(cmd)}<span>${['B','1.','•','H','↶','↷'][i]}</span></button>`).join('')}</div>
      <textarea id="write-${key}" rows="${limit===255?3:7}" name="${key}" maxlength="${limit}" placeholder="Друкуйте тут…">${esc(text)}</textarea><small></small></div>`;
    const title=(key,t,val,required='')=>`<div class="title-input">${field(key,t,val,'maxlength="255" '+required)}<small></small></div>`;
    const states=['Новий','Відновлений','Б/В','Уцінка'];
    host.innerHTML=`<div class="shop-note">${icon('info')}<span>Товар з’явиться на вітрині після публікації. Позначте «Надіслати на модерацію», щоб спочатку перевірити його в розділі «На модерації».</span></div>
      <div class="editor-layout"><form id="shop-form" novalidate>
      ${block('Категорія',`<input name="category" required aria-label="Категорія" list="category-options" placeholder="Категорія *" autocomplete="off" value="${esc(categories.find(c=>c.id===p.category)?.name)}">
        <datalist id="category-options">${categories.map(c=>`<option value="${esc(c.name)}"></option>`).join('')}</datalist>
        <small>Введіть назву або виберіть категорію зі списку</small>
        <p>Переглянути <a target="_blank" rel="noopener" href="${url('categories')}">усі доступні категорії ↗</a></p>`)}
      ${block('Основна інформація',`<h3>Назва товару</h3>
        ${title('name','Назва українською *',p.name,'required')}
        ${title('ru','Назва російською',d.ru)}
        <div class="conditions">${states.map(s=>`<label><input type="radio" name="condition" value="${s}" ${(d.condition||states[0])===s?'checked':''}>${s}</label>`).join('')}</div>
        <h3>Деталі товару</h3><div class="shop-fields">
        ${['brand','series'].map((k,i)=>field(k,i?'Серія':'Бренд (виробник)',d[k],'list="'+k+'-choices"')+`<datalist id="${k}-choices">${[...new Set(products.map(x=>x.details?.[k]).filter(Boolean))].map(s=>`<option value="${esc(s)}"></option>`).join('')}</datalist>`).join('')}
        ${field('sku','Артикул',d.sku)}${field('offer','Offer ID',d.offer)}</div>
        <h3>Ціна та кількість</h3><div class="shop-fields thirds">
        ${num('price','Ціна, ₴ *',d.base??p.price,'required min="1" max="100000000"')}
        ${num('old','Стара ціна',d.base?d.old:p.oldPrice)}${num('promo','Промоціна',d.promo)}
        ${num('stock','Наявність, шт. *',p.stock,'required min="0" max="2147483647"')}
        ${num('min','Мін. у кошику',d.min,'min="1" max="999"')}${num('max','Макс. у кошику',d.max,'min="1" max="999"')}</div>`)}
      ${block('Фотогалерея',`<div class="photo-tabs"><button type="button" aria-pressed="true">Файли</button><button type="button" aria-pressed="false">Посилання</button></div>
        <div class="shop-note">Від 1 до 15 фото у форматі JPEG, PNG, GIF або WebP. До 10 МБ кожне та 100 МБ разом. Перше фото буде головним.</div>
        <div id="pictures"></div><div id="drop"><input id="files" type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple hidden><button class="outline" id="browse" type="button">${icon('paperclip')} Вибрати файли</button></div>
        <div id="by-url" hidden><input name="source" type="url" placeholder="https://…" aria-label="Посилання на фото"><button type="button" class="outline" id="import">Завантажити з URL</button></div><output id="photo-error"></output>`)}
      ${block('Опис товару',`<button type="button" id="generate" class="outline">${icon('sparkles')} Згенерувати опис</button>
        <small>На основі назви, бренду й характеристик товару</small>
        ${textField('description','Опис українською',p.description)}
        ${textField('descriptionRu','Опис російською',d.descriptionRu)}
        <div class="shop-note">Для уцінених товарів опишіть стан, пошкодження або комплектацію в короткому описі.</div>
        ${textField('short','Короткий опис українською',d.short,255)}${textField('shortRu','Короткий опис російською',d.shortRu,255)}`)}
      ${block('Характеристики',`<div id="spec-hint" class="shop-note">Спочатку виберіть категорію товару.</div>
        <div id="spec-area">
          <label>Тип товару<select id="product-type"></select></label>
          <small>Тип підбирається за категорією та назвою. Його можна змінити. Порожні поля не відображаються на сайті.</small>
          <div id="preset-fields" class="shop-fields"></div>
          <div id="specs"></div><button type="button" id="add-spec" class="outline">＋ Додати характеристику</button></div>`)}
      <div class="shop-actions"><output id="shop-error" role="alert"></output><label><input name="review" type="checkbox" ${p.publication==='review'?'checked':''}>Надіслати на модерацію</label>
        <button type="button" id="inactive" class="outline">Зберегти неактивним</button>
        <button type="submit" class="primary">${editing?'Зберегти':'Додати товар'}</button></div>
      </form>
      <aside class="shop-preview"><section>
        <div id="sample"><span>Вигляд картки товару</span><img hidden alt="Фото товару"><b></b>${icon('heart')}</div>
        <p id="sample-name"></p><div class="muted">★★★★★　 ${p.reviews||0} відгуків</div>
        <small id="sample-stock"></small><div class="shop-heading"><strong id="sample-price"></strong>${icon('shopping-cart')}</div>
      </section><section><h3>Рекомендації</h3><div class="shop-heading"><span id="score"></span><progress max="7" value="0"></progress></div>
      <ul id="steps"></ul></section></aside></div>`;

    const $=s=>host.querySelector(s), form=$('#shop-form'),f=form.elements;
    const cat=()=>categories.find(c=>c.name.toLowerCase()===f.category.value.trim().toLowerCase());
    const type=$('#product-type'), attr=WideAttributes;
    const values=new Map(), drafts=new Map();
    let lastCategory, lastType, pinned=false;
    const presetValues=()=>Array.from($('#preset-fields').querySelectorAll('input'),el=>[el.dataset.field,el.value.trim()]);
    const customValues=()=>Array.from($('#specs').children,row=>Array.from(row.querySelectorAll('input'),el=>el.value.trim())).filter(pair=>pair.some(Boolean));
    const specValues=()=>[...presetValues().filter(pair=>pair[1]),...customValues()];
    function updateSpecs(){
      const category=cat();
      if(!category)return;
      const choices=attr.options(category);
      const changed=lastCategory!==category.id;
      const initial=lastCategory===undefined;
      const cached=drafts.get(category.id);
      const existing=initial&&choices.includes(d.type)?d.type:cached?.type;
      const selected=changed&&existing!==undefined?existing:
        !changed&&pinned?type.value:choices.length===1?choices[0]:attr.match(f.name.value,choices);
      if(!changed&&selected===lastType)return;
      if(!initial){
        for(const [key,value] of presetValues())values.set(key,value);
        if(changed)drafts.set(lastCategory,{type:pinned?lastType:undefined,custom:customValues()});
      }
      const labels=attr.labels(selected);
      if(changed){
        pinned=existing!==undefined;
        type.innerHTML='<option value="">Загальні характеристики</option>'+choices.map(t=>`<option>${esc(t)}</option>`).join('');
        const extras=[];
        for(const [key,value] of initial?(d.specs||[]):(cached?.custom||[])){
          const known=labels.find(label=>label.toLowerCase()===key.toLowerCase());
          if(known&&!values.has(known))values.set(known,value);
          else extras.push([key,value]);
        }
        $('#specs').replaceChildren();
        extras.forEach(spec);
      }
      lastCategory=category.id;
      lastType=type.value=selected;
      $('#preset-fields').innerHTML=labels.map(key=>`<label>${esc(key)}<input data-field="${esc(key)}" value="${esc(values.get(key))}" placeholder="Введіть значення"></label>`).join('');
    }
    type.oninput=()=>{pinned=true;};
    function spec([name='',value='']=[]){
      const row=document.createElement('div');
      row.className='spec-row';
      row.innerHTML=`<input placeholder="Характеристика" aria-label="Характеристика" value="${esc(name)}"><input aria-label="Значення" placeholder="Значення" value="${esc(value)}"><button type="button" aria-label="Видалити характеристику">×</button>`;
      row.querySelector('button').onclick=()=>{row.remove();refresh();};
      $('#specs').append(row);
    }
    $('#add-spec').onclick=()=>spec();
    const histories=new WeakMap();
    function change(t,value){
      const h=histories.get(t);
      h.back.push(t.value);h.forward=[];t.value=value.slice(0,t.maxLength);t.focus();refresh();
    }
    form.querySelectorAll('.writer').forEach(w=>{
      const t=w.querySelector('textarea'),h={back:[],forward:[]};
      histories.set(t,h);
      t.onbeforeinput=()=>{if(h.back.length>60)h.back.shift();h.back.push(t.value);h.forward=[];};
      w.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
        const cmd=btn.dataset.format;
        if(cmd==='undo'||cmd==='redo'){
          const [a,b]=cmd==='undo'?[h.back,h.forward]:[h.forward,h.back];
          if(a.length){b.push(t.value);t.value=a.pop();refresh();}
          t.focus();return;
        }
        const a=t.selectionStart,b=t.selectionEnd,part=t.value.slice(a,b)||'Текст';
        const prefix=cmd==='heading'?'## ':cmd==='list'?'• ':'1. ';
        const text=cmd==='bold'?'**'+part+'**':(a&&t.value[a-1]!=='\n'?'\n':'')+
          part.split('\n').map((s,i)=>(cmd==='list-ordered'?(i+1)+'. ':prefix)+s).join('\n');
        change(t,t.value.slice(0,a)+text+t.value.slice(b));
        const start=a+text.indexOf(part.split('\n')[0]);t.setSelectionRange(start,start+part.length);
      });
    });
    $('#generate').onclick=()=>{
      if(!f.name.value.trim()){f.name.focus();return;}
      if(f.description.value && !confirm('Замінити поточний опис?'))return;
      const lines=[f.name.value.trim(),[f.brand.value,f.series.value].filter(Boolean).join(' · '),'Стан — '+f.condition.value,
        ...specValues().map(pair=>'• '+pair.join(' — '))];
      change(f.description,lines.filter(Boolean).join('\n'));
    };
    const status=$('#shop-error'),err=$('#photo-error');
    function refresh(){
      updateSpecs();
      const available=+f.stock.value>=(+f.min.value||1);
      $('#spec-area').hidden=!cat();$('#spec-hint').hidden=!!cat();
      $('#sample-name').textContent=f.name.value||'Назва не додана';
      $('#sample-stock').textContent=available?'Є в наявності':'Немає в наявності';
      $('#sample-price').textContent=money(f.promo.value||f.price.value||0);
      $('#sample b').textContent=f.promo.value||f.old.value?'Акція':f.condition.value;
      form.querySelectorAll('[maxlength]').forEach(el=>{
        const counter=el.closest('.writer,.title-input')?.querySelector('small');
        if(counter) counter.textContent=el.value.length+' / '+el.maxLength;
      });
      const checks=[['Вибрати категорію',cat()],['Внести назву',f.name.value.trim()],['Вказати ціну',+f.price.value>0],
        ['Вказати наявність',f.stock.value!==''&&+f.stock.value>=0],['Додати опис',f.description.value.trim()],
        ['Додати фото',photos.length],['Заповнити характеристики',specValues().some(a=>a.every(Boolean))]];
      const n=checks.filter(c=>c[1]).length;
      $('#score').textContent='Заповнено '+n+'/7';$('progress').value=n;
      $('#steps').innerHTML=checks.map(([label,ok])=>`<li class="${ok?'done':''}">${ok?'✓':'○'}　${label}</li>`).join('');
      if(editing) form.querySelector('[type=submit]').textContent=f.review.checked?'На модерацію':p.publication==='active'?'Зберегти':'Опублікувати';
    }
    form.oninput=()=>{refresh();status.textContent='';};
    function paint(){
      const preview=$('#sample img');
      preview.hidden=!photos.length;$('#sample span').hidden=!!photos.length;
      if(photos.length)preview.src=photos[0].src;
      $('#pictures').replaceChildren();
      photos.forEach((photo,i)=>{
        const tile=document.createElement('div');
        tile.innerHTML=`<img alt="Фото ${i+1}"><button type="button" ${i?'':'disabled'}>${i?'На головне':'Головне'}</button><button type="button" aria-label="Прибрати фото">×</button>`;
        tile.firstElementChild.src=photo.src;
        tile.children[1].onclick=()=>{photos.unshift(...photos.splice(i,1));paint();};
        tile.lastElementChild.onclick=()=>{photos.splice(i,1);if(photo.file)URL.revokeObjectURL(photo.src);paint();};
        $('#pictures').append(tile);
      });
      refresh();
    }
    let busy=false;
    async function addPhotos(input){
      if(busy)return;
      busy=true;err.textContent='Завантаження…';
      try{
        const files=await input();
        for(const file of files){
          if(!formats[file.type]||file.size>10485760)throw Error('Перевірте формат і розмір фото.');
          if(photos.length>=15||photos.reduce((n,p)=>n+(p.file?.size||0),file.size)>104857600)throw Error('Ліміт галереї — 15 фото, до 100 МБ нових файлів.');
          const img=new Image();img.src=URL.createObjectURL(file);
          try{await img.decode();}catch{URL.revokeObjectURL(img.src);throw Error('Не вдалося прочитати зображення.');}
          photos.push({file,src:img.src});
        }
        err.textContent='';
      }catch(e){err.textContent=e.message;}
      finally{busy=false;paint();}
    }
    $('.photo-tabs').querySelectorAll('button').forEach((b,i,all)=>b.onclick=()=>{
      all.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
      $('#drop').hidden=!!i;$('#by-url').hidden=!i;
    });
    $('#browse').onclick=()=>$('#files').click();
    $('#files').onchange=e=>{const files=[...e.target.files];e.target.value='';addPhotos(()=>files);};
    $('#drop').ondragover=e=>e.preventDefault();
    $('#drop').ondrop=e=>{e.preventDefault();const files=[...e.dataTransfer.files];addPhotos(()=>files);};
    $('#import').onclick=()=>addPhotos(async()=>{
      const file=await remotePhoto(f.source.value);
      f.source.value='';return [file];
    });
    function invalid(el,message){
      status.textContent=message;
      const parent=el.closest('details');if(parent)parent.open=true;
      el.scrollIntoView({block:'center'});el.focus();
    }
    async function save(inactive){
      if(busy)return;
      const v=Object.fromEntries(new FormData(form));
      if(!cat())return invalid(f.category,'Виберіть категорію зі списку.');
      if(!v.name.trim()||/[<>"]/.test(v.name))return invalid(f.name,'Укажіть назву без символів <, > та ".');
      for(const el of form.querySelectorAll('input[type=number]'))if(!el.validity.valid)return invalid(el,el.validationMessage);
      if(v.old&&+v.old<=+v.price)return invalid(f.old,'Стара ціна має перевищувати звичайну.');
      if(v.promo&&+v.promo>=+v.price)return invalid(f.promo,'Промоціна має бути нижчою за звичайну.');
      if(+v.min>(+v.max||999))return invalid(f.max,'Максимум має бути не меншим за мінімум.');
      if(!photos.length)return invalid($('#browse'),'Додайте хоча б одне фото.');
      if(specValues().some(pair=>!pair.every(Boolean)))return invalid($('#add-spec'),'Заповніть назву і значення характеристики.');
      const keys=specValues().map(([key])=>key.toLowerCase());
      if(new Set(keys).size!==keys.length)return invalid($('#add-spec'),'Назви характеристик не мають повторюватися.');
      busy=true;
      const controls=[...form.querySelectorAll('input,button,textarea,select')].filter(el=>!el.disabled);
      controls.forEach(el=>el.disabled=true);
      try{
        for(const photo of photos){
          if(photo.path)continue;
          status.textContent='Завантаження фото…';
          photo.path=await upload(photo.file);
        }
        status.textContent='Збереження…';
        const publication=inactive?'inactive':v.review?'review':'active';
        const details={type:type.value,photos:photos.map(x=>x.path),specs:specValues(),min:+v.min||1,max:+v.max||999,
          base:+v.price,old:+v.old||null,promo:+v.promo||null};
        for(const key of ['brand','series','sku','offer','condition','ru','descriptionRu','short','shortRu'])details[key]=v[key].trim();
        await api('product',{id:p.id,version:p.version,oldStock:p.stock,category:cat().id,name:v.name.trim(),
          image:photos[0].path,price:+v.promo||+v.price,oldPrice:+v.old||(v.promo?+v.price:null),
          stock:+v.stock,description:v.description.trim(),details,publication});
        location.assign(url('products')+'?status='+publication);
      }catch(e){status.textContent=e.message;busy=false;controls.forEach(el=>el.disabled=false);}
    }
    form.onsubmit=e=>{e.preventDefault();save(false);};
    $('#inactive').onclick=()=>save(true);
    paint();
  }
  return {editor,dashboard,addMenu,bindMenu,remotePhoto,upload,formats};
})();
