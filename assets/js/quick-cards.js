export function quickOutline(items,icon,esc){
 return '<div class="focus-outline">'+items.map(([glyph,label,value,description])=>'<section class="focus-row">'+icon(glyph)+'<div><h3>'+esc(label)+'</h3><p class="focus-value">'+esc(value)+'</p><p class="focus-description">'+esc(description)+'</p></div></section>').join('')+'</div>';
}
export function expandedTopic(sections,original,esc){
 const explanation=(sections||[]).map(([title,content])=>'<section><h3>'+esc(title)+'</h3><p>'+esc(content)+'</p></section>').join('');
 return '<div class="expanded-topic">'+explanation+(explanation?'<h3 class="original-heading">Texto del inventario</h3>':'')+'<p class="topic-body">'+esc(original)+'</p></div>';
}
