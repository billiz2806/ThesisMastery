import {esc,source,details,table,formula,tag,icon} from './ui.js';

const topicUrl=id=>'#/tema/'+id;
const amount = value => new Intl.NumberFormat('es-PE',{maximumFractionDigits:2}).format(value);
const related = (ids,nodes) => '<ul class="cross-links">'+ids.map(id=>{
  const topic=nodes.find(t=>t.id===id);
  return topic?'<li><a href="'+topicUrl(id)+'">'+esc(topic.titulo)+'</a></li>':'';
}).join('')+'</ul>';

export function referenceLinks(value,inventory){
  const ids=[...new Set([...value.matchAll(/\[(\d+)\](?:\s*[–-]\s*\[(\d+)\])?/g)].flatMap(m=>{
    const start=Number(m[1]), end=Number(m[2]||m[1]);
    return end>=start&&end-start<inventory.referenciasInforme.length?Array.from({length:end-start+1},(_,i)=>start+i):[];
  }))].filter(id=>id>=1&&id<=inventory.referenciasInforme.length);
  return ids.length?'<ul class="cross-links academic-references" aria-label="Referencias bibliográficas">'+ids.map(id=>'<li><a href="#/referencia/'+id+'">Referencia ['+id+']</a></li>').join('')+'</ul>':'';
}
function answer(q,nodes){
  return '<div class="answer"><p>'+esc(q.answer)+'</p><p><strong>Repregunta</strong> '+esc(q.followup)+'</p><p>'+esc(q.reply)+'</p>'+source(q.source)+related(q.refs,nodes)+'</div>';
}
function bank(questions,nodes){
  const levels=[...new Set(questions.map(q=>q.level))];
  return '<div class="bank-filter"><label for="defense-filter">Nivel de dificultad</label><select id="defense-filter"><option value="">Todos los niveles</option>'+
    levels.map(level=>'<option value="'+esc(level)+'">'+esc(level)+'</option>').join('')+'</select></div><ul class="defense-bank">'+questions.map(q=>
      '<li data-defense-level="'+esc(q.level)+'">'+details(q.question,'<div class="topic-meta">'+tag(q.category)+'<span class="priority">'+esc(q.level)+'</span></div>'+answer(q,nodes))+'</li>').join('')+'</ul>';
}
function chart(p){
  return '<figure class="academic-chart"><figcaption>'+esc(p.note)+'</figcaption><div class="chart-axis"><span>0</span><span>'+amount(p.max/2)+'</span><span>'+amount(p.max)+' '+esc(p.unit)+'</span></div>'+
  p.series.map(([label,value])=>'<div class="chart-line"><div class="chart-label"><strong>'+esc(label)+'</strong><span>'+amount(value)+' '+esc(p.unit)+'</span></div><meter min="0" max="'+p.max+'" value="'+value+'" aria-label="'+esc(label)+'"></meter></div>').join('')+'</figure>';
}
function consistency(p,inventory){
  return '<div class="consistency-list">'+p.items.map(([id,meaning,evidence,ref])=>{
    const obj=inventory.objetivos.find(o=>o.id===id);
    return details(id+' · '+meaning,'<p>'+esc(obj.texto)+'</p><p class="source"><strong>Evidencia</strong> '+esc(evidence)+'</p><a href="'+topicUrl(ref)+'">Abrir resultado relacionado</a>');
  }).join('')+'</div>';
}
function panelBody(panel,context){
  if(panel.kind==='matrix')return table(panel.columns,panel.rows);
  if(panel.kind==='flow')return '<ol class="academic-flow">'+panel.items.map(([heading,text,id])=>
    '<li><a href="'+topicUrl(id)+'">'+esc(heading)+'</a><p>'+esc(text)+'</p></li>').join('')+'</ol>';
  if(panel.kind==='bars')return chart(panel);
  if(panel.kind==='formulas')return panel.items.map(([heading,expression,description])=>details(heading,formula(heading,expression)+'<p>'+esc(description)+'</p><p><a href="#/entrenamiento/laboratorio/'+({'SUS por participante':'sus','Porcentaje favorable':'tasas','Diferencia de medias':'contraste','t agrupada':'contraste','Intervalo y tamaño del efecto':'contraste','Alfa de Cronbach':'alfa'}[heading]||'descriptivos')+'">Practicar en el laboratorio</a></p>')).join('');
  if(panel.kind==='consistency')return consistency(panel,context.inventory);
  if(panel.kind==='instrument')return '<p>Escala original: <strong>1 a 5</strong>, desde totalmente en desacuerdo hasta totalmente de acuerdo. Los impares se orientan en positivo y los pares se recodifican.</p>'+
    table(['Ítem','Enunciado aplicado'],context.inventory.instrumento.items.map(i=>[i.numero,i.texto]))+related(['M04','R03'],context.nodes);
  if(panel.kind==='defense')return bank(context.questions,context.nodes);
  return '';
}
export function moduleLesson(content,context){
  if(!content)return '';
  return '<section class="section academic-section"><h2>Clase del módulo</h2><div class="panel content-panel">'+
    content.panels.map((p,index)=>details(p.title,panelBody(p,context)+source(p.source)+referenceLinks(p.source,context.inventory),index===0)).join('')+
    details('Datos indispensables','<dl class="key-facts">'+content.essentials.map(([label,value,location])=>'<div><dt>'+esc(label)+'</dt><dd><strong>'+esc(value)+'</strong><small>'+esc(location)+'</small></dd></div>').join('')+'</dl>')+
    details('Conceptos del módulo','<ul class="cross-links">'+content.concepts.map(c=>'<li><button class="search-term" type="button" data-lookup="'+esc(c)+'">'+esc(c)+'</button></li>').join('')+'</ul>')+'</div></section>';
}
export function lessonForTopic(n,deep,context){
  if(!deep)return '';
  return '<section class="study-explanation"><div class="topic-meta">'+tag(deep.lesson.category)+'</div><h3>'+esc(deep.lesson.heading)+'</h3><p>'+esc(deep.lesson.body)+'</p>'+
    '<h3>Conectar con otras fichas</h3>'+related(deep.related,context.nodes)+'</section>'+source(n.fuente)+referenceLinks(n.fuente,context.inventory);
}
export function defenseForTopic(n,deep,context){
  if(!deep)return '';
  const q={...deep.defense,source:n.fuente,refs:deep.related};
  return '<div class="study-explanation"><div class="topic-meta">'+tag(q.category)+'<span class="priority">'+esc(q.level)+'</span></div><h3>'+esc(q.question)+'</h3><p>Formula una respuesta antes de consultar la propuesta.</p></div>'+
    details('Mostrar respuesta y repregunta',answer(q,context.nodes));
}
export function libraryCounts(modules,nodes,inventory,questions,normalizer){
  return [['Módulos',modules.length],['Temas de estudio',nodes.length],['Conceptos',new Set(modules.flatMap(m=>m.concepts).map(normalizer)).size],['Datos indispensables',modules.reduce((n,m)=>n+m.essentials.length,0)],['Fichas',nodes.length],['Referencias',inventory.referenciasInforme.length],['Preguntas de defensa',questions.length]];
}
export function libraryStrip(counts){
  return '<section class="panel content-panel library-strip"><h2>Biblioteca académica</h2><dl>'+counts.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+icon('book')+' <strong>'+value+'</strong></dd></div>').join('')+'</dl></section>';
}
