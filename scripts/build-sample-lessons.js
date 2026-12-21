// Builds the public sample lesson pages in /barnoota from lesson 1 of each
// subject page, so search engines can index them without a login.
// Run: node scripts/build-sample-lessons.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'barnoota');
const SITE = 'https://kakuuoromoo.com';

const LESSONS = [
  {
    slug: 'qubee-afaan-oromoo', file: 'kakuu_afaan_qubee.html', accent: '#1a6b3c', icon: '📝',
    subject: 'Afaan fi Barreeffama', subjectEn: 'Language & Literacy',
    title: 'Qubee Afaan Oromoo', titleEn: 'The Qubee Alphabet',
    desc: "Qubee Afaan Oromoo baradhu: dubbachiiftuu, qubee dachaa fi hudhaa. Barnoota bilisaa Afaan Oromootiin, quiz waliin.",
    start: 'data-lesson="0">', end: '<!-- Lesson 2', lesson: T => T.om.lessons[0],
  },
  {
    slug: 'lakkoofsa-fi-idauu', file: 'kakuu_herrega.html', accent: '#c0892a', icon: '🔢',
    subject: 'Herrega fi Saayinsii', subjectEn: 'Math & Science',
    title: "Herrega: Lakkoofsa fi Ida'uu", titleEn: 'Math: Numbers & Addition',
    desc: "Lakkoofsa Afaan Oromoo 1 hanga 1000 fi ida'uu, hir'isuu, baay'isuu fi hiruu baradhu. Barnoota herregaa bilisaa Afaan Oromootiin.",
    start: 'data-lesson="0">', end: '<!-- Lesson 2', lesson: T => T.om.lessons[0],
  },
  {
    slug: 'sirna-gadaa', file: 'kakuu_seenaa.html', accent: '#7b3fa0', icon: '🏺',
    subject: 'Seenaa fi Aadaa', subjectEn: 'History & Culture',
    title: 'Sirna Gadaa: Dimokraasii Oromoo', titleEn: 'The Gadaa System: Oromo Democracy',
    desc: 'Sirna Gadaa maali? Sadarkaalee Gadaa, Abbaa Gadaa fi Irreechaa baradhu. Barnoota seenaa fi aadaa Oromoo bilisaa, quiz waliin.',
    start: 'data-lesson="0">', end: '<!-- Lesson 2', lesson: T => T.om.lessons[0],
  },
  {
    slug: 'qonnaa-ammayyaa', file: 'kakuu_dandeettii.html', accent: '#1a7a8a', icon: '🛠️',
    subject: 'Dandeettii Hojii', subjectEn: 'Vocational Skills',
    title: 'Qonnaa Ammayyaa: Lafa Fayyadamuu', titleEn: 'Modern Farming: Land Use',
    desc: 'Qonnaa ammayyaa baradhu: lafa qopheessuu, sanyii filachuu, bishaan tamsaasuu fi galii argachuu. Barnoota bilisaa Afaan Oromootiin.',
    start: '<div class="card lesson-body">', end: '<div class="lesson-nav">', lesson: T => T.om,
  },
];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function extract(l) {
  const src = fs.readFileSync(path.join(ROOT, l.file), 'utf8');
  const a = src.indexOf(l.start);
  const b = src.indexOf(l.end, a);
  if (a < 0 || b < 0) throw new Error(`Lesson markers not found in ${l.file}`);
  let body = src.slice(a + l.start.length, b).trim();
  body = body.replace(/<\/div>\s*$/, '').trim();               // close tag of the lesson card
  body = body.replace(/\s(id|data-[hp])="[^"]*"/g, '');        // page-script hooks not needed here
  const m = /const T\s*=\s*/.exec(src);
  if (!m) throw new Error(`Lesson data not found in ${l.file}`);
  const t0 = m.index + m[0].length;
  const t1 = src.indexOf('\n};', t0);
  const T = new Function(`return ${src.slice(t0, t1 + 2)}`)();
  const questions = l.lesson(T).questions.map(q => ({ q: q.text, o: q.opts, a: q.ans, e: q.exp }));
  return { body, questions };
}

const ANALYTICS = `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};</script>
  <script defer src="/_vercel/insights/script.js"></script>`;

const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Source+Serif+4:wght@300;400;600&display=swap" rel="stylesheet"/>`;

