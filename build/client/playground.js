/* mambascript.org · the playground. The compiler bundle (/assets/mamba-browser.js) compiles as you
   type; Run sends the MambaScript to the isolated runner (app.js launchExample, inline mode), which
   compiles it again in the sandbox and executes it. Diagnostics are rendered the way `mamba` prints them. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const root = $('[data-playground]');
  if (!root) return;
  const input = $('#pg-input'), js = $('#pg-js'), status = $('#pg-status'), diagPane = $('#pg-diag-pane'), diag = $('#pg-diag'), output = $('#pg-output');
  const runBtn = $('#pg-run'), clearBtn = $('#pg-clear'), strict = $('#pg-strict'), peg = $('#pg-peg');
  const ready = () => typeof window.MambaScript !== 'undefined' && window.MambaScript.cs2js;
  function options() { return { bare: true, optimise: true, typeCheck: strict.checked ? 'error' : 'warn', parser: peg.checked ? 'peg' : 'fast', filename: 'playground.mamba', inputSource: 'playground.mamba' }; }
  function renderDiagnostic(e, source) {
    const M = window.MambaScript;
    try {
      if (e && e.diagnostic) return M.Diagnostics.render(Object.assign({}, e.diagnostic, { file: 'playground.mamba', source }));
      if (e && e.errors && e.errors.length) return e.errors.map((d) => M.Diagnostics.render(Object.assign({}, d, { kind: 'TypeError', headline: d.text, file: 'playground.mamba', source }))).join('\n\n');
    } catch (renderError) { /* fall through */ }
    return e && e.message ? String(e.message) : String(e);
  }
  let timer = null;
  function compile() {
    if (!ready()) { status.textContent = 'waiting for the compiler…'; return null; }
    const source = input.value;
    const warnings = [];
    const opts = Object.assign(options(), { warn: (m) => warnings.push(String(m)) });
    const t0 = performance.now();
    try {
      const code = window.MambaScript.cs2js(source, opts);
      js.textContent = code;
      status.textContent = `compiled in ${(performance.now() - t0).toFixed(0)} ms · ${opts.parser} parser · types ${opts.typeCheck}`;
      root.classList.remove('has-error');
      if (warnings.length) { diag.textContent = warnings.join('\n\n'); diagPane.hidden = false; root.classList.add('has-warning'); }
      else { diag.textContent = ''; diagPane.hidden = true; root.classList.remove('has-warning'); }
      return code;
    } catch (e) {
      js.textContent = '';
      status.textContent = 'did not compile';
      diag.textContent = renderDiagnostic(e, source);
      diagPane.hidden = false;
      root.classList.add('has-error');
      return null;
    }
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(compile, 180); }
  input.addEventListener('input', schedule);
  strict.addEventListener('change', compile);
  peg.addEventListener('change', compile);
  input.addEventListener('keydown', (ev) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') { ev.preventDefault(); run(); }
    if (ev.key === 'Tab' && !ev.shiftKey) { ev.preventDefault(); const s = input.selectionStart, e = input.selectionEnd; input.setRangeText('  ', s, e, 'end'); schedule(); }
  });
  function run() {
    if (!ready()) return;
    const code = compile();
    if (code === null) return;
    output.textContent = '';
    window.MAMBA.launchExample(runBtn, 'worker', {
      code: input.value, lang: 'mamba', body: output, options: { typeCheck: options().typeCheck, parser: options().parser },
      onDiagnostic: (text) => { diag.textContent = text; diagPane.hidden = false; },
    });
  }
  runBtn.addEventListener('click', run);
  clearBtn.addEventListener('click', () => { output.textContent = ''; });
  // The bundle loads with `defer` before this file; compile the sample once it is there.
  let tries = 0;
  (function waitForCompiler() { if (ready()) compile(); else if (tries++ < 100) setTimeout(waitForCompiler, 50); else status.textContent = 'the compiler bundle did not load'; })();
})();
