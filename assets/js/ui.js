const paths={
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>', search:'<circle cx="10.7" cy="10.7" r="5.7"/><path d="m15 15 4.5 4.5"/>',
 home:'<path d="m3 10 9-7 9 7v10H3zm6 10v-6h6v6"/>', compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
 nodes:'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>',
 book:'<path d="M12 6c-3-3-6-3-9-2v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 2zm0 0v14"/>',
 clipboard:'<path d="M9 5H5v16h14V5h-4m-6-2h6v4H9zm0 9h6m-6 4h6"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5zm0 4 9 5 9-5m-18 4 9 5 9-5"/>',
 chart:'<path d="M4 4v16h16M8 16v-4m5 4V8m5 8V5"/>',
 message:'<path d="M4 4h16v13H9l-5 4zm4 5h8m-8 4h5"/>',
 shield:'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zm-3 9 2 2 4-4"/>',
 cards:'<rect x="5" y="7" width="15" height="13" rx="2"/><path d="M3 15V5a1 1 0 0 1 1-1h12"/>',
 bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>', settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2 2m8.8 8.8 2 2m0-12.8-2 2m-8.8 8.8-2 2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
 moon:'<path d="M19.5 15A8 8 0 0 1 9 4.5 8 8 0 1 0 19.5 15Z"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>', check:'<path d="m5 12 5 5 9-10"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 spark:'<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>', cap:'<path d="m2 9 10-5 10 5-10 5zm4 2v6c4 3 8 3 12 0v-6m4-2v7"/>'
};
export function icon(name){return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.book)+'</svg>';}
export const esc = value => String(value ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const categories={'Documentado':'documented','Interpretación':'interpretation','Fundamento complementario':'foundation','Pendiente de verificar':'pending'};
export const tag = category => '<span class="tag '+(categories[category]||'pending')+'">'+esc(category)+'</span>';
export const progress = (value,max,label) => '<progress value="'+value+'" max="'+Math.max(max,1)+'" aria-label="'+esc(label)+'"></progress>';
export const source = value => '<p class="source"><strong>Fuente</strong> '+esc(value)+'</p>';
export const stat = (label,value,iconName) => '<article class="stat panel"><span class="stat-icon">'+icon(iconName)+'</span><div><span class="stat-value">'+value+'</span><span class="stat-label">'+esc(label)+'</span></div></article>';
export const details = (title,body,open=false) => '<details class="disclosure" '+(open?'open':'')+'><summary>'+esc(title)+'</summary><div>'+body+'</div></details>';
export const technical = entries=>'<dl class="technical">'+entries.map(([key,value])=>'<div><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
export const table = (columns,rows) => '<div class="table-scroll" tabindex="0"><table role="table"><thead role="rowgroup"><tr role="row">'+columns.map(x=>'<th scope="col" role="columnheader">'+esc(x)+'</th>').join('')+'</tr></thead><tbody role="rowgroup">'+rows.map(row=>'<tr role="row">'+row.map((x,i)=>(i?'<td role="cell" data-label="'+esc(columns[i])+'">':'<th scope="row" role="rowheader">')+esc(x)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</tbody></table></div>';
export const flow = nodes=>'<ol class="flow">'+nodes.map(n=>'<li><a href="#/modulo/'+n.id+'" style="--accent:'+n.color+'">'+icon(n.icon)+'<span>'+esc(n.short)+'</span></a></li>').join('')+'</ol>';
export const tree=(root,items)=>'<div class="tree"><strong>'+esc(root)+'</strong><ul>'+items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul></div>';
export const formula=(label,value)=>'<div class="formula"><span>'+esc(label)+'</span><code>'+esc(value)+'</code></div>';
export const priority=label=>'<span class="priority">'+esc(label)+'</span>';
export const callout=(title,body)=>'<aside class="callout"><strong>'+esc(title)+'</strong><p>'+esc(body)+'</p></aside>';
export const flashcard=(question,answer)=>details(question,'<p>'+esc(answer)+'</p>');
export function tabs(labels,selected) {
  return '<div class="tabs" role="tablist" aria-label="Nivel de aprendizaje">'+labels.map((l,i)=>'<button type="button" role="tab" id="learning-tab-'+i+'" aria-controls="learning-panel" aria-selected="'+(i===selected)+'" tabindex="'+(i===selected?0:-1)+'" data-tab="'+i+'">'+esc(l)+'</button>').join('')+'</div>';
}

