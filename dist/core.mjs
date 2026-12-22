export const normalize=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'');
export function filterTools(tools,state,saved=[]){
 const words=normalize(state.q).split(/\s+/).filter(Boolean);
 return tools.filter(t=>{
  const hay=normalize([t.name,t.description,t.category,t.licence,t.searchTerms].join(' '));
  return words.every(w=>hay.includes(w))&&(!state.category||t.category===state.category)&&(!state.licence||t.licence===state.licence)&&(!state.saved||saved.includes(t.id))&&(!state.status||(state.status==='tested'?t.tested:state.status==='linked'?!!t.url:!t.url));
 }).sort((a,b)=>state.sort==='name'?a.name.localeCompare(b.name):state.sort==='category'?a.category.localeCompare(b.category)||a.name.localeCompare(b.name):Number(b.featured)-Number(a.featured)||Number(b.tested)-Number(a.tested)||a.name.localeCompare(b.name));
}
export function csv(rows){const cell=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const keys=['name','category','description','licence','url'];return '\ufeff'+[keys,...rows.map(r=>keys.map(k=>r[k]))].map(row=>row.map(cell).join(',')).join('\r\n');}
export const safeUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password?x.href:null}catch{return null}};
export const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
