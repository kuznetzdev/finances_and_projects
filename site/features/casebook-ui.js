import {formulaMarkup} from './math-ui.js';
import {CASE_BANK, CASE_CHECKPOINTS, CASE_GROUPS, availableCases, nextCase, recordRecent, verifyCheckpoint, CASE_BY_ID} from '../engine/casebook.js';
import {recordSkip} from '../engine/attempts.js';
import {chooseFresh} from '../engine/scheduler.js';
import {SECTION4_PATH} from '../data/section4-path.js';
import {INSTRUMENT_PATH} from '../data/instrument-path.js';

const state={group:'Все направления',collection:'all',id:null,index:0,showReference:false,search:'',revealedStep:null,revealedHint:null,hintLevel:0,filtersOpen:false};
const MIN_REASONING_LENGTH=80;
let deps, pendingSave=null;
function flushDraft(){if(pendingSave!==null){clearTimeout(pendingSave);pendingSave=null;}deps?.save();}
function saveDraftSoon(){if(pendingSave!==null)clearTimeout(pendingSave);pendingSave=setTimeout(()=>{pendingSave=null;deps?.save();},450);}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{if(pendingSave!==null)flushDraft();});
function stepSolved(checkpoints,d,count){
 if(checkpoints)return checkpoints.reduce((total,q,i)=>total+(d.checked?.[i]===true&&verifyCheckpoint(q,d.answers?.[i])===true?1:0),0);
 let countSolved=0;
 for(let i=0;i<count;i++)if(d.reviewed?.[i]==='understood'&&(d.notes?.[i]??'').trim().length>=MIN_REASONING_LENGTH)countSolved++;
 return countSolved;
}
function updateProgressUI(checkpoints,d,count){const solved=stepSolved(checkpoints,d,count);const number=$('.case-workpad-head strong');if(number)number.textContent=`${solved}/${count}`;const bar=$('.case-segment-track');if(bar){bar.setAttribute('aria-valuenow',String(solved));bar.querySelector('span').style.width=`${solved/count*100}%`;}const complete=$('#bank-complete');if(complete){complete.disabled=solved!==count;complete.title=solved===count?'':'Сначала пройдите все этапы';}}
function invalidateCompletion(item){if(deps.stats.caseCompleted?.[item.id]){delete deps.stats.caseCompleted[item.id];$('.case-success')?.remove();}}

