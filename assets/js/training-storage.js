import {canPersist,getState,update} from './storage.js';
const KEY='thesis-mastery:training:v1';
export const choices=['No lo recuerdo','Difícil','Bien','Fácil'];
const defaultIntervals=[5,1440,4320,10080], MAX=120;
const safeObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
const idOk=x=>typeof x==='string'&&/^[A-Za-z0-9-]{1,40}$/.test(x);
const scoreOk=x=>Number.isInteger(x)&&x>=0&&x<=100;
const ageOk=x=>Number.isFinite(x)&&x>=0&&x<=4102444800000;
const text=x=>typeof x==='string'?x.slice(0,1600):'';
function sanitized(x={}){
 const list=a=>Array.isArray(a)?[...new Set(a.filter(idOk))].slice(0,500):[];
 const dict=(a,f)=>Object.fromEntries(Object.entries(safeObject(a)?a:{}).filter(([id,v])=>idOk(id)&&f(v)).slice(0,500));
 const fromLog=(a,kind)=>Array.isArray(a)?a.filter(e=>safeObject(e)&&ageOk(e.at)&&Number.isFinite(e.seconds)&&e.seconds>=0&&e.seconds<=86400&&
 (kind==='review'?idOk(e.id)&&Number.isInteger(e.grade)&&e.grade>=0&&e.grade<=3:
 kind==='practice'?Number.isInteger(e.slide)&&e.slide>=1&&e.slide<=13:
 Number.isInteger(e.n)&&e.n>=1&&e.n<=100&&scoreOk(e.points)&&Array.isArray(e.items)&&e.items.length===e.n&&e.items.every(i=>safeObject(i)&&idOk(i.id)&&typeof i.correct==='boolean'))).slice(0,MAX).map(e=>({
  at:e.at,seconds:e.seconds,...(kind==='review'?{id:e.id,grade:e.grade}:kind==='practice'?{slide:e.slide}:{n:e.n,points:e.points,items:e.items.map(i=>({id:i.id,correct:i.correct,answer:text(i.answer),...(Array.isArray(i.rubric)?{rubric:[...new Set(i.rubric.filter(k=>Number.isInteger(k)&&k>=0&&k<7))]}:{})}))})})): [];
 return {version:1,intervals:Array.isArray(x.intervals)&&x.intervals.length===4&&x.intervals.every(n=>Number.isInteger(n)&&n>=1&&n<=525600)&&x.intervals.every((n,i)=>i===0||n>=x.intervals[i-1])?x.intervals:defaultIntervals,
  favorites:list(x.favorites), bookmarks:list(x.bookmarks), hard:list(x.hard), promoted:list(x.promoted),
  notes:Object.fromEntries(Object.entries(dict(x.notes,v=>typeof v==='string')).map(([k,v])=>[k,text(v)])),
  stages:dict(x.stages,v=>['en estudio','revisado','requiere refuerzo','dominado'].includes(v)),
  reviews:dict(x.reviews,v=>safeObject(v)&&ageOk(v.due)&&Number.isInteger(v.grade)&&v.grade>=0&&v.grade<=3),
  reviewLog:fromLog(x.reviewLog,'review'),jury:fromLog(x.jury,'jury'),tests:fromLog(x.tests,'tests'),practice:fromLog(x.practice,'practice')};
}
let data,available=true;
try {data=sanitized(JSON.parse(localStorage.getItem(KEY))||{});}catch{data=sanitized();available=false;}
export const trainState=()=>structuredClone(data);
export const trainingPersists=()=>available;
export function saveTraining(patch,replace=false){
 data=sanitized(replace?patch:{...data,...patch});
 try{localStorage.setItem(KEY,JSON.stringify(data));available=true;}catch{available=false;}
 return trainState();
}
export function toggle(key,id){
 if(!['favorites','bookmarks','hard','promoted'].includes(key)||!idOk(id))return;
 saveTraining({[key]:data[key].includes(id)?data[key].filter(i=>i!==id):[id,...data[key]]});
}
export function review(id,grade,seconds,at=Date.now()){
 if(!idOk(id)||!Number.isInteger(grade)||grade<0||grade>3)return;
 saveTraining({reviews:{...data.reviews,[id]:{grade,due:at+data.intervals[grade]*60000}},reviewLog:[{id,grade,seconds,at},...data.reviewLog]});
}
export function addActivity(key,item){if(['jury','tests','practice'].includes(key))saveTraining({[key]:[item,...data[key]]});}
export function backup(){return {format:'thesis-mastery',version:2,academic:getState(),training:trainState()};}
function validAcademic(a){
 return safeObject(a)&&a.version===1&&['light','dark'].includes(a.theme)&&typeof a.collapsed==='boolean'&&(a.last===null||idOk(a.last))&&safeObject(a.topics)&&
 Object.entries(a.topics).every(([k,v])=>idOk(k)&&['estudiado','dominado'].includes(v));
}
export function prepareImport(input){
 if(!safeObject(input))throw Error('El archivo no tiene una estructura de progreso válida.');
 if(input.version===1&&validAcademic(input))return {academic:input,training:sanitized()};
 if(input.format!=='thesis-mastery'||input.version!==2||!validAcademic(input.academic)||!safeObject(input.training)||input.training.version!==1)throw Error('Formato o versión de respaldo no compatible.');
 const clean=sanitized(input.training);
 const canonical=value=>JSON.stringify(value,(_,v)=>safeObject(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 if(canonical(clean)!==canonical(input.training))throw Error('El respaldo contiene registros o valores inválidos.');
 return {academic:input.academic,training:clean};
}
const recoveryKey='thesis-mastery:recovery:v1';
export function readRecovery(){
 try{
  const item=JSON.parse(localStorage.getItem(recoveryKey));
  if(!item||!ageOk(item.at)||!['importación','reinicio','restauración'].includes(item.reason))return null;
  prepareImport(item.snapshot);
  return item;
 }catch{return null;}
}
function replaceSafely(value,reason){
 const previous=backup();
 try{
  localStorage.setItem(recoveryKey,JSON.stringify({at:Date.now(),reason,snapshot:previous}));
 }catch{
  throw Error('No se pudo guardar el respaldo previo. Exporta tu progreso antes de continuar.');
 }
 update(value.academic);
 saveTraining(value.training,true);
 if(canPersist()&&trainingPersists())return;
 update(previous.academic);
 saveTraining(previous.training,true);
 throw Error('No se pudo guardar la operación completa. Puedes recuperar la copia desde Configuración.');
}
export function applyBackup(value){replaceSafely(value,'importación');}
export function reset(){
 replaceSafely({academic:{...getState(),last:null,topics:{}},training:sanitized()},'reinicio');
}
export function restoreRecovery(){
 const recovery=readRecovery();
 if(!recovery)throw Error('No hay una copia previa válida.');
 replaceSafely(prepareImport(recovery.snapshot),'restauración');
}
