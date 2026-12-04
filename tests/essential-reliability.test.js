import test from 'node:test';
import assert from 'node:assert/strict';
import {parseNumericAnswer,matchesNumericAnswer} from '../site/engine/numeric-answer.js';
import {checkAnswer} from '../site/engine/index.js';
import {verifyCheckpoint} from '../site/engine/casebook.js';
import {keywordIndex,matchesKeywords} from '../site/data/keyword-search.js';
import {formulaMarkup} from '../site/features/math-ui.js';
test('strict localized numbers are graded consistently, without silently merging digits',()=>{
 const q={type:'number',answer:-1234.5,tolerance:.01};
 for(const value of ['−1 234,5','-1\u202f234.50','-1234.5']){
  assert.equal(parseNumericAnswer(value),-1234.5);
  assert.equal(checkAnswer(q,value),true);
  assert.equal(verifyCheckpoint(q,value),true);
 }
 for(const value of ['1 2 3','12 34','1,2.3','1e3','Infinity','NaN','1\n234','--1']){
  assert.equal(parseNumericAnswer(value),null,value);
 }
 assert.equal(matchesNumericAnswer('100',100,0),true);
 assert.equal(matchesNumericAnswer('100',100,-1),false);
 assert.equal(matchesNumericAnswer('100',100,NaN),false);
});
test('keyword search supports reversed words, aliases, punctuation and inflection',()=>{
 const index=keywordIndex('WACC: стоимость капитала, налоговый щит, облигации');
 for(const query of ['щит WACC','капитала стоимость','налогового щита','средневзвешенная стоимость','облигац'])assert.ok(matchesKeywords(index,query),query);
 assert.ok(!matchesKeywords(keywordIndex('FCFF'),'CFF'));
 assert.ok(!matchesKeywords(index,'IRR'));
 assert.ok(matchesKeywords(keywordIndex('коэффициент β'),'бета'));
});
test('formula rendering never puts a chained equality in the fraction denominator',()=>{
 const html=formulaMarkup('PV = 100 / 1.1 = 90.91',s=>s);
 assert.match(html,/math-den">1\.1<\/span>/);
 assert.doesNotMatch(html,/math-den">[^<]*=/);
 assert.match(html,/math-operator"> = <\/span>/);
 const sum=formulaMarkup('NPV = Σ[t=0..n] CF_t / (1+r)^t',s=>s);
 assert.ok(sum.indexOf('math-sum')<sum.indexOf('math-fraction'));
 assert.doesNotMatch(formulaMarkup('PV = 100 / (1+r',s=>s),/math-fraction/);
});
