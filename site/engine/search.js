import {SEARCH_CONCEPTS} from '../data/search-concepts.js';

const PROTECTED = new Set(SEARCH_CONCEPTS.flatMap(c => c.terms).map(s => s.toLowerCase()).filter(s => /^[a-z]{2,6}$/.test(s)));
const SUFFIX = /(?:иями|ями|ами|ого|ему|ому|ыми|ими|его|иях|ах|ях|ов|ев|ий|ый|ой|ей|ая|яя|ое|ее|ые|ие|ых|их|ым|им|ую|юю|ом|ем|ия|ии|ию|ью|а|я|ы|и|у|ю|е|о|ь)$/u;

export function plainText(value) {
 return String(value ?? '').replace(/<[^>]*>/g,' ').replace(/&#(?:x([a-f\d]+)|(\d+));/gi, (_,hex,dec) => {
  const code = parseInt(hex || dec, hex ? 16 : 10);
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ' ';
 }).replace(/&(nbsp|amp|lt|gt|quot|apos);/gi, (_,key) => ({nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[key.toLowerCase()])).replace(/\s+/g,' ').trim();
}
export function normalizeSearch(value) {
 return String(value ?? '').normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/β/g,' beta ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function stem(word) {
 // A conservative inflection key, not a full morphological analyzer. Short terms stay intact.
 if (!/^[а-я]{5,}$/u.test(word)) return word;
 const base = word.replace(SUFFIX,'');
 return base.length >= 4 ? base : word;
}
const STOP = new Set('и а в во на по из для к с со от о об у за при или как почему какой какая какие сколько что это ли мне найти покажи задача задачи задание задания расчет рассчитать вычислить определить понять нужно надо'.split(' ').map(stem));
const tokenize = value => normalizeSearch(value).split(' ').filter(Boolean).map(stem);
const phraseKey = value => tokenize(value).join(' ');
const compact = value => normalizeSearch(value).replace(/ /g,'');
const concepts = SEARCH_CONCEPTS.map(c => ({...c, phrases:c.terms.map(phraseKey)}));
const patterns = concepts.flatMap(c => [...c.terms,...(c.queries || [])].map(phrase => ({words:tokenize(phrase),id:c.id,label:c.label}))).sort((a,b) => b.words.length-a.words.length);

