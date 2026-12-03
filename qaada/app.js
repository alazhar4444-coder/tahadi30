/* قعدة — مسابقات الشلة · تصميم الأزهر الناعبي */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const AR = '٠١٢٣٤٥٦٧٨٩', n = x => String(x).replace(/-/g, '−').replace(/\d/g, d => AR[d]);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const vib = (p = 15) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  const D = window.QD, K = 'qaada:';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch (e) { return d; } };
  let P = load('players', D.PLAYERS.map(([nm, e, c]) => ({ nm, e, c, s: 0, t: '' })));
  let S = Object.assign({ turn: 0, used: { QUIZ: [], WHO: [], ACT: [], DARE: [] }, rounds: 0 }, load('s', {}));
  const save = () => { try { localStorage.setItem(K + 'players', JSON.stringify(P)); localStorage.setItem(K + 's', JSON.stringify(S)); } catch (e) {} };
  const draw = key => { let u = S.used[key] || (S.used[key] = []); const pool = D[key].map((_, i) => i).filter(i => !u.includes(i)); if (!pool.length) { u.length = 0; return draw(key); } const i = rnd(pool); u.push(i); save(); return D[key][i]; };
  const cur = () => P[S.turn % P.length];
  const nextTurn = () => { S.turn = (S.turn + 1) % P.length; save(); };
  const ranked = () => P.map((p, i) => ({ ...p, i })).sort((a, b) => b.s - a.s);

  /* ——— الصوت ——— */
  let AC; const ac = () => (AC = AC || new (window.AudioContext || window.webkitAudioContext)());
  function tone(f, d = .15, type = 'sine', v = .15, at = 0) { try { const c = ac(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .05); } catch (e) {} }
  const SFX = {
    ok: () => [784, 988, 1319].forEach((f, i) => tone(f, .22, 'triangle', .16, i * .08)),
    no: () => { tone(220, .35, 'sawtooth', .1); tone(160, .45, 'sawtooth', .08, .12); },
    tick: (hi) => tone(hi ? 1400 : 1000, .05, 'square', .06),
    pop: () => tone(660, .1, 'triangle', .12),
    fan: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .28, 'triangle', .16, i * .12)),
    boom: () => { try { const c = ac(), len = c.sampleRate * .9, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = .9; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); } catch (e) {} tone(70, .8, 'sine', .35); },
  };

  /* ——— النقاط ——— */
  function award(i, v, why) {
    P[i].s += v; save(); SFX[v >= 0 ? 'ok' : 'no'](); vib(v >= 0 ? 20 : [40, 40, 40]);
    const el = document.createElement('div'); el.className = 'flyup ' + (v >= 0 ? 'pos' : 'neg'); el.innerHTML = `<b>${v >= 0 ? '+' : ''}${n(v)}</b><span>${P[i].e} ${esc(P[i].nm)}${why ? ' · ' + why : ''}</span>`; document.body.appendChild(el); setTimeout(() => el.remove(), 1600);
    if (v > 0) confetti(14); renderBar();
  }
  function confetti(k = 40) { const c = document.createElement('div'); c.className = 'conf'; const cols = ['#FFD60A', '#FF375F', '#0A84FF', '#30D158', '#BF5AF2', '#FF9F0A'];
    c.innerHTML = Array.from({ length: k }, () => `<i style="--x:${Math.random() * 100}vw;--d:${(Math.random() * .6).toFixed(2)}s;--c:${rnd(cols)};--r:${Math.floor(Math.random() * 720)}deg;--s:${(Math.random() * .6 + .7).toFixed(2)}"></i>`).join(''); document.body.appendChild(c); setTimeout(() => c.remove(), 3000); }

  /* ——— شريط النقاط العلوي ——— */
  function renderBar() {
    const bar = $('#bar'); if (!bar) return; const R = ranked(), top = R[0].s;
    bar.innerHTML = R.map((p, k) => `<div class="bp ${p.s === top && top > 0 ? 'lead' : ''}" style="--c:${p.c}"><span class="be">${p.e}</span><b>${n(p.s)}</b>${p.s === top && top > 0 ? '<i>👑</i>' : ''}</div>`).join('');
  }

  /* ——— الرئيسية ——— */
  const GAMES = [
    ['quiz', 'سؤال وجواب', '🧠', 'أسئلة عامة وعُمانية، ١٥ ثانية لكل سؤال', '#0A84FF', '#5E5CE6'],
    ['act', 'تمثيل صامت', '🎭', 'مثّل الكلمة بدون كلام والشلة تخمّن', '#FF9F0A', '#FF375F'],
    ['bomb', 'القنبلة', '💣', 'قل كلمة ومرّر الجوال قبل الانفجار!', '#FF453A', '#8B0000'],
    ['who', 'مين فينا؟', '👀', 'الكل يأشر على واحد… والقبض على الألقاب', '#BF5AF2', '#FF375F'],
    ['dare', 'التحدي', '🔥', 'تحديات ضحك، والشلة تحكم', '#FFD60A', '#FF9F0A'],
    ['wheel', 'عجلة الحظ', '🎡', 'لف العجلة: نقاط، سرقة، أو قهوة للشلة', '#30D158', '#0A84FF'],
  ];
  function home() {
    const R = ranked(), top = R[0].s;
    $('#app').innerHTML = `
    <section class="cover"><img src="cover.jpg?v=1" alt=""><div class="cv-in"><span class="tag">☕️🌊 قعدة الشلة</span><h1>قعدة</h1><p>مسابقات · ضحك · منافسة</p></div></section>
    <section class="board">${R.map((p, k) => `<div class="row ${k === 0 && top > 0 ? 'first' : ''}" style="--c:${p.c};--k:${k}"><span class="rk">${k === 0 && top > 0 ? '👑' : n(k + 1)}</span><span class="av">${p.e}</span><b class="grow">${esc(p.nm)}</b>${p.t ? `<small>${esc(p.t)}</small>` : ''}<span class="sc">${n(p.s)}</span></div>`).join('')}</section>
    <h2 class="lbl">اختاروا اللعبة 🎮</h2>
    <section class="games">${GAMES.map((g, i) => `<button class="gm" data-act="go" data-g="${g[0]}" style="--a:${g[4]};--b:${g[5]};--i:${i}"><span class="gi">${g[2]}</span><b>${g[1]}</b><small>${g[3]}</small></button>`).join('')}</section>
    <div class="row2"><button class="btn gold" data-act="final">🏆 إنهاء وتتويج البطل</button></div>
    <div class="row2"><button class="btn" data-act="edit">✏️ اللاعبين</button><button class="btn" data-act="reset">🔄 تصفير النقاط</button></div>
    <p class="credit">تصميم وتطوير: <b>الأزهر الناعبي</b> 😎</p>`;
  }

  /* ——— شاشة اللعبة ——— */
  let timer = null, GS = {};
  const stopT = () => { clearInterval(timer); timer = null; clearTimeout(GS.fuse); };
  function open(html, cls = '') { stopT(); const g = $('#game'); g.className = 'on' + (cls ? ' g-' + cls : ''); g.innerHTML = `<div class="gtop"><button class="xb" data-act="exit">✕</button><div id="bar" class="bar"></div></div><div class="gbody">${html}</div>`; renderBar(); }
  function exit() { stopT(); $('#game').className = ''; home(); }
  const who = (p = cur()) => `<div class="who" style="--c:${p.c}"><span>${p.e}</span><div><small>الدور على</small><b>${esc(p.nm)}</b></div></div>`;
  function countdown(sec, el, onEnd, onTick) { let t = sec; const step = () => { if (!$(el)) return stopT(); $(el).style.setProperty('--p', t / sec); $(el).querySelector('b').textContent = n(Math.ceil(t)); onTick && onTick(t); if (t <= 0) { stopT(); onEnd(); } t = Math.round((t - .1) * 10) / 10; }; step(); timer = setInterval(step, 100); }
  const ring = (id) => `<div class="tm" id="${id}"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="f" cx="22" cy="22" r="19"/></svg><b></b></div>`;
  const pick = (act, label, exclude = -1) => `<p class="ask">${label}</p><div class="pick">${P.map((p, i) => i === exclude ? '' : `<button data-act="${act}" data-i="${i}" style="--c:${p.c}"><span>${p.e}</span>${esc(p.nm)}</button>`).join('')}</div>`;

  /* سؤال وجواب */
  function quiz() {
    const q = draw('QUIZ'), opts = shuffle(q.slice(1)); GS = { q, ans: q[1], t0: Date.now(), done: false };
    open(`${who()}<div class="qcard"><span class="qn">سؤال</span><h2>${esc(q[0])}</h2></div>${ring('qt')}
      <div class="opts">${opts.map((o, i) => `<button class="op" data-act="qa" data-o="${esc(o)}" style="--i:${i}"><i>${'أبجد'[i]}</i>${esc(o)}</button>`).join('')}</div><div id="qres"></div>`, 'quiz');
    countdown(15, '#qt', () => qAnswer(null), t => t <= 5 && t % 1 === 0 && SFX.tick(t <= 3));
  }
  function qAnswer(o) {
    if (GS.done) return; GS.done = true; stopT(); const ok = o === GS.ans, fast = Date.now() - GS.t0 < 5000;
    $$('.op').forEach(b => { b.disabled = true; if (b.dataset.o === GS.ans) b.classList.add('right'); else if (b.dataset.o === o) b.classList.add('wrong'); });
    if (ok) award(S.turn, fast ? 15 : 10, fast ? 'سريع ⚡️' : 'صح'); else { SFX.no(); vib([50, 50, 50]); }
    $('#qres').innerHTML = `<div class="res ${ok ? 'ok' : 'bad'}">${ok ? (fast ? 'عبقري! ⚡️ +١٥' : 'صح عليك! +١٠') : o ? 'غلط! 🙈' : 'خلص الوقت ⏰'}</div><button class="btn big pri" data-act="qnext">التالي ←</button>`;
  }

  /* مين فينا */
  function whoGame() {
    const q = draw('WHO'); GS = { q };
    open(`<div class="qcard big"><span class="qn">مين فينا؟</span><h2>${esc(q)}</h2></div><div id="cd" class="cd"></div>
      <button class="btn big pri" data-act="w321">١… ٢… ٣… أشّروا! 👉</button>`, 'who');
  }
  function w321() { let k = 3; const cd = $('#cd'); $('[data-act=w321]').remove(); const go = () => { cd.innerHTML = `<b class="pop">${k ? n(k) : '👉 أشّروا!'}</b>`; k ? SFX.tick(true) : SFX.fan(); vib(30); if (k-- > 0) setTimeout(go, 800); else setTimeout(() => { cd.insertAdjacentHTML('afterend', pick('wpick', 'على مين أشّرت الأغلبية؟')); }, 700); }; go(); }

  /* تمثيل صامت */
  function act() {
    GS = { got: 0 };
    open(`${who()}<div class="hide"><p>👀 خلّ <b>${esc(cur().nm)}</b> يمسك الجوال، والباقين لا يطالعون الشاشة!</p><button class="btn big pri" data-act="astart">جاهز ▶️ (٦٠ ثانية)</button></div>`, 'act');
  }
  function aWord() { GS.w = draw('ACT'); $('#aw').innerHTML = `<span class="pop">${esc(GS.w)}</span>`; $('#apick').innerHTML = ''; }
  function aStart() {
    $('.gbody').innerHTML = `${who()}${ring('at')}<div class="word" id="aw"></div><div class="row2"><button class="btn big ok" data-act="aok">عرفوها ✓</button><button class="btn big" data-act="askip">تخطّي ⏭</button></div><div id="apick"></div><p class="mini">كل كلمة صح: +٣ للممثل و+٢ للي عرفها</p>`;
    aWord(); countdown(60, '#at', aEnd, t => t <= 10 && t % 1 === 0 && SFX.tick(t <= 3));
  }
  function aEnd() { SFX.boom(); $('.gbody').innerHTML = `${who()}<div class="res big">⏰ خلص الوقت!<br><b>${n(GS.got)}</b> كلمات صح</div><button class="btn big pri" data-act="anext">الدور على ${esc(P[(S.turn + 1) % P.length].nm)} ←</button>`; }

  /* القنبلة */
  function bomb() {
    GS = { cat: rnd(D.BOMB), h: S.turn, live: false };
    open(`<div class="qcard"><span class="qn">الفئة</span><h2>${esc(GS.cat)}</h2></div><div class="bomb" id="bm">💣</div><div id="bh"></div>
      <p class="mini">قل كلمة من الفئة ومرّر الجوال لليسار. القنبلة تنفجر في وقت عشوائي… واللي في يده يخسر ٥ نقاط!</p><button class="btn big pri" data-act="bstart">ابدأ 🔥</button>`, 'bomb');
    bHolder();
  }
  function bHolder() { const p = P[GS.h]; $('#bh').innerHTML = `<div class="who pop" style="--c:${p.c}"><span>${p.e}</span><div><small>القنبلة مع</small><b>${esc(p.nm)}</b></div></div>`; }
  function bStart() {
    GS.live = true; const dur = 18000 + Math.random() * 27000, t0 = Date.now(); $('[data-act=bstart]').outerHTML = `<button class="btn big hot" data-act="bpass">قلت كلمة! مرّر 👉</button>`;
    let last = 0; timer = setInterval(() => { const el = Date.now() - t0, left = dur - el, gap = Math.max(110, Math.min(900, left / 9)); if (Date.now() - last > gap) { last = Date.now(); SFX.tick(left < 5000); $('#bm').classList.remove('tk'); void $('#bm').offsetWidth; $('#bm').classList.add('tk'); } }, 50);
    GS.fuse = setTimeout(bBoom, dur);
  }
  function bBoom() { stopT(); GS.live = false; SFX.boom(); vib([200, 80, 300]); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 700);
    const fl = document.createElement('div'); fl.className = 'flash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 700);
    $('#bm').textContent = '💥'; $('#bm').classList.add('ex'); award(GS.h, -5, 'انفجرت فيه 💥');
    $('[data-act=bpass]').outerHTML = `<button class="btn big pri" data-act="go" data-g="bomb">جولة جديدة 💣</button>`; }

  /* التحدي */
  function dare() { const d = draw('DARE'); open(`${who()}<div class="qcard big fire"><span class="qn">التحدي 🔥</span><h2>${esc(d)}</h2></div>${ring('dt')}
      <div class="row2"><button class="btn big ok" data-act="dres" data-v="1">نجح ✓ +٥</button><button class="btn big bad" data-act="dres" data-v="0">فشل ✗</button></div><p class="mini">الشلة تحكم 😏</p>`, 'dare');
    countdown(30, '#dt', () => SFX.no(), t => t <= 5 && t % 1 === 0 && SFX.tick(true)); }

  /* عجلة الحظ */
  function wheel() {
    const W = D.WHEEL, seg = 360 / W.length;
    open(`${who()}<div class="wheel-w"><div class="ptr">▼</div><div class="wheel" id="wh" style="background:conic-gradient(${W.map((w, i) => `${w[2]} ${i * seg}deg ${(i + 1) * seg}deg`).join(',')})">
      ${W.map((w, i) => `<span style="--r:${i * seg + seg / 2}deg">${w[0]}</span>`).join('')}<i class="hub">🎡</i></div></div><div id="wres"></div><button class="btn big pri" data-act="spin">لِف العجلة! 🎡</button>`, 'wheel');
    GS.rot = 0;
  }
  function spin() {
    const W = D.WHEEL, seg = 360 / W.length, k = Math.floor(Math.random() * W.length), b = $('[data-act=spin]'); b.disabled = true;
    GS.rot += 360 * 6 + (360 - (k * seg + seg / 2)) - (GS.rot % 360); const wh = $('#wh'); wh.style.transform = `rotate(${GS.rot}deg)`;
    let c = 0; const tk = setInterval(() => { SFX.tick(); if (++c > 26) clearInterval(tk); }, 150);
    setTimeout(() => { const w = W[k], me = S.turn, R = ranked(); let msg = '';
      if (w[1] === 'plus5') award(me, 5, 'العجلة'); else if (w[1] === 'plus10') award(me, 10, 'العجلة');
      else if (w[1] === 'minus5') award(me, -5, 'العجلة');
      else if (w[1] === 'steal') { const lead = R.find(p => p.i !== me); if (lead) { award(lead.i, -5, 'انسرق 🦹'); setTimeout(() => award(me, 5, 'سرقة'), 400); msg = `سرقت ٥ من ${lead.nm} 🦹`; } }
      else if (w[1] === 'gift') { const last = R.filter(p => p.i !== me).pop(); award(last.i, 5, 'هدية 🎁'); msg = `${last.nm} يشكرك على الهدية 🎁`; }
      else if (w[1] === 'double') { if (Math.random() < .5) { const v = Math.max(5, P[me].s); award(me, v, 'ضعف! 🎲'); msg = 'ضاعفت نقاطك! 🤑'; } else { award(me, -Math.max(0, P[me].s), 'صفر 💀'); msg = 'رجعت صفر 💀😂'; } }
      else if (w[1] === 'coffee') { SFX.fan(); msg = `${P[me].nm} مسؤول عن القهوة الجاية ☕️😂`; confetti(20); }
      else if (w[1] === 'dare') { msg = `تحدي: ${rnd(D.DARE)}`; SFX.fan(); }
      $('#wres').innerHTML = `<div class="res ok pop">${esc(w[0])}${msg ? `<br><small>${esc(msg)}</small>` : ''}</div>`;
      b.outerHTML = `<button class="btn big pri" data-act="wnext">الدور على ${esc(P[(S.turn + 1) % P.length].nm)} ←</button>`; }, 4300);
  }

  /* التتويج */
  function final() {
    const R = ranked(); SFX.fan(); setTimeout(SFX.fan, 1500); confetti(80); setTimeout(() => confetti(60), 1200);
    R.forEach((p, k) => P[p.i].t = D.TITLES[k] || ''); save();
    open(`<h1 class="ft">🏆 حفل التتويج</h1><div class="podium">${[1, 0, 2].map(k => { const p = R[k]; return p ? `<div class="pd p${k + 1}" style="--c:${p.c}"><span class="pe">${p.e}</span>${k === 0 ? '<i class="cr">👑</i>' : ''}<b>${esc(p.nm)}</b><em>${n(p.s)}</em><div class="blk">${n(k + 1)}</div></div>` : ''; }).join('')}</div>
      <div class="titles">${R.map((p, k) => `<div class="tl" style="--c:${p.c};--i:${k}"><span>${p.e}</span><b class="grow">${esc(p.nm)}</b><small>${D.TITLES[k]}</small><em>${n(p.s)}</em></div>`).join('')}</div>
      <button class="btn big pri" data-act="newgame">🔄 قعدة جديدة (تصفير)</button><button class="btn big" data-act="exit">رجوع</button>`, 'final');
  }

  /* اللاعبين */
  function edit() {
    open(`<h1 class="ft">✏️ اللاعبين</h1><div class="edit">${P.map((p, i) => `<div class="ed" style="--c:${p.c}"><input class="eE" data-i="${i}" value="${p.e}" maxlength="4"><input class="eN" data-i="${i}" value="${esc(p.nm)}"><div class="adj"><button data-act="adj" data-i="${i}" data-v="-1">−</button><b>${n(p.s)}</b><button data-act="adj" data-i="${i}" data-v="1">+</button></div></div>`).join('')}</div>
      <p class="mini">تقدر تغيّر الاسم والإيموجي، وتعدّل النقاط يدوياً.</p><button class="btn big pri" data-act="exit">تم ✓</button>`, 'edit');
  }

  const A = {
    go: el => { SFX.pop(); vib(); ({ quiz, act, bomb, who: whoGame, dare, wheel })[el.dataset.g](); },
    exit, final, edit,
    reset: el => { if (!A.reset.armed) { A.reset.armed = 1; el.textContent = 'متأكد؟ اضغط مرة ثانية'; setTimeout(() => { A.reset.armed = 0; home(); }, 2500); return; } P.forEach(p => { p.s = 0; p.t = ''; }); S.turn = 0; save(); home(); },
    newgame: () => { P.forEach(p => { p.s = 0; }); S.turn = 0; save(); exit(); },
    qa: el => qAnswer(el.dataset.o), qnext: () => { nextTurn(); quiz(); },
    w321, wpick: el => { const i = +el.dataset.i; P[i].t = GS.q.replace(/^مين فينا\s*/, '').replace(/[؟?].*$/, '').trim(); award(i, 2, 'لقب جديد 😂'); $$('.pick button').forEach(b => b.disabled = true); el.classList.add('sel');
      $('.gbody').insertAdjacentHTML('beforeend', `<div class="res ok pop">${P[i].e} ${esc(P[i].nm)} فاز باللقب 😂</div><button class="btn big pri" data-act="go" data-g="who">السؤال التالي ←</button>`); },
    astart: aStart, askip: () => { SFX.pop(); aWord(); },
    aok: () => { $('#apick').innerHTML = pick('aguess', 'مين عرفها؟', S.turn); },
    aguess: el => { GS.got++; award(S.turn, 3, 'ممثل 🎭'); setTimeout(() => award(+el.dataset.i, 2, 'خمّنها'), 350); aWord(); },
    anext: () => { nextTurn(); act(); },
    bstart: bStart, bpass: () => { if (!GS.live) return; GS.h = (GS.h + 1) % P.length; SFX.pop(); vib(10); bHolder(); },
    dres: el => { stopT(); if (el.dataset.v === '1') award(S.turn, 5, 'تحدي'); else { SFX.no(); } nextTurn(); setTimeout(dare, 900); },
    spin, wnext: () => { nextTurn(); wheel(); },
    adj: el => { const i = +el.dataset.i; P[i].s += +el.dataset.v; save(); el.parentElement.querySelector('b').textContent = n(P[i].s); renderBar(); },
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const f = A[el.dataset.act]; if (f) { e.preventDefault(); try { ac().resume(); } catch (x) {} f(el, e); } });
  document.addEventListener('input', e => { const t = e.target; if (t.classList.contains('eN')) { P[+t.dataset.i].nm = t.value.trim() || P[+t.dataset.i].nm; save(); renderBar(); } if (t.classList.contains('eE')) { P[+t.dataset.i].e = t.value.trim() || '🙂'; save(); renderBar(); } });
  home();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
