'use strict';
(() => {
  const { samples, kinds, sortDocument } = BitbobbinSorter;
  const $ = id => document.getElementById(id);
  const input = $('document-text');
  let result = null, filed = false, register = [], selection = '', inputRevision = 0;
  function announce(text) { $('filing-status').textContent = text; }
  function resetResult() {
    result = null; filed = false; inputRevision++;
    $('file-form').hidden = true; $('fields').hidden = true; $('evidence').hidden = true;
    $('result-label').textContent = 'FILING SLIP'; $('suggestion').textContent = 'Ready when you are.';
    $('reason').textContent = 'Sort your document to see its suggested type, reference and total.';
    $('sort-button').disabled = !input.value.trim(); $('another').hidden = true;
    $('character-count').textContent = `${input.value.length.toLocaleString()} / 4,000`;
    $('input-error').textContent = ''; announce('');
  }
  function select(name, text) {
    selection = name; input.value = text; resetResult();
    document.querySelectorAll('[data-sample]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sample === name)));
  }
  for (const sample of samples) {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = sample.name;
    button.dataset.sample = sample.name; button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => select(sample.name, sample.text)); $('samples').append(button);
  }
  input.addEventListener('input', () => { selection = ''; resetResult(); document.querySelectorAll('[data-sample]').forEach(b => b.setAttribute('aria-pressed', 'false')); });
  $('text-file').addEventListener('change', async event => {
    const file = event.target.files[0]; event.target.value = '';
    if (!file) return;
    if (!/\.txt$/i.test(file.name) || file.size > 16000) { $('input-error').textContent = 'Choose a .txt file with no more than 4,000 characters.'; return; }
    const revision = inputRevision;
    try {
      const text = await file.text();
      if (revision !== inputRevision) return;
      if (text.length > 4000 || text.includes('\u0000') || text.includes('\ufffd')) { $('input-error').textContent = 'Use a UTF-8 text file with no more than 4,000 characters.'; return; }
      select('', text); input.focus();
    } catch { $('input-error').textContent = 'This file could not be read. Paste the text instead.'; }
  });
  $('sort-form').addEventListener('submit', event => {
    event.preventDefault(); if (!input.value.trim() || filed || input.value.length > 4000) return;
    result = sortDocument(input.value);
    $('result-label').textContent = 'LOCAL CLASSIFIER SUGGESTION'; $('suggestion').textContent = result.suggested || 'Needs review';
    $('reason').textContent = result.reason || 'Review the fields and confirm a filing type below.';
    $('fields').hidden = false; $('reference').textContent = result.reference || 'Unconfirmed'; $('amount').textContent = result.amount || 'Unconfirmed';
    $('evidence').hidden = !result.example; $('evidence').open = false; $('example').textContent = result.example || '';
    $('matches').textContent = 'Matching words: ' + result.matched.join(', ');
    $('filing-kind').value = result.suggested || ''; $('file-form').hidden = false;
    announce(''); $('review-title').focus();
  });
  function renderRegister() {
    $('record-count').textContent = `${register.length} ${register.length === 1 ? 'document' : 'documents'}`;
    $('empty-register').hidden = register.length > 0; $('records').replaceChildren();
    for (const entry of [...register].reverse()) {
      const row = document.createElement('li');
      for (const [tag, text] of [['strong', entry.kind], ['span', entry.reference || 'Unconfirmed reference'], ['span', entry.amount || 'Unconfirmed total']]) {
        const cell = document.createElement(tag); cell.textContent = text; row.append(cell);
      }
      $('records').append(row);
    }
    for (const id of ['export-csv','export-json','clear-register']) $(id).disabled = !register.length;
  }
  $('file-form').addEventListener('submit', event => {
    event.preventDefault(); const choice = $('filing-kind').value;
    if (!result || filed || !kinds.includes(choice)) return;
    if (register.length >= 200) { announce('The register has 200 entries. Export it, then clear it to continue.'); return; }
    register.push({ kind: choice, reference: result.reference, amount: result.amount }); filed = true;
    $('file-form').hidden = true; $('sort-button').disabled = true; $('another').hidden = false;
    announce(`Added as ${choice.toLowerCase()}. Export the register to keep it.`); renderRegister(); $('register-title').focus();
  });
  function download(data, type, name) {
    if (!register.length) return;
    const url = URL.createObjectURL(new Blob([data], { type })); const a = document.createElement('a');
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $('export-csv').addEventListener('click', () => download(BitbobbinSorter.registerCSV(register), 'text/csv;charset=utf-8', 'Bitbobbin_Document_Register.csv'));
  $('export-json').addEventListener('click', () => download(JSON.stringify({ format:'bitbobbin-document-register', version:1, documents:register }, null, 2), 'application/json', 'Bitbobbin_Document_Register.json'));
  $('clear-register').addEventListener('click', () => { register = []; renderRegister(); announce('Register cleared.'); });
  $('another').addEventListener('click', () => { select(samples[0].name, samples[0].text); document.querySelector('[data-sample]').focus(); });
  select(samples[0].name, samples[0].text);
})();
