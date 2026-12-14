import test from 'node:test';
import assert from 'node:assert/strict';
import * as catalog from '../site/engine/task-search.js';
import {createSearchIndex,oneEditApart} from '../site/engine/search.js';
import {CASE_BANK} from '../site/engine/casebook.js';
import {TEMPLATE_CATALOG} from '../site/engine/index.js';

// These are independently selected retrieval expectations, not synonyms exported by the engine.
const queries=[
 ['когда вернутся вложенные деньги',/окупаемост/i],
 ['прибыль есть а денег нет',/прибыль.*ден|ден.*прибыль/i],
 ['купить бизнес в кредит',/LBO/i],
 ['выгоден ли проект',/NPV/i],
 ['сколько стоит компания',/DCF/i],
 ['стоимость собственного капитала',/CAPM/i],
 ['налоговая экономия от долга',/щит/i],
 ['сколько продать чтобы выйти в ноль',/безубыточност/i],
 ['доля инвестора в стартапе',/венчур|pre.money/i],
 ['как долг влияет на прибыль',/рычаг|долг.*доходност/i],
 ['стоимость акции по дивидендам',/Гордон|дивиденд/i],
 ['чувствительность цены облигации к ставке',/дюраци/i],
 ['хватит ли денег погасить кредит',/DSCR|ковенант/i],
 ['деньги заморожены в запасах',/оборотн/i],
 ['оценить бизнес по аналогам',/мультипликатор|аналог/i],
 ['поток всем инвесторам',/FCFF|свободн.*поток/i],
 ['денежный поток собственникам',/FCFE/i],
 ['право отказаться от проекта',/опцион/i],
 ['списание стоимости оборудования',/амортизац/i],
 ['оценка до и после инвестиций',/венчур|pre.money/i],
 ['доходность облигации до погашения',/YTM|погашени/i],
 ['капитал средневзвешенная стоимость',/WACC/i],
 ['облигацыя',/облигаци/i],
 ['ebidta',/EBITDA/i],
 ['облигациями купонными',/купонн/i],
 ['стоимость терминальная',/терминал/i],
 ['npv',/NPV/i],['irr',/IRR/i],['wacc',/WACC/i],['capm',/CAPM/i],
 ['fcff',/FCFF|свободн.*поток/i],['fcfe',/FCFE/i],['ytm',/YTM/i],
 ['срок окупаемости',/окупаемост/i],['амортизацией',/амортизац/i],
 ['оборотного капитала',/оборотн/i],['купить бизнес за счет кредита',/LBO/i],
 ['хватит ли прибыли на проценты',/ICR|ковенант/i],
 ['оценка компании через будущие денежные потоки',/DCF/i],
];

test('unified catalog preserves all IDs, deterministic routes and excludes worked answers',()=>{
 assert.equal(catalog.TASK_DOCUMENTS.length,CASE_BANK.length+TEMPLATE_CATALOG.length);
 const allowed=['id','title','topic','body','kind','group','exam','number','href','level'];
 for(const d of catalog.TASK_DOCUMENTS){
  assert.ok(Object.keys(d).every(k=>allowed.includes(k)),d.id);
  assert.equal(catalog.searchTasks(d.id)[0]?.document.id,d.id);
  const url=new URL(d.href,'https://example.test/course/index.html');
  assert.equal(url.pathname,'/course/index.html');
  assert.equal(url.searchParams.get(d.kind==='bank'?'case':'template'),d.id);
 }
});
test('colloquial, inflected, misspelled and acronym queries have a relevant result among first five',()=>{
 for(const [query,title] of queries){
  const hits=catalog.searchTasks(query,{limit:5});
  assert.ok(hits.some(h=>title.test(h.document.title)),query+': '+hits.map(h=>h.document.title).join(' | '));
 }
});
test('search respects explicit type and exam scopes without silently broadening',()=>{
 for(const scope of ['bank','generator','exam']){
  const hits=catalog.searchTasks('NPV',{scope,limit:1000});
  assert.ok(hits.length);
  assert.ok(hits.every(h=>scope==='exam'?h.document.exam:h.document.kind===scope));
 }
 assert.equal(catalog.searchTasks('valuation-payback',{scope:'bank'}).length,0);
 assert.equal(catalog.searchTasks('космическая пицца абракадабра').length,0);
 assert.equal(catalog.searchTasks('').length,0);
 assert.equal(catalog.searchTasks('x'.repeat(201)).length,0);
 assert.equal(catalog.searchTasks('51')[0].document.id,'ZACHET50-51');
});
test('financial acronyms and distinct multipliers are never treated as synonyms or typos',()=>{
 const names=['FCFF','FCFE','CFO','CFI','CFF','NPV','IRR','EV/EBITDA','P/E','P/S'];
 const index=createSearchIndex(names.map((title,i)=>({id:'code'+i,title})));
 for(const name of names)assert.deepEqual(index.search(name).map(h=>h.document.title),[name],name);
 assert.equal(index.search('ebidta')[0]?.document.title,'EV/EBITDA');
});
test('wrong keyboard layout is a visible fallback, not a silent rewrite of known acronyms',()=>{
 assert.match(catalog.searchTasks('j,kbufwbb')[0]?.correction,/облигации/);
 assert.ok(catalog.searchTasks('j,kbufwbb').some(h=>/облигаци/i.test(h.document.title)));
 assert.equal(catalog.searchTasks('цфсс')[0]?.correction,'wacc');
 assert.ok(catalog.searchTasks('WACC').every(h=>!h.correction));
});
test('single-edit matching is bounded; ties are deterministic and exact titles lead',()=>{
 for(const pair of [['ab','ab'],['ebidta','ebitda'],['hello','helo'],['helo','hello'],['cash','cazh']])assert.equal(oneEditApart(...pair),true);
 for(const pair of [['fcff','dcfe'],['ab','abcd'],['abcd','badc']])assert.equal(oneEditApart(...pair),false);
 const index=createSearchIndex([{id:'a',title:'NPV и IRR'},{id:'b',title:'NPV'},{id:'c',title:'NPV'}]);
 assert.deepEqual(index.search('NPV').map(h=>h.document.id),['b','c','a']);
 assert.deepEqual(index.search('NPV',{limit:1}).map(h=>h.document.id),['b']);
 assert.throws(()=>createSearchIndex([{id:'x'},{id:'x'}]),TypeError);
});

test('request filler is ignored in every Russian word form, but meaningful restrictions remain',()=>{
 assert.deepEqual(catalog.searchTasks('задачи по NPV').map(h=>h.document.id),catalog.searchTasks('NPV').map(h=>h.document.id));
 assert.deepEqual(catalog.searchTasks('рассчитать WACC').map(h=>h.document.id),catalog.searchTasks('WACC').map(h=>h.document.id));
 assert.equal(catalog.searchTasks('№51')[0]?.document.id,'ZACHET50-51');
 const index=createSearchIndex([{id:'a',title:'NPV',body:'без налогов'},{id:'b',title:'NPV',body:'с налогами'}]);
 assert.deepEqual(index.search('NPV без налогов').map(h=>h.document.id),['a']);
});