/** One insertion, deletion, replacement or adjacent transposition. Never used for short acronyms. */
export function oneEditApart(a,b) {
 if (a === b) return true;
 if (Math.abs(a.length-b.length) > 1) return false;
 let i=0;
 while (i < Math.min(a.length,b.length) && a[i] === b[i]) i++;
 if (a.length === b.length) return a.slice(i+1) === b.slice(i+1) || (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
 return a.length > b.length ? a.slice(i+1) === b.slice(i) : a.slice(i) === b.slice(i+1);
}
function keyboardAlternative(value) {
 const en="`qwertyuiop[]asdfghjkl;'zxcvbnm,.", ru='ейцукенгшщзхъфывапролджэячсмитьбю';
 const lower=String(value).toLowerCase();
 const [from,to]=/[а-яё]/u.test(lower) ? [ru,en] : [en,ru];
 return [...lower].map(ch => from.includes(ch) ? to[from.indexOf(ch)] : ch).join('');
}
function queryGroups(query) {
 const words=tokenize(query), groups=[];
 for (let i=0;i<words.length;) {
  const match=patterns.find(p => p.words.every((word,j) => words[i+j] === word));
  if (match) { groups.push({concept:match.id,token:match.words.join(' '),label:match.label}); i+=match.words.length; }
  else { if (!STOP.has(words[i])) groups.push({token:words[i]}); i++; }
 }
 return groups;
}

/** Precompute searchable fields once. Documents contain no worked solutions or private state. */
export function createSearchIndex(documents) {
 if (!Array.isArray(documents) || new Set(documents.map(d => d.id)).size !== documents.length) throw new TypeError('Expected documents with unique IDs');
 const vocabulary = new Set();
 const indexed=documents.map((document,order) => {
  const weights=new Map(), conceptWeights=new Map();
  const fields=[[document.title,8],[document.topic,3],[document.body,1],[document.id,2]];
  for (const [raw,weight] of fields) {
   const tokens=tokenize(plainText(raw)), phrase=' '+tokens.join(' ')+' ';
   for (const token of tokens) { weights.set(token,Math.max(weights.get(token)||0,weight)); vocabulary.add(token); }
   for (const c of concepts) if (c.phrases.some(p => phrase.includes(' '+p+' '))) conceptWeights.set(c.id,Math.max(conceptWeights.get(c.id)||0,weight));
  }
  return {document,order,weights,conceptWeights,title:normalizeSearch(document.title),code:compact(document.id)};
 });
 const dictionary=[...vocabulary];
 const frequency=new Map(dictionary.map(word => [word,indexed.reduce((n,d)=>n+Number(d.weights.has(word)),0)]));
 const idf=word => 1+Math.log1p(documents.length/(1+(frequency.get(word)||0)));
 function candidates(token) {
  const result=[{token,factor:1}];
  // Do not widen an exact financial acronym. Prefix/fuzzy search is only for ordinary words.
  if (PROTECTED.has(token) || /\d/.test(token) || token.length < 3) return result;
  for (const word of dictionary) {
   if (word === token) continue;
   if (word.startsWith(token) && !PROTECTED.has(word)) result.push({token:word,factor:.7});
   else if (token.length >= 5 && word.length >= 5 && oneEditApart(token,word)) result.push({token:word,factor:.55});
  }
  return result;
 }
 function rank(raw,accept) {
  const query=normalizeSearch(raw);
  const exact=indexed.find(d => d.code === compact(raw));
  if (exact) return accept(exact.document) ? [{document:exact.document,score:100000,reason:'Код задачи'}] : [];
  const numbered=String(raw).trim().match(/^(?:задача\s*)?(?:№|#|номер\s*)?\s*(\d{1,3})$/iu);
  if (numbered) return indexed.filter(d => d.document.number === Number(numbered[1]) && accept(d.document)).map(d => ({document:d.document,score:100000,reason:'Номер задачи к зачету'}));
  const groups=queryGroups(raw);
  if (!groups.length || groups.length > 16) return [];
  const prepared=groups.map(g => ({...g,candidates:candidates(g.token)}));
  return indexed.filter(d => accept(d.document)).map(d => {
   let score=0, reason='', strongest=0;
   for (const group of prepared) {
    let best=group.concept ? (d.conceptWeights.get(group.concept)||0)*4 : 0;
    let why='По теме: '+group.label;
    for (const candidate of group.candidates) {
     const weight=d.weights.get(candidate.token)||0, points=weight*candidate.factor*idf(candidate.token);
     if (points > best) { best=points; why=candidate.factor<1?'Близкое написание: '+group.token:weight>=8?'Совпадение в названии':'Совпадение в условии или теме'; }
    }
    if (!best) return null; // All meaningful parts of the query must have evidence.
    score+=best;
    if (best > strongest) { strongest=best; reason=why; }
   }
   if (d.title === query) { score+=10000; reason='Точное название'; }
   else if (query.length >= 3 && d.title.includes(query)) score+=30;
   return {document:d.document,score,reason,order:d.order};
  }).filter(Boolean).sort((a,b)=>b.score-a.score||a.order-b.order);
 }
 return {
  search(raw,{limit=documents.length,accept=()=>true}={}) {
   const text=String(raw ?? '').trim();
   if (text.length > 200 || !normalizeSearch(text)) return [];
   let result=rank(text,accept);
   if (!result.length) {
    const alternative=keyboardAlternative(text);
    if (alternative !== text) result=rank(alternative,accept).map(hit=>({...hit,correction:alternative}));
   }
   return result.slice(0,Math.max(0,Math.floor(limit)));
  },
  size:documents.length
 };
}
