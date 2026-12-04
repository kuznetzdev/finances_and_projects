/** Local keyword search: order-independent, punctuation-insensitive, no fuzzy acronyms. */
export const normalizeKeywords=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ru-RU')
  .replace(/ё/g,'е').replace(/β/g,' beta ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const words=value=>normalizeKeywords(value).split(' ').filter(Boolean);
const exactAcronyms=new Set('capm cff cfo cfi cfs fcff fcfe dcf wacc npv irr ytm pv fv roe roa ebit ebitda nav lbo nwc capex dscr dso dio dpo pi pp dpp moic ev fcf'.split(' '));
const synonyms=[
 ['wacc','средневзвешенная стоимость капитала'],
 ['npv','чистая приведенная стоимость','чпс'],
 ['irr','внутренняя норма доходности','всд'],
 ['dcf','дисконтирование денежных потоков'],
 ['beta','бета'],['cfs','оддс','отчет о движении денежных средств'],
 ['ebitda','прибыль до процентов налогов и амортизации'],
 ['capex','капитальные затраты'],['nwc','оборотный капитал'],
 ['lbo','выкуп с кредитным плечом'],['fcff','свободный денежный поток фирмы'],
 ['fcfe','свободный денежный поток акционерам'],['ytm','доходность к погашению']
];
export function keywordIndex(value) {
  const normalized=normalizeKeywords(value);
  const tokens=new Set(words(normalized));
  const padded=' '+normalized+' ';
  for(const group of synonyms){
    if(group.some(alias=>padded.includes(' '+normalizeKeywords(alias)+' '))){
      for(const alias of group)for(const word of words(alias))tokens.add(word);
    }
  }
  return {normalized,tokens:[...tokens]};
}
function matchesWord(token,word) {
  if(token===word)return true;
  if(exactAcronyms.has(word)||/^\d+$/.test(word))return false;
  if(token.startsWith(word))return true;
  if(!/^[а-я]+$/.test(word)||!/^[а-я]+$/.test(token))return false;
  const stem=s=>s.replace(/(?:иями|ями|ами|ого|ему|ому|ыми|ими|иях|ах|ях|ов|ев|ей|ой|ый|ая|ое|ую|ые|ие|ом|ем|ам|ям|ою|а|я|ы|и|у|ю|е|о)$/u,'');
  const w=stem(word),t=stem(token);
  return w.length>=3&&w===t;
}
export function matchesKeywords(index,query) {
  return words(query).every(word=>index.tokens.some(token=>matchesWord(token,word)));
}
