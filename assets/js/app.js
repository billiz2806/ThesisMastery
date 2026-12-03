import {pwaSettings} from './pwa.js';
import {createTraining} from './training.js';
import {moduleLesson,lessonForTopic,defenseForTopic,libraryCounts,libraryStrip,referenceLinks} from './academic.js';
import {quickOutline,expandedTopic} from './quick-cards.js';
import {getState,update,mark,canPersist,summarize} from './storage.js';
import {icon,esc,tag,progress,source,stat,details,technical,table,flow,tree,formula,priority,callout,flashcard,tabs} from './ui.js';

const main=document.querySelector('main'), sidebar=document.querySelector('#sidebar'), dialog=document.querySelector('#dialog');
const mobile=matchMedia('(max-width: 900px)');
let inventory,config,visuals,expanded,modules,nodes,academy,questions,deepIndex,training,mobileOpen=false,level=0;
const quickLevel=['Vista rápida','Comprensión','Defensa académica'];
const normalize=value=>String(value).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const moduleUrl=id=>'#/modulo/'+id;
const topicUrl=id=>'#/tema/'+id;
const academicContext=()=>({inventory,nodes,questions});
const action=(href,label,primary=false)=>'<a class="action '+(primary?'primary':'secondary')+'" href="'+href+'">'+esc(label)+'</a>';
function link(href,label,glyph,active=false,color=''){
  return '<a aria-label="'+esc(label)+'" class="nav-link '+(active?'active':'')+'" href="'+href+'"'+(active?' aria-current="page"':'')+(color?' style="--accent:'+color+'"':'')+'>'+icon(glyph)+'<span>'+esc(label)+'</span></a>';
}
function route(){return (location.hash||'#/').slice(2).split('/').filter(Boolean);}
function status(id){return getState().topics[id];}
function refreshChrome(){
  const state=getState();
  document.documentElement.dataset.theme=state.theme;
  document.body.classList.toggle('sidebar-collapsed',!mobile.matches&&state.collapsed);
  document.body.classList.toggle('mobile-open',mobile.matches&&mobileOpen);
  sidebar.inert=mobile.matches&&!mobileOpen;
  document.querySelector('#scrim').hidden=!(mobile.matches&&mobileOpen);
  const menu=document.querySelector('#menu');
  menu.setAttribute('aria-expanded', String(mobile.matches?mobileOpen:!state.collapsed));
  const theme=document.querySelector('#theme');
  theme.innerHTML=icon(state.theme==='dark'?'sun':'moon');
  theme.setAttribute('aria-label',state.theme==='dark'?'Activar tema claro':'Activar tema oscuro');
  theme.title=theme.getAttribute('aria-label');
}
function nav(kind,id){
  const topic=nodes.find(n=>n.id===id);
  sidebar.innerHTML='<div class="brand"><a href="#/" aria-label="Thesis Mastery, inicio"><img src="assets/icons/icon.svg" alt=""><span>Thesis Mastery<small>Preparación de sustentación</small></span></a><button type="button" class="nav-close icon-button" aria-label="Cerrar menú" data-close-menu>'+icon('close')+'</button></div>'+
  '<nav aria-label="Navegación principal">'+link('#/','Inicio','home',!kind)+link('#/progreso','Mi progreso','chart',kind==='progreso')+
  '<p class="nav-caption">Conocimiento</p>'+modules.map(m=>link(moduleUrl(m.id),m.short,m.icon,(kind==='modulo'&&Number(id)===m.id)||topic?.modulo===m.id,m.color)).join('')+
  '<p class="nav-caption">Entrenamiento</p>'+config.pending.map(f=>link('#/entrenamiento/'+f.id,f.title,f.icon,kind==='entrenamiento'&&id===f.id)).join('')+
  '<p class="nav-caption">Preferencias</p>'+link('#/configuracion','Configuración','settings',kind==='configuracion')+'</nav>';
  document.querySelector('#mobile-nav').innerHTML=link('#/','Inicio','home',!kind)+link('#/mapa','Mapa','nodes',kind==='mapa'||kind==='modulo'||kind==='tema')+link('#/progreso','Progreso','chart',kind==='progreso')+'<button class="nav-link" type="button" data-menu>'+icon('menu')+'<span>Menú</span></button>';
}
function title(heading,description=''){return '<header class="page-title"><h1>'+esc(heading)+'</h1>'+(description?'<p>'+esc(description)+'</p>':'')+'</header>';}
function moduleGrid(){
  const state=getState();
  return '<div class="module-grid">'+modules.map(m=>{
    const n=nodes.filter(x=>x.modulo===m.id), s=summarize(n,state.topics);
    return '<a class="module-card panel" href="'+moduleUrl(m.id)+'" style="--accent:'+m.color+'"><span class="module-icon">'+icon(m.icon)+'</span><div><h3>'+esc(m.short)+'</h3><p>'+esc(m.description)+'</p></div><div class="card-progress">'+progress(s.studied,s.total,'Avance de '+m.short)+'<span>'+s.studied+' de '+s.total+' estudiadas</span></div></a>';
  }).join('')+'</div>';
}
function dashboard(){
  const st=getState(), s=summarize(nodes,st.topics), last=nodes.find(n=>n.id===st.last);
  return '<section class="hero"><div class="hero-copy"><p class="eyebrow">CENTRO DE PREPARACIÓN ACADÉMICA</p><h1>Domina tu investigación</h1><p class="hero-title">'+esc(inventory.titulo)+'</p><div class="hero-actions">'+action(last?topicUrl(last.id):moduleUrl(1),last?'Continuar estudio':'Comenzar estudio',true)+action('#/mapa','Ver mapa de la investigación')+action('#/entrenamiento','Entrenamiento')+'</div></div>'+
  '<div class="hero-graphic" aria-hidden="true"><div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="orbit orbit-c"></div><span class="orbit-point point-a"></span><span class="orbit-point point-b"></span><span class="orbit-point point-c"></span><div class="hero-emblem">'+icon('cap')+'</div></div></section>'+
  '<div class="stat-grid">'+stat('Fichas disponibles',s.total,'book')+stat('Estudiadas',s.studied,'clipboard')+stat('Dominadas',s.mastered,'check')+stat('Por estudiar',s.pending,'clock')+'</div>'+libraryStrip(libraryCounts(academy,nodes,inventory,questions,normalize))+
  '<section class="section"><div class="section-heading"><div><h2>Módulos académicos</h2><p>Estudia los fundamentos, la metodología y los resultados de tu investigación.</p></div>'+action('#/progreso','Ver progreso')+'</div>'+moduleGrid()+'</section>';
}
function mapPage(){
  return title('Mapa de la investigación','Desde la necesidad de seguimiento escolar hasta la defensa de los resultados.')+
  '<div class="panel content-panel"><h2>Ocho rutas de aprendizaje</h2>'+flow(modules)+'<h2>Secuencia del estudio</h2><ol class="research-chain">'+inventory.mapa.map((t,i)=>'<li><a href="'+moduleUrl([1,1,5,2,4,6,6,7][i]||1)+'">'+esc(t)+'</a></li>').join('')+'</ol></div>';
}
function modulePage(m){
  const cards=nodes.filter(n=>n.modulo===m.id), s=summarize(cards,getState().topics);
  return '<div style="--accent:'+m.color+'">'+title(m.nombre,m.description)+
  '<div class="panel content-panel module-summary"><span class="module-icon">'+icon(m.icon)+'</span><div><strong>'+s.studied+' de '+s.total+' fichas estudiadas</strong>'+progress(s.studied,s.total,'Avance en '+m.short)+'</div></div>'+moduleLesson(academy[m.id-1],academicContext())+
  '<section class="section"><h2>Fichas iniciales</h2><div class="knowledge-grid">'+cards.map(n=>'<article class="panel knowledge">'+tag(n.categoria)+'<h3><a href="'+topicUrl(n.id)+'">'+esc(n.titulo)+'</a></h3><p>'+esc(n.contenido)+'</p>'+source(n.fuente)+'<div class="knowledge-footer">'+action(topicUrl(n.id),'Abrir ficha',true)+'<span>'+esc(status(n.id)||'Por estudiar')+'</span></div></article>').join('')+'</div></section></div>';
}
function learningContent(n){
  const deep=deepIndex[n.id];
  if(level===1)return lessonForTopic(n,deep,academicContext());
  if(level===2)return defenseForTopic(n,deep,academicContext());
  return quickOutline(visuals[n.id]||[],icon,esc)+details('Consultar texto completo',expandedTopic(expanded[n.id],n.contenido,esc))+source(n.fuente)+referenceLinks(n.fuente,inventory);
}
function topicPage(n){
  const m=modules[n.modulo-1];
  const current=status(n.id)||'';
  return '<div style="--accent:'+m.color+'"><p class="backlink"><a href="'+moduleUrl(m.id)+'">'+esc(m.short)+'</a></p>'+title(n.titulo)+
  '<div class="panel content-panel"><div class="topic-meta">'+tag(n.categoria)+priority(n.categoria==='Pendiente de verificar'?'Requiere comprobación':'Ficha del inventario')+'</div>'+
  tabs(quickLevel,level)+'<section class="learning-panel" role="tabpanel" id="learning-panel" aria-labelledby="learning-tab-'+level+'" tabindex="0">'+learningContent(n)+'</section></div>'+
  '<div class="panel content-panel topic-actions"><h2>Estado de estudio</h2><div class="inline-actions">'+[['','Por estudiar'],['estudiado','Estudiada'],['dominado','Dominada']].map(([value,label])=>'<button class="action secondary" type="button" data-status="'+value+'" aria-pressed="'+(current===value)+'">'+label+'</button>').join('')+'</div><p>Marca tu dominio después de explicar el concepto sin consultar la ficha.</p></div>'+training.topicTools(n)+'</div>';
}
function progressPage(){
  const st=getState(), s=summarize(nodes,st.topics);
  return title('Mi progreso','El avance refleja las fichas y prácticas que has registrado en este navegador.')+
    '<div class="stat-grid">'+stat('Fichas disponibles',s.total,'book')+stat('Estudiadas',s.studied,'clipboard')+stat('Dominadas',s.mastered,'check')+stat('Por estudiar',s.pending,'clock')+'</div>'+
    '<div class="panel content-panel section"><h2>Avance de estudio</h2><p><strong>'+s.percent+' %</strong> de fichas estudiadas</p>'+progress(s.studied,s.total,'Progreso general')+
    (st.last?'<p><a href="'+topicUrl(st.last)+'">Continuar con la última ficha</a></p>':'<p>Abre una ficha para iniciar tu registro.</p>')+ '</div>'+training.summary()+'<section class="section"><h2>Avance por módulo</h2>'+moduleGrid()+'</section>';
}
function settingsPage(){return title('Configuración')+'<div class="panel content-panel"><h2>Apariencia</h2><div class="inline-actions"><button class="action secondary" type="button" data-theme-value="light" aria-pressed="'+(getState().theme==='light')+'">Claro</button><button class="action secondary" type="button" data-theme-value="dark" aria-pressed="'+(getState().theme==='dark')+'">Oscuro</button></div><h2>Almacenamiento local</h2><p>'+ (canPersist()?'El tema y el progreso se guardan en este navegador.':'El almacenamiento no está disponible. Los cambios se conservan en esta sesión.')+'</p>'+pwaSettings()+'</div>'+training.settings();}
function render(focus=false){
  const [kind,id,sub]=route();
  if(kind!=='entrenamiento')training.leave();
  const m=modules.find(x=>x.id===Number(id)), n=nodes.find(x=>x.id===id);
  let label='Inicio', content;
  if(!kind) content=dashboard();
  else if(kind==='mapa'){label='Mapa';content=mapPage();}
  else if(kind==='modulo'&&m){label=m.short;content=modulePage(m);}
  else if(kind==='tema'&&n){label=modules[n.modulo-1].short;content=topicPage(n);}
  else if(kind==='referencia'&&Number(id)>=1&&Number(id)<=inventory.referenciasInforme.length&&Number.isInteger(Number(id))){label='Referencia '+id;content=title(label)+'<div class="panel content-panel"><p>'+esc(inventory.referenciasInforme[Number(id)-1])+'</p><p>'+action(moduleUrl(3),'Volver a fundamentos teóricos')+'</p></div>';}
  else if(kind==='progreso'){label='Mi progreso';content=progressPage();}
  else if(kind==='configuracion'){label='Configuración';content=settingsPage();}
  else if(kind==='entrenamiento'){label=config.pending.find(f=>f.id===id)?.title||'Entrenamiento';content=training.render(id,sub);}
  else {label='Página no disponible';content=title(label)+action('#/','Volver al inicio',true);}
  main.innerHTML=content;
  main.removeAttribute('aria-busy');
  document.querySelector('#breadcrumb').textContent=label;
  nav(kind,id);refreshChrome();
  if(focus){window.scrollTo(0,0);main.focus({preventScroll:true});}
}
let searchIndex;
function searchMatches(query){
  const terms=normalize(query).trim().split(/\s+/).filter(Boolean);
  if(!terms.length)return [];
  searchIndex ??= [
    ...training.search(),
    ...nodes.map(n=>({title:n.titulo,text:n.contenido,category:n.categoria,module:modules[n.modulo-1].short,href:topicUrl(n.id),extra:[n.fuente,deepIndex[n.id]?.lesson.body].join(' ')})),
    ...questions.map(q=>({title:q.question,text:q.answer,category:q.category,module:'Defensa ante el jurado',href:'#/entrenamiento/simulador/'+encodeURIComponent(q.id),extra:q.source})),
    ...academy.flatMap(m=>m.panels.map(p=>({title:p.title,text:p.source,category:'Material de estudio',module:m.name,href:moduleUrl(m.id),extra:JSON.stringify(p)}))),
    ...modules.map(m=>({title:m.nombre,text:m.description,category:'Módulo',module:m.short,href:moduleUrl(m.id)})),
    ...inventory.objetivos.map(o=>({title:o.id,text:o.texto,category:'Documentado',module:'Coherencia científica',href:topicUrl('C01')})),
    ...inventory.referenciasInforme.map((r,index)=>({title:r.match(/^\[\d+\]/)?.[0]||'Referencia',text:r,category:'Documentado',module:'Fundamentos teóricos',href:'#/referencia/'+(index+1)}))
  ].map(item=>({...item,searchText:normalize([item.title,item.text,item.module,item.extra].join(' '))}));
  return searchIndex.filter(x=>terms.every(term=>x.searchText.includes(term))).slice(0,18);
}
function openSearch(initial=''){
  const body=document.querySelector('#dialog-body');
  body.innerHTML='<div class="dialog-header"><h2 id="dialog-title">Buscar en la investigación</h2><form method="dialog"><button class="icon-button" aria-label="Cerrar búsqueda">'+icon('close')+'</button></form></div><label class="screen-reader" for="query">Término de búsqueda</label><input type="search" id="query" placeholder="Ej. muestra, SUS o alertas" autocomplete="off"><div id="results" class="search-results" aria-live="polite"><p>Busca un concepto, dato u objetivo.</p></div>';
  dialog.showModal();
  const input=document.querySelector('#query');
  input.focus();
  input.addEventListener('input',()=>{
    const results=searchMatches(input.value);
    document.querySelector('#results').innerHTML=results.length
      ?results.map(x=>'<a class="search-result" href="'+x.href+'"><div><strong>'+esc(x.title)+'</strong><span>'+esc(x.module)+' · '+esc(x.category)+'</span></div><p>'+esc(x.text.length>170?x.text.slice(0,167)+'…':x.text)+'</p></a>').join('')
      :'<p>'+ (input.value.trim()?'No se encontraron coincidencias.':'Busca un concepto, dato u objetivo.')+'</p>';
  });
  if(initial){input.value=initial;input.dispatchEvent(new Event('input'));}
}
function toggleMenu(){ if(mobile.matches)mobileOpen=!mobileOpen;else update({collapsed:!getState().collapsed});refreshChrome();if(mobile.matches&&mobileOpen)sidebar.querySelector('a')?.focus();}
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus();});
document.querySelector('#menu').addEventListener('click',toggleMenu);
document.querySelector('#scrim').addEventListener('click',()=>{mobileOpen=false;refreshChrome();document.querySelector('#menu').focus();});
document.querySelector('#search-open').addEventListener('click',()=>openSearch());
document.querySelector('#theme').addEventListener('click',()=>{update({theme:getState().theme==='dark'?'light':'dark'});refreshChrome();});
dialog.addEventListener('click',e=>{
  const anchor=e.target.closest('a');
  if(anchor){dialog.close();if(anchor.hash===location.hash)main.focus();}
  else if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}
});
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();mobileOpen=false;level=0;const [kind,id]=route();if(kind==='tema'&&nodes?.some(n=>n.id===id))update({last:id});if(nodes)render(true);});
mobile.addEventListener('change',()=>{mobileOpen=false;refreshChrome();});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&dialog.open){e.preventDefault();dialog.close();return;}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&nodes&&!dialog.open){e.preventDefault();openSearch();}
  if(e.key==='Escape'&&mobileOpen){mobileOpen=false;refreshChrome();document.querySelector('#menu').focus();}
  const t=e.target.closest('[role="tab"][data-tab]');
  if(!t||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  level=e.key==='Home'?0:e.key==='End'?2:(level+(e.key==='ArrowRight'?1:2))%3;
  render();document.querySelector('#learning-tab-'+level).focus();
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-menu'))toggleMenu();
  if(button.dataset.lookup)openSearch(button.dataset.lookup);
  if(button.hasAttribute('data-close-menu')){mobileOpen=false;refreshChrome();document.querySelector('#menu').focus();}
  if(button.dataset.tab!==undefined){level=Number(button.dataset.tab);render();document.querySelector('#learning-tab-'+level).focus();}
  if(button.dataset.status!==undefined){const value=button.dataset.status;training.change({dataset:{topicStage:route()[1]},value:value==='estudiado'?'revisado':value});render();
    [...main.querySelectorAll('[data-status]')].find(b=>b.dataset.status===value)?.focus();
    document.querySelector('#live').textContent='Estado actualizado: '+(value||'por estudiar');}
  if(button.dataset.themeValue){const value=button.dataset.themeValue;update({theme:value});render();main.querySelector('[data-theme-value="'+value+'"]')?.focus();}
});
main.addEventListener('change',event=>{
  if(event.target.id!=='defense-filter')return;
  for(const item of main.querySelectorAll('[data-defense-level]')){
    item.hidden=Boolean(event.target.value)&&item.dataset.defenseLevel!==event.target.value;
  }
});
function announce(message){document.querySelector('#live').textContent=message;}
main.addEventListener('click',event=>{
 const button=event.target.closest('[data-training]');
 if(!button||!training)return;
 try {
 if(training.click(button.dataset.training,button.dataset.id)){
  render();announce('Actividad actualizada.');
  const target=[...main.querySelectorAll('[data-training]')].find(x=>x.dataset.training===button.dataset.training&&x.dataset.id===button.dataset.id);
  if(target)target.focus({preventScroll:true});else main.focus({preventScroll:true});
 }
 } catch(error) { window.alert(error.message); }
});
main.addEventListener('input',event=>training?.change(event.target));
main.addEventListener('change',event=>{if(!event.target.matches('[data-topic-stage]')&&training?.change(event.target))render();});
main.addEventListener('submit',async event=>{
 const form=event.target, kind=form.dataset.trainingForm||(form.dataset.lab?'lab':'');
 if(!kind||!training)return;
 event.preventDefault();
 const error=form.querySelector('[data-form-error]');
 if(error){error.hidden=true;error.textContent='';}
 try{
  if(await training.form(kind,form)){render();announce('Actividad actualizada.');main.focus({preventScroll:true});}
 }catch(err){if(error){error.textContent=err.message;error.hidden=false;}else announce(err.message);}
});
setInterval(()=>{if(training)training.tick(main);},250);
document.querySelector('#menu').innerHTML=icon('menu');
document.querySelector('#search-icon').innerHTML=icon('search');
document.querySelector('#top-progress').innerHTML=icon('chart');
refreshChrome();
try{
  const getJson=async path=>{const response=await fetch(path);if(!response.ok)throw new Error(path);return response.json();};
  const [base,interfaceData,visual,extensions,extra,data,glossary,script,lessons]=await Promise.all([
    ...['inventario','interface','fichas-visuales','fichas-ampliadas','defensa-academica','entrenamiento','glosario','guion'].map(name=>getJson('data/'+name+'.json')),
    Promise.all(Array.from({length:8},(_,index)=>getJson('data/modulo-0'+(index+1)+'.json')))
  ]);
  [inventory,config,visuals,expanded,academy]=[base,interfaceData,visual,extensions,lessons];
  deepIndex=Object.assign({},...academy.map(m=>m.topics));
  questions=[...Object.entries(deepIndex).map(([id,v])=>({...v.defense,refs:[id,...v.related],source:inventory.nodos.find(n=>n.id===id).fuente})),...extra];
  modules=config.modules.map(m=>({...m,nombre:inventory.modulos.find(x=>x.id===m.id).nombre}));
  nodes=inventory.nodos;
  training=createTraining({inventory,modules,academy,nodes,questions,deepIndex,data,glossary,script,normalize,redraw:()=>render()});
  const [kind,id]=route();if(kind==='tema'&&nodes.some(n=>n.id===id))update({last:id});
  render();
}catch(error){
  main.removeAttribute('aria-busy');
  main.innerHTML=title('El inventario no está disponible','Ejecuta el proyecto mediante un servidor HTTP local y vuelve a abrir esta página.')+'<button class="action primary" id="retry">Volver a cargar</button>';
  document.querySelector('#retry').onclick=()=>location.reload();
  document.querySelector('#search-open').disabled=true;
  console.error(error);
}



