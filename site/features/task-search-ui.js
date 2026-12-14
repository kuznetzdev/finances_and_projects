/** Independent of #content: searching must never replace an active exercise or draft. */
const root=document.getElementById('task-search');
if(root){
 const input=document.getElementById('task-search-input'),scope=document.getElementById('task-search-scope');
 const status=document.getElementById('task-search-status'),list=document.getElementById('task-search-results');
 const more=document.getElementById('task-search-more'),form=document.getElementById('task-search-form');
 let catalogPromise=null,revision=0,timer=null,hits=[],shown=8;
 const remember=()=>{try{sessionStorage.setItem('finpraktika.search.v1',JSON.stringify({query:input.value,scope:scope.value}));}catch{/* Optional convenience; search still works without browser storage. */}};
 try{
  const saved=JSON.parse(sessionStorage.getItem('finpraktika.search.v1'));
  if(typeof saved?.query==='string')input.value=saved.query.slice(0,200);
  if(['all','bank','generator','exam'].includes(saved?.scope))scope.value=saved.scope;
 }catch{/* Missing, disabled or stale preferences do not affect exercises. */}
 const element=(tag,text,className)=>{const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el;};
 const draw=()=>{
  list.replaceChildren();
  for(const hit of hits.slice(0,shown)){
   const doc=hit.document,li=document.createElement('li'),link=document.createElement('a');
   link.href=doc.href;link.dataset.taskId=doc.id;
   const type=doc.kind==='bank'?(doc.exam?'К зачету':'Задача из курса'):'Генератор · уровень '+doc.level;
   link.append(element('span',type,'search-hit-type'),element('strong',doc.title),element('span',hit.reason,'search-hit-reason'));
   link.addEventListener('click',remember);li.append(link);list.append(li);
  }
  more.hidden=hits.length<=shown;
  const correction=hits[0]?.correction?'Раскладка исправлена: «'+hits[0].correction+'». ':'';
  status.textContent=hits.length?correction+'Найдено: '+hits.length+'. Показано: '+Math.min(shown,hits.length)+'.':'По этому запросу задач не найдено. Сократите запрос'+(scope.value==='all'?'.':' или выберите «Все задачи».');
 };
 const run=async()=>{
  const ticket=++revision,query=input.value.trim();shown=8;hits=[];list.replaceChildren();more.hidden=true;
  if(!query){status.textContent='Введите тему или вопрос.';form.removeAttribute('aria-busy');return;}
  if(query.length>200){status.textContent='Сократите запрос до 200 символов.';form.removeAttribute('aria-busy');return;}
  status.textContent='Поиск…';form.setAttribute('aria-busy','true');
  try{
   catalogPromise??=import('../engine/task-search.js');
   const catalog=await catalogPromise;
   if(ticket!==revision||!root.open)return;
   hits=catalog.searchTasks(query,{scope:scope.value,limit:catalog.TASK_DOCUMENTS.length});draw();
  }catch{
   catalogPromise=null;
   if(ticket===revision)status.textContent='Не удалось загрузить поиск. Проверьте соединение и повторите ввод.';
  }finally{if(ticket===revision)form.removeAttribute('aria-busy');}
 };
 input.addEventListener('input',()=>{++revision;clearTimeout(timer);timer=setTimeout(run,100);});
 scope.addEventListener('change',()=>{clearTimeout(timer);run();});
 form.addEventListener('submit',event=>{event.preventDefault();clearTimeout(timer);run();});
 more.addEventListener('click',()=>{const previous=shown;shown+=8;draw();list.querySelectorAll('a')[previous]?.focus();});
 root.addEventListener('toggle',()=>{
  if(root.open){input.focus({preventScroll:true});run();}
  else{++revision;clearTimeout(timer);form.removeAttribute('aria-busy');}
 });
 root.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();root.open=false;root.querySelector('summary').focus();return;}
  if(event.key!=='ArrowDown'&&event.key!=='ArrowUp')return;
  const links=[...list.querySelectorAll('a')],index=links.indexOf(document.activeElement);
  if(document.activeElement!==input&&index<0)return;
  if(!links.length)return;
  event.preventDefault();
  if(event.key==='ArrowUp'&&index===0)input.focus();
  else links[index<0?(event.key==='ArrowDown'?0:links.length-1):Math.min(links.length-1,Math.max(0,index+(event.key==='ArrowDown'?1:-1)))]?.focus();
 });
}
