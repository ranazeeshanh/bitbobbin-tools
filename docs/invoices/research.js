async function runCases(items,mode,onStep=()=>{}) {
 const reader=new BitbobbinReaders(),rows=[];
 try {
  for(const [label,input,expected] of items) {
   onStep(label);
   let file=new File([input],'example.txt',{type:'text/plain'});
   if(mode!=='text'){
    const px=Number(mode),sheet=document.createElement('canvas');
    sheet.width=px*36;sheet.height=px*14;
    const ctx=sheet.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,sheet.width,sheet.height);
    ctx.fillStyle='#141414';ctx.font=px+'px Arial';
    input.split('\n').forEach((s,i)=>ctx.fillText(s,px,px*(2+1.8*i)));
    const blob=await new Promise(resolve=>sheet.toBlob(resolve,'image/png'));
    file=new File([blob],'example.png',{type:'image/png'});
   }
   const result=await reader.read(file),f=BitbobbinDocuments.analyse(result.text);
   const actual=[f.suggested||'',f.reference,f.supplier,f.date,f.currency,f.total];
   rows.push({label,mode,method:result.method,actual,raw:result.text});
  }
 }finally{await reader.close()}
 return rows;
}
function scoreMode(items,rows){
 const tally={docs:0,ok:0,blank:0,wrong:0,withhold:0,unsafe:0};
 for(const row of rows){
  const expected=items.find(x=>x[0]===row.label)[2];
  if(row.actual.every((v,j)=>v===expected[j]))tally.docs++;
  row.actual.forEach((v,i)=>{
   const key=expected[i]?(v===expected[i]?'ok':v?'wrong':'blank'):(v?'unsafe':'withhold');
   tally[key]++;
  });
 }
 return tally;
}
(function(){
 const $=id=>document.getElementById(id);
 const button=$('repeat-test');
 button.onclick=async()=>{
  button.disabled=true;
  const table=$('repeat-body'),status=$('repeat-status');
  table.replaceChildren();$('repeat-results').hidden=true;
  try{
   const r=await fetch('benchmark.json');
   if(!r.ok)throw Error();
   const {items}=await r.json();let completed=0;
   for(const mode of ['text','28','12','9']){
    const rows=await runCases(items,mode,label=>{status.textContent='Reading '+label+' · '+(++completed)+' of 32'});
    const score=scoreMode(items,rows),tr=document.createElement('tr');
    for(const s of [mode==='text'?'Text':mode+' px',score.docs,score.ok,score.blank,score.wrong,score.withhold]){
      const el=document.createElement('td');el.textContent=s;tr.append(el);
    }
    table.append(tr);$('repeat-results').hidden=false;
   }
   status.textContent='Finished 32 runs in this browser. Compare the table with our published results.';
  }catch{status.textContent='The local reader could not complete the run. Check the browser connection and retry. Partial rows above are only for completed groups.'}
  finally{button.disabled=false}
 };
})();
