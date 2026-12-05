/* mambascript.org · one explicitly chosen bookmark (a course session), stored on this browser. Never a completion record. */
(() => {
  'use strict';
  const KEY = 'mamba:save-point:v1';
  const card = document.querySelector('[data-save-card]');
  const buttons = [...document.querySelectorAll('[data-save-session]')];
  const clearButtons = [...document.querySelectorAll('[data-clear-save]')];
  const statuses = [...document.querySelectorAll('[data-save-status]')];
  if (!card && !buttons.length && !clearButtons.length) return;
  const say = message => statuses.forEach(el => { el.textContent = message; });
  let sessions = [];
  let ready = false;
  function readSave() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    try {
      const value = JSON.parse(raw);
      if (value && value.version === 1 && typeof value.sessionId === 'string' && typeof value.savedAt === 'string' && Number.isFinite(Date.parse(value.savedAt)) && sessions.some(s => s.id === value.sessionId)) return value;
    } catch { /* Invalid or obsolete data is not a navigation destination. */ }
    return null;
  }
  function update() {
    let saved;
    try { saved = readSave(); }
    catch { say('Browser storage is unavailable. You can still read every session.'); return; }
    const session = saved && sessions.find(s => s.id === saved.sessionId);
    if (card && sessions.length) {
      const current = session || sessions[0];
      card.style.setProperty('--unit',`var(--${current.color})`);
      card.style.setProperty('--unit-rgb',`var(--${current.color}-rgb)`);
      card.querySelector('.stamp').style.setProperty('--unit',`var(--${current.color})`);
      card.querySelector('.stamp').style.setProperty('--unit-rgb',`var(--${current.color}-rgb)`);
      card.querySelector('.stamp-num').textContent = current.id;
      card.querySelector('.rc-label').textContent = session ? 'Your save point' : 'Your adventure begins';
      card.querySelector('.chip.unit').textContent = `Unit ${current.unit} · Act ${current.act}`;
      card.querySelector('.rc-when').textContent = `Session ${current.position} of ${sessions.length} · ${current.read} min read`;
      const title = card.querySelector('.rc-title a'); title.textContent = current.title; title.href = current.url;
      card.querySelector('.rc-hook').textContent = session ? current.hook : 'Start at session 1.1. When you pause, choose Save my place on a session to return here later.';
      const link = card.querySelector('[data-resume]'); link.href = current.url; link.textContent = session ? 'Resume session →' : 'Begin session →';
      say(session ? `Saved ${new Date(saved.savedAt).toLocaleDateString()} · this browser only` : 'No save point yet · this browser only');
    } else say(session ? `Saved: ${session.id} · ${session.title}. This browser only.` : 'No save point yet. Saving replaces your previous bookmark.');
    for (const btn of buttons) btn.textContent = session && btn.dataset.saveSession === session.id ? 'Update save point' : 'Save my place';
  }
  document.addEventListener('click', event => {
    const save = event.target.closest('[data-save-session]');
    const clear = event.target.closest('[data-clear-save]');
    if (!save && !clear) return;
    if (!ready && save) { say('The session list is still loading. Try again in a moment.'); return; }
    try {
      if (clear) {
        localStorage.removeItem(KEY);
        update(); say('Save point cleared. Your session preferences are unchanged.');
      } else {
        const session = sessions.find(s => s.id === save.dataset.saveSession);
        if (!session) { say('This session cannot be saved.'); return; }
        localStorage.setItem(KEY, JSON.stringify({version:1,sessionId:session.id,savedAt:new Date().toISOString()}));
        update(); say(`Saved ${session.id} · ${session.title}. Return from the homepage on this browser.`);
      }
    } catch {
      say(clear ? 'Could not clear your save point. Check browser storage permissions.' : 'Could not save your place. Browser storage may be blocked or full.');
    }
  });
  window.addEventListener('storage', event => { if (event.key === KEY || event.key === null) update(); });
  window.addEventListener('pageshow', () => { if (ready) update(); });
  const script = document.querySelector('script[src^="/save-point.js"]');
  const version = script ? new URL(script.src).search : '';
  fetch('/save-sessions.json' + version, {credentials:'omit'}).then(response => {
    if (!response.ok) throw new Error('Session list unavailable');
    return response.json();
  }).then(data => {
    if (!Array.isArray(data) || !data.length) throw new Error('Invalid session list');
    sessions = data.filter(s => typeof s.id === 'string' && typeof s.title === 'string' && /^\/learn\/[a-z0-9-]+\/$/.test(s.url) && ['green','yellow','red'].includes(s.color));
    if (!sessions.length) throw new Error('Invalid session list');
    ready = true;
    [...buttons,...clearButtons].forEach(button => { button.hidden = false; });
    update();
  }).catch(() => { clearButtons.forEach(button=>{button.hidden=false;});say('Save points could not load. Reload to try again; sessions are still available.'); });
})();
