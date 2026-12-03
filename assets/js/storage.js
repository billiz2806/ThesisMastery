const key = 'thesis-mastery:v1';
const validStates = new Set(['estudiado', 'dominado']);
function clean(value) {
  const saved = value && typeof value === 'object' ? value : {};
  const topics = Object.fromEntries(Object.entries(saved.topics || {}).filter(([id, state]) => /^[A-Z][0-9]{2}$/.test(id) && validStates.has(state)));
  return {version:1, theme:['light','dark'].includes(saved.theme) ? saved.theme : 'light',
    collapsed:saved.collapsed === true, last:/^[A-Z][0-9]{2}$/.test(saved.last || '') ? saved.last : null, topics};
}
let state;
let available = true;
try { state=clean(JSON.parse(localStorage.getItem(key))); } catch { state=clean(null); available=false; }
export const getState = () => structuredClone(state);
export const canPersist = () => available;
export function update(patch) {
  state=clean({...state,...patch});
  try { localStorage.setItem(key,JSON.stringify(state)); available=true; } catch { available=false; }
  return getState();
}
export function mark(id,status) {
  const topics={...state.topics};
  if (validStates.has(status)) topics[id]=status; else delete topics[id];
  return update({topics,last:id});
}
export function summarize(nodes, topics) {
  const total=nodes.length, mastered=nodes.filter(n=>topics[n.id]==='dominado').length;
  const studied=nodes.filter(n=>topics[n.id]==='estudiado'||topics[n.id]==='dominado').length;
  return {total,mastered,studied,pending:total-studied,percent:total?Math.round(100*studied/total):0};
}
