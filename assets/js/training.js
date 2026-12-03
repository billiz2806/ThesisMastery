import {esc,source,details,tag,progress} from './ui.js';
import {getState,update,mark,summarize} from './storage.js';
import {trainState,saveTraining,backup,prepareImport,applyBackup,reset,readRecovery,restoreRecovery,addActivity,toggle,trainingPersists,choices} from './training-storage.js';
import {createPractice,topicLink,moduleField,field,opts,input} from './practice.js';
import {labView,labSearch,calculate} from './lab.js';

const e=esc;
const sessionClock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const route=(name,id='')=>'#/entrenamiento/'+name+(id?'/'+encodeURIComponent(id):'');
const action=(href,label)=>'<a class="action secondary" href="'+e(href)+'">'+e(label)+'</a>';
const btn=(cmd,label,id='')=>'<button class="action secondary" type="button" data-training="'+cmd+'"'+(id?' data-id="'+e(id)+'"':'')+'>'+e(label)+'</button>';
const heading=(title,desc)=>'<header class="page-title"><h1>'+e(title)+'</h1><p>'+e(desc)+'</p></header>';
const wrap=body=>'<div class="panel content-panel training-panel">'+body+'</div>';
const priorities=['Indispensable','Importante','Complementario'];
const topicStates=['','en estudio','revisado','requiere refuerzo','dominado'];
const topicLabels=['No estudiado','En estudio','Revisado','Requiere refuerzo','Dominado según autoevaluación'];
const resources={tarjetas:['Tarjetas de estudio','Practica recuperación activa y agenda la siguiente revisión.'],simulador:['Simulador del jurado','Practica argumentos abiertos y evalúa tu respuesta con criterios explícitos.'],examen:['Modo examen','Responde, revisa la explicación y repite tus errores.'],laboratorio:['Laboratorio estadístico','Prueba los cálculos que respaldan el estudio.'],banco:['Banco de datos','Consulta las cifras y fundamentos de referencia con su fuente.'],glosario:['Glosario','Relaciona los términos científicos y tecnológicos con su aplicación en tu estudio.'],repaso:['Repaso rápido','Elige un objetivo orientativo de lectura y estudia las prioridades.'],guion:['Guion de sustentación','Practica el texto aprobado o explora las evidencias que lo respaldan.'],favoritos:['Favoritos y notas','Consulta las fichas, datos y tarjetas que guardaste.']};
const cautions={1:'Evita generalizar tasas de ámbitos y años diferentes o atribuir cambios educativos al prototipo.',2:'Distingue la pregunta, el indicador y la hipótesis. Evita afirmar que no rechazar H₀ demuestra equivalencia.',3:'Aclara qué mide cada marco y qué se observó en el estudio. Evita tratar antecedentes como resultados propios.',4:'Separa la decisión documentada de una propuesta alternativa. Reconoce conveniencia, modalidades y límites del instrumento.',5:'Distingue diseño, demostración, simulación y validación. Evita afirmar que el prototipo predijo o se integró oficialmente.',6:'Usa unidades correctas. Distingue puntos SUS, porcentajes, significación estadística y magnitud.',7:'Relaciona las conclusiones con su objetivo y alcance. Evita atribuir reducción de deserción a un SUS favorable.',8:'Plantea una afirmación, su evidencia y el límite. Reconoce lo que el informe no permite verificar.'};
export function createTraining({inventory,modules,academy,nodes,questions:academicQuestions,deepIndex,data,glossary,script,normalize,redraw}){
 const byId=new Map(nodes.map(x=>[x.id,x])), examById=new Map(data.exams.map(x=>[x.id,x]));
 const questions=[...academicQuestions,...data.juryBasics.map(q=>({...q,source:byId.get(q.refs[0]).fuente}))];
 const bankById=new Map(data.bank.map(x=>[x.id,x])), glossById=new Map(glossary.map(x=>[x.id,x]));
 const moduleName=id=>modules[byId.get(id).modulo-1].short;
 const priority=id=>data.bank.find(b=>b.ref===id&&b.priority==='Indispensable')?'Indispensable':data.bank.find(b=>b.ref===id)?.priority||'Importante';
 const caution=id=>cautions[byId.get(id).modulo];
 const same=(x,q)=>!q||normalize(x).includes(normalize(q));
 const links=ids=>'<ul class="cross-links">'+[...new Set(ids)].filter(id=>byId.has(id)).map(id=>'<li>'+topicLink(id,byId.get(id).titulo)+'</li>').join('')+'</ul>';
 const important=ref=>data.bank.filter(b=>b.ref===ref&&b.priority==='Indispensable');
 const context={nodes,byId,modules,questions,bank:data.bank,exams:data.exams,examById,priority,caution};
 const practice=createPractice(context,redraw);
 let active='', sub='', directKey='', mode=5, slide=1, scriptMode='speech', started=null;
 let filters={banco:{query:'',module:'',priority:'',order:'priority',favorites:''},glosario:{query:'',module:'',letter:''}};
 function bankList(filter=filters.banco,only=null){
  const st=trainState();
  const rank=x=>priorities.indexOf(x.priority);
  return data.bank.filter(b=>(!only||only.includes(b.id))&&(!filter.module||byId.get(b.ref).modulo===Number(filter.module))&&(!filter.priority||b.priority===filter.priority)&&
   (!filter.favorites||st.favorites.includes(b.id))&&same([b.title,b.meaning,b.value,byId.get(b.ref).fuente].join(' '),filter.query))
   .sort((a,b)=>filter.order==='name'?a.title.localeCompare(b.title,'es'):rank(a)-rank(b)||a.id.localeCompare(b.id));
 }
 function bankEntry(b){
  const st=trainState(),n=byId.get(b.ref);
  return '<li id="'+e(b.id)+'" class="study-entry"><div class="study-entry-head"><h3>'+e(b.title)+'</h3><span class="priority">'+e(b.priority)+'</span></div><p class="study-value">'+e(b.value)+'</p><p>'+e(b.meaning)+'</p>'+source(n.fuente)+
   '<div class="inline-actions">'+action('#/tema/'+b.ref,'Ficha relacionada')+btn('favorite',st.favorites.includes(b.id)?'Quitar favorito':'Guardar favorito',b.id)+
   (st.promoted.includes(b.id)?action(route('tarjetas','FC-'+b.id),'Practicar tarjeta'):btn('promote','Convertir en tarjeta',b.id))+'</div></li>';
 }
 const listOr=(items,view,msg)=>items.length?'<ul class="study-list">'+items.map(view).join('')+'</ul>':'<p class="train-note">'+e(msg)+'</p>';
 function bankView(id){
  if(id&&bankById.has(id))return action(route('banco'),'Ver todos los datos')+listOr([bankById.get(id)],bankEntry,'');
  const f=filters.banco;
  return '<form data-training-form="banco" class="training-form"><label>Buscar dato<input type="search" name="query" value="'+e(f.query)+'"></label>'+
   field('Módulo','module',[['','Todos'],...modules.map(x=>[x.id,x.short])],f.module)+field('Prioridad','priority',[['','Todas'],...priorities.map(x=>[x,x])],f.priority)+
   field('Orden','order',[['priority','Prioridad'],['name','Alfabético']],f.order)+field('Mostrar','favorites',[['','Todos'],['yes','Favoritos']],f.favorites)+'<button class="action primary" type="submit">Aplicar filtros</button></form>'+
   listOr(bankList(),bankEntry,'No hay datos con esos filtros.');
 }
 const letter=x=>normalize(x).slice(0,1).toUpperCase();
 function glossEntry(g){
  const n=byId.get(g.ref), peers=deepIndex[g.ref].related;
  return '<li id="'+e(g.id)+'" class="study-entry">'+details(g.term,
    '<div class="topic-meta">'+tag('Fundamento complementario')+'</div><p><strong>Definición</strong> '+e(g.definition)+'</p><p><strong>En tu estudio</strong> '+e(g.example)+'</p>'+
    '<p><strong>Fundamento</strong> '+e(n.fuente)+'</p>'+links([g.ref,...peers.slice(0,2)]),g.id===sub)+'</li>';
 }
 function glossView(id){
  if(id&&glossById.has(id))return action(route('glosario'),'Ver todos los conceptos')+listOr([glossById.get(id)],glossEntry,'');
  const f=filters.glosario, letters=[...new Set(glossary.map(x=>letter(x.term)))].sort();
  const matching=glossary.filter(g=>(!f.module||byId.get(g.ref).modulo===Number(f.module))&&(!f.letter||letter(g.term)===f.letter)&&same(g.term+' '+g.definition+' '+g.example,f.query)).sort((a,b)=>a.term.localeCompare(b.term,'es'));
  return '<form data-training-form="glosario" class="training-form"><label>Buscar concepto<input type="search" name="query" value="'+e(f.query)+'"></label>'+field('Módulo','module',[['','Todos'],...modules.map(x=>[x.id,x.short])],f.module)+
   field('Inicial','letter',[['','Todas'],...letters.map(x=>[x,x])],f.letter)+'<button class="action primary" type="submit">Aplicar filtros</button></form>'+
   listOr(matching,glossEntry,'No hay conceptos con esos filtros.');
 }
 function favoritesView(){
  const st=trainState(), nodeIds=st.favorites.filter(x=>byId.has(x)), cardList=practice.flashPool().filter(q=>st.favorites.includes(q.id)||st.bookmarks.includes(q.id));
  return '<h2>Fichas favoritas</h2>'+(nodeIds.length?links(nodeIds):'<p>Aún no guardaste fichas.</p>')+'<h2>Tarjetas marcadas o favoritas</h2>'+
   listOr(cardList,q=>'<li class="study-entry"><h3>'+e(q.question)+'</h3><div class="inline-actions">'+action(route('tarjetas',q.id),'Practicar')+
   (st.bookmarks.includes(q.id)?btn('bookmark','Quitar marcador',q.id):'')+(st.favorites.includes(q.id)?btn('favorite','Quitar favorito',q.id):'')+'</div></li>','Aún no hay tarjetas guardadas.')+
   '<h2>Datos favoritos</h2>'+listOr(bankList({order:'priority'},st.favorites),bankEntry,'Aún no hay datos favoritos.')+'<h2>Preguntas difíciles</h2>'+
   listOr(questions.filter(q=>st.hard.includes(q.id)),q=>'<li class="study-entry"><p>'+e(q.question)+'</p><div class="inline-actions">'+action(route('simulador',q.id),'Practicar pregunta')+btn('hard','Quitar de difíciles',q.id)+'</div></li>','Aún no guardaste preguntas difíciles.')+
   '<h2>Notas por ficha</h2>'+listOr(Object.entries(st.notes).filter(([id,v])=>byId.has(id)&&v.trim()),([id,v])=>'<li class="study-entry"><h3>'+topicLink(id,byId.get(id).titulo)+'</h3><p class="private-note">'+e(v)+'</p></li>','Aún no guardaste notas.');
 }
 function modeView(){
  const paths=mode===5?['F02','C01','M02','M04','D03','R04','Q01']:mode===15?['F02','C01','C02','M01','M02','M03','M04','D03','R01','R02','R03','R04','Q01','J02']:nodes.map(n=>n.id);
  const dataSet=mode===5?data.bank.filter(x=>['DB04','DB07','DB13','DB17','DB25','DB26','DB27'].includes(x.id)):mode===15?data.bank.filter(x=>x.priority==='Indispensable'):data.bank;
  const critical=['P-D03','P-R04','E04','E01','E02'].slice(0,mode===5?2:mode===15?3:5);
  return '<div class="inline-actions">'+[5,15,30].map(n=>'<button class="action secondary" type="button" aria-pressed="'+(n===mode)+'" data-training="review-mode" data-id="'+n+'">'+n+' minutos</button>').join('')+'</div><p class="train-note">Objetivo orientativo de lectura. Avanza a tu ritmo.</p>'+
   '<h2>Recorrido de repaso</h2><ol class="academic-flow">'+paths.map(id=>'<li>'+topicLink(id,byId.get(id).titulo)+'</li>').join('')+'</ol>'+
   details('Datos indispensables','<ul class="study-list">'+dataSet.map(b=>'<li class="study-entry"><strong>'+e(b.title)+'</strong> · '+e(b.value)+' <a href="'+route('banco',b.id)+'">Ver fuente</a></li>').join('')+'</ul>',true)+
   details('Preguntas críticas',critical.map(id=>{const q=questions.find(x=>x.id===id);return '<p>'+action(route('simulador',id),q.question)+'</p>';}).join(''))+
   details('Errores que debes evitar','<ul>'+['Presentar alertas simuladas como predicciones validadas.','Usar el 90 % de valoraciones como si fuera el puntaje SUS.','Interpretar p > 0,05 como prueba de igualdad.','Generalizar la muestra por conveniencia a toda la provincia.'].map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>');
 }
 function scriptView(id){
  const s=script.slides.find(x=>x.number===Number(id||slide))||script.slides[0], refs=data.slideLinks[s.number-1];
  const more=questions.filter(q=>refs.includes(q.refs[0])).slice(0,4);
  const planned=s.time.match(/(\d):(\d{2})/);
  const duration=planned?Number(planned[1])*60+Number(planned[2]):0;
  const history=trainState().practice.filter(x=>x.slide===s.number);
  return '<form class="training-form" data-training-form="slide">'+field('Diapositiva','slide',script.slides.map(x=>[x.number,String(x.number).padStart(2,'0')+' · '+x.title]),s.number)+'<button type="submit" class="action primary">Ir a diapositiva</button></form>'+
   '<div class="inline-actions">'+[['speech','Modo exposición'],['knowledge','Modo dominio']].map(([v,l])=>'<button class="action secondary" data-training="script-mode" type="button" data-id="'+v+'" aria-pressed="'+(v===scriptMode)+'">'+l+'</button>').join('')+'</div>'+
   '<h2>'+e(s.number+' · '+s.title)+'</h2><p class="train-note"><strong>Tiempo previsto</strong> '+e(s.time)+' · '+e(s.purpose)+'</p>'+
   (scriptMode==='speech'?'<div class="script-lines">'+s.speech.map(x=>'<p>'+e(x)+'</p>').join('')+'</div>'+details('Transición y palabras clave',s.transition.map(x=>'<p>'+e(x)+'</p>').join('')+'<p><strong>Ideas clave</strong> '+e(s.keys)+'</p>',true):
   '<h3>Ideas clave del guion</h3><p>'+e(s.keys)+'</p><h3>Fundamentos y fichas relacionadas</h3>'+links(refs)+
   '<h3>Datos de referencia</h3>'+listOr(refs.flatMap(important),b=>'<li><strong>'+e(b.value)+'</strong> · '+e(b.title)+' '+action(route('banco',b.id),'Ver fuente')+'</li>','Consulta las fichas relacionadas para esta lámina.')+
   '<h3>Posibles preguntas</h3>'+listOr(more,q=>'<li>'+action(route('simulador',q.id),q.question)+'</li>','Sin preguntas asociadas en el banco actual.'))+
   '<div class="train-top"><span>Ensayo <output id="speech-clock">'+sessionClock(started?.slide===s.number?seconds(started.at):0)+'</output></span><span class="train-note">Meta: '+sessionClock(duration)+'</span></div>'+
   (started?.slide===s.number?btn('stop-speech','Guardar duración',String(s.number)):btn('start-speech','Iniciar temporizador',String(s.number)))+
   details('Historial de duración',history.length?'<ul>'+history.slice(0,8).map(x=>'<li>'+e(new Date(x.at).toLocaleString('es-PE'))+' · '+sessionClock(x.seconds)+'</li>').join('')+'</ul>':'<p>Aún no hay ensayos registrados para esta lámina.</p>')+
   source(script.source);
 }
 const seconds=when=>Math.max(0,Math.min(86400,Math.floor((Date.now()-when)/1000)));
 function render(id,rawSub){
  const next=rawSub?decodeSafe(rawSub):'';
  if(active!==id||sub!==next){active=id;sub=next;directKey=next;}
  if(!resources[id])return heading('Entrenamiento','Elige una actividad para practicar.')+'<div class="module-grid">'+Object.entries(resources).map(([name,[label,desc]])=>'<a class="panel feature" href="'+route(name)+'"><strong>'+e(label)+'</strong><span>'+e(desc)+'</span></a>').join('')+'</div>';
  const views={tarjetas:()=>practice.flashView(directKey),simulador:()=>practice.juryView(directKey),examen:()=>practice.examView(directKey),laboratorio:()=>labView(sub),banco:()=>bankView(sub),glosario:()=>glossView(sub),repaso:modeView,guion:()=>scriptView(sub),favoritos:favoritesView};
  return heading(...resources[id])+wrap(views[id]());
 }
 function decodeSafe(s){try{return decodeURIComponent(s);}catch{return '';}}
 function click(cmd,id){
  if(cmd==='review-mode'){mode=Number(id);return true;}
  if(cmd==='promote'&&bankById.has(id)){toggle('promoted',id);return true;}
  if(cmd==='script-mode'){scriptMode=id;return true;}
  if(cmd==='start-speech'){if(started&&started.slide!==Number(id)&&!confirm('¿Reemplazar el ensayo en curso?'))return false;started={slide:Number(id),at:Date.now()};return true;}
  if(cmd==='stop-speech'&&started){addActivity('practice',{slide:started.slide,at:Date.now(),seconds:seconds(started.at)});started=null;return true;}
  if(cmd==='export'){
   const blob=new Blob([JSON.stringify(backup(),null,2)],{type:'application/json'});
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Thesis-Mastery-progreso.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return false;
  }
  if(cmd==='restore-recovery'){
   if(!confirm('¿Restaurar el respaldo previo y guardar una copia del progreso actual?'))return false;
   restoreRecovery();return true;
  }
  if(cmd==='reset'){
   if(!confirm('¿Reiniciar el progreso, las notas y el historial local? Se guardará una copia previa en este navegador.'))return false;
   reset();return true;
  }
  if(['cards-reset','jury-reset','jury-exit','exam-reset','exam-cancel'].includes(cmd))directKey='';
  return practice.click(cmd,id);
 }
 async function form(kind,el){
  if(kind==='banco'||kind==='glosario'){filters[kind]=Object.fromEntries(new FormData(el));return true;}
  if(kind==='slide'){slide=Number(new FormData(el).get('slide'));location.hash=route('guion',slide);return false;}
  if(kind==='lab'){calculate(el);return false;}
  if(kind==='notes'){
   const id=el.dataset.topic, raw=String(new FormData(el).get('note')||'');
   if(!byId.has(id))return false;
   const notes=trainState().notes;savable(notes,id,raw);saveTraining({notes});return true;
  }
  if(kind==='intervals'){
   const f=new FormData(el), iv=[0,1,2,3].map(i=>Number(f.get('i'+i)));
   if(iv.some((n,i)=>!Number.isInteger(n)||n<1||n>525600||(i&&n<iv[i-1])))throw Error('Usa minutos enteros positivos, en orden no decreciente y hasta 525600.');
   saveTraining({intervals:iv});return true;
  }
  if(kind==='import'){
   const file=new FormData(el).get('backup');
   if(!file?.size||file.size>8_000_000)throw Error('Selecciona un respaldo JSON de hasta 8 MB.');
   let parsed;try{parsed=JSON.parse(await file.text());}catch{throw Error('El archivo no contiene JSON válido.');}
   const replacement=prepareImport(parsed);
   if(!confirm('¿Sustituir el progreso de este navegador? Se guardará una copia previa.'))return false;
   applyBackup(replacement);return true;
  }
  return practice.form(kind,el);
 }
 function savable(dict,id,value){if(value.trim())dict[id]=value.slice(0,1600);else delete dict[id];}
 function tick(main){
  practice.tick(active,main);
  const clock=main.querySelector('#speech-clock');
  if(clock&&started)clock.textContent=sessionClock(seconds(started.at));
 }
 function topicTools(n){
  const st=trainState(), note=st.notes[n.id]||'', old=getState().topics[n.id], current=st.stages[n.id]||(old==='dominado'?'dominado':old==='estudiado'?'revisado':'');
  return '<section class="panel content-panel topic-actions"><h2>Preparación personal</h2><label class="block-label">Estado de aprendizaje<select data-topic-stage="'+e(n.id)+'">'+opts(topicStates.map((x,i)=>[x,topicLabels[i]]),current)+'</select></label>'+
   '<div class="inline-actions">'+btn('favorite',st.favorites.includes(n.id)?'Quitar favorita':'Guardar ficha favorita',n.id)+action(route('tarjetas','P-'+n.id),'Practicar tarjeta')+action(route('simulador','P-'+n.id),'Practicar defensa')+
   (n.id==='R03'?action(route('laboratorio','sus'),'Calcular SUS'):n.id==='R04'?action(route('laboratorio','contraste'),'Abrir el contraste'):'')+'</div>'+
   details('Nota personal','<form data-training-form="notes" data-topic="'+e(n.id)+'"><label class="block-label">Solo en este navegador<textarea name="note" maxlength="1600" rows="3">'+e(note)+'</textarea></label><p class="training-error" data-form-error role="alert" hidden></p><button class="action primary" type="submit">Guardar nota</button></form>')+'</section>';
 }
 function change(target){
  const id=target.dataset.topicStage;
  if(id&&byId.has(id)&&topicStates.includes(target.value)){
    const state=trainState().stages;savable(state,id,target.value);saveTraining({stages:state});
    mark(id,target.value==='dominado'?'dominado':['revisado','requiere refuerzo'].includes(target.value)?'estudiado':'');
    return true;
  }
  practice.remember(target);return false;
 }
 function summary(){
   const st=trainState(), app=getState(), now=Date.now(), pool=practice.flashPool(), reviews=Object.values(st.reviews), weak=new Set(), strong=new Set();
   for(const [id,v] of Object.entries(st.stages))if(v==='requiere refuerzo')weak.add(id);
   for(const [id,v] of Object.entries(app.topics))if(v==='dominado')strong.add(id);
   const latest=new Map();for(const x of st.tests.flatMap(t=>t.items))if(!latest.has(x.id))latest.set(x.id,x);
   for(const x of latest.values())if(!x.correct&&examById.has(x.id))weak.add(examById.get(x.id).ref);
   for(const id of st.hard){const q=questions.find(q=>q.id===id);if(q)weak.add(q.refs[0]);}
   for(const q of pool)if(st.reviews[q.id]?.grade<=1)weak.add(q.refs[0]);
   const due=pool.filter(q=>st.reviews[q.id]?.due<=now).length, newCards=pool.filter(q=>!st.reviews[q.id]).length;
   const allTime=[...st.tests,...st.jury,...st.practice,...st.reviewLog].reduce((sum,x)=>sum+x.seconds,0);
   const avg=st.tests.length?Math.round(st.tests.reduce((sum,x)=>sum+x.points,0)/st.tests.length):null;
   const pending=nodes.filter(n=>!app.topics[n.id]&&priority(n.id)==='Indispensable').slice(0,5).map(n=>n.id);
   const signals=[['Revisiones vencidas',due],['Tarjetas nuevas',newCards],['Tarjetas con última calificación Bien o Fácil',reviews.filter(r=>r.grade>=2).length],['Exámenes',st.tests.length],['Autoevaluaciones del jurado',st.jury.length],['Preguntas difíciles',st.hard.length],['Tiempo registrado',Math.floor(allTime/60)+' min'],['Media de exámenes',avg===null?'Sin exámenes':avg+' %']];
   const actionLinks=[...(due?[action(route('tarjetas'),'Revisar tarjetas vencidas')]:[]),...(!st.tests.length?[action(route('examen'),'Realizar primer examen')]:[]),...(weak.size?[action(route('repaso'),'Reforzar temas')]:[]),action(route('simulador'),'Practicar defensa')].join('');
   return '<section class="section panel content-panel"><h2>Aprendizaje y práctica</h2><dl class="learning-stats">'+signals.map(([l,v])=>'<div><dt>'+e(l)+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl><div class="inline-actions">'+actionLinks+'</div>'+
    (app.last?'<p class="train-note">Última ficha: '+topicLink(app.last,byId.get(app.last)?.titulo||app.last)+'</p>':'')+
    details('Plan de estudio por reglas','<h3>Indispensables pendientes</h3>'+(pending.length?links(pending):'<p>No hay fichas indispensables pendientes.</p>')+
    '<h3>Refuerzo sugerido</h3>'+(weak.size?links([...weak]):'<p>Aún no hay señales de refuerzo.</p>')+'<h3>Dominio autoevaluado</h3>'+(strong.size?links([...strong]):'<p>Aún no hay fichas evaluadas como dominadas.</p>')+
    '<p>Se priorizan fechas vencidas, fichas indispensables sin estudiar, última respuesta incorrecta, tarjetas difíciles y preguntas marcadas. Estos indicadores no predicen la aprobación de la sustentación.</p>')+
    details('Cómo se calculan los indicadores','<p>Vencidas: fecha programada ya alcanzada. Nuevas: sin calificación. Bien o Fácil: última calificación de tarjeta, independiente del dominio declarado en una ficha. Tiempo: suma de actividades completadas registradas. La media de exámenes promedia sus porcentajes.</p>')+
    details('Actividad reciente',listOr([...st.tests.map(x=>({...x,label:'Examen · '+x.points+' %'})),...st.jury.map(x=>({...x,label:'Jurado · '+x.points+' % autoevaluado'})),...st.practice.map(x=>({...x,label:'Ensayo · lámina '+x.slide})),...st.reviewLog.map(x=>({...x,label:'Tarjeta · '+choices[x.grade]}))].sort((a,b)=>b.at-a.at).slice(0,10),x=>'<li class="study-entry"><strong>'+e(x.label)+'</strong> · '+e(new Date(x.at).toLocaleString('es-PE'))+' · '+sessionClock(x.seconds)+'</li>','Aún no hay actividades registradas.'))+'</section>';
 }
 function settings(){
  const st=trainState(), recovery=readRecovery();
  return '<section class="section panel content-panel"><h2>Intervalos de repaso</h2><form class="training-form" data-training-form="intervals">'+choices.map((l,i)=>input(l+' (minutos)','i'+i,1,525600,st.intervals[i])).join('')+'<p class="training-error" role="alert" data-form-error hidden></p><button class="action primary" type="submit">Guardar intervalos</button></form><p class="train-note">Cambiar intervalos afecta las calificaciones futuras.</p>'+
   '<h2>Respaldo local</h2><p>'+ (trainingPersists()?'Tus datos se guardan en este navegador.':'El almacenamiento local no está disponible; exporta para conservar los datos de esta sesión.')+' El respaldo incluye notas y borradores de prácticas registradas.</p><p>Exporta el JSON e impórtalo en el otro dispositivo para trasladar el progreso. Si eliminas los datos del sitio, perderás el progreso y la copia previa de este navegador. La aplicación guarda estos datos en este perfil, sin sincronización entre dispositivos.</p><div class="inline-actions">'+btn('export','Exportar progreso JSON')+btn('reset','Reiniciar progreso')+'</div>'+
   (recovery?'<p>Respaldo previo al cambio · '+e(recovery.reason)+' · '+e(new Date(recovery.at).toLocaleString('es-PE'))+'</p>'+btn('restore-recovery','Restaurar respaldo previo'):'<p>Se guarda una copia local antes de importar o reiniciar.</p>')+
   '<form data-training-form="import" class="training-form"><label>Importar un respaldo JSON<input type="file" name="backup" accept=".json,application/json" required></label><button class="action secondary" type="submit">Validar e importar</button><p class="training-error" data-form-error role="alert" hidden></p></form></section>';
 }
 function search(){
  return [
   ...data.juryBasics.map(q=>({title:q.question,text:q.answer,module:moduleName(q.refs[0]),category:q.category,href:route('simulador',q.id),extra:byId.get(q.refs[0]).fuente})),
   ...data.bank.map(b=>({title:b.title,text:b.value+' · '+b.meaning,module:moduleName(b.ref),category:byId.get(b.ref).categoria,href:route('banco',b.id),extra:byId.get(b.ref).fuente})),
   ...glossary.map(g=>({title:g.term,text:g.definition,module:moduleName(g.ref),category:'Fundamento complementario',href:route('glosario',g.id),extra:g.example})),
   ...data.exams.map(x=>({title:x.question,text:x.why,module:moduleName(x.ref),category:'Ejercicio académico',href:route('examen',x.id),extra:x.type})),
   ...script.slides.map((x,i)=>({title:'Lámina '+x.number+' · '+x.title,text:x.purpose,module:moduleName(data.slideLinks[i][0]),category:'Guion',href:route('guion',x.number),extra:x.speech.join(' ')})),
   ...labSearch.map(x=>({title:x.title,text:x.text,module:'Resultados y estadística',category:'Cálculo',href:route('laboratorio',x.id),extra:x.source}))
  ];
 }
 function leave(){active='';sub='';directKey='';}
 return {render,click,form,change,tick,topicTools,summary,settings,search,leave};
}
