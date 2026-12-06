/* mambascript.org · client behaviour. No framework, no build step; every page reads without this file.
   Sections: reveal · nav/progress/back-top · overlays (drawers, sheet, palette) · sidebar tree ·
   TOC scroll-spy · code panels (tabs, copy, expand) · the isolated runner (MambaScript compiled in a
   sandboxed worker, live stages, terminals) · solutions toggle · keyboard shortcuts. */
(function () {
  'use strict';
  const doc = document;
  const html = doc.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root) => (root || doc).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || doc).querySelectorAll(sel));
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } },
  };

  /* ---------- reveal (home and landings only; off under reduced motion) ---------- */
  html.classList.add('has-reveal');
  const revealEls = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) revealEls.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i % 6, 5) * 60}ms`; io.observe(el); });
    setTimeout(() => revealEls.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in'); }), 120);
  }

  /* ---------- nav state, reading progress, back to top ---------- */
  const nav = $('.nav');
  const progress = $('#progress');
  const backTop = $('#back-top');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY || html.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (progress) {
      const max = html.scrollHeight - window.innerHeight;
      progress.style.width = max > 0 ? `${Math.min(100, (y / max) * 100).toFixed(2)}%` : '0';
    }
    if (backTop) backTop.classList.toggle('show', y > 720);
    ticking = false;
  }
  on(window, 'scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  on(backTop, 'click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* ---------- overlays: drawers (.drawer), sheet (.sheet), palette (.palette-scrim) ---------- */
  const scrims = $$('.drawer-scrim');
  let openEl = null;
  let lastFocus = null;
  function show(el) {
    if (!el) return;
    if (openEl && openEl !== el) hide(openEl, true);
    lastFocus = doc.activeElement;
    el.hidden = false;
    requestAnimationFrame(() => {
      el.classList.add('show');
      if (el.id === 'palette') { const input = $('#palette-input'); if (input) { input.focus(); input.select(); } }
      else { const focusable = el.querySelector('input, button:not([data-close]), a'); if (focusable) focusable.focus({ preventScroll: true }); }
    });
    if (el.classList.contains('drawer') || el.classList.contains('sheet')) scrims.forEach((s) => { s.hidden = false; s.classList.add('show'); });
    html.classList.add('no-scroll');
    openEl = el;
    doc.dispatchEvent(new CustomEvent('mamba:open', { detail: { id: el.id } }));
  }
  function hide(el, keepScrollLock) {
    if (!el) return;
    el.classList.remove('show');
    scrims.forEach((s) => s.classList.remove('show'));
    const finish = () => { el.hidden = true; scrims.forEach((s) => { if (!s.classList.contains('show')) s.hidden = true; }); };
    if (reduced) finish(); else setTimeout(finish, 260);
    if (!keepScrollLock) html.classList.remove('no-scroll');
    if (openEl === el) openEl = null;
    if (lastFocus && lastFocus.focus && !keepScrollLock) lastFocus.focus({ preventScroll: true });
  }
  function toggle(id) { const el = doc.getElementById(id); if (!el) return; if (openEl === el) hide(el); else show(el); }
  on(doc, 'click', (ev) => {
    const opener = ev.target.closest('[data-open]');
    if (opener) { ev.preventDefault(); toggle(opener.getAttribute('data-open')); return; }
    const closer = ev.target.closest('[data-close]');
    if (closer) { ev.preventDefault(); if (openEl) hide(openEl); return; }
    const tog = ev.target.closest('[data-toggle]');
    if (tog) {
      const el = doc.getElementById(tog.getAttribute('data-toggle'));
      if (el) { const open = el.classList.toggle('show'); tog.setAttribute('aria-expanded', String(open)); }
      return;
    }
    const pop = $('.toc-pop.show');
    if (pop && !pop.contains(ev.target)) { pop.classList.remove('show'); const b = $('[data-toggle="toc-pop"]'); if (b) b.setAttribute('aria-expanded', 'false'); }
    if (ev.target.classList.contains('palette-scrim')) hide(ev.target);
    if (openEl && ev.target.closest('a[href]') && openEl.contains(ev.target)) hide(openEl);
  });
  on(doc, 'keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (openEl) { ev.preventDefault(); hide(openEl); return; }
      const pop = $('.toc-pop.show'); if (pop) pop.classList.remove('show');
    }
    const inField = /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target.tagName || '')) || ev.target.isContentEditable;
    if ((ev.key === 'k' || ev.key === 'K') && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); toggle('palette'); return; }
    if (ev.key === '/' && !inField && !openEl && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { ev.preventDefault(); show($('#palette')); }
  });
  window.MAMBA = Object.assign(window.MAMBA || {}, { show, hide, toggle, reduced, store });

  /* ---------- sidebar tree (collapsible groups; the nav drawer gets a copy on doc pages) ---------- */
  on(doc, 'click', (ev) => {
    const btn = ev.target.closest('.tree-group > button');
    if (!btn) return;
    const li = btn.parentElement;
    const open = li.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  const sidebarTree = $('.sidebar .tree');
  const drawerTree = $('#nav-drawer .drawer-tree');
  if (sidebarTree && drawerTree && !drawerTree.children.length) {
    const title = $('.sidebar .tree-title');
    drawerTree.innerHTML = `<hr class="drawer-rule">${title ? title.outerHTML : ''}${sidebarTree.outerHTML.replace(/ id="tree"/, '')}`;
  }
  const cur = $('.sidebar .tree a.is-current');
  if (cur && cur.scrollIntoView) { const side = $('.sidebar'); if (side && side.scrollHeight > side.clientHeight) cur.scrollIntoView({ block: 'center' }); }

  /* ---------- TOC scroll-spy (rail + pop + sheet share the same hrefs) ---------- */
  const tocLinks = $$('.toc a[href^="#"]');
  if (tocLinks.length) {
    const byId = new Map();
    for (const a of tocLinks) { const id = decodeURIComponent(a.getAttribute('href').slice(1)); if (!byId.has(id)) byId.set(id, []); byId.get(id).push(a); }
    const targets = Array.from(byId.keys()).map((id) => doc.getElementById(id)).filter(Boolean);
    let activeId = null;
    function setActive(id) {
      if (id === activeId) return;
      activeId = id;
      tocLinks.forEach((a) => a.classList.remove('is-active'));
      (byId.get(id) || []).forEach((a) => {
        a.classList.add('is-active');
        const rail = a.closest('.toc');
        if (rail && a.getClientRects().length && rail.scrollHeight > rail.clientHeight) {
          const r = a.getBoundingClientRect(), rr = rail.getBoundingClientRect();
          if (r.top < rr.top + 24 || r.bottom > rr.bottom - 24) rail.scrollTop += r.top - rr.top - rail.clientHeight / 2;
        }
      });
    }
    function spy() {
      const line = (parseInt(getComputedStyle(html).getPropertyValue('--nav-h')) || 64) + 48;
      let current = targets[0] ? targets[0].id : null;
      for (const t of targets) { if (t.getBoundingClientRect().top <= line) current = t.id; else break; }
      if (window.innerHeight + window.scrollY >= html.scrollHeight - 2 && targets.length) current = targets[targets.length - 1].id;
      setActive(current);
    }
    let spyTick = false;
    on(window, 'scroll', () => { if (!spyTick) { spyTick = true; requestAnimationFrame(() => { spy(); spyTick = false; }); } }, { passive: true });
    on(window, 'resize', spy);
    spy();
    on(doc, 'click', (ev) => {
      const a = ev.target.closest('.toc a[href^="#"], .h-anchor');
      if (!a) return;
      const id = decodeURIComponent(a.getAttribute('href').slice(1));
      const t = doc.getElementById(id);
      if (!t) return;
      ev.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(html).getPropertyValue('--nav-h')) || 64) - 24;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', `#${id}`);
      const pop = $('.toc-pop.show'); if (pop) pop.classList.remove('show');
    });
  }

  /* ---------- code panels: tabs (MambaScript | JavaScript), copy, expand ---------- */
  on(doc, 'click', (ev) => {
    const tab = ev.target.closest('.code-tab');
    if (tab) {
      const fig = tab.closest('.code');
      const i = tab.getAttribute('data-tab');
      $$('.code-tab', fig).forEach((t) => { const a = t === tab; t.classList.toggle('is-active', a); t.setAttribute('aria-selected', String(a)); });
      $$('.code-pane', fig).forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-pane') === i));
      return;
    }
    const copy = ev.target.closest('.copy-btn');
    if (copy) { copyCode(copy.closest('.code'), copy); return; }
    const expand = ev.target.closest('.code-expand');
    if (expand) { expand.closest('.code').classList.add('is-expanded'); return; }
    const clear = ev.target.closest('.code-out-clear');
    if (clear) { const out = clear.closest('.code-out'); if (out) { $('.code-out-body', out).textContent = ''; out.hidden = true; } return; }
    const run = ev.target.closest('.run-btn[data-run]');
    if (run) { launchExample(run, 'worker'); return; }
    const live = ev.target.closest('.run-btn[data-live]');
    if (live) { launchExample(live, 'live'); return; }
    const nodeBtn = ev.target.closest('.run-btn[data-node]');
    if (nodeBtn) {
      const src = nodeBtn.getAttribute('data-node');
      const file = src.slice(src.lastIndexOf('/') + 1);
      const cmd = `curl -sLO ${location.origin}${src} && mamba ${file}`;
      writeClipboard(cmd).then(() => flash(nodeBtn, 'Copied', true), () => flash(nodeBtn, 'Copy failed', false));
    }
  });
  // Keyboard: arrow keys move between tabs of one panel.
  on(doc, 'keydown', (ev) => {
    const tab = ev.target.closest && ev.target.closest('.code-tab');
    if (!tab || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return;
    const tabs = $$('.code-tab', tab.closest('.code'));
    const i = tabs.indexOf(tab);
    const next = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    if (next) { next.click(); next.focus(); ev.preventDefault(); }
  });
  function activeRaw(fig) {
    const pane = $('.code-pane.is-active', fig) || $('.code-pane', fig);
    const ta = pane && $('.code-raw', pane);
    return ta ? ta.value : (pane ? pane.textContent : '');
  }
  function legacyCopy(text) {
    return new Promise((res, rej) => {
      const ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? res() : rej(new Error('execCommand')); } catch (e) { rej(e); } finally { ta.remove(); }
    });
  }
  function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    return legacyCopy(text);
  }
  function flash(btn, text, ok) {
    const span = $('span:last-child', btn) || btn;
    const prev = span.textContent;
    const cls = ok ? 'is-copied' : 'is-failed';
    span.textContent = text; btn.classList.add(cls);
    setTimeout(() => { span.textContent = prev; btn.classList.remove(cls); }, 1600);
  }
  function copyCode(fig, btn) {
    if (!fig) return;
    writeClipboard(activeRaw(fig)).then(() => flash(btn, 'Copied', true), () => flash(btn, 'Copy failed', false));
  }

  /* ---------- the isolated runner ----------
     Examples execute in an opaque-origin frame (/sandbox/runner), never in the page. A `worker`
     example is MambaScript: the frame starts a blob worker from the compiler bundle plus worker.js,
     which compiles the source and runs it. Only build-approved sources are fetched; the playground
     passes its own code inline. Communication is a private MessagePort. */
  const activeExamples = new Map();
  let approvedSources;
  let enginePromise;
  function scriptVersion() { const s = $('script[src^="/app.js"]'); const m = s && s.getAttribute('src').match(/\?v=[^&]+/); return m ? m[0] : ''; }
  function fetchText(url) { return fetch(url, { credentials: 'omit' }).then((r) => { if (!r.ok) throw new Error(`Could not load ${url}.`); return r.text(); }); }
  function engine() {
    if (!enginePromise) enginePromise = Promise.all([fetchText('/assets/mamba-browser.js' + scriptVersion()), fetchText('/worker.js' + scriptVersion())]).then(([compiler, worker]) => compiler + '\n;\n' + worker).catch((e) => { enginePromise = null; throw e; });
    return enginePromise;
  }
  function appendOut(r, text, level) {
    if (typeof text !== 'string') return;
    text = text.slice(0, 8000);
    if (r.ok && text.includes(r.ok)) { r.sawOk = true; level = 'ok'; }
    if (r.body.childElementCount >= 250) r.body.firstElementChild.remove();
    const line = doc.createElement('div');
    if (level && level !== 'log') line.className = level === 'warn' || level === 'dim' ? 'dim' : level === 'ok' ? 'ok' : level === 'js' ? 'js' : 'err';
    line.textContent = text;
    r.body.appendChild(line); r.body.scrollTop = r.body.scrollHeight;
  }
  async function approvedSource(src, mode) {
    const target = new URL(src, location.href);
    if (target.origin !== location.origin || target.search || target.hash) throw new Error('This example source is not approved.');
    if (!approvedSources) approvedSources = fetch('/runner-sources.json' + scriptVersion(), { credentials: 'omit' }).then((r) => { if (!r.ok) throw new Error('Could not load the example list.'); return r.json(); }).catch((e) => { approvedSources = null; throw e; });
    const approved = await approvedSources;
    if (!Object.hasOwn(approved, target.pathname) || approved[target.pathname] !== mode) throw new Error('This example source is not approved.');
    const code = await fetchText(target.pathname);
    if (code.length > 500000) throw new Error('Example exceeds the size limit.');
    return code;
  }
  /* opts: {code, lang, ok, body, onJs(text), onDone(ok), onError(text)} for inline (playground) runs */
  async function launchExample(btn, mode, inline) {
    if (btn.classList.contains('is-running')) return;
    const fig = btn.closest('.code');
    const out = inline ? null : $('.code-out', fig);
    const body = inline ? inline.body : $('.code-out-body', out);
    const name = btn.getAttribute('data-stage');
    const box = mode === 'live' ? $(`.stage[data-stage="${CSS.escape(name)}"]`) : null;
    if (mode === 'live' && !box) return;
    const src = inline ? 'playground.mamba' : btn.getAttribute(mode === 'live' ? 'data-live' : 'data-run');
    const lang = inline ? (inline.lang || 'mamba') : (btn.getAttribute('data-lang') || (/\.mamba$/.test(src) ? 'mamba' : 'js'));
    const previous = activeExamples.get(btn); if (previous) previous();
    const r = { btn, body, ok: inline ? (inline.ok || '') : (btn.getAttribute('data-ok') || ''), sawOk: false };
    body.textContent = ''; if (out) out.hidden = false; btn.classList.add('is-running');
    if (box) { box.classList.remove('is-live', 'is-failed'); $('[data-stage-state]', box).textContent = 'loading isolated example…'; }
    let frame, port, timeout, expiry, disposed = false;
    const cleanup = () => { disposed = true; clearTimeout(timeout); clearTimeout(expiry); window.removeEventListener('message', ready); if (port) port.close(); if (frame) frame.remove(); if (box) $('[data-stage-root]', box).hidden = false; btn.classList.remove('is-running'); if (activeExamples.get(btn) === cleanup) activeExamples.delete(btn); };
    const fail = (text) => { appendOut(r, text, 'err'); if (inline && inline.onError) inline.onError(text); if (box) { box.classList.add('is-failed'); box.classList.remove('is-live'); $('[data-stage-state]', box).textContent = 'stopped · run again to reset'; } cleanup(); };
    let payload;
    const ready = (ev) => {
      if (disposed || !frame || ev.source !== frame.contentWindow || ev.origin !== 'null' || !ev.data || ev.data.type !== 'runner-ready') return;
      window.removeEventListener('message', ready);
      const channel = new MessageChannel(); port = channel.port1;
      let received = 0;
      port.onmessage = (event) => {
        const m = event.data;
        if (disposed || !m || typeof m !== 'object') return;
        if (++received > 2500) { fail('Stopped: this example exceeded its message limit.'); return; }
        if (m.type === 'log' && typeof m.text === 'string') appendOut(r, m.text, m.level);
        if (m.type === 'js' && typeof m.text === 'string') { if (inline && inline.onJs) inline.onJs(m.text); }
        if (m.type === 'diagnostic' && typeof m.text === 'string') { if (inline && inline.onDiagnostic) inline.onDiagnostic(m.text); else appendOut(r, m.text, 'err'); }
        if (m.type === 'size' && box && Number.isFinite(m.height)) frame.style.height = Math.min(1400, Math.max(100, m.height)) + 'px';
        if (m.type === 'error') fail(typeof m.text === 'string' ? m.text : 'The example stopped.');
        if (m.type === 'done') {
          clearTimeout(timeout); btn.classList.remove('is-running');
          if (r.ok && !r.sawOk) { fail('The example did not print its expected result.'); return; }
          appendOut(r, mode === 'live' ? '✓ isolated example is live · click, type, watch' : '✓ finished in the isolated runner', 'ok');
          if (inline && inline.onDone) inline.onDone(true);
          if (box) { box.classList.add('is-live'); $('[data-stage-state]', box).textContent = 'isolated · click, type, watch'; }
          else cleanup();
        }
      };
      frame.contentWindow.postMessage({ type: 'runner-start', ...payload }, '*', [channel.port2]);
    };
    activeExamples.set(btn, cleanup);
    timeout = setTimeout(() => fail('Stopped after 15 seconds. Run again to reset the example.'), 15000);
    try {
      const code = inline ? inline.code : await approvedSource(src, mode);
      const eng = mode === 'worker' ? await engine() : '';
      if (disposed) return;
      payload = { mode, code, lang, engine: eng, src, name, options: inline ? (inline.options || {}) : {}, html: box ? $('[data-stage-template]', box).content.textContent : '' };
      frame = doc.createElement('iframe'); frame.className = 'example-sandbox'; frame.title = mode === 'live' ? `Interactive example: ${name}` : 'Isolated code runner';
      frame.setAttribute('sandbox', 'allow-scripts'); frame.setAttribute('referrerpolicy', 'no-referrer');
      frame.setAttribute('allow', "camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'; payment 'none'; usb 'none'");
      frame.src = '/sandbox/runner';
      window.addEventListener('message', ready);
      if (box) { const current = $('[data-stage-root]', box); current.hidden = true; current.after(frame); }
      else { frame.hidden = true; (fig || doc.body).appendChild(frame); }
      appendOut(r, `Running ${src.split('/').pop()} in an isolated example…`, 'dim');
      if (box) expiry = setTimeout(() => fail('Example paused after five minutes. Run again to start fresh.'), 300000);
    } catch (e) { if (!disposed) fail(e.message); }
  }
  window.addEventListener('pagehide', () => { for (const stop of [...activeExamples.values()]) stop(); });
  window.MAMBA.launchExample = launchExample;

  /* ---------- the book's solutions toggle ---------- */
  on(doc, 'click', (ev) => {
    const btn = ev.target.closest('[data-toggle-solutions]');
    if (!btn) return;
    const open = btn.getAttribute('aria-pressed') !== 'true';
    $$('details.solution').forEach((d) => { d.open = open; });
    btn.setAttribute('aria-pressed', String(open));
    btn.textContent = open ? 'Hide all solutions' : 'Show all solutions';
  });

  /* ---------- misc ---------- */
  $$('main a[href^="http"]').forEach((a) => { if (a.host !== location.host) { a.target = '_blank'; a.rel = 'noopener'; } });
  $$('.table-wrap').forEach((w) => { if (w.scrollWidth > w.clientWidth + 1) w.classList.add('overflowing'); });
  if (location.hash) {
    const t = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) setTimeout(() => window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(html).getPropertyValue('--nav-h')) || 64) - 24 }), 0);
  }
})();
