// Kakuu Oromoo — lesson comments (see supabase/007_lesson_comments.sql).
// Approved comments are shown to everyone; your own comments are shown to you
// with "waiting for approval" until an admin approves them.
//
// A page adds <div id="kakuu-comments"></div> and tells us which lesson is open:
//   window.KAKUU_LESSON_KEY = 'herrega:2';
//   window.kakuuComments && kakuuComments.show('herrega:2');
// (Setting KAKUU_LESSON_KEY alone is enough if it happens before this file runs.)
(function () {
  var SB_URL = 'https://hfwaboxrnuckrxocishn.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhmd2Fib3hybnVja3J4b2Npc2huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEzNjMyMTgsImV4cCI6MjA5NjkzOTIxOH0.IgoASUpxlVnIBH7Ncz88m2LUwMIHm-8vlKPShaXdPho';
  var MAX = 1000;

  var TXT = {
    om: {
      title: 'Yaada', empty: 'Yaadni ammaaf hin jiru — kan jalqabaa ta\'i!',
      placeholder: 'Waa\'ee barnoota kanaa yaada, gaaffii ykn galata kee barreessi...',
      send: 'Ergi', sending: 'Ergamaa jira...',
      sent: '✅ Yaadni kee ergameera — admin erga ilaalee booda ni mul\'ata.',
      pending: '⏳ Admin approve eegaa', mine: 'Kan kee', remove: 'Haqi',
      confirmRemove: 'Yaada kee kana haquu barbaadda?',
      login: 'Yaada barreessuuf', loginLink: 'login godhi', error: '❌ Hin milkoofne — irra deebi\'ii yaali.',
      loading: 'Yaadni load godhamaa jira...', note: 'Yaadni hundi admin erga ilaalee booda mul\'ata.'
    },
    en: {
      title: 'Comments', empty: 'No comments yet — be the first!',
      placeholder: 'Share a thought, question or thanks about this lesson...',
      send: 'Send', sending: 'Sending...',
      sent: '✅ Your comment was sent — it will appear after an admin reviews it.',
      pending: '⏳ Waiting for approval', mine: 'Yours', remove: 'Delete',
      confirmRemove: 'Delete this comment?',
      login: 'To write a comment,', loginLink: 'log in', error: '❌ Something went wrong — please try again.',
      loading: 'Loading comments...', note: 'Every comment appears after an admin reviews it.'
    }
  };

  var clientPromise = null, currentKey = null, userId = null, flash = '', lastRows = null;

  function lang() { return localStorage.getItem('kakuu_lang') === 'en' ? 'en' : 'om'; }
  function t(k) { return TXT[lang()][k]; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(iso) {
    var d = new Date(new Date(iso).getTime() + 3 * 3600 * 1000).toISOString(); // EAT
    return d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
  }

  function loadSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function client() {
    if (!clientPromise) {
      clientPromise = loadSdk().then(function () {
        var db = window.supabase.createClient(SB_URL, KEY);
        return db.auth.getSession().then(function (r) {
          var s = r && r.data && r.data.session;
          userId = s ? s.user.id : null;
          return db;
        });
      });
    }
    return clientPromise;
  }

  function injectStyles() {
    if (document.getElementById('kakuu-comments-css')) return;
    var css = document.createElement('style');
    css.id = 'kakuu-comments-css';
    css.textContent =
      '.kc-card{background:var(--card,#fff);border-radius:16px;padding:24px;box-shadow:var(--shadow,0 4px 24px rgba(0,0,0,.08));margin-top:20px;border:1.5px solid rgba(0,0,0,.05);}' +
      '.kc-title{font-family:"Playfair Display",serif;font-size:1rem;font-weight:700;color:var(--dark,#0e1a14);margin-bottom:4px;}' +
      '.kc-note{font-size:.75rem;color:var(--muted,#7a9585);margin-bottom:16px;}' +
      '.kc-list{display:flex;flex-direction:column;gap:12px;margin-bottom:18px;}' +
      '.kc-item{border-radius:12px;padding:12px 14px;background:rgba(0,0,0,.025);}' +
      '.kc-item.pending{background:rgba(212,160,23,.08);border:1.5px dashed rgba(212,160,23,.4);}' +
      '.kc-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.75rem;color:var(--muted,#7a9585);margin-bottom:4px;}' +
      '.kc-name{font-weight:700;color:var(--mid,#3a5244);}' +
      '.kc-tag{background:rgba(212,160,23,.15);color:#9a7510;border-radius:10px;padding:1px 8px;font-weight:600;}' +
      '.kc-del{margin-left:auto;background:none;border:none;color:#c0392b;font-family:inherit;font-size:.75rem;cursor:pointer;}' +
      '.kc-body{font-size:.9rem;color:var(--mid,#3a5244);line-height:1.6;white-space:pre-wrap;word-wrap:break-word;}' +
      '.kc-empty{font-size:.85rem;color:var(--muted,#7a9585);}' +
      '.kc-form textarea{width:100%;min-height:84px;border-radius:12px;border:1.5px solid rgba(0,0,0,.12);padding:12px;font-family:inherit;font-size:.9rem;resize:vertical;box-sizing:border-box;}' +
      '.kc-row{display:flex;align-items:center;gap:12px;margin-top:8px;}' +
      '.kc-count{font-size:.72rem;color:var(--muted,#7a9585);}' +
      '.kc-send{margin-left:auto;background:var(--accent,#1a6b3c);color:#fff;border:none;padding:10px 24px;border-radius:30px;font-family:inherit;font-size:.85rem;font-weight:600;cursor:pointer;}' +
      '.kc-send:disabled{opacity:.6;cursor:default;}' +
      '.kc-flash{font-size:.85rem;margin-top:10px;font-weight:600;color:var(--green,#1a6b3c);}' +
      '.kc-login{font-size:.88rem;color:var(--mid,#3a5244);}' +
      '.kc-login a{color:var(--accent,#1a6b3c);font-weight:600;}';
    document.head.appendChild(css);
  }

  function box() { return document.getElementById('kakuu-comments'); }

  function render(rows) {
    var el = box();
    if (!el) return;
    lastRows = rows;
    var approved = rows.filter(function (r) { return r.status === 'approved'; }).length;
    var list = rows.length
      ? rows.map(function (r) {
          var mine = userId && r.user_id === userId;
          return '<div class="kc-item' + (r.status !== 'approved' ? ' pending' : '') + '">' +
            '<div class="kc-meta"><span class="kc-name">' + esc(r.author_name) + '</span>' +
            '<span>' + fmtDate(r.created_at) + '</span>' +
            (r.status !== 'approved' ? '<span class="kc-tag">' + t('pending') + '</span>' : '') +
            (mine ? '<span>· ' + t('mine') + '</span><button class="kc-del" data-id="' + r.id + '">' + t('remove') + '</button>' : '') +
            '</div><div class="kc-body">' + esc(r.body) + '</div></div>';
        }).join('')
      : '<div class="kc-empty">' + t('empty') + '</div>';

    var form = userId
      ? '<div class="kc-form"><textarea id="kc-text" maxlength="' + MAX + '" placeholder="' + esc(t('placeholder')) + '"></textarea>' +
        '<div class="kc-row"><span class="kc-count" id="kc-count">0/' + MAX + '</span>' +
        '<button class="kc-send" id="kc-send">' + t('send') + '</button></div>' +
        (flash ? '<div class="kc-flash">' + esc(flash) + '</div>' : '') + '</div>'
      : '<div class="kc-login">' + t('login') + ' <a href="index.html">' + t('loginLink') + '</a>.</div>';

    el.innerHTML = '<div class="kc-card"><div class="kc-title">💬 ' + t('title') + ' (' + approved + ')</div>' +
      '<div class="kc-note">' + t('note') + '</div><div class="kc-list">' + list + '</div>' + form + '</div>';

    var ta = document.getElementById('kc-text');
    if (ta) ta.addEventListener('input', function () {
      document.getElementById('kc-count').textContent = ta.value.length + '/' + MAX;
    });
    var send = document.getElementById('kc-send');
    if (send) send.addEventListener('click', submit);
    Array.prototype.forEach.call(el.querySelectorAll('.kc-del'), function (b) {
      b.addEventListener('click', function () { remove(b.getAttribute('data-id')); });
    });
  }

  function load() {
    var key = currentKey, el = box();
    if (!key || !el) return Promise.resolve();
    injectStyles();
    if (!el.innerHTML) el.innerHTML = '<div class="kc-card"><div class="kc-empty">' + t('loading') + '</div></div>';
    return client().then(function (db) {
      return db.from('lesson_comments')
        .select('id, user_id, author_name, body, status, created_at')
        .eq('lesson_key', key)
        .neq('status', 'rejected')
        .order('created_at', { ascending: true })
        .limit(200);
    }).then(function (r) {
      if (key !== currentKey) return; // the student switched lessons meanwhile
      if (r.error) { el.innerHTML = ''; return; }
      render(r.data || []);
    }).catch(function () { el.innerHTML = ''; });
  }

  function submit() {
    var ta = document.getElementById('kc-text'), btn = document.getElementById('kc-send');
    var body = (ta.value || '').trim();
    if (!body) { ta.focus(); return; }
    btn.disabled = true; btn.textContent = t('sending');
    client().then(function (db) {
      return db.from('lesson_comments').insert({ lesson_key: currentKey, body: body.slice(0, MAX) });
    }).then(function (r) {
      if (r.error) throw r.error;
      flash = t('sent');
      return load();
    }).catch(function () {
      btn.disabled = false; btn.textContent = t('send');
      alert(t('error'));
    });
  }

  function remove(id) {
    if (!confirm(t('confirmRemove'))) return;
    client().then(function (db) {
      return db.from('lesson_comments').delete().eq('id', id).select('id');
    }).then(function (r) {
      if (r.error || !r.data || !r.data.length) throw r.error || new Error('not deleted');
      return load();
    }).catch(function () { alert(t('error')); });
  }

  function show(key) {
    if (!key) return;
    if (key !== currentKey) { flash = ''; lastRows = null; }
    currentKey = String(key).slice(0, 80);
    var el = box();
    if (el) el.innerHTML = '';
    load();
  }

  // Re-draw in the new language when the page's language buttons are used.
  if (typeof window.setLang === 'function') {
    var pageSetLang = window.setLang;
    window.setLang = function () {
      var out = pageSetLang.apply(this, arguments);
      if (lastRows) render(lastRows);
      return out;
    };
  }

  window.kakuuComments = { show: show, refresh: load };
  if (window.KAKUU_LESSON_KEY) show(window.KAKUU_LESSON_KEY);
})();
