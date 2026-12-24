window.WideImport=({products,categories,url,api})=>{
  const host=document.querySelector('#editor');
  const $=s=>host.querySelector(s);
  const attr=WideAttributes;
  const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const base=['Артикул *','Назва *','Ціна, ₴ *','Залишок, шт. *','Фото *','Бренд','Серія','Опис','Стара ціна, ₴','Промоціна, ₴','Стан','Мін. у кошику','Макс. у кошику'];
  const columns=type=>[...base,...attr.labels(type)];
  const normal=s=>s.trim().toLowerCase();
  const conditions=['Новий','Відновлений','Б/В','Уцінка'];
  const maxRows=100;
  host.innerHTML=`<div class="batch">
    <section><h2><span>1</span> Шаблон товарів</h2>
      <p>Один файл для однієї категорії та типу. У шаблоні вже будуть відповідні характеристики.</p>
      <div class="shop-fields">
        <label>Категорія<select id="batch-category"><option value="">Виберіть категорію</option>${categories.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
        <label>Тип товару<select id="batch-type" disabled></select></label>
      </div>
      <div id="column-preview"></div>
      <button id="download-xlsx" class="outline" disabled><i data-lucide="download"></i>Завантажити шаблон .xlsx</button>
    </section>
    <section><h2><span>2</span> Завантаження</h2>
      <p>Заповніть до 100 рядків на аркуші «Товари». Зірочкою позначені обов’язкові поля. Ціни вказуйте в цілих гривнях.</p>
      <p>У колонці «Фото» вкажіть назви файлів або прямі HTTPS-посилання через крапку з комою. Додайте відповідні файли нижче. Перше фото буде головним.</p>
      <div class="batch-files">
        <label>Таблиця Excel · до 5 МБ<input id="xlsx-file" type="file" accept=".xlsx"></label>
        <label>Фото з пристрою · до 10 МБ кожне<input id="batch-photos" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif"></label>
      </div>
      <button class="primary" id="check-xlsx" disabled><i data-lucide="file-check-2"></i>Перевірити файл</button>
    </section>
    <output id="batch-message" role="status"></output>
    <section id="batch-preview" hidden>
      <h2><span>3</span> Перевірка й імпорт</h2>
      <p id="batch-summary"></p>
      <div class="matrix"><table><thead><tr><th>Рядок</th><th>Артикул</th><th>Товар</th><th>Ціна, ₴</th><th>Залишок</th><th>Результат</th></tr></thead><tbody></tbody></table></div>
      <div class="buttons"><label>Після імпорту<select id="batch-state">
        <option value="inactive">Зберегти неактивними</option><option value="review">Надіслати на модерацію</option><option value="active">Опублікувати</option>
      </select></label><button id="batch-save" class="primary">Імпортувати</button>
      <a class="link" href="${url('products')}">До списку товарів →</a></div>
      <output id="batch-result" role="status"></output>
    </section></div>`;
  const cat=$('#batch-category'), type=$('#batch-type'), file=$('#xlsx-file'), pics=$('#batch-photos');
  const download=$('#download-xlsx'), check=$('#check-xlsx'), submit=$('#batch-save');
  const message=$('#batch-message'), result=$('#batch-result'), preview=$('#batch-preview');
  const category=()=>categories.find(c=>c.id===cat.value);
  function clear(){
    preview.hidden=true;
    message.textContent=result.textContent='';
    check.disabled=!file.files.length;
  }
  function selectType(){
    clear();
    $('#column-preview').textContent=cat.value?attr.labels(type.value).join(' · '):'';
    download.disabled=!cat.value;
  }
  cat.onchange=()=>{
    const choices=attr.options(category());
    type.innerHTML='<option value="">Загальні характеристики</option>'+choices.map(t=>`<option>${esc(t)}</option>`).join('');
    type.disabled=!cat.value;
    if(choices.length===1)type.value=choices[0];
    selectType();
  };
  type.onchange=selectType;
  file.onchange=pics.onchange=clear;
  cat.onchange();

  async function workbook(){
    if(!window.ExcelJS)await new Promise((ok,fail)=>{
      const script=document.createElement('script');
      script.onload=ok;
      script.onerror=()=>fail(Error('Не вдалося завантажити модуль Excel. Оновіть сторінку.'));
      script.src='admin/vendor/exceljs.min.js';
      document.head.append(script);
    });
    return new ExcelJS.Workbook();
  }
  let busy=false, rows=[];
  async function run(action){
    if(busy)return;
    busy=true;
    const controls=[...host.querySelectorAll('input,select,button')].filter(el=>!el.disabled);
    controls.forEach(el=>el.disabled=true);
    message.textContent='';
    try{await action();}
    catch(e){message.textContent=e.message||'Не вдалося обробити файл.';}
    finally{
      busy=false;
      controls.forEach(el=>el.disabled=false);
      submit.disabled=!rows.some(r=>!r.error&&!r.saved)||rows.some(r=>r.error&&!r.attempted);
    }
  }
  download.onclick=()=>run(async()=>{
    const book=await workbook(), headers=columns(type.value);
    const sheet=book.addWorksheet('Товари',{views:[{state:'frozen',xSplit:2,ySplit:1}]});
    sheet.columns=headers.map((header,i)=>({header,width:Math.max(header.length+6,[20,40,17,20,44,20,20,50][i]||22)}));
    sheet.getColumn(1).numFmt='@';
    sheet.getColumn(5).numFmt='@';
    sheet.getRow(1).height=30;
    sheet.getRow(1).eachCell((cell,i)=>{
      cell.font={bold:true,color:{argb:'FFFFFFFF'}};
      cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:i<=5?'FF8213DF':i<=base.length?'FF442968':'FF5B428B'}};
      cell.alignment={vertical:'middle',indent:1};
    });
    sheet.autoFilter={from:{row:1,column:1},to:{row:1,column:headers.length}};
    const info=book.addWorksheet('WIDE');
    info.getColumn(1).width=25;info.getColumn(2).width=85;
    info.addRows([['WIDE • Імпорт','Не змінюйте цей аркуш. Заповніть аркуш «Товари».'],
      ['Код категорії',cat.value],['Тип товару',type.value],['Категорія',category().name],
      ['Обов’язкові поля','Артикул, назва, ціна, залишок і фото. Один товар на рядок, до 100 товарів.'],
      ['Артикул','Унікальний для кожного товару. Наявні товари не перезаписуються.'],
      ['Ціна','Цілі гривні без символу ₴. Залишок — ціле число від 0.'],
      ['Фото','Від 1 до 15 імен файлів або HTTPS-посилань через ; наприклад front.jpg;back.png'],
      ['Стан',conditions.join(' / ')],['Характеристики','Непотрібні поля залиште порожніми. Вводьте значення без формул.']]);
    info.getColumn(1).font={bold:true,color:{argb:'FF7225DC'}};
    info.eachRow(row=>{row.height=32;row.alignment={vertical:'middle',wrapText:true};});
    const href=URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a=document.createElement('a');
    a.href=href;a.download='WIDE — '+(type.value||category().name)+'.xlsx';a.click();
    setTimeout(()=>URL.revokeObjectURL(href),30000);
  });

  function cellText(cell){
    const v=cell.value;
    if(v==null)return '';
    if(typeof v==='number'||typeof v==='string')return String(v).trim();
    if(typeof v.hyperlink==='string')return v.hyperlink.trim();
    if(Array.isArray(v.richText))return v.richText.map(p=>p.text).join('').trim();
    throw Error('Колонка '+cell.col+' — введіть значення без формул або дат.');
  }
  function integer(s,title,min,max){
    if(!/^\d+$/.test(s)||+s<min||+s>max)throw Error(title+' — ціле число від '+min+' до '+max+'.');
    return +s;
  }
  function validate(row,inputs,files,known){
    const [sku,name,price,stock,photo,brand,series,description,old,promo,condition,min,max]=inputs;
    if(!sku||sku.length>120)throw Error('Вкажіть артикул до 120 символів.');
    if(known.has(normal(sku)))throw Error('Такий артикул уже існує або повторюється у файлі.');
    known.add(normal(sku));
    if(!name||name.length>255||/[<>"]/.test(name))throw Error('Перевірте назву товару.');
    const basePrice=integer(price,'Ціна',1,100000000);
    const amount=integer(stock,'Залишок',0,2147483647);
    const before=old?integer(old,'Стара ціна',basePrice+1,2147483647):null;
    if(promo&&+promo>=basePrice)throw Error('Промоціна має бути нижчою за звичайну.');
    const sale=promo?integer(promo,'Промоціна',1,basePrice-1):null;
    const low=integer(min||'1','Мінімум',1,999);
    const high=integer(max||'999','Максимум',low,999);
    if(condition&&!conditions.includes(condition))throw Error('Допустимий стан — '+conditions.join(', '));
    const sources=photo.split(';').map(s=>s.trim()).filter(Boolean);
    if(!sources.length||sources.length>15)throw Error('Додайте від 1 до 15 фото.');
    row.photos=sources.map(src=>{
      const file=files.get(normal(src));
      if(file){
        if(!Object.hasOwn(WideShop.formats,file.type)||file.size>10485760)throw Error('Перевірте формат і розмір '+src);
        return {file};
      }
      if(!/^https:\/\//i.test(src))throw Error('Додайте файл '+src+' або вкажіть HTTPS-посилання.');
      return {src};
    });
    if(row.photos.reduce((sum,p)=>sum+(p.file?.size||0),0)>104857600)throw Error('Загальний розмір фото товару перевищує 100 МБ.');
    const specs=attr.labels(type.value).map((label,i)=>[label,inputs[base.length+i]]).filter(pair=>pair[1]);
    const details={type:type.value,sku,brand,series,condition:condition||'Новий',specs,min:low,max:high,base:basePrice,old:before,promo:sale};
    if(new TextEncoder().encode(JSON.stringify(details)).length>190000)throw Error('Скоротіть значення характеристик.');
    row.item={name,category:cat.value,description,details,price:sale||basePrice,oldPrice:before||(sale?basePrice:null),stock:amount};
  }
  function render(){
    const errors=rows.filter(r=>r.error).length;
    const pending=rows.filter(r=>!r.saved).length;
    $('#batch-summary').textContent=[category().name,type.value,'Товарів — '+rows.length,'Помилок — '+errors].filter(Boolean).join(' · ');
    $('#batch-preview tbody').innerHTML=rows.map(r=>`<tr><td>${r.index}</td>${r.summary.map(s=>`<td>${esc(s)}</td>`).join('')}<td class="batch-status" data-error="${!!r.error}">${esc(r.error||(r.saved?'Додано':'Готово'))}</td></tr>`).join('');
    submit.textContent=pending===0?'Імпорт завершено':rows.some(r=>r.attempted)?'Повторити невдалі ('+pending+')':'Імпортувати ('+pending+')';
    preview.hidden=false;
  }

  // Restrict the ZIP directory before ExcelJS decompresses a template.
  function verifySize(data){
    const view=new DataView(data);
    let end=data.byteLength-22;
    while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
    if(end<0)throw Error('Виберіть файл Excel формату .xlsx.');
    let offset=view.getUint32(end+16,true),total=0;
    const count=view.getUint16(end+10,true);
    if(count>256)throw Error('Забагато компонентів книги.');
    for(let i=0;i<count;i++){
      if(offset+46>end||view.getUint32(offset,true)!==0x02014b50)throw Error('Пошкоджена книга Excel.');
      total+=view.getUint32(offset+24,true);
      if(total>25000000)throw Error('Книга завелика. Використайте чистий шаблон WIDE.');
      offset+=46+view.getUint16(offset+28,true)+view.getUint16(offset+30,true)+view.getUint16(offset+32,true);
    }
  }
  check.onclick=()=>run(async()=>{
    rows=[];preview.hidden=true;result.textContent='';
    const chosen=file.files[0];
    if(!chosen||!chosen.name.toLowerCase().endsWith('.xlsx')||chosen.size>5242880)throw Error('Потрібен файл .xlsx до 5 МБ.');
    const book=await workbook(),data=await chosen.arrayBuffer();
    verifySize(data);
    try{await book.xlsx.load(data);}catch{throw Error('Не вдалося прочитати файл Excel. Збережіть його як .xlsx без пароля.');}
    const info=book.getWorksheet('WIDE'),sheet=book.getWorksheet('Товари');
    if(!info||!sheet||book.worksheets.length!==2)throw Error('Використайте завантажений шаблон WIDE з двома аркушами.');
    const id=cellText(info.getCell('B2')),kind=cellText(info.getCell('B3'));
    if(!categories.some(c=>c.id===id))throw Error('Категорія з шаблону недоступна.');
    cat.value=id;cat.onchange();type.value=kind;
    if(type.value!==kind)throw Error('Тип товару змінився. Завантажте новий шаблон.');
    selectType();
    const headers=columns(kind);
    if(headers.some((label,i)=>cellText(sheet.getCell(1,i+1))!==label)||sheet.columnCount>headers.length)
      throw Error('Заголовки змінено. Відновіть колонки шаблону й повторіть перевірку.');
    if(sheet.rowCount>maxRows+1)throw Error('У файлі може бути до 100 товарів. Розділіть його на частини.');
    const files=new Map(),known=new Set(products.map(p=>normal(p.details?.sku||'')));
    for(const pic of pics.files){
      const key=normal(pic.name);
      if(files.has(key))throw Error('Однакові назви фото — '+pic.name);
      files.set(key,pic);
    }
    sheet.eachRow((source,index)=>{
      if(index===1)return;
      const row={index,summary:['','','','']};
      try{
        const values=headers.map((_,i)=>cellText(source.getCell(i+1)));
        if(!values.some(Boolean))return;
        row.summary=values.slice(0,4);
        validate(row,values,files,known);
      }catch(e){row.error=e.message;}
      rows.push(row);
    });
    if(!rows.length)throw Error('На аркуші «Товари» немає заповнених рядків.');
    render();
    for(const [i,row] of rows.entries()){
      if(!row.item)continue;
      const {details,price}=row.item;
      const cells=$('tbody').rows[i].cells;
      cells[3].textContent=price.toLocaleString('uk-UA');
      const info=document.createElement('details');
      const title=document.createElement('summary');
      title.textContent='Фото — '+row.photos.length+' · Полів — '+details.specs.length;
      info.append(title);
      for(const pair of details.specs){
        const line=document.createElement('div');
        line.textContent=pair.join(' — ');
        info.append(line);
      }
      cells[2].append(info);
    }
    if(rows.some(r=>r.error))result.textContent='Виправте позначені рядки та перевірте файл знову. Жодного товару не додано.';
    preview.scrollIntoView({block:'center'});
  });

  submit.onclick=()=>run(async()=>{
    const publication=$('#batch-state').value;
    if(publication==='active'&&!confirm('Опублікувати товари на вітрині WIDE?'))return;
    const fresh=await api('inventory');
    const existing=new Set(fresh.map(p=>normal(p.details?.sku||'')));
    for(const row of rows){
      if(row.saved)continue;
      row.attempted=true;row.error='';
      const cell=$('tbody').rows[rows.indexOf(row)].lastElementChild;
      cell.textContent='Додаємо…';
      try{
        if(existing.has(normal(row.item.details.sku)))throw Error('Артикул уже є в каталозі.');
        let total=0;
        for(const photo of row.photos){
          if(photo.path){total+=photo.size;continue;}
          const image=photo.file||await WideShop.remotePhoto(photo.src);
          total+=image.size;
          if(total>104857600||image.size>10485760||!Object.hasOwn(WideShop.formats,image.type))throw Error('Перевірте формат та розмір фото.');
          const bitmap=await createImageBitmap(image).catch(()=>{throw Error('Фото не читається.');});
          bitmap.close();
          photo.size=image.size;
          photo.path=await WideShop.upload(image);
        }
        const photos=row.photos.map(p=>p.path);
        await api('product',{...row.item,publication,image:photos[0],details:{...row.item.details,photos}});
        row.saved=true;
        products.push(row.item);
      }catch(e){row.error=e.message||'Помилка імпорту';}
      cell.textContent=row.error||'Додано';
      cell.dataset.error=String(!!row.error);
      result.textContent=`Оброблено ${rows.indexOf(row)+1} із ${rows.length}`;
    }
    render();
    const saved=rows.filter(r=>r.saved).length;
    result.textContent=`Додано ${saved} із ${rows.length}. `+(saved<rows.length?'Перевірте помилки. Повторний запуск пропустить уже додані товари.':'');
  });
};