const CSS = `
    :root{--green:#1a6b3c;--gold:#d4a017;--cream:#faf6ee;--dark:#0e1a14;--mid:#3a5244;--muted:#7a9585;--bg:#f3f6f4;--card:#fff;--shadow:0 4px 24px rgba(10,40,20,0.09);}
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:'Source Serif 4',Georgia,serif;background:var(--bg);color:var(--dark);line-height:1.6;}
    a{color:var(--accent);}
    .top{background:var(--dark);padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:12px;}
    .logo{font-family:'Playfair Display',serif;font-weight:900;font-size:1.2rem;color:#fff;text-decoration:none;white-space:nowrap;}
    @media(max-width:400px){.top{padding:12px 14px;}.logo{font-size:1.05rem;}.top-cta{padding:7px 12px;font-size:0.8rem;}}
    .logo span{color:var(--gold);}
    .top-cta{background:var(--gold);color:var(--dark);text-decoration:none;font-weight:700;font-size:0.85rem;padding:8px 18px;border-radius:30px;white-space:nowrap;}
    .wrap{max-width:820px;margin:0 auto;padding:24px 20px 60px;}
    .crumb{font-size:0.8rem;color:var(--muted);margin-bottom:16px;}
    .crumb a{text-decoration:none;}
    .hero{background:linear-gradient(135deg,var(--accent),var(--dark));color:#fff;border-radius:20px;padding:28px;margin-bottom:24px;}
    .hero-icon{font-size:2.6rem;}
    .hero h1{font-family:'Playfair Display',serif;font-size:1.7rem;font-weight:900;margin:6px 0;line-height:1.25;}
    .hero p{opacity:0.9;font-size:0.95rem;}
    .tag{display:inline-block;background:rgba(255,255,255,0.2);border-radius:20px;padding:3px 12px;font-size:0.75rem;font-weight:600;margin:12px 6px 0 0;}
    .card{background:var(--card);border-radius:16px;padding:26px;box-shadow:var(--shadow);margin-bottom:22px;border:1.5px solid rgba(0,0,0,0.05);}
    .lesson-body h2{font-family:'Playfair Display',serif;font-size:1.2rem;color:var(--dark);margin:18px 0 10px;}
    .lesson-body h2:first-child{margin-top:0;}
    .lesson-body p,.lesson-body li{font-size:0.97rem;color:var(--mid);line-height:1.8;}
    .lesson-body p{margin-bottom:12px;}
    .lesson-body ul{padding-left:22px;margin-bottom:12px;}
    .key-word{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);border-radius:4px;padding:1px 7px;font-weight:600;}
    .example-box{background:color-mix(in srgb,var(--accent) 6%,transparent);border:1.5px solid color-mix(in srgb,var(--accent) 20%,transparent);border-radius:12px;padding:14px 18px;margin:12px 0;}
    .ex-label{font-size:0.72rem;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px;}
    .example-box p{margin:0;}
    .card-title{font-family:'Playfair Display',serif;font-size:1.15rem;font-weight:700;margin-bottom:14px;}
    .q-num{font-size:0.75rem;color:var(--muted);font-weight:600;}
    .q-text{font-weight:600;margin:6px 0 14px;font-size:1.02rem;}
    .opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
    @media(max-width:600px){.opts{grid-template-columns:1fr;}.hero h1{font-size:1.4rem;}}
    .opt{text-align:left;padding:12px 14px;border-radius:12px;border:2px solid rgba(0,0,0,0.08);background:#fff;font-family:inherit;font-size:0.93rem;cursor:pointer;color:var(--dark);}
    .opt:hover:not(:disabled){border-color:var(--accent);}
    .opt.ok{border-color:var(--green);background:rgba(26,107,60,0.08);}
    .opt.bad{border-color:#c0392b;background:rgba(192,57,43,0.06);}
    .fb{margin-top:12px;font-size:0.9rem;font-weight:600;}
    .fb.ok{color:var(--green);} .fb.bad{color:#c0392b;}
    .btn{display:inline-block;background:var(--accent);color:#fff;border:none;padding:12px 26px;border-radius:30px;font-family:inherit;font-size:0.95rem;font-weight:700;cursor:pointer;text-decoration:none;margin-top:14px;}
    .btn.alt{background:transparent;color:var(--accent);border:2px solid var(--accent);margin-left:8px;}
    .result{text-align:center;}
    .score{font-family:'Playfair Display',serif;font-size:2.4rem;font-weight:900;color:var(--accent);}
    .cta{background:var(--dark);color:#fff;text-align:center;}
    .cta h2{font-family:'Playfair Display',serif;font-size:1.4rem;margin-bottom:8px;}
    .cta p{opacity:0.8;margin-bottom:6px;}
    .cta .btn{background:var(--gold);color:var(--dark);}
    .more{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;}
    .more a{display:block;background:var(--card);border-radius:14px;padding:16px;box-shadow:var(--shadow);text-decoration:none;color:var(--dark);border-top:4px solid var(--c);}
    .more small{display:block;color:var(--muted);font-size:0.75rem;}
    .more strong{font-family:'Playfair Display',serif;}
    footer{text-align:center;font-size:0.8rem;color:var(--muted);padding:20px;}`;

