(function(){
 'use strict';
 const $=s=>document.getElementById(s),api=window.BitbobbinInvoices;
 const save=(name,type,body)=>{
  const url=URL.createObjectURL(new Blob([body],{type}));
  const a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
 };
 const cell=(tr,v)=>{const td=document.createElement('td');td.textContent=v;tr.append(td)};
 const draw=(body,values)=>{const tr=document.createElement('tr');values.forEach(v=>cell(tr,v));body.append(tr)};
 if($('register')){
  let scan,seq=0,shown=0;
  const reset=()=>{
   seq++;scan=null;shown=0;$('reg-list').replaceChildren();$('reg-results').hidden=true;
   $('reg-status').textContent='';$('register').value='';$('reg-more').hidden=true;
  };
  function more(){
   for(const item of scan.findings.slice(shown,shown+50)){
    draw($('reg-list'),[item.reason,item.ids.join(', '),item.row.supplier||'Missing',item.row.reference||'Missing']);
   }
   shown+=50;$('reg-more').hidden=shown>=scan.findings.length;
  }
  async function load(file){
   reset();const current=seq;
   try{
    if(!file)return;
    if(file.size>2097152)throw Error('Use a register up to 2 MB.');
    if(!/\.(csv|json)$/i.test(file.name))throw Error('Export a CSV or choose a JSON register from Document Sorter.');
    let input;
    try{input=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())}catch{throw Error('Save the register as UTF8 and try again.')}
    if(current!==seq)return;
    scan=api.inspect(input);
    const {total,invoices,excluded,repeats,conflicts,incomplete}=scan;
    $('reg-status').textContent=total+' records read. Invoices compared: '+invoices+'. Quotes and credits skipped: '+excluded+'.';
    for(const [key,n] of Object.entries({repeats,conflicts,incomplete}))$(key).textContent=n;
    $('reg-none').hidden=!!scan.findings.length;$('reg-table').hidden=!scan.findings.length;
    $('reg-save').hidden=!scan.findings.length;
    $('reg-results').hidden=false;more();
   }catch(err){if(current===seq)$('reg-status').textContent=err.message}
  }
  $('register').addEventListener('change',e=>load(e.target.files[0]));
  $('reg-sample').onclick=()=>load(new File([document.getElementById('example-data').textContent],'sample.json'));
  $('reg-clear').onclick=reset;
  $('reg-save').onclick=()=>{if(scan)save('invoice-review.csv','text/csv;charset=utf-8',api.report(scan))};
  $('reg-more').onclick=more;
  window.addEventListener('pagehide',reset);
 }
 if($('estimate')){
  const fields=[...$('estimate').querySelectorAll('input')];
  const fmt=x=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(x);
  const money=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:$('unit').value,maximumFractionDigits:2}).format(x);
  function update(){
   const good=fields.every(f=>f.validity.valid&&Number.isFinite(f.valueAsNumber));
   $('est-values').hidden=!good;$('est-error').hidden=good;
   if(!good)return;
   const a=fields.map(f=>f.valueAsNumber);
   const {hours,net,annual,payback}=api.estimate(a);
   $('time-value').textContent=fmt(hours)+' h';
   $('month-value').textContent=money(net);
   $('year-value').textContent=money(annual);
   $('payback').textContent=payback===null?'No payback at these inputs':payback===0?'No setup cost':payback<0.01?'Under 0.01 months':fmt(payback)+(payback===1?' month':' months');
   $('calc-proof').textContent=fmt(a[0])+' invoices × ('+fmt(a[1])+' − '+fmt(a[2])+') minutes ÷ 60 = '+fmt(hours)+' hours each month.';
   $('calc-save').onclick=()=>save('invoice-scenario.csv','text/csv;charset=utf-8',
    'Currency,Invoices,Current minutes,New minutes,Hourly rate,Monthly fee,Setup cost,Hours released,Monthly value,First year value,Payback in months\r\n'+
    [$('unit').value,...a,hours.toFixed(4),net.toFixed(2),annual.toFixed(2),payback===null?'':payback.toFixed(4)].join(',')+'\r\n');
  }
  $('estimate').addEventListener('input',update);
  $('estimate').addEventListener('change',update);
  $('calc-reset').onclick=()=>{for(const f of fields)f.value=f.defaultValue;$('unit').value='USD';update()};
  update();
 }
})();