const safe=()=>deps.stats.caseDrafts ??= {};
const draft=()=>safe()[state.id] ??= {answers:{}, checked:{}, notes:{}, reviewed:{}};
const isExamCase=item=>item?.id.startsWith('PREP26-')||item?.id.startsWith('ZACHET50-');
const examCases=CASE_BANK.filter(isExamCase);
const scopedCases=(group=state.group,query=state.search)=>availableCases(group,query).filter(item=>state.collection!=='exam'||isExamCase(item));
const scopedGroups=()=>state.collection==='exam'?['Все направления',...new Set(examCases.map(item=>item.group))]:CASE_GROUPS;
function filters(){
 const cases=scopedCases(),isExam=state.collection==='exam';
 const collectionLink=kind=>'?page=practice&mode=bank&collection='+kind+'&case='+encodeURIComponent(kind==='exam'&&!isExamCase(CASE_BY_ID.get(state.id))?'ZACHET50-01':state.id);
 const completed=(isExam?examCases:CASE_BANK).filter(item=>deps.stats.caseCompleted?.[item.id]).length;
 const counter=isExam?`Корпфин · ${examCases.length} задач к зачету · ${completed} изучено`:`${CASE_BANK.length} разобранных задач из банка · ${completed} изучено`;
 return `<section class="case-toolbar" aria-label="Поиск по банку">
 <div class="case-collection-switch" role="group" aria-label="Подборки задач">
 <a href="${collectionLink('all')}" class="case-collection-option ${isExam?'':'active'}" data-case-collection="all" ${isExam?'':'aria-current="true"'}>Все задачи <small>${CASE_BANK.length}</small></a>
 <a href="${collectionLink('exam')}" class="case-collection-option ${isExam?'active':''}" data-case-collection="exam" ${isExam?'aria-current="true"':''}>Корпфин · к зачету <small>${examCases.length}</small></a>
 </div>
 <div class="focus-toolbar bank-focus-toolbar"><details class="focus-settings" id="bank-filters" ${state.filtersOpen?'open':''}><summary><span class="focus-summary-copy"><strong>Выбрать задачу</strong><small>${deps.escape(state.group)}</small></span></summary><div class="focus-settings-body"><div class="case-filter-row"><label class="case-filter"><span>Раздел</span><select id="bank-group">${scopedGroups().map(g=>`<option value="${deps.escape(g)}" ${g===state.group?'selected':''}>${deps.escape(g)}</option>`).join('')}</select></label><label class="case-filter"><span>Поиск по банку</span><input id="bank-search" type="search" value="${deps.escape(state.search)}" placeholder="Например: облигации, DCF, ликвидность" autocomplete="off"></label><label class="case-filter"><span>Задача</span><select id="bank-select">${cases.map(c=>`<option value="${c.id}" ${c.id===state.id?'selected':''}>${c.id} · ${deps.escape(c.title)}</option>`).join('')||'<option value="">Ничего не найдено</option>'}</select></label></div></div></details><button type="button" class="button secondary" id="bank-random" ${cases.length?'':'disabled'}><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="#icon-refresh"></use></svg> Новая задача</button></div><p class="case-counter">${counter} · <span id="bank-match-count" role="status" aria-live="polite">${cases.length} найдено по фильтру</span> · решения с оговорками обозначены отдельно</p></section>`;
}
function section4PathMarkup(){
 const links=(ids,kind)=>ids.map(id=>{
  const title=kind==='case'?CASE_BY_ID.get(id)?.title??id:id;
  const url=kind==='case'?'?page=practice&mode=bank&case='+encodeURIComponent(id):
   '?page=paradoxes&paradox='+encodeURIComponent(id);
  return `<a class="section4-path-link" href="${url}">${deps.escape(kind==='case'?id+' · '+title:'Парадокс '+id.replace('s4-p','4.'))}</a>`;
 }).join('');
 return `<details class="section4-path" id="section4-learning-path">
 <summary>Учебный маршрут 4.1–4.3 <span>12 тем · 8 задач из лекционного PDF</span></summary>
 <p class="section4-path-intro">Изучите идею и допущения, решите фиксированную задачу, затем проверьте себя парадоксом. Существующие задания не дублируются: маршрут ссылается на них.</p>
 <div class="section4-path-grid">${SECTION4_PATH.map(x=>`<article class="section4-path-topic">
  <h3>${deps.escape(x.id+' '+x.title)}</h3><p>${deps.escape(x.concept)}</p>
  <p><strong>Как рассуждать:</strong> ${deps.escape(x.reason)}</p>
  <div class="section4-path-links"><strong>Решённые задачи</strong>${links(x.cases,'case')}</div>
  <div class="section4-path-links"><strong>Вопросы для обсуждения</strong>${links(x.paradoxes,'paradox')}</div>
  <small>Источник: ${deps.escape(x.source)}</small>
 </article>`).join('')}</div></details>`;
}
function instrumentPathMarkup(){
 return `<details class="section4-path" id="instruments-learning-path">
 <summary>Облигации и опционы <span>5 тем · дюрация, YTM, CALL и PUT</span></summary>
 <p class="section4-path-intro">В обучающих примерах по облигациям используются данные лекции. Задачи по финансовым опционам обозначены как авторское дополнение. Выберите тему, решите пример, затем найдите соответствующий генератор в практическом тренажёре.</p>
 <div class="section4-path-grid">${INSTRUMENT_PATH.map(x=>`<article class="section4-path-topic">
  <h3>${deps.escape(x.id+' '+x.title)}</h3>
  <p>${deps.escape(x.concept)}</p>
  <p><strong>Как решать и что проверить:</strong> ${deps.escape(x.reason)}</p>
  <div class="section4-path-links"><strong>Разобранные задания</strong>
   ${x.cases.map(id=>`<a class="section4-path-link" href="?page=practice&mode=bank&case=${encodeURIComponent(id)}">${deps.escape(id+' · '+(CASE_BY_ID.get(id)?.title??id))}</a>`).join('')}
  </div><p><strong>Генератор задач:</strong> ${deps.escape(x.generator)}</p>
  <small>Источник: ${deps.escape(x.source)}</small>
 </article>`).join('')}</div></details>`;
}
function examPrepPathMarkup(){
 const old=CASE_BANK.filter(item=>item.id.startsWith('PREP26-'));
 const newCases=CASE_BANK.filter(item=>item.id.startsWith('ZACHET50-'));
 const groups=[...new Set(newCases.map(item=>item.group))];
 const caseLink=item=>'<a class="section4-path-link" href="?page=practice&mode=bank&case='+encodeURIComponent(item.id)+'">'+deps.escape(item.id+' · '+item.title)+'</a>';
 return `<details class="section4-path" id="exam-prep-learning-path">
 <summary>Корпфин: подготовка к контрольной / зачету <span>${newCases.length} задач №1–55 + ${old.length} ранее решенных</span></summary>
 <p class="section4-path-intro">Единый маршрут подготовки по всем блокам курса. Условия №1–50 сохранены из DOCX, а №51–55 добавлены из отдельного задания пользователя. У задач есть пошаговые расчеты и контрольные ответы; неоднозначности отмечены отдельно. Начните с выбора тематического блока, а затем решайте промежуточные этапы. Подсказки раскрываются последовательно: смысл → формула → подстановка. В спорных условиях допущения указаны в разборе.</p>
 <div class="section4-path-grid">${groups.map(group=>`<article class="section4-path-topic">
  <h3>${deps.escape(group)}</h3><div class="section4-path-links">${newCases.filter(item=>item.group===group).map(caseLink).join('')}</div>
 </article>`).join('')}
 <article class="section4-path-topic"><h3>Ранее добавленные разборы для контрольной</h3>
 <p>Дополнительные 13 задач сохранены в общем маршруте, без дублирования и сброса прогресса.</p>
 <div class="section4-path-links">${old.map(caseLink).join('')}</div></article></div></details>`;
}
function selectCase(id,remember=true){
 if(!CASE_BY_ID.has(id))return;
 flushDraft();state.id=id;state.index=0;state.showReference=false;state.revealedStep=null;state.revealedHint=null;
 if(remember){deps.stats.recentCases=recordRecent(deps.stats.recentCases??[],id,24);deps.save();}
 const url=new URL(location.href);url.searchParams.set('mode','bank');url.searchParams.set('case',id);url.searchParams.set('collection',state.collection);history.replaceState({},'',url);
 render();
}
function render(){
 const previousFilters=$('#bank-filters');if(previousFilters)state.filtersOpen=previousFilters.open;
 if(pendingSave!==null)flushDraft();
 const item=CASE_BY_ID.get(state.id), checkpoints=CASE_CHECKPOINTS[item.id]??null;
 const d=draft(),count=checkpoints?.length??item.steps.length,idx=Math.min(state.index,count-1);
 const solved=stepSolved(checkpoints,d,count);
 if(solved!==count&&deps.stats.caseCompleted?.[item.id]){delete deps.stats.caseCompleted[item.id];deps.save();}
 state.index=idx;
 const numerical=!!checkpoints, step=checkpoints?.[idx];
 let activity='';
 if(numerical){
  const current=d.answers[idx]??'', feedback=d.checked[idx]===true&&verifyCheckpoint(step,current)!==true?null:d.checked[idx];
  const label=deps.escape(step.label);
  const hintExpanded=state.revealedHint===`${item.id}:${idx}`;
  const hintLevels=Array.isArray(step.hint?.levels)?step.hint.levels:null;
  const hintDepth=hintExpanded?Math.max(1,Math.min(state.hintLevel,hintLevels?.length??1)):0;
  const hintTitle=hintLevels?
   (!hintExpanded?'Подсказка 1 из '+hintLevels.length:
    hintDepth<hintLevels.length?'Следующая подсказка '+(hintDepth+1)+' из '+hintLevels.length:'Скрыть подсказки'):
   (hintExpanded?'Скрыть подсказку':'Подсказка к расчёту');
  const hintBody=hintLevels?
   `<p>${deps.escape(hintLevels[0])}</p>
    ${hintDepth>=2?`<div class="glossary-formula-equation">${formulaMarkup(hintLevels[1],deps.escape)}</div>`:''}
    ${hintDepth>=3?`<p class="case-hint-last">${deps.escape(hintLevels[2])}</p>`:''}`:
   `<p>${deps.escape(step.hint?.guide??'')}</p><div class="glossary-formula-equation">${formulaMarkup(step.hint?.formula??'',deps.escape)}</div>`;
  const hint=step.hint? `<div class="case-step-help">
   <button type="button" id="bank-step-hint" class="case-hint-toggle" aria-expanded="${hintExpanded}" aria-controls="bank-step-hint-content">
     <svg class="ui-icon" aria-hidden="true" focusable="false"><use href="#icon-bulb"></use></svg>
     ${hintTitle}
   </button>
   ${hintExpanded?`<div class="case-hint-panel" id="bank-step-hint-content" role="region" aria-label="Подсказка к расчёту">${hintBody}</div>`:''}
  </div>`:'';
  activity=`<div class="case-step-heading"><span>ШАГ ${idx+1} / ${count}</span><h3>${label}</h3><p>Ответ в ${deps.escape(step.unit)}. Дробные числа можно вводить через запятую или точку.</p></div><form id="bank-answer-form" class="case-answer-form"><label for="bank-answer">Ваш расчёт</label><div class="case-number-wrap"><input id="bank-answer" type="text" inputmode="decimal" autocomplete="off" value="${deps.escape(current)}" placeholder="Введите число"><span>${deps.escape(step.unit)}</span></div><div id="bank-feedback" class="case-feedback" aria-live="polite">${feedback===true?'<strong class="case-ok">Верно.</strong>':feedback===false?'<strong class="case-bad">Ответ пока не совпадает. Проверь единицы и промежуточные расчёты.</strong>':''}</div><button class="button primary" type="submit">Проверить шаг</button>${hint}</form>`;
 }else{
  const content=d.notes[idx]??'',revealed=state.revealedStep===`${item.id}:${idx}`;
  activity=`<div class="case-step-heading"><span>ЭТАП ${idx+1} / ${count}</span><h3>Разберите решение: часть ${idx+1}</h3><p>Запишите формулу, ход вычислений или объяснение своими словами. Эти этапы проверяются самостоятельно, потому что единственного машинно проверяемого ответа может не быть.</p></div><label class="case-note-label" for="bank-notes">Ваш ход решения</label><textarea id="bank-notes" class="case-notes" rows="5" placeholder="Что известно? Какую формулу примените? Какие допущения понадобятся?">${deps.escape(content)}</textarea><p class="case-reasoning-note" id="bank-reasoning-note" aria-live="polite">Для отметки этапа напиши ответ от ${MIN_REASONING_LENGTH} символов. ${content.trim().length} / ${MIN_REASONING_LENGTH}</p><button type="button" class="button secondary" id="bank-compare" aria-expanded="${revealed}">${revealed?'Скрыть эталон':'Сравнить с решением'}</button>${revealed?`<div class="case-reference-piece formatted-bank"><div class="case-piece-title">Разбор из банка задач</div>${item.steps[idx]}</div><div class="case-assessment" aria-label="Самооценка этапа"><button type="button" class="button secondary" id="bank-review">Нужно повторить</button><button type="button" class="button primary" id="bank-understood" ${content.trim().length>=MIN_REASONING_LENGTH?'':'disabled'}>Разобрался ✓</button></div>`:''}`;
 }
 const completed=deps.stats.caseCompleted?.[item.id];
 deps.root.innerHTML=`${deps.intro('01 / БАНК ЗАДАЧ',state.collection==='exam'?'Корпфин: задачи к зачету':'Разобранные задачи','Учебные условия сохранены. Сначала решите сами, затем проверьте результат по шагам.','01')}${deps.tabs()}${filters()}
 <section class="case-workspace"><article class="case-statement" tabindex="-1"><div class="case-label-row"><span class="case-code">${item.id}</span><span>${deps.escape(item.group)}</span>${completed?'<span class="case-success">Изучено ✓</span>':''}</div><h2>${deps.escape(item.title)}</h2><div class="case-topic">${deps.escape(item.topic.replace(/^\d+(?:[.\d–-]+)?\s*/,'').trim())}</div>${item.caveat?'<div class="case-caution"><strong>Важны допущения.</strong> Сверяйте не только число, но и условия применимости вывода.</div>':''}<div class="formatted-bank case-condition">${item.conditionHtml}</div><div class="case-footnote">Источник: ${deps.escape(item.source)}.</div></article>
 <section class="case-workpad" aria-label="Рабочая тетрадь"><div class="case-workpad-head"><div><span class="case-workpad-kicker">РАБОЧАЯ ТЕТРАДЬ</span><h2>${numerical?'Проверьте расчёт':'Сверьте ход решения'}</h2></div><strong>${solved}/${count}</strong></div><div class="case-segment-track" role="progressbar" aria-valuemin="0" aria-valuemax="${count}" aria-valuenow="${solved}"><span style="width:${solved/count*100}%"></span></div>${activity}
 <div class="case-step-nav case-action-dock" role="group" aria-label="Действия с задачей"><button class="button secondary" id="bank-prev" type="button" ${idx===0?'disabled':''}>← Назад</button><span>${idx+1} / ${count}</span><button class="button secondary" id="bank-next" type="button">${idx===count-1?'К началу':'Далее →'}</button><button class="button secondary case-skip" id="bank-skip" type="button">Пропустить задачу →</button></div>
 <button type="button" class="case-solution-toggle" id="bank-solution-toggle" aria-expanded="${state.showReference}">${state.showReference?'Скрыть полный разбор':'Показать полное решение'} <span><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="#icon-chevron"></use></svg></span></button>${state.showReference?`<div class="case-full-solution formatted-bank"><h3>Полное решение из банка</h3>${item.solutionHtml}${item.answerHtml?`<div class="case-source-answer">${item.answerHtml}</div>`:''}</div>`:''}
 <div class="case-finish"><button type="button" class="button secondary" id="bank-repeat">Отложить на повторение</button><button type="button" class="button primary" id="bank-complete" ${solved===count?'':'disabled title="Сначала пройдите все этапы"'}>Отметить изученной ✓</button></div></section></section>
 <section class="focus-learning-paths" aria-label="Учебные маршруты">${state.collection==='exam'?examPrepPathMarkup():section4PathMarkup()+instrumentPathMarkup()}</section>`;
 const filtersPanel=$('#bank-filters');filtersPanel.addEventListener('toggle',()=>{if(filtersPanel.isConnected)state.filtersOpen=filtersPanel.open;});
 $('#bank-group').onchange=ev=>{state.group=ev.target.value;state.search='';const choices=scopedCases(state.group);selectCase(choices[0].id);};
 $('#bank-search').oninput=ev=>{state.search=ev.target.value;const matches=scopedCases(state.group,state.search);$('#bank-select').innerHTML=matches.length?matches.map(c=>`<option value="${c.id}" ${c.id===state.id?'selected':''}>${c.id} · ${deps.escape(c.title)}</option>`).join(''):'<option value="">Ничего не найдено</option>';$('#bank-random').disabled=matches.length===0;$('#bank-match-count').textContent=`${matches.length} найдено по фильтру`;};
 $('#bank-select').onchange=ev=>{state.search='';selectCase(ev.target.value);};
 $('#bank-random').onclick=()=>{const choices=scopedCases();if(!choices.length)return;selectCase(chooseFresh(choices,deps.stats.recentCases??[],Math.random,item=>item.id,8).id);};
 $('#bank-prev').onclick=()=>{state.index=Math.max(0,state.index-1);render();};
 $('#bank-next').onclick=()=>{state.index=(state.index+1)%count;render();};
 $('#bank-skip').onclick=()=>{const pool=scopedCases();if(pool.length<2){deps.notice('В выбранном разделе нет другой задачи');return;}recordSkip(deps.stats,'case');deps.save();selectCase(chooseFresh(pool,deps.stats.recentCases??[],Math.random,item=>item.id,8).id);const heading=deps.root.querySelector('.case-statement');heading?.scrollIntoView({block:'start',behavior:'instant'});heading?.focus({preventScroll:true});deps.notice('Задача пропущена без оценки');};
 $('#bank-solution-toggle').onclick=()=>{state.showReference=!state.showReference;render();};
 $('#bank-repeat').onclick=()=>{deps.stats.caseReview??=[];if(!deps.stats.caseReview.includes(item.id))deps.stats.caseReview.unshift(item.id);deps.save();deps.notice('Задача добавлена на повторение');};
 $('#bank-complete').onclick=()=>{if(stepSolved(checkpoints,d,count)!==count){deps.notice('Сначала завершите все этапы');return;}deps.stats.caseCompleted??={};deps.stats.caseCompleted[item.id]=new Date().toISOString().slice(0,10);deps.stats.caseReview=(deps.stats.caseReview??[]).filter(x=>x!==item.id);deps.save();deps.notice('Задача отмечена как изученная');render();};
 if(numerical){
  if(step.hint)$('#bank-step-hint').onclick=()=>{
   const key=`${item.id}:${idx}`,levels=step.hint.levels;
   if(Array.isArray(levels)&&levels.length>0){
    if(state.revealedHint!==key){state.revealedHint=key;state.hintLevel=1;}
    else if(state.hintLevel<levels.length)state.hintLevel++;
    else{state.revealedHint=null;state.hintLevel=0;}
   }else{state.revealedHint=state.revealedHint===key?null:key;}
   render();$('#bank-step-hint')?.focus({preventScroll:true});
  };
  $('#bank-answer').oninput=ev=>{if(d.answers[idx]===ev.target.value)return;d.answers[idx]=ev.target.value;delete d.checked[idx];invalidateCompletion(item);const feedback=$('#bank-feedback');feedback.textContent='Ответ изменён. Проверьте расчёт повторно.';updateProgressUI(checkpoints,d,count);saveDraftSoon();};
  $('#bank-answer-form').onsubmit=ev=>{ev.preventDefault();const result=verifyCheckpoint(step,d.answers[idx]);if(result===null){deps.notice('Введите ответ');return;}d.checked[idx]=result;deps.save();render();if(result===true&&idx<count-1){deps.notice('Верно. Можно переходить дальше.');}};
 }else{
  $('#bank-notes').oninput=ev=>{const next=ev.target.value.slice(0,10000);if(d.notes[idx]===next)return;d.notes[idx]=next;delete d.reviewed[idx];invalidateCompletion(item);const note=$('#bank-reasoning-note');note.textContent=`Для отметки этапа напиши ответ от ${MIN_REASONING_LENGTH} символов. ${next.trim().length} / ${MIN_REASONING_LENGTH}`;const button=$('#bank-understood');if(button)button.disabled=next.trim().length<MIN_REASONING_LENGTH;updateProgressUI(checkpoints,d,count);saveDraftSoon();};
  $('#bank-compare').onclick=()=>{state.revealedStep=state.revealedStep===`${item.id}:${idx}`?null:`${item.id}:${idx}`;render();$('#bank-compare')?.focus({preventScroll:true});};
  if($('#bank-review'))$('#bank-review').onclick=()=>{d.reviewed[idx]='repeat';invalidateCompletion(item);deps.stats.caseReview??=[];if(!deps.stats.caseReview.includes(item.id))deps.stats.caseReview.unshift(item.id);deps.save();state.index=(idx+1)%count;render();};
  if($('#bank-understood'))$('#bank-understood').onclick=()=>{if((d.notes[idx]??'').trim().length<MIN_REASONING_LENGTH){deps.notice('Сначала запиши собственное объяснение');return;}d.reviewed[idx]='understood';deps.save();state.index=(idx+1)%count;render();};
 }
}
function $(selector){return deps.root.querySelector(selector);}
export function setupCasebook({root,stats,save,notice,escape,intro,tabs,initialId=null,initialCollection=null}){
 deps={root,stats,save,notice,escape,intro,tabs};
 // Legacy links to an exam task without a collection parameter still open its collection.
 state.collection=initialCollection==='exam'||(initialCollection===null&&isExamCase(CASE_BY_ID.get(initialId)))?'exam':'all';
 if(initialId&&CASE_BY_ID.has(initialId)&&state.collection==='exam'&&!isExamCase(CASE_BY_ID.get(initialId)))state.collection='all';
 if(initialId&&CASE_BY_ID.has(initialId)&&initialId!==state.id){
  state.id=initialId;
  state.group=state.collection==='exam'?'Все направления':CASE_BY_ID.get(initialId).group;
  state.search='';state.index=0;state.revealedStep=null;state.revealedHint=null;state.showReference=false;
 }
 if(!state.id||(state.collection==='exam'&&!isExamCase(CASE_BY_ID.get(state.id)))){
  state.id=state.collection==='exam'?'ZACHET50-01':nextCase(stats.recentCases??[]).id;
  state.search='';state.index=0;stats.recentCases=recordRecent(stats.recentCases??[],state.id,24);save();
 }
 if(state.collection==='exam'||initialCollection==='all')state.group='Все направления';
 render();
}