function header(accent) {
  return `<header class="top">
  <a class="logo" href="/">🌿 Kakuu <span>Oromoo</span></a>
  <a class="top-cta" href="/#enroll">Bilisaan Galmaa'i</a>
</header>`;
}

const FOOTER = `<footer>© Kakuu Oromoo — Barnoota bilisaa Afaan Oromootiin · <a href="/" style="color:inherit">kakuuoromoo.com</a></footer>`;

function moreLinks(current) {
  return LESSONS.filter(l => l.slug !== current).map(l =>
    `<a href="/barnoota/${l.slug}.html" style="--c:${l.accent}"><small>${l.icon} ${esc(l.subject)}</small><strong>${esc(l.title)}</strong></a>`
  ).join('\n      ');
}

const QUIZ_JS = `
(function(){
  var QS=JSON.parse(document.getElementById('quiz-data').textContent);
  var box=document.getElementById('quiz'),i=0,score=0;
  function h(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML;}
  function show(){
    var q=QS[i];
    box.innerHTML='<div class="q-num">Gaaffii '+(i+1)+'/'+QS.length+'</div><div class="q-text">'+h(q.q)+'</div><div class="opts">'+
      q.o.map(function(o,k){return '<button class="opt" data-k="'+k+'">'+['A','B','C','D'][k]+'. '+h(o)+'</button>';}).join('')+
      '</div><div id="fb"></div>';
    box.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){pick(Number(b.dataset.k));};});
  }
  function pick(k){
    var q=QS[i],ok=k===q.a;if(ok)score++;
    box.querySelectorAll('.opt').forEach(function(b,n){b.disabled=true;if(n===q.a)b.classList.add('ok');else if(n===k)b.classList.add('bad');});
    var last=i===QS.length-1;
    document.getElementById('fb').innerHTML='<div class="fb '+(ok?'ok':'bad')+'">'+(ok?'✅ Sirrii dha!':'❌ Deebiin sirrii: '+h(q.o[q.a]))+'<br><small>'+h(q.e)+'</small></div>'+
      '<button class="btn" id="nx">'+(last?'Xumuri ✅':'Itti Aanee →')+'</button>';
    document.getElementById('nx').onclick=function(){if(last)done();else{i++;show();}};
  }
  function done(){
    var pct=Math.round(score/QS.length*100);
    box.innerHTML='<div class="result"><div style="font-size:3rem">'+(pct>=80?'🏆':pct>=60?'⭐':'💪')+'</div><div class="score">'+score+'/'+QS.length+'</div>'+
      '<p>'+(pct>=80?'Baay\\'ee Gaarii!':pct>=60?'Gaarii!':'Yaali Irra Deebi\\'i!')+' Barnoota dabalataa fi quiz hedduuf bilisaan galmaa\\'i.</p>'+
      '<a class="btn" href="/#enroll">Bilisaan Galmaa\\'i →</a><button class="btn alt" id="again">🔄 Irra Deebi\\'i</button></div>';
    document.getElementById('again').onclick=function(){i=0;score=0;show();};
    if(window.va)window.va('event',{name:'sample_quiz_done'});
  }
  show();
})();`;

