import {esc,details,source,tag} from './ui.js';
import {choices,trainState,saveTraining,toggle,review,addActivity} from './training-storage.js';
const e=esc;
const mood=['Básica','Intermedia','Avanzada','Experta'];
const criteria=['Comprendí la pregunta','Usé conceptos precisos','Cité datos reales','Mantuve un argumento coherente','Justifiqué la respuesta','Reconocí límites pertinentes','Expliqué con claridad'];
const themes={general:'Entrenamiento general',metodo:'Metodológica',estadistica:'Estadística',tecnologia:'Tecnológica',dificil:'Preguntas difíciles',limites:'Limitaciones',inconsistencias:'Inconsistencias',completa:'Simulación completa'};
const shuffle=input=>{const a=[...input];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const fmtTime=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const elapsed=from=>Math.max(0,Math.min(86400,Math.floor((Date.now()-from)/1000)));
const btn=(label,cmd,id='',primary=false)=>'<button class="action '+(primary?'primary':'secondary')+'" type="button" data-training="'+cmd+'"'+(id?' data-id="'+e(id)+'"':'')+'>'+e(label)+'</button>';
export const topicLink=(id,label)=>'<a href="#/tema/'+e(id)+'">'+e(label)+'</a>';
export const opts=(items,selected='')=>items.map(([v,t])=>'<option value="'+e(v)+'"'+(String(v)===String(selected)?' selected':'')+'>'+e(t)+'</option>').join('');
export const field=(label,name,items,selected)=>'<label>'+e(label)+'<select name="'+name+'">'+opts(items,selected)+'</select></label>';
export const input=(label,name,min,max,value)=>'<label>'+e(label)+'<input type="number" name="'+name+'" required min="'+min+'" max="'+max+'" value="'+value+'"></label>';
export const difficulty=()=>field('Dificultad','level',[['','Todas'],...mood.map(x=>[x,x])]);
export const moduleField=modules=>field('Módulo','module',[['','Todos'],...modules.map(x=>[x.id,x.short])]);
const time=(label,value)=>'<span class="training-time"><strong>'+e(label)+'</strong> <output data-clock>'+fmtTime(value)+'</output></span>';
const error=()=>'<p class="training-error" role="alert" data-form-error hidden></p>';
const sourceOf=(q,context)=>q.source||context.byId.get(q.ref).fuente;
const contextLinks=(refs,c)=>'<ul class="cross-links">'+[...new Set(refs)].filter(id=>c.byId.has(id)).map(id=>'<li>'+topicLink(id,c.byId.get(id).titulo)+'</li>').join('')+'</ul>';
function themeMatch(q,mode,c){
 if(['general','completa',''].includes(mode))return true;
 const modules=q.refs.map(id=>c.byId.get(id)?.modulo);
 const all=c.byId.get(q.refs[0]);
 if(mode==='metodo')return modules.includes(4);
 if(mode==='estadistica')return modules.includes(6);
 if(mode==='tecnologia')return modules.includes(5);
 if(mode==='dificil')return q.level==='Experta'||q.level==='Avanzada'||trainState().hard.includes(q.id);
 if(mode==='inconsistencias')return ['E01','E02','E03','E06','P-F03','P-D03','P-M04'].includes(q.id);
 return all.categoria==='Pendiente de verificar'||/límite|limitaci|independen|equivalen|no se (midió|pudo)/i.test(q.question+' '+q.answer);
}
const title=(h)=>'<h2>'+e(h)+'</h2>';
const availableNotice=session=>session.requested>session.items.length
 ? '<p class="train-note" role="status">Con estos filtros hay '+session.items.length+' disponibles de '+session.requested+' solicitadas.</p>' : '';
const selectSizes=(n=10)=>input('Cantidad','size',1,60,n);
export function createPractice(c, redraw){
 let cards=null,jury=null,exam=null;const directRoutes={};
 function flashPool(){
  const st=trainState();
  const standard=c.questions.map(q=>({id:q.id,refs:q.refs,question:q.question,answer:q.answer,detail:q.reply,source:q.source,level:q.level,category:q.category,priority:c.priority(q.refs[0]),evidence:c.byId.get(q.refs[0]).contenido}));
  return standard.concat(c.bank.filter(b=>st.promoted.includes(b.id)).map(b=>({id:'FC-'+b.id,refs:[b.ref],question:'¿Qué dato debes recordar sobre '+b.title+'?',answer:b.value,detail:b.meaning,source:sourceOf(b,c),level:'Básica',category:c.byId.get(b.ref).categoria,priority:b.priority,evidence:c.byId.get(b.ref).contenido})));
 }
 function flashView(direct){
  const st=trainState(), pool=flashPool(), now=Date.now();
  if(direct&&directRoutes.cards!==direct&&pool.some(q=>q.id===direct)){directRoutes.cards=direct;cards={items:[pool.find(q=>q.id===direct)],i:0,revealed:false,finished:false,start:now,judged:new Set()};}else if(!direct)delete directRoutes.cards;
  if(!cards){
   const due=pool.filter(q=>st.reviews[q.id]?.due<=now).length, fresh=pool.filter(q=>!st.reviews[q.id]).length;
   return '<p class="study-lead"><strong>'+due+'</strong> revisiones vencidas · <strong>'+fresh+'</strong> tarjetas nuevas · '+pool.length+' disponibles.</p><form class="training-form" data-training-form="cards">'+moduleField(c.modules)+difficulty()+field('Prioridad','priority',[['','Todas'],['Indispensable','Indispensable'],['Importante','Importante'],['Complementario','Complementario']])+field('Selección','pool',[['pending','Pendientes y nuevas'],['all','Todas'],['bookmarks','Marcadas'],['favorites','Favoritas']])+field('Orden','order',[['priority','Vencimiento y dificultad'],['random','Aleatorio'],['seq','Secuencial']])+selectSizes()+error()+'<button class="action primary" type="submit">Iniciar repaso</button></form>'+
   details('Intervalos e historial','<p>La calificación asigna la próxima revisión. Los intervalos se cambian en Configuración.</p>'+history(st.reviewLog,'review'));
  }
  if(cards.finished)return '<h2>Repaso terminado</h2><p>Calificaste <strong>'+cards.judged.size+' de '+cards.items.length+'</strong> tarjetas de esta sesión.</p>'+btn('Otra sesión','cards-reset','',true);
  const q=cards.items[cards.i], marked=st.reviews[q.id], judged=cards.judged.has(q.id);
  return availableNotice(cards)+'<div class="train-top"><span>Tarjeta '+(cards.i+1)+' de '+cards.items.length+'</span><span>'+e(q.level)+' · '+e(q.priority)+'</span></div>'+title(q.question)+
  '<p class="topic-meta">'+tag(q.category)+' <span class="priority">'+e(c.modules[c.byId.get(q.refs[0]).modulo-1].short)+'</span></p>'+
  '<div class="inline-actions">'+btn(cards.revealed?'Ocultar respuesta':'Revelar respuesta','cards-toggle','',true)+btn(st.bookmarks.includes(q.id)?'Quitar marcador':'Marcar','bookmark',q.id)+btn(st.favorites.includes(q.id)?'Quitar favorito':'Guardar favorito','favorite',q.id)+'</div>'+
  (cards.revealed?'<div class="train-answer"><h3>Respuesta</h3><p>'+e(q.answer)+'</p><h3>Explicación y aplicación</h3><p>'+e(q.detail)+'</p>'+details('Fundamento y datos de la investigación','<p>'+e(q.evidence)+'</p>'+source(q.source)+contextLinks(q.refs,c))+'</div>'+
  (judged?'<p role="status">Calificación registrada. Próxima revisión: '+e(new Date(marked.due).toLocaleString('es-PE'))+'</p>':'<p class="train-note">Califica tu recuerdo después de comparar la respuesta.</p><div class="inline-actions">'+choices.map((label,i)=>btn(label+' · '+span(st.intervals[i]),'grade',String(i))).join('')+'</div>'):'')+
  '<div class="train-nav">'+(cards.i?btn('Anterior','cards-prev'):'')+btn(cards.i+1<cards.items.length?'Siguiente':'Finalizar repaso','cards-next')+btn('Cambiar sesión','cards-reset')+'</div>';
 }
 function juryView(direct){
  if(direct&&directRoutes.jury!==direct&&c.questions.some(q=>q.id===direct)){directRoutes.jury=direct;jury=makeJury([c.questions.find(q=>q.id===direct)],0);}else if(!direct)delete directRoutes.jury;
  if(!jury){
   return '<form class="training-form" data-training-form="jury"><label>Módulos (selección múltiple)<select name="module" multiple size="3">'+opts(c.modules.map(x=>[x.id,x.short]))+'</select><small>Sin selección, se usan todos.</small></label>'+difficulty()+field('Modalidad temática','theme',Object.entries(themes))+field('Orden','order',[['random','Aleatorio'],['seq','Secuencial']])+selectSizes(8)+input('Segundos por pregunta (0 = libre)','seconds',0,600,0)+error()+'<button class="action primary" type="submit">Iniciar práctica</button></form>'+
   details('Historial del simulador',history(trainState().jury,'jury')+trainState().jury.slice(0,5).map((h,i)=>details('Detalle de práctica '+(i+1),h.items.map(item=>'<p><strong>'+e(c.questions.find(q=>q.id===item.id)?.question||item.id)+'</strong><br>'+e('Criterios: '+(item.rubric?.length??0)+'/7')+(item.answer?'<br>'+e(item.answer):'')+'</p>').join(''))).join(''));
  }
  if(jury.finished)return '<h2>Sesión registrada</h2><p>Autoevaluación media: <strong>'+jury.points+' %</strong> · '+jury.items.length+' preguntas · '+fmtTime(jury.seconds)+'</p>'+btn('Otra práctica','jury-reset','',true);
  const q=jury.items[jury.i],remaining=jury.limit?Math.max(0,jury.limit-elapsed(jury.questionStart)):elapsed(jury.questionStart);
  return availableNotice(jury)+'<div class="train-top"><span>Pregunta '+(jury.i+1)+' de '+jury.items.length+'</span>'+time(jury.limit?'Restante':'Tiempo',remaining)+'</div>'+title(q.question)+
   '<label class="block-label">Borrador opcional<textarea data-jury-draft rows="4" placeholder="Escribe tu respuesta o practícala en voz alta.">'+e(jury.drafts[q.id]||'')+'</textarea></label>'+
   '<div class="inline-actions">'+btn(jury.revealed?'Ocultar respuesta':'Revelar referencia','jury-toggle','',true)+btn(trainState().hard.includes(q.id)?'Quitar de difíciles':'Guardar como difícil','hard',q.id)+btn('Salir de la práctica','jury-exit')+'</div>'+
   (jury.revealed?'<div class="train-answer"><h3>Respuesta de referencia</h3><p>'+e(q.answer)+'</p><h3>Qué evalúa el jurado</h3><p>Que puedas sostener una afirmación sobre '+e(c.byId.get(q.refs[0]).titulo.toLowerCase())+' mediante evidencia del estudio y su alcance.</p><h3>Dato o argumento que debes recordar</h3><p>'+e(c.byId.get(q.refs[0]).contenido)+'</p><h3>Evita este error</h3><p>'+e(c.caution(q.refs[0]))+'</p>'+details('Repregunta y respuesta','<p><strong>'+e(q.followup)+'</strong></p><p>'+e(q.reply)+'</p>')+source(q.source)+contextLinks(q.refs,c)+'</div>'+
    '<form data-training-form="jury-rate"><fieldset class="criteria"><legend>Autoevaluación · marca los criterios que cumpliste</legend>'+criteria.map((label,i)=>'<label><input type="checkbox" name="criteria" value="'+i+'"'+(jury.checks.includes(String(i))?' checked':'')+'> '+e(label)+'</label>').join('')+'</fieldset><p class="train-note">Resultado: criterios seleccionados de siete. Tu texto no se califica automáticamente.</p><button class="action primary" type="submit">'+(jury.i+1===jury.items.length?'Registrar sesión':'Registrar y continuar')+'</button></form>':'');
 }
 function examView(direct){
  if(direct&&directRoutes.exam!==direct&&c.exams.some(q=>q.id===direct)){directRoutes.exam=direct;exam=makeExam([c.exams.find(q=>q.id===direct)],0);}else if(!direct)delete directRoutes.exam;
  if(!exam)return '<form class="training-form" data-training-form="exam">'+moduleField(c.modules)+difficulty()+field('Temática de evaluación','type',[['','General'],...[...new Set(c.exams.map(q=>q.type))].map(x=>[x,x])])+field('Orden','order',[['random','Aleatorio'],['seq','Secuencial']])+selectSizes()+input('Minutos de examen (0 = libre)','minutes',0,120,0)+error()+'<button class="action primary" type="submit">Iniciar examen</button></form>'+details('Historial de exámenes',history(trainState().tests,'tests')+trainState().tests.slice(0,5).map((h,i)=>details('Revisar examen '+(i+1),h.items.map(item=>{const q=c.examById.get(item.id);return q?'<p><strong>'+e(item.correct?'Correcta':'Para reforzar')+'</strong> · '+e(q.question)+'<br>'+e(q.why)+' '+topicLink(q.ref,'Ver ficha')+'</p>':'';}).join(''))).join(''));
  if(exam.finished){
   const r=exam.result;
   const by=new Map();
   for(const i of r.items){const q=c.examById.get(i.id),k=c.modules[c.byId.get(q.ref).modulo-1].short;const v=by.get(k)||[0,0];v[0]+=Number(i.correct);v[1]++;by.set(k,v);}
   return '<h2>'+r.points+' % de aciertos</h2><p>'+r.items.filter(x=>x.correct).length+' correctas · '+r.items.filter(x=>!x.correct).length+' incorrectas o sin respuesta · '+fmtTime(r.seconds)+'</p><h3>Rendimiento por módulo</h3><ul>'+[...by].map(([k,v])=>'<li>'+e(k)+': '+v[0]+' de '+v[1]+'</li>').join('')+'</ul>'+
    r.items.map(i=>{const q=c.examById.get(i.id);return details((i.correct?'Correcta · ':'Para reforzar · ')+q.question,'<p><strong>Tu respuesta:</strong> '+e(i.answer||'Sin respuesta')+'</p><p><strong>Clave:</strong> '+e(examAnswer(q))+'</p><p>'+e(q.why)+'</p>'+source(sourceOf(q,c))+contextLinks([q.ref],c));}).join('')+
    '<div class="inline-actions">'+(r.items.some(i=>!i.correct)?btn('Repetir incorrectas','exam-retry','',true):'')+btn('Nuevo examen','exam-reset')+'</div>';
  }
  const q=exam.items[exam.i], value=exam.answers[q.id], remaining=exam.limit?Math.max(0,exam.limit-elapsed(exam.start)):elapsed(exam.start);
  return availableNotice(exam)+'<div class="train-top"><span>Pregunta '+(exam.i+1)+' de '+exam.items.length+' · '+e(q.type)+'</span>'+time(exam.limit?'Restante':'Tiempo',remaining)+'</div>'+title(q.question)+(q.type==='gráfico'?examGraph():'')+
    '<form data-training-form="exam-answer" class="exam-question">'+examInput(q,value,exam.orders[q.id])+error()+'<div class="inline-actions"><button class="action primary" type="submit">'+(exam.i+1===exam.items.length?'Calificar examen':'Guardar y continuar')+'</button>'+
    (exam.i?btn('Anterior','exam-prev'):'')+btn('Dejar sin respuesta','exam-skip')+btn('Cancelar examen','exam-cancel')+'</div></form>';
 }
 function start(kind,form){
  const formData=new FormData(form), f=Object.fromEntries(formData), take=Number(f.size), selected=formData.getAll('module').filter(Boolean).map(Number);
  if(!Number.isInteger(take)||take<1||take>60)throw Error('Selecciona entre 1 y 60 preguntas.');
  const filter=(items,ref)=>items.filter(q=>(!selected.length||(Array.isArray(ref(q))?ref(q):[ref(q)]).some(id=>selected.includes(c.byId.get(id).modulo)))&&(!f.level||q.level===f.level));
  if(kind==='cards'){
   const st=trainState(), now=Date.now();
   let pool=filter(flashPool(),q=>q.refs).filter(q=>(!f.priority||q.priority===f.priority)&&(
    f.pool==='all'||f.pool==='favorites'&&st.favorites.includes(q.id)||f.pool==='bookmarks'&&st.bookmarks.includes(q.id)||
    f.pool==='pending'&&(!st.reviews[q.id]||st.reviews[q.id].due<=now)));
   if(f.order==='priority')pool=[...pool].sort((a,b)=>{
    const ra=st.reviews[a.id],rb=st.reviews[b.id];
    const rank=r=>r?.due<=now?0:r?2:1;
    return rank(ra)-rank(rb)||(ra?.grade??4)-(rb?.grade??4)||(ra?.due??0)-(rb?.due??0);
   });
   if(f.order==='random')pool=shuffle(pool);
   if(!pool.length)throw Error('No hay tarjetas con esos filtros.');
   cards={items:pool.slice(0,take),requested:take,i:0,revealed:false,finished:false,start:now,judged:new Set()};
  }
  if(kind==='jury'){
   let pool=filter(c.questions,q=>q.refs).filter(q=>themeMatch(q,f.theme,c));
   if(f.theme==='completa'){const ordered=f.order==='random'?shuffle(pool):pool;const groups=c.modules.map(m=>ordered.filter(q=>c.byId.get(q.refs[0]).modulo===m.id));pool=Array.from({length:Math.max(...groups.map(g=>g.length))},(_,i)=>groups.flatMap(g=>g[i]?[g[i]]:[])).flat();}
   else if(f.order==='random')pool=shuffle(pool);
   if(!pool.length)throw Error('No hay preguntas del jurado con esos filtros.');
   jury=makeJury(pool.slice(0,take),Number(f.seconds));
   jury.requested=take;
  }
  if(kind==='exam'){
   let pool=filter(c.exams,q=>q.ref).filter(q=>!f.type||q.type===f.type);
   if(f.order==='random')pool=shuffle(pool);
   if(!pool.length)throw Error('No hay preguntas de examen con esos filtros.');
   exam=makeExam(pool.slice(0,take),60*Number(f.minutes));
   exam.requested=take;
  }
 }
 function makeJury(items,limit){return {items,limit,i:0,revealed:false,finished:false,questionStart:Date.now(),drafts:{},scores:[],checks:[],start:Date.now()};}
 function makeExam(items,limit){
  return {items,limit,i:0,start:Date.now(),answers:{},orders:Object.fromEntries(items.map(q=>[q.id,shuffle(q.choices.map((_,i)=>i))])),finished:false};
 }
 function endExam(){
  if(exam.finished)return;
  const items=exam.items.map(q=>{const response=exam.answers[q.id];return {id:q.id,correct:gradeExam(q,response),answer:response===undefined?'':examAnswer(q,response,false)};});
  exam.result={at:Date.now(),seconds:elapsed(exam.start),n:items.length,points:Math.round(100*items.filter(x=>x.correct).length/items.length),items};
  exam.finished=true;addActivity('tests',exam.result);
 }
 function nextExam(skip=false){
  if(skip)delete exam.answers[exam.items[exam.i].id];
  if(exam.i+1===exam.items.length)endExam();else exam.i++;
 }
 function form(kind,element){
  if(['cards','jury','exam'].includes(kind)){start(kind,element);return true;}
  if(kind==='jury-rate'){
   if(!jury||!jury.revealed||jury.finished)return false;
   const q=jury.items[jury.i], checks=new FormData(element).getAll('criteria');
   jury.scores.push({id:q.id,correct:checks.length>=5,answer:jury.drafts[q.id]||'',rubric:checks.map(Number),count:checks.length});
   if(jury.i+1===jury.items.length){
    jury.finished=true;jury.seconds=elapsed(jury.start);jury.points=Math.round(100*jury.scores.reduce((s,x)=>s+x.count,0)/(jury.items.length*criteria.length));
    addActivity('jury',{at:Date.now(),seconds:jury.seconds,n:jury.items.length,points:jury.points,items:jury.scores});
   }else{jury.i++;jury.questionStart=Date.now();jury.revealed=false;jury.checks=[];}
   return true;
  }
  if(kind==='exam-answer'){
   const q=exam.items[exam.i], data=new FormData(element);
   const answer=decodeExam({...q,idsInView:exam.orders[q.id]},data);
   if(answer===undefined)throw Error('Completa la respuesta o usa «Dejar sin respuesta».');
   exam.answers[q.id]=answer;nextExam();return true;
  }
  return false;
 }
 function click(cmd,id){
  const st=trainState();
  if(cmd==='favorite'){toggle('favorites',id);return true;}
  if(cmd==='bookmark'){toggle('bookmarks',id);return true;}
  if(cmd==='hard'){toggle('hard',id);return true;}
  if(cmd==='cards-reset'){cards=null;return true;}
  if(cmd==='cards-toggle'&&cards){cards.revealed=!cards.revealed;return true;}
  if(cmd==='grade'&&cards?.revealed){
   const current=cards.items[cards.i].id;
   if(!cards.judged.has(current)){review(current,Number(id),elapsed(cards.start));cards.judged.add(current);cards.start=Date.now();}
   return true;
  }
  if(cmd==='cards-prev'&&cards){cards.i=Math.max(0,cards.i-1);cards.revealed=false;cards.start=Date.now();return true;}
  if(cmd==='cards-next'&&cards){if(cards.i+1>=cards.items.length)cards.finished=true;else cards.i++;cards.revealed=false;cards.start=Date.now();return true;}
  if(cmd==='jury-reset'||cmd==='jury-exit'){if(cmd==='jury-exit'&&!confirm('¿Salir de esta práctica sin registrar la sesión incompleta?'))return false;jury=null;return true;}
  if(cmd==='jury-toggle'&&jury){jury.revealed=!jury.revealed;return true;}
  if(cmd==='exam-cancel'){
   if(!confirm('¿Cancelar este examen sin registrar el intento?'))return false;
   exam=null;return true;
  }
  if(cmd==='exam-reset'){exam=null;return true;}
  if(cmd==='exam-skip'&&exam){nextExam(true);return true;}
  if(cmd==='exam-prev'&&exam){exam.i=Math.max(0,exam.i-1);return true;}
  if(cmd==='exam-retry'&&exam?.finished){exam=makeExam(exam.result.items.filter(x=>!x.correct).map(x=>c.examById.get(x.id)),exam.limit);return true;}
  return false;
 }
 function remember(target){
  if(target.matches('[data-jury-draft]')&&jury&&!jury.finished)jury.drafts[jury.items[jury.i].id]=target.value;
  if(target.name==='criteria'&&jury&&!jury.finished)jury.checks=new FormData(target.form).getAll('criteria');
  if(target.form?.dataset.trainingForm==='exam-answer'&&exam&&!exam.finished){
   const q=exam.items[exam.i], value=decodeExam({...q,idsInView:exam.orders[q.id]},new FormData(target.form));
   if(value!==undefined)exam.answers[q.id]=value;
  }
 }
 function tick(id,main){
  const out=main.querySelector('[data-clock]');
  if(!out)return;
  if(id==='simulador'&&jury&&!jury.finished){
   const now=elapsed(jury.questionStart);out.textContent=jury.limit&&(jury.limit-now)<=0?'Tiempo cumplido':fmtTime(jury.limit?jury.limit-now:now);
  }
  if(id==='examen'&&exam&&!exam.finished){
   const now=elapsed(exam.start);
   if(exam.limit&&now>=exam.limit){endExam();redraw();}else out.textContent=fmtTime(exam.limit?exam.limit-now:now);
  }
 }
 return {flashView,juryView,examView,flashPool,click,form,remember,tick};
}
function span(n){return n>=1440?(n/1440).toLocaleString('es-PE',{maximumFractionDigits:2})+' d':n>=60?(n/60).toLocaleString('es-PE',{maximumFractionDigits:2})+' h':n+' min';}
function examGraph(){return '<figure class="academic-chart"><figcaption>Media del SUS por perfil en una escala de 0 a 100</figcaption><p>Docentes · 78,7 puntos</p><meter min="0" max="100" value="78.7" aria-label="Docentes, 78,7 puntos"></meter><p>Directores · 82,6 puntos</p><meter min="0" max="100" value="82.6" aria-label="Directores, 82,6 puntos"></meter></figure>';}
function examInput(q,value,order){
 if(q.type==='cálculo')return '<label class="block-label">Respuesta numérica<input required name="number" inputmode="decimal" value="'+e(value??'')+'" placeholder="Ejemplo de formato: 12,34"></label>';
 if(q.type==='asociación'||q.type==='orden'){
  const isOrder=q.type==='orden', prompts=isOrder?order.map(i=>q.choices[i]):q.labels;
  const choices=[['','Seleccionar'],...(isOrder?q.choices.map((_,i)=>[i,'Posición '+(i+1)]):order.map(i=>[i,q.choices[i]]))];
  return prompts.map((label,i)=>field(label,'pair-'+i,choices,Array.isArray(value)?(isOrder?value.indexOf(order[i]):value[i]):'')).join('');
 }
 return '<fieldset class="criteria"><legend>Selecciona una respuesta</legend>'+order.map(i=>'<label><input required type="radio" name="choice" value="'+i+'"'+(i===value?' checked':'')+'> '+e(q.choices[i])+'</label>').join('')+'</fieldset>';
}
function decodeExam(q,data){
 if(q.type==='cálculo'){
  const v=String(data.get('number')||'').trim();
  return /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(v)&&Number.isFinite(Number(v.replace(',','.')))?Number(v.replace(',','.')):undefined;
 }
 if(q.type==='asociación'||q.type==='orden'){
  const size=q.labels?.length||q.choices.length, values=Array.from({length:size},(_,i)=>data.get('pair-'+i));
  if(values.some(x=>x===null||x===''||!Number.isInteger(Number(x))))return undefined;
  const ids=values.map(Number);
  if(new Set(ids).size!==size)return undefined;
  if(q.type==='asociación')return ids;
  const order=q.idsInView;
  return order?order.map((x,i)=>[ids[i],x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]):undefined;
 }
 const raw=data.get('choice');return raw!==null&&raw!==''?Number(raw):undefined;
}
function gradeExam(q,value){
 if(value===undefined)return false;
 if(Array.isArray(q.key))return Array.isArray(value)&&q.key.length===value.length&&q.key.every((i,n)=>i===value[n]);
 return q.type==='cálculo'?Math.abs(value-q.key)<=0.0050000001:value===q.key;
}
function examAnswer(q,value=q.key,defaultKey=true){
 if(!defaultKey&&value===q.key)return Array.isArray(value)?value.map(i=>q.choices[i]).join(' · '):q.type==='cálculo'?String(value):q.choices[value]||'';
 return Array.isArray(value)?value.map((x,i)=>(q.labels?q.labels[i]+': ':'')+q.choices[x]).join(' · '):q.type==='cálculo'?String(value??''):q.choices[value]||'';
}
function history(items,kind){
 if(!items.length)return '<p>Aún no hay registros.</p>';
 return '<ol class="activity-log">'+items.slice(0,12).map(x=>'<li><strong>'+e(new Date(x.at).toLocaleString('es-PE'))+'</strong> · '+(kind==='review'?e(x.id)+' · '+e(choices[x.grade]):x.n+' preguntas · '+x.points+' % · '+fmtTime(x.seconds))+'</li>').join('')+'</ol>';
}

