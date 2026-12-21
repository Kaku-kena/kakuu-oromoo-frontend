// Kakuu Oromoo — learning metrics (see supabase/004_learning_metrics.sql).
// Logs one visit per user per day, and each finished lesson quiz.
// Pages call: window.kakuuTrack.lessonDone('seenaa:1', score, total)
// Tracking never blocks or breaks a page: every error is ignored.
(function () {
  var SB_URL = 'https://hfwaboxrnuckrxocishn.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhmd2Fib3hybnVja3J4b2Npc2huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEzNjMyMTgsImV4cCI6MjA5NjkzOTIxOH0.IgoASUpxlVnIBH7Ncz88m2LUwMIHm-8vlKPShaXdPho';
  var clientPromise = null;

  function todayEAT() { return new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10); }

  function loadSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // Resolves to { db, userId } for a signed-in user, or null.
  function client() {
    if (!clientPromise) {
      clientPromise = loadSdk().then(function () {
        var db = window.supabase.createClient(SB_URL, KEY);
        return db.auth.getSession().then(function (r) {
          var s = r && r.data && r.data.session;
          return s ? { db: db, userId: s.user.id } : null;
        });
      }).catch(function () { return null; });
    }
    return clientPromise;
  }

  function logVisit() {
    var day = todayEAT();
    return client().then(function (c) {
      if (!c) return;
      var mark = 'kakuu_visit_' + c.userId;
      if (localStorage.getItem(mark) === day) return;
      return c.db.from('user_activity')
        .upsert({ user_id: c.userId }, { onConflict: 'user_id,day', ignoreDuplicates: true }) // day: set by the database (EAT)
        .then(function (r) { if (!r.error) localStorage.setItem(mark, day); });
    }).catch(function () {});
  }

  function lessonDone(lessonKey, score, total) {
    return client().then(function (c) {
      if (!c || !lessonKey) return;
      var row = { user_id: c.userId, lesson_key: String(lessonKey).slice(0, 80) };
      if (total > 0) { row.score = Math.max(0, Math.min(score | 0, total)); row.total = total | 0; }
      return c.db.from('lesson_completions').insert(row);
    }).catch(function () {});
  }

  window.kakuuTrack = { lessonDone: lessonDone };
  logVisit();
})();