function lessonPage(l, { body, questions }) {
  const url = `${SITE}/barnoota/${l.slug}.html`;
  const pageTitle = `${l.title} — Barnoota Bilisaa | Kakuu Oromoo`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: l.title,
    alternateName: l.titleEn,
    description: l.desc,
    inLanguage: 'om',
    url,
    isAccessibleForFree: true,
    learningResourceType: 'Lesson',
    educationalLevel: 'Beginner',
    about: l.subjectEn,
    provider: { '@type': 'Organization', name: 'Kakuu Oromoo', url: SITE + '/' },
  };
  return `<!DOCTYPE html>
<html lang="om">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(l.desc)}"/>
  <link rel="canonical" href="${url}"/>
  <meta name="robots" content="index, follow"/>
  <meta property="og:title" content="${esc(l.title)} — Kakuu Oromoo"/>
  <meta property="og:description" content="${esc(l.desc)}"/>
  <meta property="og:url" content="${url}"/>
  <meta property="og:type" content="article"/>
  <meta property="og:locale" content="om_ET"/>
  <meta property="og:site_name" content="Kakuu Oromoo"/>
  <meta name="twitter:card" content="summary"/>
  <meta name="twitter:title" content="${esc(l.title)} — Kakuu Oromoo"/>
  <meta name="twitter:description" content="${esc(l.desc)}"/>
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
  ${FONTS}
  <style>${CSS}</style>
  ${ANALYTICS}
</head>
<body style="--accent:${l.accent}">
${header()}
<main class="wrap">
  <nav class="crumb"><a href="/">Kakuu Oromoo</a> › <a href="/barnoota/">Barnoota Bilisaa</a> › ${esc(l.subject)}</nav>
  <section class="hero">
    <div class="hero-icon">${l.icon}</div>
    <h1>${esc(l.title)}</h1>
    <p>${esc(l.desc)}</p>
    <span class="tag">${l.icon} ${esc(l.subject)}</span><span class="tag">📊 Sadarkaa Jalqabaa</span><span class="tag">🆓 Bilisaa</span>
  </section>

  <article class="card lesson-body">
    ${body}
  </article>

  <section class="card">
    <div class="card-title">🧠 Quiz: Beekumsa Kee Mirkaneessi</div>
    <div id="quiz"><noscript>Quiz kana hojjechuuf JavaScript barbaachisa.</noscript></div>
  </section>

  <section class="card cta">
    <h2>Barnoota Kana Itti Fufi</h2>
    <p>Kun ramaddii jalqabaa ${esc(l.subject)} ti. Ramaddiiwan hafan, quiz fi guddina kee hordofuuf bilisaan galmaa'i.</p>
    <a class="btn" href="/#enroll">Bilisaan Galmaa'i →</a>
  </section>

  <div class="card-title">📚 Barnoota Bilisaa Biroo</div>
  <div class="more">
      ${moreLinks(l.slug)}
  </div>
</main>
${FOOTER}
<script type="application/json" id="quiz-data">${JSON.stringify(questions).replace(/</g, '\\u003c')}</script>
<script>${QUIZ_JS}</script>
</body>
</html>
`;
}

function hubPage() {
  const url = `${SITE}/barnoota/`;
  const desc = 'Barnoota bilisaa Afaan Oromootiin: Qubee, Herrega, Sirna Gadaa fi Qonnaa Ammayyaa. Ramaddii jalqabaa kutaa hundaa galmee malee dubbisi.';
  const cards = LESSONS.map(l =>
    `<a href="/barnoota/${l.slug}.html" style="--c:${l.accent}"><small>${l.icon} ${esc(l.subject)} · ${esc(l.subjectEn)}</small><strong>${esc(l.title)}</strong><br><span style="font-size:0.85rem;color:var(--mid)">${esc(l.desc)}</span></a>`
  ).join('\n    ');
  return `<!DOCTYPE html>
<html lang="om">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Barnoota Bilisaa Afaan Oromootiin | Kakuu Oromoo</title>
  <meta name="description" content="${esc(desc)}"/>
  <link rel="canonical" href="${url}"/>
  <meta name="robots" content="index, follow"/>
  <meta property="og:title" content="Barnoota Bilisaa Afaan Oromootiin — Kakuu Oromoo"/>
  <meta property="og:description" content="${esc(desc)}"/>
  <meta property="og:url" content="${url}"/>
  <meta property="og:type" content="website"/>
  <meta property="og:locale" content="om_ET"/>
  <meta property="og:site_name" content="Kakuu Oromoo"/>
  ${FONTS}
  <style>${CSS}</style>
  ${ANALYTICS}
</head>
<body style="--accent:#1a6b3c">
${header()}
<main class="wrap">
  <nav class="crumb"><a href="/">Kakuu Oromoo</a> › Barnoota Bilisaa</nav>
  <section class="hero">
    <div class="hero-icon">🌿</div>
    <h1>Barnoota Bilisaa Afaan Oromootiin</h1>
    <p>Ramaddii jalqabaa kutaa hundaa galmee malee dubbisi, quiz hojjedhu. Barnoota guutuuf bilisaan galmaa'i.</p>
  </section>
  <div class="more">
    ${cards}
  </div>
  <section class="card cta" style="margin-top:24px">
    <h2>Barnoota Guutuu Argadhu</h2>
    <p>Ramaddiiwan 200 ol, quiz fi guddina kee hordofuu — hundi bilisaa.</p>
    <a class="btn" href="/#enroll">Bilisaan Galmaa'i →</a>
  </section>
</main>
${FOOTER}
</body>
</html>
`;
}

fs.mkdirSync(OUT, { recursive: true });
for (const l of LESSONS) {
  fs.writeFileSync(path.join(OUT, `${l.slug}.html`), lessonPage(l, extract(l)));
  console.log(`barnoota/${l.slug}.html`);
}
fs.writeFileSync(path.join(OUT, 'index.html'), hubPage());
console.log('barnoota/index.html');
