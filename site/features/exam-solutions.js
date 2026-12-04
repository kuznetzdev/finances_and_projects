import {ZACHET50_CASES_A,ZACHET50_CHECKPOINTS_A} from '../data/zachet50-part-a.js';
import {ZACHET50_CASES_B,ZACHET50_CHECKPOINTS_B} from '../data/zachet50-part-b.js';
import {ZACHET51_55_CASES,ZACHET51_55_CHECKPOINTS} from '../data/zachet51-55.js';
import {formulaMarkup} from './math-ui.js';
import {keywordIndex,matchesKeywords} from '../data/keyword-search.js';

// Use the same verified conditions, explanations and checkpoints as the trainer.
export const EXAM_CASES=[...ZACHET50_CASES_A,...ZACHET50_CASES_B,...ZACHET51_55_CASES];
export const EXAM_CHECKS={...ZACHET50_CHECKPOINTS_A,...ZACHET50_CHECKPOINTS_B,...ZACHET51_55_CHECKPOINTS};

// Some tasks have intermediate checkpoints that are not requested as final answers.
// All checkpoints are still available under "Формулы, подстановки и контрольные значения".
const selected={
  "6": [
    2
  ],
  "8": [
    1
  ],
  "11": [
    1,
    2
  ],
  "13": [
    1,
    2
  ],
  "14": [
    2
  ],
  "17": [
    1,
    2
  ],
  "19": [
    1
  ],
  "21": [
    1,
    2
  ],
  "24": [
    1
  ],
  "25": [
    1
  ],
  "26": [
    1
  ],
  "36": [
    0,
    2
  ],
  "51": [
    3,
    5,
    6
  ],
  "52": [
    3,
    7,
    8
  ],
  "53": [
    3,
    5,
    6
  ],
  "54": [
    3,
    6,
    7
  ],
  "55": [
    3,
    6,
    7,
    8,
    9
  ]
};
const notes={
  "2": "Используем фактически поступившие и уплаченные суммы; отдельный платеж НДС не задан.",
  "4": "Основной вариант (запасы сырья): валовая прибыль = 1 150. Если запасами являются готовые товары с уже включенной амортизацией, себестоимость = 1 250, валовая прибыль = 1 250, EBITDA = 1 050; выручка в обоих вариантах = 2 500.",
  "5": "Основной ответ при годовом шаге: 300 и 600 млн; при ежемесячном пересчете остатка по примеру лекции ускоренная амортизация равна 501,35 млн, щит 100,27 млн. Периодичность в условии не задана.",
  "8": "Корректировка прибыли от продажи ОС = −40 млн; рост дебиторской задолженности = −200 млн. Поступление 100 млн от продажи отражается в CFI.",
  "10": "Без долга ROE = 20%; долг добавляет 8 процентных пунктов после налога.",
  "11": "Рост стоимости кредита с 12% до 22% делает эффект рычага отрицательным.",
  "12": "WACC снижается на 0,4 п.п. при заданных новых ставках и весах.",
  "13": "Фактический долг до размещения равен нулю; налоговый щит уже учтен в ожидаемой рыночной стоимости.",
  "15": "D/E = 1,5 только при трактовке D как всех обязательств; данных о процентном долге недостаточно.",
  "16": "NPV положительна, PI больше 1: независимый проект следует принять.",
  "19": "390 руб. выше рыночных 350 руб. на 40 руб. По модели акция недооценена; при заданных допущениях покупка оправдана.",
  "21": "Приближенная стоимость долга рассчитана по чистому притоку эмитента 930, а не по номиналу или только цене размещения.",
  "30": "FCF принят до обслуживания процентов, без промежуточных дивидендов.",
  "31": "FCF принят до обслуживания процентов, без промежуточных дивидендов.",
  "32": "Мезонин 1 000 погашается при выходе; до выхода гасится только тело старшего долга.",
  "33": "Погашение тела в первом году = 0; конечный долг = 2 892. Ковенант нарушен и на входе, и на конец первого года.",
  "34": "По годовой доходности выигрывает VC; это не сравнение рисков.",
  "35": "Инвестор выбирает преференцию 1× вместо конвертации в 20%: выплаты не суммируются.",
  "38": "WACC соответствует целевому D/E = 1, а не рассчитанному текущему соотношению долга и equity.",
  "41": "До привлечения долга E = VU = 833,33; WACC до и после = 12%.",
  "42": "При заданных издержках привлечение долга 200 создает 35 млн стоимости; оптимальность именно этой суммы не доказана.",
  "44": "Приоритет: внутренние средства → долг → выпуск акций. Нераспределенная прибыль предполагается доступной в денежной форме.",
  "45": "Основной вариант предполагает распределение 500 акционерам. Если средства остаются на счете, Equity = 1 316,67; операционный EV при этом не увеличивается на остаток денег.",
  "46": "EV после объявления и после выкупа = 825; долг до размещения = 0, после размещения = 300.",
  "47": "При допущении бессрочного долга и полного налогового щита EV после объявления = Equity = 1 176,67. После финансирования проекта Equity не меняется: заемные 400 создают актив с PV 430 (при инвестиции всех 400).",
  "48": "Прирост стоимости = 35 млн: в заданной модели объявить долг выгодно.",
  "49": "EV на всех трех этапах = 1 500; после размещения долг = 200. Без налогов при предпосылках M&M общая стоимость не меняется.",
  "50": "Целевая Re после объявления — прогноз, не фактическая новая структура. WACC снижается на 0,675 п.п.",
  "51": "Опцион добавляет стоимость, но итоговая NPV отрицательна: с момента 0 проект не принимаем.",
  "52": "Возможность продажи оборудования сокращает потери; с момента 0 проект по-прежнему невыгоден.",
  "53": "406,61 — преимущество отсрочки относительно принудительного немедленного запуска. Если отказ сегодня тоже доступен, самостоятельная стоимость права ожидания относительно отказа = 206,61.",
  "54": "При низком спросе переключение выгодно, но итоговая NPV отрицательна. Затраты на переналадку учитываем как полный денежный отток 100 (иной налоговый эффект условием не задан).",
  "55": "Бизнес уже запущен: оцениваем EV, не вычитаем неизвестные прошлые инвестиции. Equity = EV − чистый долг 200."
};
const debtInputs={
  "30": {
    "opening": 4200,
    "rate": 0.1,
    "fcf": 900,
    "mezz": 0,
    "mezzRate": 0
  },
  "31": {
    "opening": 6000,
    "rate": 0.12,
    "fcf": 1000,
    "mezz": 0,
    "mezzRate": 0
  },
  "32": {
    "opening": 3000,
    "rate": 0.1,
    "fcf": 800,
    "mezz": 1000,
    "mezzRate": 0.15
  }
};

