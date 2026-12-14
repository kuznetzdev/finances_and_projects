import {CASE_BANK,caseSearchDocument} from './casebook.js';
import {TEMPLATE_CATALOG,TOPICS,generateExercise} from './index.js';
import {createSearchIndex} from './search.js';

const topicNames=new Map(TOPICS.map(topic=>[topic.id,topic.name]));
// Only public question labels and a representative title; never solutions or numeric answers.
export const TASK_DOCUMENTS=[
 ...CASE_BANK.map(item=>({...caseSearchDocument(item),href:'./index.html?'+new URLSearchParams({page:'practice',mode:'bank',case:item.id,collection:/^(?:ZACHET50|PREP26)-/.test(item.id)?'exam':'all'})})),
 ...TEMPLATE_CATALOG.map(template=>{
  const sample=generateExercise({templateId:template.id,level:template.min,seed:1});
  return {id:template.id,title:sample.title,topic:[template.skill,template.areaName,topicNames.get(template.topic)].join(' '),body:sample.questions.map(q=>q.label).join(' '),kind:'generator',level:template.min,exam:false,
   href:'./index.html?'+new URLSearchParams({page:'practice',mode:'generator',template:template.id,topic:template.topic,area:template.area,level:String(template.min),seed:'1'})};
 })
];
const index=createSearchIndex(TASK_DOCUMENTS);
/** All filtering is local and explicit. Unknown scope is rejected rather than widened. */
export function searchTasks(query,{scope='all',limit=8}={}) {
 if(!['all','bank','generator','exam'].includes(scope))return [];
 return index.search(query,{limit,accept:document=>scope==='all'||(scope==='exam'?document.exam:document.kind===scope)});
}
