/* توتي — تطبيق تقوى للماء والأكل وعادات نقص الحديد · صُمّم بحب من الأزهر */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const AR = '٠١٢٣٤٥٦٧٨٩', n = x => String(x).replace(/\d/g, d => AR[d]);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = x => String(x).padStart(2, '0');
  const dk = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dk(new Date());
  const addD = (k, i) => { const [y, m, d] = k.split('-').map(Number); return dk(new Date(y, m - 1, d + i)); };
  const haptic = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };
  const tl = hm => { const [h, m] = hm.split(':').map(Number), h12 = ((h + 11) % 12) + 1; return `${n(h12)}${m ? ':' + n(pad(m)) : ''} ${h < 12 ? 'ص' : 'م'}`; };
  const toMin = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const fromMin = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;

  /* ——— البيانات ——— */
  const K = 'toti:';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch (e) { return d; } };
  let ST = Object.assign({ name: 'تقوى', from: 'الأزهر', goal: 8, wake: '07:00', sleep: '23:00', mb: '08:00', ml: '13:30', md: '19:30', snack: '17:00', pill: true, pillT: '10:30', notes: [] }, load('st', {}));
  let DB = load('days', {});
  const day = (k = today()) => (DB[k] = DB[k] || { w: 0, m: {}, pill: false, f: [], h: {} });
  const save = () => { try { localStorage.setItem(K + 'st', JSON.stringify(ST)); localStorage.setItem(K + 'days', JSON.stringify(DB)); } catch (e) {} };

  /* ——— المحتوى ——— */
  const FOODS = [
    ['liver', 'كبدة', '🍖', 3], ['meat', 'لحم أحمر', '🥩', 3], ['lentil', 'عدس / شوربة عدس', '🥣', 3], ['beans', 'فاصوليا / فول', '🫘', 2], ['chick', 'حمص', '🧆', 2],
    ['spinach', 'سبانخ وورقيات', '🥬', 2], ['chicken', 'دجاج (الأفخاذ)', '🍗', 2], ['fish', 'سمك / تونة', '🐟', 2], ['egg', 'بيض', '🥚', 1], ['dates', 'تمر', '🌴', 1],
    ['nuts', 'مكسرات وبذور القرع', '🥜', 1], ['oats', 'شوفان / حبوب مدعّمة', '🌾', 2], ['molasses', 'دبس / عسل أسود', '🍯', 2], ['apricot', 'مشمش مجفف وزبيب', '🍑', 1],
  ];
  const VITC = [['orange', 'برتقال', '🍊'], ['straw', 'فراولة', '🍓'], ['kiwi', 'كيوي', '🥝'], ['lemon', 'ليمون على الأكل', '🍋'], ['pepper', 'فلفل رومي', '🫑'], ['tomato', 'طماطم', '🍅'], ['guava', 'جوافة', '🍐']];
  const HABITS = [
    ['tea', 'الشاي والقهوة بعيد عن الأكل بساعة', '☕️', 'الشاي والقهوة يقلّلون امتصاص الحديد'],
    ['vc', 'فيتامين سي مع وجبة الحديد', '🍊', 'يساعد الجسم يمتص الحديد أكثر'],
    ['milk', 'الحليب واللبن بعيد عن حبة الحديد', '🥛', 'الكالسيوم يقلّل الامتصاص'],
    ['walk', 'مشي خفيف ١٥ دقيقة', '🚶‍♀️', 'ينشّط الدورة الدموية ويقلّل التعب'],
    ['sleep', 'نوم كافي ٧–٨ ساعات', '😴', 'التعب مع نقص الحديد يحتاج راحة'],
    ['sun', 'شوية شمس الصبح', '☀️', 'تحسّن المزاج والطاقة'],
  ];
  const MEALS = [['b', 'الفطور', '🍳', 'mb'], ['l', 'الغداء', '🍲', 'ml'], ['s', 'سناك', '🍓', 'snack'], ['d', 'العشاء', '🥗', 'md']];
  const IDEAS = [
    ['شوربة عدس بالليمون', '🥣🍋', 'عدس + ليمون = حديد مع فيتامين سي'], ['كبدة مع خبز وسلطة طماطم', '🍖🍅', 'من أغنى الأكلات بالحديد'],
    ['تونة مع سلطة فلفل رومي', '🐟🫑', 'خفيفة ومشبعة'], ['حمص بالطحينة مع عصير برتقال', '🧆🍊', 'سناك قوي بالحديد'],
    ['بيض بالسبانخ', '🥚🥬', 'فطور يعطيك طاقة'], ['شوفان بالتمر والفراولة', '🌾🍓', 'فطور حلو ومفيد'],
    ['مكبوس لحم مع سلطة', '🥩🥗', 'غداء عُماني بالحديد'], ['تمر + كيوي', '🌴🥝', 'سناك سريع'],
  ];
  const LOVE = [
    'اشربي ماي يا حلوة 💧 صحتك تهمني', 'تقوى… لا تنسين تاكلين 🍓', 'كل كوب ماي = قلب مني 💗', 'أنتِ أقوى من أي تعب 💪🌸',
    'الحديد مهم، وأنتِ أهم 🥰', 'وجبة حلوة لأحلى بنت 🍲', 'خذي حبة الحديد يا قمري 💊✨', 'ابتسمي… توتي يحبك 🍓', 'شوية شمس وشوية ماي وشوية ضحك ☀️',
  ];
  const notes = () => ST.notes.filter(Boolean).length ? ST.notes.filter(Boolean) : LOVE;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ——— التذكيرات ——— */
  function reminders() {
    const L = [], w = toMin(ST.wake), s = toMin(ST.sleep), span = Math.max(60, s - w), step = Math.max(60, Math.round(span / ST.goal / 15) * 15);
    for (let m = w + 30, i = 1; m < s && i <= ST.goal; m += step, i++) L.push({ id: 'w' + i, t: fromMin(m), k: 'water', title: `كوب ماي رقم ${n(i)} 💧`, msg: 'اشربي كوب ماي يا ' + ST.name });
    MEALS.forEach(([k, t, e, key]) => L.push({ id: 'm' + k, t: ST[key], k: 'meal', title: `${t} ${e}`, msg: `وقت ${t} يا ${ST.name}! خلّيه فيه شي غني بالحديد` }));
    if (ST.pill) L.push({ id: 'pill', t: ST.pillT, k: 'pill', title: 'حبة الحديد 💊', msg: 'خذي حبة الحديد مع شي فيه فيتامين سي، وبعيد عن الشاي والحليب' });
    return L.sort((a, b) => toMin(a.t) - toMin(b.t));
  }
  function nextRem() { const now = new Date(), m = now.getHours() * 60 + now.getMinutes(); return reminders().find(r => toMin(r.t) > m) || reminders()[0]; }
  const fired = new Set(load('fired', []));
  function checkDue() {
    const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), k = today();
    reminders().forEach(r => { const id = k + r.id, rm = toMin(r.t); if (m >= rm && m < rm + 30 && !fired.has(id)) { fired.add(id); localStorage.setItem(K + 'fired', JSON.stringify([...fired].slice(-80)));
      banner(r); try { if (window.Notification && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then(x => x.showNotification('توتي 🍓 ' + r.title, { body: r.msg, icon: 'icon-180.png?v=1', tag: r.id })); } catch (e) {} } });
  }
  function banner(r) { const el = $('#banner'); el.innerHTML = `<span class="bn-ic">${r.k === 'water' ? '💧' : r.k === 'pill' ? '💊' : '🍽'}</span><div class="grow"><b>${esc(r.title)}</b><span>${esc(r.msg)}</span></div>`; el.classList.add('on'); chime(); haptic(); clearTimeout(banner.t); banner.t = setTimeout(() => el.classList.remove('on'), 8000); window.Toti3D && Toti3D.happy(); }
  let AC; function chime(f = [988, 1319, 1568]) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; f.forEach((fr, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = fr; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.0001, t + i * .09); g.gain.exponentialRampToValueAtTime(.12, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .4); o.start(t + i * .09); o.stop(t + i * .09 + .45); }); } catch (e) {} }

  function icsAll() {
    const d = today().replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ev = reminders().map(r => { const s = r.t.replace(':', '') + '00', e = fromMin(toMin(r.t) + 10).replace(':', '') + '00';
      return ['BEGIN:VEVENT', `UID:toti-${r.id}@toti`, `DTSTAMP:${stamp}`, `DTSTART:${d}T${s}`, `DTEND:${d}T${e}`, 'RRULE:FREQ=DAILY', `SUMMARY:🍓 ${r.title}`, `DESCRIPTION:${r.msg}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${r.title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n'); });
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Toti//AR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:توتي 🍓', ...ev, 'END:VCALENDAR'].join('\r\n');
  }
  async function toCal() {
    const f = new File([icsAll()], 'toti.ics', { type: 'text/calendar' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'تذكيرات توتي' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = 'toti.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ——— الحسابات ——— */
  const ironPts = D => Math.min(10, D.f.reduce((s, id) => { const x = FOODS.find(f => f[0] === id); return s + (x ? x[3] : 0); }, 0) + (D.f.some(id => VITC.find(v => v[0] === id)) && D.f.some(id => FOODS.find(f => f[0] === id)) ? 1 : 0));
  function dayScore(k) { const D = DB[k]; if (!D) return 0; const parts = [Math.min(1, D.w / ST.goal), Object.values(D.m).filter(Boolean).length / 4, ironPts(D) / 6 > 1 ? 1 : ironPts(D) / 6, HABITS.filter(h => D.h[h[0]]).length / HABITS.length]; if (ST.pill) parts.push(D.pill ? 1 : 0); return parts.reduce((a, b) => a + b, 0) / parts.length; }
  function streak() { let s = 0, k = today(); if (dayScore(k) < .5) k = addD(k, -1); while (dayScore(k) >= .5) { s++; k = addD(k, -1); } return s; }

  /* ——— الشاشات ——— */
  let tab = 'home';
  const greet = () => { const h = new Date().getHours(); return h < 5 ? 'تصبحين على خير' : h < 12 ? 'صباح الورد' : h < 17 ? 'نهارك سعيد' : 'مساء الورد'; };
  function viewHome() {
    const D = day(), w = D.w, g = ST.goal, pct = Math.min(1, w / g), nr = nextRem(), sc = dayScore(today()), ip = ironPts(D);
    return `<header class="hd"><div class="grow"><small>${greet()} 🌸</small><h1>يا ${esc(ST.name)}</h1></div><button class="icb" data-act="settings" aria-label="الإعدادات">⚙️</button></header>
    <section class="stage"><div id="b3" class="b3"><div class="b-fallback">🍓</div></div>
      <div class="bubble" id="bub" data-act="poke">${esc(pick(notes()))}</div><div class="shadow"></div>
      <div class="sparks">${Array.from({ length: 10 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div></section>
    <div class="chips3"><div class="mini"><b>${n(Math.round(sc * 100))}٪</b><span>يومك</span></div><div class="mini"><b>${n(streak())} 🔥</b><span>أيام متتالية</span></div><div class="mini" data-act="tab" data-tab="rem"><b>${tl(nr.t)}</b><span>${nr.k === 'water' ? 'كوب الماي الجاي' : nr.k === 'pill' ? 'حبة الحديد' : nr.title.split(' ')[0]}</span></div></div>
    <section class="card water"><div class="w-top"><div class="grow"><h2>الماي 💧</h2><span>${n(w)} من ${n(g)} أكواب</span></div><div class="bottle" style="--p:${pct}"><div class="liq"><i></i><i></i></div><b>${n(Math.round(pct * 100))}٪</b></div></div>
      <div class="cups">${Array.from({ length: g }, (_, i) => `<button class="cup ${i < w ? 'on' : ''}" data-act="cup" data-i="${i}" style="--i:${i}" aria-label="كوب ${i + 1}"><svg viewBox="0 0 24 24"><path d="M5 4h14l-1.6 15.2A2 2 0 0 1 15.4 21H8.6a2 2 0 0 1-2-1.8z"/><path class="fill" d="M6.3 10h11.4l-1 9.1a1.4 1.4 0 0 1-1.4 1.2H8.7a1.4 1.4 0 0 1-1.4-1.2z"/></svg></button>`).join('')}</div>
      <button class="big pink" data-act="drink">+ شربت كوب ماي</button></section>
    <section class="card"><h2>يومي 🍽</h2><div class="checks">
      ${MEALS.map(([k, t, e, key]) => `<button class="chk ${D.m[k] ? 'on' : ''}" data-act="meal" data-k="${k}"><span class="em">${e}</span><span class="grow"><b>${t}</b><small>${tl(ST[key])}</small></span><span class="tick">✓</span></button>`).join('')}
      ${ST.pill ? `<button class="chk pill ${D.pill ? 'on' : ''}" data-act="pill"><span class="em">💊</span><span class="grow"><b>حبة الحديد</b><small>${tl(ST.pillT)} · بعيد عن الشاي والحليب</small></span><span class="tick">✓</span></button>` : ''}</div></section>
    <section class="card iron" data-act="tab" data-tab="food"><div class="ring" style="--v:${Math.min(1, ip / 6)}"><b>${n(ip)}</b><small>نقاط</small></div><div class="grow"><h2>حديد اليوم 🩸</h2><span>${ip >= 6 ? 'ممتاز! جسمك ممنون لك 🥰' : ip >= 3 ? 'حلو! زيدي شي من الأكل الغني بالحديد' : 'سجّلي الأكل الغني بالحديد اللي أكلتيه'}</span><em>سجّلي أكلك ‹</em></div></section>
    <p class="credit">صُمّم بكل حب من <b>${esc(ST.from)}</b> لـ<b>${esc(ST.name)}</b> 💗</p>`;
  }
  function viewFood() {
    const D = day(), ip = ironPts(D), on = id => D.f.includes(id);
    return `<header class="hd"><div class="grow"><small>كل لقمة تفرق 🍓</small><h1>أكلي</h1></div><div class="pts"><b>${n(ip)}</b><span>نقطة حديد</span></div></header>
    <section class="card tip"><b>🌟 سر الامتصاص</b><p>كُلي الأكل الغني بالحديد مع شي فيه <b>فيتامين سي</b> (برتقال، فراولة، ليمون)، وخلّي <b>الشاي والقهوة</b> بعد الأكل بساعة على الأقل.</p></section>
    <h3 class="lbl">غني بالحديد</h3>
    <div class="foods">${FOODS.map(f => `<button class="food ${on(f[0]) ? 'on' : ''}" data-act="food" data-id="${f[0]}"><span class="fe">${f[2]}</span><b>${f[1]}</b><span class="lv">${'❤'.repeat(f[3])}</span></button>`).join('')}</div>
    <h3 class="lbl">صديق الحديد: فيتامين سي</h3>
    <div class="foods vc">${VITC.map(f => `<button class="food ${on(f[0]) ? 'on' : ''}" data-act="food" data-id="${f[0]}"><span class="fe">${f[2]}</span><b>${f[1]}</b></button>`).join('')}</div>
    <h3 class="lbl">أفكار أكلات حلوة</h3>
    <div class="ideas">${IDEAS.map((x, i) => `<div class="idea" style="--i:${i}"><span>${x[1]}</span><div><b>${x[0]}</b><small>${x[2]}</small></div></div>`).join('')}</div>
    <section class="card warn"><b>⚠️ انتبهي</b><p>الشاي، القهوة، والحليب مع وجبة الحديد أو مع الحبة يقلّلون الاستفادة منها. خليهم بعدها بساعة إلى ساعتين.</p></section>`;
  }
  function viewHabits() {
    const D = day(), wk = Array.from({ length: 7 }, (_, i) => addD(today(), i - 6)), AD = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
    return `<header class="hd"><div class="grow"><small>خطوة صغيرة كل يوم ✨</small><h1>عاداتي</h1></div></header>
    <section class="card week"><h2>أسبوعك 💗</h2><div class="hearts">${wk.map(k => { const s = dayScore(k), d = new Date(k + 'T12:00'); return `<div class="hday ${k === today() ? 'tdy' : ''}"><span class="hh" style="--s:${s}">❤</span><small>${AD[d.getDay()]}</small></div>`; }).join('')}</div></section>
    <div class="habits">${HABITS.map(h => `<button class="hab ${D.h[h[0]] ? 'on' : ''}" data-act="hab" data-k="${h[0]}"><span class="em">${h[2]}</span><span class="grow"><b>${h[1]}</b><small>${h[3]}</small></span><span class="tick">✓</span></button>`).join('')}</div>
    <section class="card warn"><b>🩺 متى تراجعين الطبيبة؟</b><p>إذا حسيتِ بدوخة قوية، ضيق نفس، خفقان، إغماء، أو تعب ما يتحسن. وحبة الحديد ومدتها حسب وصفة الطبيبة فقط، والتحليل الدوري يطمّنك على التحسّن.</p></section>
    <p class="credit">توتي يذكّرك ويشجعك، لكنه ما يغني عن الطبيبة 🌷</p>`;
  }
  function viewRem() {
    const R = reminders(), nr = nextRem();
    return `<header class="hd"><div class="grow"><small>توتي ما ينسى 🍓</small><h1>تذكيراتي</h1></div></header>
    <section class="card cal"><div class="cal-ic">🗓</div><div class="grow"><b>تذكير مضمون كل يوم</b><span>أضيفي كل التذكيرات لتقويم الآيفون مرة وحدة، وبيذكّرك حتى والتطبيق مسكّر.</span></div></section>
    <button class="big pink" data-act="cal">💗 أضيفي التذكيرات للتقويم</button>
    <div class="rems">${R.map((r, i) => `<div class="rem ${r === nr ? 'next' : ''}" style="--i:${i}"><span class="rt">${tl(r.t)}</span><span class="re">${r.k === 'water' ? '💧' : r.k === 'pill' ? '💊' : '🍽'}</span><b class="grow">${esc(r.title)}</b>${r === nr ? '<em>التالي</em>' : ''}</div>`).join('')}</div>
    <p class="foot">إذا غيّرتِ الأوقات من الإعدادات ⚙️، احذفي تقويم «توتي» القديم وأضيفي الجديد.</p>`;
  }
  function viewSettings() {
    const tf = (id, l, v) => `<label><span>${l}</span><input type="time" id="${id}" value="${v}"></label>`;
    return `<div class="grab"></div><div class="sh-h"><span></span><b>الإعدادات ⚙️</b><button class="tx" data-act="close">تم</button></div>
      <div class="card form"><label><span>الاسم</span><input id="s_name" value="${esc(ST.name)}"></label><label><span>من</span><input id="s_from" value="${esc(ST.from)}"></label>
        <label><span>أكواب الماي باليوم</span><input id="s_goal" type="number" min="4" max="14" value="${ST.goal}"></label></div>
      <h3 class="lbl">الأوقات</h3>
      <div class="card form">${tf('s_wake', 'الصحيان', ST.wake)}${tf('s_sleep', 'النوم', ST.sleep)}${tf('s_mb', 'الفطور', ST.mb)}${tf('s_ml', 'الغداء', ST.ml)}${tf('s_snack', 'السناك', ST.snack)}${tf('s_md', 'العشاء', ST.md)}
        <label><span>حبة الحديد</span><input type="checkbox" id="s_pill" ${ST.pill ? 'checked' : ''}></label>${ST.pill ? tf('s_pillT', 'وقت الحبة', ST.pillT) : ''}</div>
      <h3 class="lbl">رسائل الحب 💌</h3><p class="foot">اكتب رسائلك لها، وتطلع لها من توتي (كل سطر رسالة):</p>
      <textarea id="s_notes" rows="5" placeholder="${esc(LOVE.slice(0, 3).join('\n'))}">${esc(ST.notes.join('\n'))}</textarea>
      <button class="big lav" data-act="perm">🔔 تفعيل الإشعارات داخل التطبيق</button>`;
  }

  /* ——— الأدوات ——— */
  function openSheet(h) { $('#sheetBody').innerHTML = h; $('#sheet').hidden = false; requestAnimationFrame(() => $('#sheet').classList.add('on')); }
  function closeSheet() { $('#sheet').classList.remove('on'); setTimeout(() => { $('#sheet').hidden = true; }, 320); render(false); }
  function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }
  function burst(x, y, chars = ['💗', '💖', '✨', '🌸', '💧']) {
    const b = document.createElement('div'); b.className = 'burst'; b.style.left = x + 'px'; b.style.top = y + 'px';
    b.innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg;--d:${50 + (i % 3) * 22}px">${chars[i % chars.length]}</i>`).join(''); document.body.appendChild(b); setTimeout(() => b.remove(), 1000);
  }
  const at = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function say(t) { const b = $('#bub'); if (!b) return; b.classList.remove('pop'); void b.offsetWidth; b.textContent = t; b.classList.add('pop'); }

  const A = {
    tab: el => { tab = el.dataset.tab; render(); },
    settings: () => openSheet(viewSettings()), close: closeSheet,
    poke: () => { window.Toti3D && Toti3D.spin(); say(pick(notes())); chime([1175, 1568]); haptic(); },
    drink: el => { const D = day(); D.w = Math.min(ST.goal + 6, D.w + 1); save(); burst(...at(el), ['💧', '💦', '💗', '✨']); chime([880, 1175, 1568]); haptic();
      render(false); window.Toti3D && Toti3D.happy(); say(D.w === ST.goal ? `واااو! خلّصتي ماي اليوم يا ${ST.name} 🏆💧` : D.w > ST.goal ? 'بطلة! زيادة خير 💧💗' : `برافو! باقي ${n(ST.goal - D.w)} 💧`); if (D.w === ST.goal) confettiRain(); },
    cup: el => { const D = day(), i = +el.dataset.i; D.w = D.w === i + 1 ? i : i + 1; save(); render(false); haptic(); },
    meal: el => { const D = day(), k = el.dataset.k; D.m[k] = !D.m[k]; save(); if (D.m[k]) { burst(...at(el), ['🍓', '💗', '✨']); chime(); window.Toti3D && Toti3D.jump(); } render(false); if (D.m[k]) say('بالعافية يا قلبي 🍽💗'); },
    pill: el => { const D = day(); D.pill = !D.pill; save(); if (D.pill) { burst(...at(el), ['💊', '💪', '✨']); chime(); window.Toti3D && Toti3D.happy(); } render(false); if (D.pill) say('شطورة! أخذتي الحديد 💊💪'); },
    food: el => { const D = day(), id = el.dataset.id; D.f = D.f.includes(id) ? D.f.filter(x => x !== id) : [...D.f, id]; save(); if (D.f.includes(id)) { burst(...at(el), ['❤', '✨']); haptic(); } render(false); },
    hab: el => { const D = day(), k = el.dataset.k; D.h[k] = !D.h[k]; save(); if (D.h[k]) { burst(...at(el), ['🌸', '✨', '💗']); chime([1319, 1760]); } render(false); },
    cal: toCal,
    perm: async () => { if (!window.Notification) return toast('استخدمي تذكيرات التقويم 🗓'); const p = await Notification.requestPermission(); toast(p === 'granted' ? 'تم التفعيل 🔔' : 'ما تفعّلت'); },
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const f = A[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); } });
  document.addEventListener('change', e => {
    const t = e.target, id = t.id; if (!id || !id.startsWith('s_')) return; const k = id.slice(2);
    if (k === 'pill') { ST.pill = t.checked; save(); openSheet(viewSettings()); return; }
    if (k === 'goal') ST.goal = Math.max(4, Math.min(14, +t.value || 8)); else if (k === 'notes') ST.notes = t.value.split('\n').map(s => s.trim()).filter(Boolean); else ST[k] = t.value;
    save();
  });
  document.addEventListener('input', e => { if (e.target.id === 's_name' || e.target.id === 's_from') { ST[e.target.id.slice(2)] = e.target.value; save(); } });
  $('#sheet .sheet-bg').addEventListener('click', closeSheet);
  $$('#tabs [data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; render(); haptic(); }));

  function confettiRain() { const c = document.createElement('div'); c.className = 'rain'; c.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="--x:${Math.random() * 100}vw;--d:${(Math.random() * .8).toFixed(2)}s;--r:${Math.random() * 360}deg">${['💗', '💧', '🍓', '✨', '🌸'][i % 5]}</i>`).join(''); document.body.appendChild(c); setTimeout(() => c.remove(), 3200); }

  function render(anim = true) {
    const v = $('#view');
    const b3 = $('#b3 canvas');
    v.innerHTML = tab === 'home' ? viewHome() : tab === 'food' ? viewFood() : tab === 'habits' ? viewHabits() : viewRem();
    if (tab === 'home' && window.Toti3D) { if (Toti3D.mount($('#b3'))) $('#b3').classList.add('ok'); } else if (window.Toti3D) Toti3D.stop();
    if (anim) { v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); scrollTo(0, 0); } else v.classList.remove('enter');
    $$('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  }
  render(); checkDue(); setInterval(checkDue, 30000);
  setInterval(() => { if (tab === 'home' && !document.hidden) say(pick(notes())); }, 25000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkDue(); render(false); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__toti = { reminders, icsAll };
})();