function escape(value){
  return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function number(value,unit=''){
  const digits=unit==='%'||unit==='п.п.'?3:unit==='раз'?4:2;
  return new Intl.NumberFormat('ru-RU',{maximumFractionDigits:digits}).format(value).replace(/^-/, '−');
}

function formattedValue(check){
  return number(check.answer,check.unit)+(check.unit==='%'?'%':check.unit?' '+check.unit:'');
}

// Keep a single financial notation throughout the reading view. The original numeric data is unchanged.
const symbolNames={Re:'R_e',Rf:'R_f',Ru:'R_u',Kd:'K_d',Ke:'K_e',Re0:'R_(e,0)',WACC0:'WACC_0',VU:'V_U',VL:'V_L',βL:'β_L',βU:'β_U',βD:'β_D',Pnet:'P_(net)',CFt:'CF_t',FCFFt:'FCFF_t'};
function normalizeSymbols(text){
  return text.replace(/(?<![\p{L}\p{N}_])(?:Re0|WACC0|Re|Rf|Ru|Kd|Ke|VU|VL|βL|βU|βD|Pnet|CFt|FCFFt)(?![\p{L}\p{N}_])/gu,m=>symbolNames[m])
    .replace(/(?<![\p{L}\p{N}_])(FCFF|FCFE|CF|NPV|EV|TV|PV|I|D|P)([0-9]+)(?![\p{L}\p{N}_])/gu,'$1_$2');
}
function notation(escapedText){
  return normalizeSymbols(escapedText)
    .replace(/_\(([^()]+)\)|_([\p{L}\p{N}]+)/gu,(_,group,token)=>'<sub>'+(group||token)+'</sub>')
    .replace(/\^\(([^()]+)\)/g,'<sup>$1</sup>')
    .replace(/\^([−-]?\d+(?:[,.]\d+)?|[A-Za-z])/g,'<sup>$1</sup>')
    .replace(/Σ\(([a-zA-Z]=\d+(?:\.\.|…)\d+)\)/g,'∑<sub>$1</sub>');
}

function formula(expression){
  const value=normalizeSymbols(String(expression ?? '').trim());
  if(!value)return '';
  if(!/[Σ∑→]/.test(value)&&/[\/^]/.test(value)){
    return '<div class="exam-calc-equation">'+formulaMarkup(value,escape)+'</div>';
  }
  return '<div class="exam-calc-linear">'+notation(escape(value))+'</div>';
}

// Additional requested final results that were previously only in the explanations.
function additionalAnswers(n,checks){
  const v=i=>checks[i].answer;
  const a=(label,answer,unit='млн')=>({label,answer,unit});
  switch(n){
    case 4:return [a('Валовая прибыль',v(0)-v(1))];
    case 5:return [a('Налоговая экономия при линейном методе',v(0)*.2),a('Дополнительная экономия при годовом шаге',v(2)-v(0)*.2)];
    case 8:return [a('Корректировка прибыли от продажи ОС',-v(0)),a('Корректировка по дебиторской задолженности',-200)];
    case 33:return [a('Погашение тела долга',0),a('Долг на конец первого года',2800+v(2))];
    case 41:return [a('Equity до привлечения долга',v(0)),a('WACC до привлечения долга',12,'%')];
    case 48:return [a('Прирост стоимости',v(1)-v(0))];
    case 50:return [a('Изменение WACC',v(3)-v(2),'п.п.')];
    case 53:return [a('Стоимость права ожидания относительно отказа сегодня',v(5)-Math.max(0,v(3)),'ден. ед.')];
    default:return [];
  }
}

function debtRows(config){
  let balance=config.opening;
  const rows=[];
  for(let year=1;year<=3;year++){
    const opening=balance,interest=opening*config.rate,mezzInterest=config.mezz*config.mezzRate;
    const principal=Math.min(opening,Math.max(0,config.fcf-interest-mezzInterest));
    balance=opening-principal;
    rows.push([year,opening,interest,mezzInterest,principal,balance]);
  }
  return rows;
}

function table(caption,headers,rows){
  return '<div class="exam-table-scroll" tabindex="0" role="region" aria-label="'+escape(caption)+'"><table class="exam-result-table"><caption>'+escape(caption)+'</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((cell,i)=>i===0?'<th scope="row">'+escape(cell)+'</th>':'<td>'+escape(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}

function supplementalTable(n,checks){
  if(debtInputs[n]){
    const config=debtInputs[n],hasMezz=config.mezz>0;
    const rows=debtRows(config).map(row=>(hasMezz?row:row.filter((_,i)=>i!==3)).map((v,i)=>i===0?String(v):number(v)));
    return table('График обслуживания долга (млн)',hasMezz?['Год','Старший долг на начало','Проценты старшие','Проценты мезонин','Погашение старшего','Старший долг на конец']:['Год','Долг на начало','Проценты','Погашение тела','Долг на конец'],rows);
  }
  if([46,47,49].includes(n)){
    const [before,announcement,third,fourth]=checks.map(c=>c.answer);
    const debt=n===46?300:n===47?400:200;
    const finalEV=n===47?third:announcement;
    const finalEquity=n===47?fourth:third;
    return table('Стоимость на трех этапах (млн)',['Этап','EV','Фактический долг','Equity'],[
      ['До объявления',number(before),'0',number(before)],
      ['После объявления',number(announcement),'0',number(announcement)],
      [n===47?'После инвестиций':'После выкупа',number(finalEV),number(debt),number(finalEquity)]
    ]);
  }
  return '';
}

function renderTask(item,checks){
  const n=Number(item.id.slice(-2)),title=item.title.replace(/^№\d+\.\s*/,'');
  const answers=[...(selected[n]||checks.map((_,i)=>i)).map(i=>checks[i]),...additionalAnswers(n,checks)];
  const result=answers.map(c=>'<div class="exam-result"><dt>'+escape(c.label)+'</dt><dd>'+escape(formattedValue(c))+'</dd></div>').join('');
  const calculations=checks.map(c=>'<div class="exam-calculation"><h4>'+escape(c.label)+'</h4>'+formula(c.hint.levels[1])+'<p class="exam-calc-label">Подстановка</p>'+formula(c.hint.levels[2])+'<p class="exam-calc-result"><strong>Результат: '+escape(formattedValue(c))+'</strong></p></div>').join('');
  return '<details class="exam-question exam-task" id="task-'+n+'" data-number="'+n+'"><summary><span class="exam-qnum">'+n+'.</span><span>'+escape(title)+'</span></summary><div class="exam-answer"><h3>Условие</h3><div class="exam-statement">'+item.conditionHtml+'</div><h3>Пошаговое решение</h3><ol class="exam-steps">'+item.steps.map(s=>'<li>'+notation(s)+'</li>').join('')+'</ol>'+supplementalTable(n,checks)+'<h3>Ответ</h3><dl class="exam-results">'+result+'</dl>'+(notes[n]?'<p class="exam-note">'+escape(notes[n])+'</p>':'')+'<details class="exam-calculations"><summary>Формулы, подстановки и контрольные значения ('+checks.length+')</summary><div class="exam-calculation-list">'+calculations+'</div></details><p class="exam-ref">Основа: '+escape(item.source)+'</p><p class="exam-task-links"><a href="./?page=practice&amp;mode=bank&amp;collection=exam&amp;case='+escape(item.id)+'">Решить самостоятельно в тренажере</a> · <a href="#task-'+n+'">Ссылка на задачу '+n+'</a></p></div></details>';
}

function buildSolutionsMarkup(items,checkpoints){
  const grouped=new Map();
  for(const item of items){
    if(!grouped.has(item.group))grouped.set(item.group,[]);
    grouped.get(item.group).push(item);
  }
  const nav=[],sections=[];
  let i=0;
  for(const [group,list] of grouped){
    const first=Number(list[0].id.slice(-2)),last=Number(list.at(-1).id.slice(-2)),title=group.replace(/^Зачет · \d+\.\s*/,'');
    const id='practice-topic-'+(++i);
    nav.push('<a href="#'+id+'"><span>'+first+'–'+last+' · '+list.length+' задач</span>'+escape(title)+'</a>');
    sections.push('<section class="exam-topic" id="'+id+'"><h2>Блок '+i+'. '+escape(title)+'</h2>'+list.map(item=>renderTask(item,checkpoints[item.id])).join('')+'</section>');
  }
  return {navigation:nav.join(''),sections:sections.join('')};
}

function initSolutions(doc=document,win=window){
  const root=doc.getElementById('practice-content'),nav=doc.getElementById('practice-nav');
  const built=buildSolutionsMarkup(EXAM_CASES,EXAM_CHECKS);
  root.innerHTML=built.sections;
  nav.innerHTML=built.navigation;
  const all=Array.from(root.querySelectorAll('.exam-task')),topics=Array.from(root.querySelectorAll('.exam-topic'));
  const input=doc.getElementById('practice-search'),count=doc.getElementById('practice-count'),empty=doc.getElementById('practice-empty');
  const normalize=value=>value.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  const records=all.map(node=>({node,text:keywordIndex(node.textContent)}));
  function filter(){
    const query=normalize(input.value),numeric=query.match(/^#?(\d{1,3})$/);
    let visible=0;
    for(const {node,text} of records){
      node.hidden=numeric?Number(node.dataset.number)!==Number(numeric[1]):!matchesKeywords(text,query);
      if(!node.hidden)visible++;
    }
    for(const topic of topics)topic.hidden=!topic.querySelector('.exam-task:not([hidden])');
    count.textContent=visible+' из '+all.length+' задач';
    empty.hidden=visible!==0;
  }
  input.addEventListener('input',filter);
  doc.getElementById('practice-expand').addEventListener('click',()=>all.filter(node=>!node.hidden).forEach(node=>{node.open=true;}));
  doc.getElementById('practice-collapse').addEventListener('click',()=>all.filter(node=>!node.hidden).forEach(node=>{node.open=false;}));
  nav.addEventListener('click',()=>{input.value='';filter();});
  function openHash(){
    if(!/^#task-\d{1,2}$/.test(win.location.hash))return;
    const node=doc.getElementById(win.location.hash.slice(1));
    if(!node)return;
    input.value='';filter();node.open=true;
    node.scrollIntoView({block:'start'});
  }
  win.addEventListener('hashchange',openHash);
  doc.getElementById('practice-tools').hidden=false;
  doc.getElementById('practice-loading').hidden=true;
  filter();
  openHash();
}

export {buildSolutionsMarkup,debtRows,initSolutions};
