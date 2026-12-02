import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EXAM_CASES,EXAM_CHECKS,buildSolutionsMarkup,debtRows} from '../site/features/exam-solutions.js';

test('all 55 solved assignments are present once, in source order and with full explanations',()=>{
  const {navigation,sections}=buildSolutionsMarkup(EXAM_CASES,EXAM_CHECKS);
  assert.equal(EXAM_CASES.length,55);
  assert.equal(new Set(EXAM_CASES.map(x=>x.id)).size,55);
  assert.equal((navigation.match(/<a /g)||[]).length,9);
  assert.equal((sections.match(/class="exam-question exam-task"/g)||[]).length,55);
  assert.equal((sections.match(/class="exam-calculation"/g)||[]).length,Object.values(EXAM_CHECKS).flat().length);
  for(let i=1;i<=55;i++){
    const id='ZACHET50-'+String(i).padStart(2,'0');
    const item=EXAM_CASES[i-1];
    assert.equal(item.id,id);
    assert.ok(sections.includes('id="task-'+i+'"'),id);
    assert.ok(sections.includes('case='+id),id+' trainer link');
    assert.ok(sections.includes(item.conditionHtml),id+' full source statement');
    assert.ok(item.steps.length>=3,id+' full solution');
    assert.ok(EXAM_CHECKS[id].length>=1,id+' checks');
  }
  assert.match(sections,/math-fraction/);
  assert.match(sections,/<sup>/);
  assert.match(sections,/Валовая прибыль|валовая прибыль/);
  assert.match(sections,/самостоятельная стоимость права ожидания/);
  assert.match(sections,/График обслуживания долга/);
  assert.match(sections,/Стоимость на трех этапах/);
});

test('annual LBO schedules reproduce the verified debt checkpoints',()=>{
  for(const [n,config] of [
    [30,{opening:4200,rate:.1,fcf:900,mezz:0,mezzRate:0}],
    [31,{opening:6000,rate:.12,fcf:1000,mezz:0,mezzRate:0}],
    [32,{opening:3000,rate:.1,fcf:800,mezz:1000,mezzRate:.15}]
  ]){
    const rows=debtRows(config);
    assert.equal(rows.length,3);
    assert.ok(Math.abs(rows.at(-1)[5]-EXAM_CHECKS['ZACHET50-'+n][0].answer)<1e-6);
    for(const [,opening,interest,mezzInterest,principal,closing] of rows){
      assert.ok(Math.abs(opening-principal-closing)<1e-6);
      assert.ok(Math.abs(config.fcf-interest-mezzInterest-principal)<1e-6);
    }
  }
});

test('theory and practice cross-link without removing the 100 theory questions',()=>{
  const theory=readFileSync(new URL('../site/exam-theory.html',import.meta.url),'utf8');
  const practice=readFileSync(new URL('../site/exam-solutions.html',import.meta.url),'utf8');
  assert.equal((theory.match(/class="exam-question" id="q-/g)||[]).length,100);
  assert.match(theory,/href="\.\/exam-solutions\.html"/);
  assert.match(practice,/href="\.\/exam-theory\.html"/);
  assert.match(practice,/id="practice-search"/);
  assert.match(practice,/id="practice-content"/);
  assert.match(practice,/initSolutions\(\)/);
});
