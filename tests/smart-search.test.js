import test from 'node:test';
import assert from 'node:assert/strict';
import {availableCases, CASE_BANK} from '../site/engine/casebook.js';

const find = query => availableCases('Все направления', query);
const nearTop = (query, pattern) => assert.ok(find(query).slice(0, 5).some(c => pattern.test(c.title)), `${query}: ${find(query).slice(0,5).map(c => c.title).join(' | ')}`);

test('bank ranks exact task codes first without confusing neighboring numbers', () => {
 for (const c of CASE_BANK) assert.equal(find(c.id)[0]?.id, c.id, c.id);
 assert.equal(find('zachet50 51')[0]?.id, 'ZACHET50-51');
});
test('bank handles word forms, order and one-edit spelling mistakes', () => {
 nearTop('облигацый', /облигаци/i);
 nearTop('ebidta', /EBITDA/i);
 nearTop('стоимость терминальная', /терминальн/i);
 nearTop('облигациями купонными', /купонн/i);
});
test('bank maps ordinary finance questions to documented concepts', () => {
 nearTop('прибыль есть а денег нет', /прибыл.*ден|ден.*прибыл/i);
 nearTop('купить бизнес в кредит', /LBO/i);
 nearTop('выгоден ли проект', /NPV/i);
 nearTop('сколько стоит компания', /DCF|оценк|стоимость компании/i);
});
test('blank and unsupported input do not fabricate results; group scope is strict', () => {
 assert.deepEqual(find(''), CASE_BANK);
 assert.deepEqual(find('     '), CASE_BANK);
 assert.deepEqual(find('космическая пицца абракадабра'), []);
 assert.deepEqual(find('x'.repeat(10000)), []);
 const result = availableCases('LBO · видеолекция', 'купить бизнес в кредит');
 assert.ok(result.length > 0);
 assert.ok(result.every(c => c.group === 'LBO · видеолекция'));
});
