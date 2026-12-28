/* Комната: все работы в один ряд. Клик по работе в центре раскладывает её серию тем же движением.
   Работы, тона и названия лежат в data.js, его собирает build_room.py. */
'use strict';
(() => {
const E = id => document.getElementById(id), root = document.documentElement;
const room = E('room'), stage = E('stage'), rowsBox = E('rows'), title = E('title'), openBtn = E('open'), tabs = E('tabs'), back = E('back'), line = E('line'), tones = E('tones');
const calm = matchMedia('(prefers-reduced-motion:reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)'), narrow = matchMedia('(max-width:820px),(max-aspect-ratio:4/5)');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const OUT = 'cubic-bezier(.16,1,.3,1)', HERO = 'classic', DIM = .32;

/* ---------- тексты ---------- */
const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; };
const SEE = {
  ru: { card: ['карточку', 'карточки', 'карточек'], cover: ['обложку', 'обложки', 'обложек'], slide: ['слайд', 'слайда', 'слайдов'], banner: ['баннер', 'баннера', 'баннеров'], ad: ['макет', 'макета', 'макетов'], page: ['страницу', 'страницы', 'страниц'], more: ['работу', 'работы', 'работ'] },
  kk: { card: 'карточканы', cover: 'мұқабаны', slide: 'слайдты', banner: 'баннерді', ad: 'макетті', page: 'бетті', more: 'жұмысты' }
};
const TEXT = {
  ru: {
    page: 'Нурдаулет, графический дизайнер', name: 'Нурдаулет', role: 'графический дизайнер', facts: 'больше 1\u00a0000 макетов для 30+\u00a0брендов', big: 'Больше 1\u00a0000 макетов для 30+\u00a0брендов',
    tg: 'Написать в\u00a0Telegram', back: 'Все работы', other: 'Қазақша', short: 'Қаз', sections: 'Разделы', more: n => `Ещё ${n}`, moreTitle: n => `Ещё ${n} ${plural(n, 'работа', 'работы', 'работ')}`,
    see: (k, n) => k === 'long' ? 'Смотреть всю страницу' : k === 'one' || n < 2 ? 'Открыть' : `Смотреть ${n} ${plural(n, ...SEE.ru[k])}`,
    open: t => `Открыть: ${t}`, prev: 'Предыдущий слайд', next: 'Следующий слайд', at: (i, n) => `Слайд ${i} из ${n}`, wa: 'Написать в WhatsApp', left: 'Предыдущая работа', right: 'Следующая работа', slide: (t, i, n) => n > 1 ? `${t}, ${i} из ${n}` : t,
    want: 'Нужно похожее?', wantText: 'Напишите, что нужно: отвечу в\u00a0течение дня, скажу цену и\u00a0срок. Сначала пришлю примеры, вместе выберем стиль. Три круга правок входят в\u00a0стоимость.', ask: 'Напишите, отвечу в\u00a0течение дня', then: 'Дальше', thenTo: t => `Следующая работа: ${t}`, me: ', графический дизайнер', me2: ', дизайнер', msg: t => t ? `Здравствуйте, Нурдаулет! Понравилась ваша работа «${t}», нужен похожий дизайн.` : 'Здравствуйте, Нурдаулет! Пишу с вашего сайта, нужен дизайн.'
  },
  kk: {
    page: 'Нұрдәулет, графикалық дизайнер', name: 'Нұрдәулет', role: 'графикалық дизайнер', facts: '30+\u00a0брендке 1\u00a0000-нан астам макет', big: '30+\u00a0брендке 1\u00a0000-нан астам макет',
    tg: 'Telegram арқылы жазу', back: 'Барлық жұмыстар', other: 'Русский', short: 'Рус', sections: 'Бөлімдер', more: n => `Тағы ${n}`, moreTitle: n => `Тағы ${n} жұмыс`,
    see: (k, n) => k === 'long' ? 'Бетті толық көру' : k === 'one' || n < 2 ? 'Ашу' : `${n} ${SEE.kk[k]} көру`,
    open: t => `Ашу: ${t}`, prev: 'Алдыңғы слайд', next: 'Келесі слайд', at: (i, n) => `${i}-слайд, барлығы ${n}`, wa: 'WhatsApp арқылы жазу', left: 'Алдыңғы жұмыс', right: 'Келесі жұмыс', slide: (t, i, n) => n > 1 ? `${t}, ${i}-слайд, барлығы ${n}` : t,
    want: 'Осындай дизайн керек пе?', wantText: 'Не керегін жазыңыз: бір күн ішінде жауап беремін, бағасы мен мерзімін айтамын. Алдымен үлгілер жіберемін, стильді бірге таңдаймыз. Үш рет түзету бағаға кіреді.', ask: 'Жазыңыз, бір күн ішінде жауап беремін', then: 'Келесі', thenTo: t => `Келесі жұмыс: ${t}`, me: ', графикалық дизайнер', me2: ', дизайнер', msg: t => t ? `Сәлеметсіз бе, Нұрдәулет! «${t}» деген жұмысыңыз ұнады, осыған ұқсас дизайн керек.` : 'Сәлеметсіз бе, Нұрдәулет! Сайтыңыздан жазып отырмын, дизайн керек.'
  }
};
const saved = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
let lang = [new URLSearchParams(location.search).get('lang'), saved(), (navigator.language || '').slice(0, 2)].find(l => l === 'ru' || l === 'kk') || 'ru';
const t = () => TEXT[lang], nameOf = w => w.id === 'more' ? t().moreTitle(DATA.more.length) : w[lang];

/* ---------- состояние ---------- */
let W = 0, H = 0, base, view = null, page = null, opened = null;     // opened: работа, чья серия раскрыта
let ghost = null, shut = null;                                       // закрытая серия, которая ещё складывается, и её обложка
let tx = 0, ty = 0, gx = 0, gy = 0, ga = 0;                          // наклон обложки за курсором: сейчас и цель
let lx = 0, ly = 0, lgx = 0, lgy = 0;                                // свет в комнате: где он сейчас и куда идёт
const bent = new Set();                                              // обложки, которые ещё не встали ровно
let pull = 0, light = 0, lightTo = 0, intro = false, down = null, raf = 0, last = 0;
const rows = {};

/* ---------- один ряд ---------- */
class Row {
  constructor(loop) { this.loop = loop; this.it = []; this.i = 0; this.x = this.v = this.to = 0; this.w = 10; this.deal = this.dealTo = 1; this.dv = this.pivot = 0; this.el = document.createElement('div'); this.el.className = 'row'; rowsBox.append(this.el); }
  add(o) { o.c = o.w = o.h = o.a = o.s = o.sv = 0; this.it.push(o); this.el.append(o.el); return o; }
  gap(c, p) { const d = c - p, T = this.total; return this.loop ? ((d + T / 2) % T + T) % T - T / 2 : d; }
  near(p) { let b = 0, m = Infinity; this.it.forEach((o, i) => { const d = Math.abs(this.gap(this.at(i), p)); if (d < m) { m = d; b = i; } }); return b; }
  /* где стоит ряд, когда выбрана работа i: в главном ряду она по центру, в серии края прижаты к полям, короткая серия стоит от левого поля */
  at(i) { const c = this.it[i].c; return this.loop ? c : this.lo > this.hi ? this.lo : clamp(c, this.lo, this.hi); }
  size(top, h, maxW, gap, pad = 0) {
    this.h = h; this.mid = top + h / 2; let x = 0;
    for (const o of this.it) {
      const one = this.it[0].h; let hh = o.cta ? Math.max(Math.min(h, 400), one) : h, w = o.cta ? Math.min(430, maxW) : hh * o.r; if (w > maxW) { w = maxW; hh = w / o.r; }
      if (o.door) { w = narrow.matches ? Math.min(250, W * .62) : clamp(W * .19, 190, 330); hh = narrow.matches ? Math.min(h, Math.max(one, w * 1.2), w * 1.5) : one; }
      o.w = Math.round(w); o.h = Math.round(hh); o.c = x + o.w / 2; x += o.w + gap; o.el.style.width = o.w + 'px';
      if (o.cta && narrow.matches && innerHeight > 480) { o.el.style.height = 'auto'; o.h = Math.min(h, Math.max(o.el.offsetHeight, Math.min(one, w))); }          // на телефоне карточка ростом со слайд, но не меньше текста
      o.el.style.height = o.h + 'px';
      if (o.work) { o.flat = Math.min(1, W * .44 / o.w); o.el.classList.toggle('wide', o.w > W * .5); }
      if (o.long) o.run = Math.max(0, o.w / o.pr - o.h);
    }
    this.total = x; this.lo = W / 2 - pad; this.hi = x - gap - W / 2 + pad;
  }
  jump(i) { this.i = i; this.x = this.to = this.at(i); this.v = 0; }
  /* в серии у краёв несколько слайдов стоят на одном месте: это одна остановка, чтобы не было пустых нажатий */
  stop(i) {
    const n = this.it.length - 1; if (this.loop || i <= 0 || i >= n) return i;
    const x = this.at(i), z = this.it[i].w * .2; return x - this.at(0) < z ? 0 : this.at(n) - x < z ? n : i;
  }
  step(d, w = 9) {
    if (this.loop) return this.go(this.i + d, w);
    const n = this.it.length - 1, from = this.stop(this.i); let i = from; do i += d; while (i > 0 && i < n && this.stop(i) === from); this.go(i, w);
  }
  go(i, w) {
    const n = this.it.length; i = this.loop ? (i % n + n) % n : this.stop(clamp(i, 0, n - 1));
    if (i !== this.i) ga = 0; this.to += this.gap(this.at(i), this.to); this.i = i; const far = Math.abs(this.to - this.x);
    this.w = w || (far > W * 3 ? 4.4 : far > W * 1.5 ? 6 : 9.5); label(); wake();
  }
  move(dt) {
    let on = false;
    if (this.deal !== this.dealTo) { [this.deal, this.dv] = spring(this.deal, this.dv, this.dealTo, calm.matches ? 60 : 7.2, dt); if (Math.abs(this.dealTo - this.deal) < .0006 && Math.abs(this.dv) < .02) { this.deal = this.dealTo; this.dv = 0; } on = true; }
    if (this.x === this.to && !this.v) return on;
    [this.x, this.v] = spring(this.x, this.v, this.to, calm.matches ? 60 : this.w, dt);
    if (Math.abs(this.x - this.to) < .08 && Math.abs(this.v) < 4) { this.x = this.to; this.v = 0; }
    return true;
  }
}
/* пружина без перелёта, точная при любой частоте кадров */
function spring(x, v, to, w, dt) { const d = x - to, e = Math.exp(-w * dt), c = v + w * d; return [to + (d + c * dt) * e, (v - w * c * dt) * e]; }

/* ---------- работы ---------- */
function frameOf(tag, [n, a, b, k = 0], long) {
  const el = document.createElement(tag); el.className = 'it' + (long ? ' long' : ''); el.draggable = false;
  el.innerHTML = `<span class="pic"><img width="${a}" height="${b}" alt="" draggable="false" decoding="async"></span><i></i>`;
  const pic = el.firstChild; if (tag === 'a') pic.style.backgroundImage = `url(t/${n}.webp)`;   // слайдам серии превью ставит load(): дальние не занимают очередь
  return { el, pic, img: pic.firstChild, n, k };
}
/* обложку в ряду берём ровно под экран: m 720 px, l 1080 px, i полная; слайд серии в итоге всегда полный */
function folder(o) {
  if (o.zoom) return 'i'; const w = o.work || o.door, k = o.fail || !w ? 0 : w.m, need = (o.full || o.w) * devicePixelRatio;
  return k & 1 && need < (narrow.matches ? 880 : 740) ? 'm' : k & 2 && need < 1120 ? 'l' : 'i';
}
const SIZE = { m: 1, l: 2, i: 3 };
function load(o) {
  if (o.got || !o.n) return; o.got = true;
  /* колода: у работы в центре сверху выглядывают следующие слайды серии */
  if (o.work && !o.deck && o.work.k !== 'long' && o.work.id !== 'more') { o.deck = true; o.work.s.slice(1, 3).forEach(([m]) => { const s = document.createElement('s'); s.setAttribute('aria-hidden', 'true'); s.style.backgroundImage = `linear-gradient(var(--veil),var(--veil)),url(t/${m}.webp)`; o.el.prepend(s); }); }
  /* слайд серии: сначала лёгкая картинка, она уже читается, потом sharpen() меняет её на чёткую */
  if (!o.pic.style.backgroundImage) o.pic.style.backgroundImage = `url(t/${o.n}.webp)`;
  const slide = !o.work && !o.door, dir = slide && !o.size && !o.fail && o.k & 1 ? 'm' : folder(o), src = `${dir}/${o.n}.webp`, again = !!o.size, m = again ? new Image() : o.img;
  if (opened) m.fetchPriority = !slide ? 'low' : view && Math.abs(view.it.indexOf(o) - view.i) < 2 ? 'high' : 'auto';
  m.onload = () => { m.onload = null; (m.decode ? m.decode() : Promise.resolve()).catch(() => {}).then(() => { if (again) o.img.src = src; o.size = SIZE[dir]; o.el.classList.add('on'); if (o.obj) o.obj.src = src; if (slide) sharpen(); }); };
  m.onerror = () => { if (again) return; o.fail = (o.fail || 0) + 1; o.got = o.fail > 2; }; m.src = src;
}
/* порядок в серии: лёгкие слайды рядом, потом полные у тех, что на экране, потом лёгкие на несколько шагов вперёд, потом полные у остальных рядом */
let sharp = 0;
function sharpen() {
  if (!view || sharp > 1 || view.it.some(o => o.n && o.got && !o.size && !(o.fail > 2))) return; const V = view, far = o => Math.abs(V.it.indexOf(o) - V.i);
  const o = V.it.filter(o => o.size && !o.up && !o.door && SIZE[folder(o)] > o.size && Math.abs(V.gap(o.c, V.to)) < W * 1.25 + o.w / 2).sort((a, b) => far(a) - far(b))[0];
  const next = V.it.find((x, k) => k > V.i && x.n && !x.door && !x.got);
  if (next && !(navigator.connection && navigator.connection.saveData) && (!o || far(o) > 2 && far(next) < 7)) { load(next); return; }
  if (!o) return;
  const dir = folder(o), src = `${dir}/${o.n}.webp`, m = new Image(); sharp++; o.up = true; m.src = src;
  m.decode().then(() => { o.img.src = src; if (o.obj) o.obj.src = src; }, () => {}).then(() => { o.size = SIZE[dir]; o.up = false; sharp--; sharpen(); });
  if (sharp < 2) sharpen();
}
function makeRow(list) {
  const R = new Row(true);
  list.forEach((w, i) => {
    const [n, a, b] = w.s[0], long = w.k === 'long', o = R.add(Object.assign(frameOf('a', w.s[0], long), { work: w, long, r: long ? .72 : a / b, pr: a / b, y: 0 }));
    /* живая обложка: предмет лежит отдельным слоем поверх той же картинки, маску рисует masks.py */
    if (w.z) { o.obj = new Image(); o.obj.className = 'obj'; o.obj.alt = ''; o.obj.draggable = false; o.obj.style.webkitMaskImage = o.obj.style.maskImage = `url(k/${n}.png)`; o.obj.style.transformOrigin = `${w.z[0]}% ${w.z[1]}%`; o.pic.append(o.obj); }
    o.glare = document.createElement('u'); o.pic.append(o.glare);
    o.el.addEventListener('pointermove', e => { if (!fine.matches || calm.matches || i !== R.i || opened || intro || down) return; const b = o.el.getBoundingClientRect(); gx = clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1); gy = clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1); ga = 1; wake(); });
    o.el.addEventListener('pointerleave', () => { ga = 0; wake(); });
    o.el.href = '#' + w.id; o.el.tabIndex = -1;
    o.el.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (moved > 6 && e.detail || room.classList.contains('zoomed')) return; if (i !== R.i || intro) { hurry(); R.go(i); } else visit('#' + w.id, true); });
  });
  return R;
}
const hasMore = { id: 'more', k: 'more', m: 1, g: 5, c: [.24, .012, 250], s: [['more', 880, 1100]] };

/* ---------- фон: новый тон расходится светом из-за работы в центре, цвета не смешиваются в серый ---------- */
let toneKey = '';
function tone([L, C, h]) {
  const key = L + ' ' + C + ' ' + h; if (key === toneKey) return; toneKey = key;
  const hi = `oklch(${(L + .055).toFixed(3)} ${(C * 1.12).toFixed(3)} ${h})`, bg = `oklch(${L} ${C} ${h})`, lo = `oklch(${(L - .075).toFixed(3)} ${(C * .85).toFixed(3)} ${h})`;
  const d = document.createElement('div'), box = tones; d.style.background = `radial-gradient(ellipse 62vw 86vh at 50% 47%,${hi},${bg} 55%,${lo})`; box.append(d);
  const quick = calm.matches || box.childElementCount < 2; if (!quick) d.classList.add('wave');
  while (box.childElementCount > 3) { box.firstChild.remove(); box.firstChild.getAnimations().forEach(a => a.finish()); box.firstChild.classList.remove('wave'); }
  d.animate(quick ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, maskSize: '26% 42%', webkitMaskSize: '26% 42%' }, { opacity: 1, offset: .14 }, { opacity: 1, maskSize: '300% 300%', webkitMaskSize: '300% 300%' }], { duration: quick ? 1 : 1000, easing: 'cubic-bezier(.36,.2,.3,1)' }).finished.then(() => { d.classList.remove('wave'); while (d.previousSibling) d.previousSibling.remove(); }, () => {});
  root.style.setProperty('--hi', hi); root.style.setProperty('--bg', bg); root.style.setProperty('--lo', lo); root.style.setProperty('--dim', `oklch(${Math.max(.09, L - .2).toFixed(3)} ${(C * .6).toFixed(3)} ${h})`);
  document.querySelector('meta[name=theme-color]').content = lo; document.body.style.backgroundColor = lo;
}

/* ---------- подписи ---------- */
function say(text) {
  const old = title.lastElementChild; if (old && old.textContent === text) return;
  const s = document.createElement('span'); text.split(' ').forEach((w, i) => { if (i) s.append(' '); const b = document.createElement('b'), c = document.createElement('b'); c.textContent = w; b.append(c); s.append(b); });
  if (!old || calm.matches) return title.replaceChildren(s);
  while (old.previousSibling) old.previousSibling.remove();
  old.style.position = 'absolute'; old.setAttribute('aria-hidden', 'true'); old.className = s.className = 'mv';
  const move = (e, from, to, o) => [...e.querySelectorAll('b>b')].map((c, i) => c.animate(from === null && new DOMMatrix(getComputedStyle(c).transform).m42 > c.offsetHeight * .7 ? [{ opacity: 0 }, { opacity: 0 }] : [{ transform: from === null ? getComputedStyle(c).transform : `translateY(${from}em)` }, { transform: `translateY(${to}em)` }], { fill: 'both', ...o, delay: (o.delay || 0) + Math.min(i, 5) * o.step }).finished);
  Promise.all(move(old, null, -1.5, { duration: 230, step: 14, easing: 'cubic-bezier(.5,0,.9,.4)' })).then(() => old.remove(), () => old.remove());
  title.append(s); Promise.all(move(s, 1.35, 0, { duration: 620, delay: narrow.matches ? 200 : 90, step: 42, easing: OUT })).then(l => { if (s.hasAttribute('aria-hidden')) return; l.forEach(a => a.cancel()); s.className = ''; }, () => {});
}
let tabNow = -1;
function showTab(smooth) { const b = tabs.children[tabNow]; if (b && tabs.scrollWidth > tabs.clientWidth + 1) tabs.scrollTo({ left: b.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' }); }
function edges() { const x = tabs.scrollLeft, r = tabs.scrollWidth - tabs.clientWidth - x; tabs.style.setProperty('--fl', x > 2 ? '30px' : '0px'); tabs.style.setProperty('--fr', r > 2 ? '30px' : '0px'); }
tabs.addEventListener('scroll', edges, { passive: true });
function label() {
  const o = base.it[base.i], w = o.work, n = w.id === 'more' ? DATA.more.length : w.s.length;
  room.classList.toggle('intro', intro); if (!intro) say(nameOf(w));
  openBtn.textContent = t().see(w.k, n);
  tone(w.c);
  const g = base === rows.more ? 5 : w.g; [...tabs.children].forEach((b, i) => b.setAttribute('aria-current', i === g));
  if (g !== tabNow) { const smooth = tabNow >= 0; tabNow = g; showTab(smooth); }
  base.it.forEach((x, i) => { x.el.tabIndex = i === base.i ? 0 : -1; }); mark();
  /* фокус идёт за рядом: Enter открывает ту работу, которая сейчас в центре */
  const a = document.activeElement; if (a !== o.el && a && a.classList.contains('it') && base.el.contains(a)) grab(o);
  if (page) E('steps').hidden = true;
  if (view) {
    const k = opened.s.length, c = E('count'), at = Math.min(view.i + 1, k), end = atEnd(), next = nextOf(); c.innerHTML = `<span aria-hidden="true">${at} / ${k}</span><span class="sr">${t().at(at, k)}</span>`; c.style.display = k < 2 ? 'none' : '';
    E('prev').disabled = !view.i; E('next').disabled = end && !next; E('next').setAttribute('aria-label', end && next ? t().thenTo(nameOf(next.work)) : t().next); E('steps').hidden = view.lo >= view.hi; E('vcap').classList.toggle('end', view.i >= k);
  }
}
function links() {
  const m = '?text=' + encodeURIComponent(t().msg(opened ? nameOf(opened).replace(/\u00a0/g, ' ') : ''));
  document.querySelectorAll('[data-to]').forEach(a => { a.href = (a.dataset.to === 'tg' ? 'https://t.me/nurdqulet' : 'https://wa.me/77067461277') + m; if ('long' in a.dataset) { a.innerHTML = `<span class="wide">${t().tg}</span><span class="slim" aria-hidden="true">Telegram</span>`; } a.setAttribute('aria-label', a.dataset.to === 'tg' ? t().tg.replace(/\u00a0/g, ' ') : t().wa); });
}
function fillCta(el) {
  el.innerHTML = '<div><h3></h3><p></p></div><div class="go"><a class="btn" data-to="tg" target="_blank" rel="noopener">Telegram</a><a class="btn ghost" data-to="wa" target="_blank" rel="noopener">WhatsApp</a></div>';
  el.querySelector('h3').textContent = t().want; el.querySelector('p').textContent = t().wantText;
}
function speak() {
  const T = t(); root.lang = lang; document.title = T.page; E('name').textContent = T.name; E('role').textContent = T.role; E('facts').textContent = T.facts; E('backText').textContent = T.back; E('me').innerHTML = `<b>${T.name}</b><span class="wide">${T.me}</span><span class="slim">${T.me2}</span>`;
  const l = E('lang'); l.innerHTML = `<span class="wide">${T.other}</span><span class="slim" aria-hidden="true">${T.short}</span>`; l.setAttribute('aria-label', T.other); l.lang = lang === 'ru' ? 'kk' : 'ru';
  tabs.setAttribute('aria-label', T.sections); E('prev').setAttribute('aria-label', T.prev); E('next').setAttribute('aria-label', T.next); E('left').setAttribute('aria-label', T.left); E('right').setAttribute('aria-label', T.right);
  [...DATA.groups, null].forEach((g, i) => { const b = tabs.children[i], s = g ? g[lang] : T.more(DATA.more.length), short = g && g[lang + '2']; if (short) b.innerHTML = `<span class="wide">${s}</span><span class="slim">${short}</span>`; else b.textContent = s; b.setAttribute('aria-label', g ? s : T.moreTitle(DATA.more.length)); tabs.children[i].hidden = i < 5 ? !DATA.works.some(w => w.g === i) : !DATA.more.length; });
  for (const R of [rows.main, rows.more]) R.it.forEach(o => o.el.setAttribute('aria-label', T.open(nameOf(o.work))));
  if (intro) say(T.big);
  if (opened) { caption(); document.querySelectorAll('.cta').forEach(fillCta); document.querySelectorAll('.door').forEach(fillDoor); alts(); const box = page || view && view.el; if (box) box.setAttribute('aria-label', nameOf(opened)); }
  links(); label();
}
function caption() { const n = nameOf(opened), s = opened.note ? opened.note[lang] : ''; document.querySelectorAll('.vt').forEach(e => { e.textContent = n; }); document.querySelectorAll('.vn').forEach(e => { const own = s || !e.closest('.vcap'); e.textContent = own ? s : t().ask; e.classList.toggle('ask', !own); }); }
function alts() { const n = opened.s.length; (view ? view.it.filter(o => o.n && !o.door) : []).forEach((o, i) => { o.img.alt = t().slide(nameOf(opened), i + 1, n); }); if (page) page.querySelectorAll('img').forEach((m, i) => { m.alt = opened.k === 'long' ? (i ? '' : nameOf(opened)) : t().slide(nameOf(opened), i + 1, n); }); }

/* ---------- дальше: последней в серии стоит обложка следующей работы, из неё раскрывается следующая серия ---------- */
const nextOf = () => base.it.length > 1 ? base.it[(base.pivot + 1) % base.it.length] : null;
const atEnd = () => { const n = view.it.length - 1; return view.i >= n || view.at(view.i) >= view.at(n) - 1; };
function fillDoor(el) { const o = nextOf(); el.setAttribute('aria-label', t().thenTo(nameOf(o.work))); el.querySelector('.dt').innerHTML = `<small>${t().then}</small><b></b>`; el.querySelector('.dt b').textContent = nameOf(o.work); }
function makeDoor() {
  const o = nextOf(); if (!o) return null; const d = Object.assign(frameOf('a', o.work.s[0]), { r: .5, door: o.work, full: o.w });
  d.el.classList.add('door'); d.el.href = '#' + o.work.id; d.el.insertAdjacentHTML('beforeend', '<span class="dt"></span>'); fillDoor(d.el);
  d.el.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (moved <= 6 && performance.now() - openAt > 450) goNext(); }); return d;
}
async function goNext() {
  const o = nextOf(); if (!opened || !o || leaving) return; const w = o.work, now = opened;
  if (w.id !== 'more' && w.k !== 'long') { const m = new Image(); m.src = o.el.classList.contains('on') ? o.img.src : `${folder(o)}/${o.n}.webp`; await Promise.race([m.decode().catch(() => {}), new Promise(ok => setTimeout(ok, 260))]); if (opened !== now) return; }
  try { history.replaceState(w.id === 'more' ? null : history.state, '', '#' + w.id); } catch { location.hash = w.id; return; }
  if (w.id === 'more') return route();
  const d = view && view.it[view.it.length - 1], b = d && d.vis ? d.el.getBoundingClientRect() : null; openWork(base.it.indexOf(o), { dx: b ? b.left + b.width / 2 - W / 2 : W * .7, w: b ? b.width : 0 });
}

/* ---------- раскрыть серию ---------- */
let openNo = 0, openAt = 0;
async function openWork(i, from) {
  if (folding) folding(); const was = !!opened, o = base.it[i], w = o.work, no = ++openNo, again = !!ghost && shut === o; if (from) passOn(); else if (!again) dropView();
  opened = w; openAt = performance.now(); letGo(); hurry(); if (base.i !== i) base.jump(i); else { base.to += base.gap(base.at(i), base.to); if (base.w > 20) base.w = 9; } base.pivot = i; if (was) base.it.forEach((x, k) => { x.s = side(k); x.sv = 0; }); clearTimeout(wheelT); wheelSum = 0; stale = true;
  if (from && w.k !== 'long') { base.x = base.at(i) - from.dx; base.w = 7.2; }                    // новая серия начинается там, где стояла дверь
  room.classList.add('view'); line.inert = base.el.inert = true; E('vcap').inert = false; caption();
  const feed = narrow.matches && w.k !== 'long' && w.s.length > 1 && w.s[0][1] / w.s[0][2] > 1.3;
  room.classList.toggle('paged', w.k === 'long' || feed);
  if (again) { view = ghost; ghost = shut = null; view.el.inert = false; view.el.style.zIndex = ''; view.it[0].hide = false; view.dealTo = 1; view.go(0); view.el.querySelectorAll('.cta').forEach(fillCta); }   // передумал закрывать: колода идёт обратно
  else if (w.k === 'long' || feed) { if (from) base.jump(i); openPage(o, w, feed, from); }
  else {
    const R = new Row(false), first = frameOf('div', w.s[0]); first.k = w.m;
    if (o.obj) first.pic.append(first.obj = o.obj.cloneNode()); first.pic.append(first.glare = document.createElement('u'));
    /* обложка уже загружена: ждём кадр, чтобы не мигнуло. Пришли по прямой ссылке: раскрываем сразу, картинка проявится */
    if (o.el.classList.contains('on') || from) {
      first.got = true; first.img.decoding = 'sync'; first.img.src = o.el.classList.contains('on') ? o.img.src : `${folder(o)}/${o.n}.webp`; if (first.obj) first.obj.src = first.img.src; if (!from) try { await first.img.decode(); } catch {}
      if (no !== openNo) return R.el.remove(); first.el.classList.add('on'); first.size = o.size || SIZE[folder(o)];
    }
    w.s.forEach((x, k) => { const s = R.add(Object.assign(k ? frameOf('div', x) : first, { r: x[1] / x[2] })); s.el.addEventListener('click', () => { if (moved > 6 || room.classList.contains('zoomed') || performance.now() - openAt < 450) return; if (R.stop(k) === R.i) R.step(1); else R.go(k); }); });
    const c = document.createElement('div'); c.className = 'it cta'; fillCta(c); c.addEventListener('click', e => { if (moved > 6) e.preventDefault(); else R.go(w.s.length); }); R.add({ el: c, cta: true, r: 1 }); const door = makeDoor(); if (door) R.add(door); R.el.tabIndex = -1; R.el.setAttribute('role', 'group'); R.el.setAttribute('aria-label', nameOf(w));
    if (o.a) { first.a = o.a; o.a = 0; bent.delete(o); bent.add(first); }
    first.el.prepend(...[...o.el.querySelectorAll(':scope>s')].map(s => s.cloneNode())); first.el.classList.add('now'); first.el.offsetWidth; requestAnimationFrame(() => first.el.classList.remove('now'));
    view = R; R.pv = i; R.deal = 0; E('steps').hidden = false; layoutView(); label(); layoutView(); R.jump(0);
    if (from) { R.s0 = 1; R.m0 = R.mid; const x = Math.max(0, (first.w - from.w) / 2); if (from.w && !calm.matches) first.pic.animate([{ clipPath: `inset(0 ${x}px round 14px)` }, { clipPath: 'inset(0 0px round 14px)' }], { duration: 520, easing: OUT }); }
  }
  o.hide = true; alts(); links(); label(); (page || view.el).focus({ preventScroll: true }); wake();
}
/* серия сменилась на следующую: прежние слайды уходят влево */
function passOn() {
  const gone = el => { el.inert = true; const end = () => el.remove(); if (calm.matches) return end(); el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-W * .16}px)` }], { duration: 300, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }).finished.then(end, end); };
  if (view) { view.it.forEach(o => bent.delete(o)); const d = view.it[view.it.length - 1]; if (d.door) d.el.style.visibility = 'hidden'; gone(view.el); view = null; } if (page) { gone(page); page = null; } base.it.forEach(o => { o.hide = false; });
}
function openPage(o, w, feed, from) {
  page = document.createElement('div'); page.className = 'page'; page.tabIndex = 0; page.setAttribute('role', 'region'); page.setAttribute('aria-label', nameOf(w));
  page.innerHTML = `<div class="sheet">${feed ? '<p class="ptitle"><b class="vt"></b> <span class="vn"></span></p>' : ''}<div class="paper${feed ? ' feed' : ''}"${feed ? '' : ` style="background-image:url(${o.el.classList.contains('on') ? o.img.getAttribute('src') : `m/${w.s[0][0]}.webp`}),url(t/${w.s[0][0]}.webp)"`}>${(feed ? w.s : w.p).map(([n, a, b, k], i) => `<img src="${feed && k & 1 ? 'm' : 'i'}/${n}.webp" width="${a}" height="${b}" alt="" ${i ? 'loading="lazy"' : ''}${feed ? ` style="background-image:url(t/${n}.webp)"` : ''} draggable="false">`).join('')}</div><div class="cta"></div></div>`; const door = makeDoor(); if (door) { door.el.style.cssText = ''; page.firstChild.append(door.el); door.img.src = `${folder(nextOf())}/${door.n}.webp`; door.img.loading = 'lazy'; door.el.classList.add('on'); }
  /* следующая картинка грузится, как только пришла предыдущая: при прокрутке нет пустых мест */
  const all = [...page.querySelectorAll('.paper img')]; all.forEach((m, i) => { if (all[i + 1]) m.addEventListener('load', () => { all[i + 1].loading = 'eager'; }, { once: true }); });
  /* лента на телефоне: картинка у экрана меняется на чёткую, когда лёгкая уже пришла */
  if (feed) { const io = new IntersectionObserver(L => L.forEach(({ isIntersecting, target: m }) => { if (!isIntersecting) return; io.unobserve(m); const up = () => { const s = m.getAttribute('src'); if (s[0] !== 'm') return; const b = new Image(); b.src = 'i' + s.slice(1); b.decode().then(() => { m.src = b.src; }, () => {}); }; if (m.complete && m.naturalWidth) up(); else m.addEventListener('load', up, { once: true }); }), { root: page, rootMargin: '30% 0px' }); all.forEach(m => io.observe(m)); }
  fillCta(page.querySelector('.cta')); page.style.top = stage.getBoundingClientRect().top + 'px'; rowsBox.append(page); caption(); if (from && !calm.matches) page.animate([{ opacity: 0, transform: 'translateX(90px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: OUT }); const P = page; P.addEventListener('scroll', () => { P.classList.toggle('cut', P.scrollTop > 3); P.k = P.scrollTop / P.scrollHeight; }, { passive: true });
  /* бумага вырастает из рамки, которая стояла в ряду */
  if (from) return;
  if (feed) [...page.querySelectorAll('.feed img')].forEach((m, i) => calm.matches || m.animate(i ? [{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }] : [{ transform: `translateY(${base.mid - o.h / 2 - m.getBoundingClientRect().top}px) scale(${o.w / m.clientWidth})`, transformOrigin: '50% 0' }, { transform: 'none', transformOrigin: '50% 0' }], { duration: 620, delay: Math.min(i, 5) * 55, easing: OUT, fill: 'backwards' }));
  const p = page.querySelector('.paper'), r = p.getBoundingClientRect(), s = o.w / r.width, x = (W - o.w) / 2, y = base.mid - o.h / 2, seen = H - r.top;
  if (!calm.matches && !feed) p.animate([
    { transformOrigin: '0 0', transform: `translate(${x - r.left}px,${y - r.top - o.y}px) scale(${s})`, clipPath: `inset(${o.y / s}px 0 ${r.height - (o.y + o.h) / s}px 0 round ${14 / s}px)` },
    { transformOrigin: '0 0', transform: 'none', clipPath: `inset(0 0 ${Math.max(0, r.height - seen)}px 0 round 14px)` }], { duration: 760, easing: OUT });
}
/* страница складывается обратно в рамку, из которой выросла. Если рамка может показать то же место, бумага просто сжимается.
   Если читали дальше, лист переворачивается рубашкой цвета комнаты, и из неё проявляется обложка: две картинки не накладываются */
let folding = null;
function foldPage(p, o) {
  p.inert = true; if (calm.matches) return p.remove(); const top = p.getBoundingClientRect().top, paper = p.querySelector('.paper'), feed = paper.classList.contains('feed'), all = feed ? [...paper.children] : [paper], mid = (m, b = m.getBoundingClientRect()) => Math.abs((b.top + b.bottom) / 2 - (top + H) / 2);
  const f = all[0].getBoundingClientRect(), m = f.top >= top - f.height * .4 ? all[0] : all.reduce((a, b) => mid(b) < mid(a) ? b : a), r = m.getBoundingClientRect(), s = o.w / r.width, X = (W - o.w) / 2, Y = base.mid - o.h / 2, from = Math.max(0, top - r.top), low = Math.max(0, r.bottom - H), T = { duration: 440, easing: 'cubic-bezier(.32,.02,.12,1)', fill: 'forwards' };
  if (!feed) o.y = o.t = clamp(from * s, 0, o.run || 0); const same = feed ? m === all[0] : from * s <= (o.run || 0) + 1, at = feed ? 0 : o.y / s;
  p.classList.remove('cut'); [...p.firstChild.children, ...all].forEach(e => { if (e !== paper && (e !== m || !same)) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: e === m ? 190 : 120, fill: 'forwards' }); }); if (!same && !feed) paper.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, fill: 'forwards' });
  let anim, show = null;
  if (same) {
    const clip = (a, b, c) => feed ? {} : { clipPath: `inset(${a}px 0 ${Math.max(0, b)}px 0 round ${c}px)` };
    anim = m.animate([{ transformOrigin: '0 0', transform: 'none', ...clip(from, low, 14) }, { transformOrigin: '0 0', transform: `translate(${X - r.left}px,${Y - r.top - at * s}px) scale(${s})`, ...clip(at, r.height - at - o.h / s, 14 / s) }], T);
    if (feed) show = o.el.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], T.duration);
  } else {
    const c = document.createElement('div'), px = (l, t, w, h) => ({ left: l + 'px', top: t - top + 'px', width: w + 'px', height: h + 'px' }); c.className = 'verso'; p.append(c);
    anim = c.animate([px(r.left, r.top + from, r.width, r.height - from - low), px(X, Y, o.w, o.h)], T); c.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .62 }, { opacity: 0 }], T); show = o.el.animate([{ opacity: 0 }, { opacity: 0, offset: .56 }, { opacity: 1, offset: .62 }, { opacity: 1 }], T.duration);
  }
  const done = folding = () => { if (folding === done) folding = null; if (show) show.cancel(); p.remove(); }; anim.finished.then(done, done);
}
/* закрыли: обложка сразу снова принадлежит ряду, колода складывается под неё. Листать и нажимать можно, не дожидаясь конца */
function closeWork() {
  if (!opened) return; openNo++; letGo(); const o = base.it.find(x => x.work === opened); opened = null;
  room.classList.remove('view'); line.inert = base.el.inert = false; E('vcap').inert = true;
  if (page) { const p = page; page = null; foldPage(p, o); }
  if (view && view.deal) { dropGhost(); const g = ghost = view; view = null; shut = o; g.s0 = o.h / g.it[0].h; g.m0 = base.mid; g.el.inert = true; g.el.style.zIndex = 5; g.it[0].hide = true; g.dealTo = 0; g.go(0, 8); } else dropView();
  o.hide = false; stale = true; links(); label(); wake();
  const a = document.activeElement; if (!a || a === back || a === document.body || rowsBox.contains(a) || E('vcap').contains(a)) grab(o);
}
function grab(o) { if (!o.hide) { o.vis = true; o.el.style.visibility = 'visible'; } o.el.focus({ preventScroll: true }); }   // скрытую обложку браузер в фокус не берёт
function dropGhost() { if (!ghost) return; ghost.it.forEach(o => bent.delete(o)); ghost.el.remove(); ghost = shut = null; mark(); }
function mark() { base.it.forEach((o, i) => o.el.classList.toggle('now', i === base.i && !intro && !opened && !shut)); }
function dropView() { if (view) { view.it.forEach(o => bent.delete(o)); view.el.remove(); view = null; } if (page) { page.remove(); page = null; } base.it.forEach(o => { o.hide = false; }); mark(); }

/* ---------- сменить ряд: главные работы или «Ещё» ---------- */
function setBase(name, quick) {
  const R = rows[name]; if (base === R) return; const old = base; dropGhost(); base = R; dropView(); R.it.forEach(o => { o.s = o.sv = 0; });
  if (old) { old.el.inert = true; if (quick || calm.matches) old.el.hidden = true; else old.el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 220, easing: 'ease-in' }).finished.then(() => { if (base !== old) old.el.hidden = true; }); }
  R.el.hidden = false; R.el.inert = false; if (name === 'more') R.jump(0); if (!quick && !calm.matches) { R.deal = .02; R.dv = 0; } label(); wake();
}

/* ---------- адреса: у каждой работы своя ссылка ---------- */
let leaving = 0;
/* язык в адресе всегда тот, что на экране, даже после «Назад» */
function tongue() { try { const u = new URL(location); if (u.searchParams.has('lang') && u.searchParams.get('lang') !== lang) { u.searchParams.set('lang', lang); history.replaceState(history.state, '', u); } } catch {} }
function visit(url, inside) { try { history.pushState(inside ? { inside } : null, '', url); } catch { location.hash = url; return; } route(); }
function route(first) {
  clearTimeout(leaving); leaving = 0; tongue();
  let id = location.hash.slice(1), name = 'main', i = -1; try { id = decodeURIComponent(id); } catch {}
  if (id === 'more' && DATA.more.length) name = 'more'; else if (id) for (const n of ['main', 'more']) { const k = rows[n].it.findIndex(o => o.work.id === id); if (k >= 0) { name = n; i = k; break; } }
  if (i < 0) { closeWork(); setBase(name, first); } else if (!opened || opened.id !== id) { setBase(name, true); openWork(i); }
}
function toRow() { const url = base === rows.more ? '#more' : location.pathname + location.search; try { history.replaceState(null, '', url); } catch { location.hash = base === rows.more ? 'more' : ''; return; } route(); }
function leave() { if (!opened || leaving) return; if (history.state && history.state.inside) { leaving = setTimeout(toRow, 700); history.back(); } else toRow(); }
addEventListener('popstate', () => route()); addEventListener('hashchange', () => route());

/* ---------- размеры ---------- */
function layout() {
  W = innerWidth; H = innerHeight; const b = stage.getBoundingClientRect(), n = narrow.matches;
  const left = intro ? (base.to - base.x) / base.total : 0, speed = intro ? base.v / base.total : 0;
  room.style.setProperty('--r', (n ? 12 : Math.round(clamp(b.height * .023, 9, 18))) + 'px');
  for (const R of [rows.main, rows.more]) { if (!R.it.length) continue; const i = R.i; R.size(b.top, Math.max(120, b.height), n ? W * .86 : W * .78, n ? 12 : Math.round(clamp(W * .019, 16, 36))); R.jump(i); for (const o of R.it) if (o.size && SIZE[folder(o)] > o.size) o.got = false; }
  if (intro) { base.x = base.to - left * base.total; base.v = speed * base.total; } showTab(); edges();
  if (folding) folding(); dropGhost(); if (view) { const i = view.i; layoutView(); view.jump(view.stop(i)); label(); } if (page) { const k = page.k; page.style.top = b.top + 'px'; if (k) page.scrollTop = k * page.scrollHeight; }
}
function layoutView() {
  const top = stage.getBoundingClientRect().top, n = narrow.matches, foot = E('vcap').offsetHeight + parseFloat(getComputedStyle(E('vcap')).bottom) + (n ? 14 : 18);
  view.size(top, Math.max(120, H - top - foot), n ? W * .9 : W * .84, n ? 12 : Math.round(clamp(W * .015, 14, 28)), parseFloat(getComputedStyle(E('vcap')).left));
  view.s0 = base.it[base.pivot].h / view.it[0].h; view.m0 = base.mid;                   // колода выходит из обложки, которая стоит в ряду
}
if (window.visualViewport) visualViewport.addEventListener('resize', () => { const z = visualViewport.scale > 1.02; room.classList.toggle('zoomed', z); if (z && view && view.it[view.i] && view.it[view.i].n) { view.it[view.i].zoom = true; sharpen(); } });   // увеличили пальцами: двигать картинку отдаём браузеру

/* ---------- кадр ---------- */
function draw(R, moving) {
  const isView = !R.loop, K = 1 - pull, deal = R.deal, cx = W / 2, n = R.it.length, lit = isView ? 1 : light;
  const mine = isView ? base.it[R.pv] : null, home = isView ? base.gap(mine.c, base.x) * K + mine.s * W * .95 : 0;           // серия держится за свою обложку, даже если та ещё едет
  R.it.forEach((o, i) => {
    const d = R.gap(o.c, R.x), ad = Math.abs(d), fold = o === shut ? ghost.deal : 0, from = fold ? ghost.it[0].c - ghost.x : 0;
    let s = K, x = d * K * deal, mid = R.mid;
    if (isView) { s *= mix(R.s0, 1, deal); x += home; mid = mix(R.m0, mid, deal); }
    else if (fold) { s *= mix(1, 1 / ghost.s0, fold); x += from * K * fold; mid = mix(mid, ghost.mid, fold); }
    if (!isView) x += o.s * W * .95;                                                         // раскрыта серия: остальные обложки разъезжаются в стороны
    const vis = !o.hide && (fold > 0 || !isView && i === R.i || Math.abs(x) - o.w * s / 2 < cx + 40);
    if (vis !== o.vis) { o.vis = vis; o.el.style.visibility = vis ? 'visible' : 'hidden'; }
    if (!o.got && o.n && (isView ? R === view : !opened || !moving) && Math.abs(R.gap(o.c, R.to)) < W * 1.25 + o.w / 2) load(o);
    if (!vis) return;
    const near = clamp(1 - ad / (R.h * .62), 0, 1), fan = deal < 1 ? 4 * deal * (1 - deal) * clamp(d / o.w, -3, 3) * 1.5 : fold ? 4 * fold * (1 - fold) * clamp(from / o.w, -3, 3) * 1.5 : 0;
    const k = o.a, dx = o.obj ? clamp(R.v / W * 1.4, -3, 3) + tx * k * 4.5 : 0, dy = ty * k * 3.5, bend = k * (o.flat || 1);
    let X = cx + x - o.w / 2, Y = mid - o.h / 2; if (!moving) { X = Math.round(X); Y = Math.round(Y); }
    o.el.style.transform = `translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0)` + (s !== 1 ? ` scale(${s.toFixed(4)})` : '') + (fan ? ` rotate(${fan.toFixed(2)}deg)` : '') + (k > .002 ? ` perspective(1300px) rotateX(${(-ty * bend * 3.2).toFixed(3)}deg) rotateY(${(tx * bend * 4.2).toFixed(3)}deg) scale(${(1 + k * .014).toFixed(4)})` : '');
    if (o.obj) o.obj.style.transform = dx || dy || k > .002 ? `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${(1 + k * .02).toFixed(4)})` : '';
    if (o.glare && (k > .002 || o.lit)) { o.lit = k > .002; o.glare.style.opacity = o.lit ? k.toFixed(3) : ''; o.glare.style.transform = `translate3d(${(tx * 27).toFixed(2)}%,${(ty * 27).toFixed(2)}%,0)`; }
    o.el.style.setProperty('--s', (isView ? (o.door ? .3 : 0) : 1 - (1 - DIM * (1 - near)) * lit).toFixed(3));
    if (deal < 1 || o.z) { const k = Math.abs(i - R.i), rank = R.loop ? Math.min(k, n - k) : k; o.z = deal < 1; o.el.style.zIndex = o.z ? n - rank : ''; o.el.style.opacity = o.z && rank ? ease(0, .18, deal).toFixed(3) : ''; }
    if (o.long) o.img.style.transform = `translateY(${-o.y.toFixed(2)}px)`;
  });
}
const side = i => !opened || i === base.pivot ? 0 : Math.sign(base.gap(base.it[i].c, base.it[base.pivot].c));
function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; let moving = base.move(dt);
  if (folding && Math.abs(base.v) > 30) folding();                                           // начали листать: дорисовывать складывание незачем
  if (view && view.move(dt)) moving = true; if (ghost) { if (ghost.move(dt)) moving = true; if (!ghost.deal) dropGhost(); }
  /* у каждой обложки своя пружина: можно открыть соседнюю, пока прежняя складывается, и ничего не прыгает */
  base.it.forEach((o, i) => { const to = side(i); if (o.s !== to || o.sv) { [o.s, o.sv] = spring(o.s, o.sv, to, calm.matches ? 60 : 7.2, dt); moving = true; if (Math.abs(o.s - to) < .0003 && Math.abs(o.sv) < .01) { o.s = to; o.sv = 0; } } });
  /* на скорости ряд отъезжает и видно больше работ, на остановке возвращается */
  const go = calm.matches ? 0 : ease(W * 1.7, W * 8, Math.max(view ? Math.abs(view.v) : 0, ghost ? Math.abs(ghost.v) : 0, Math.abs(base.v))) * .4 + (down && down.on ? .02 : 0), p = pull + (go - pull) * (1 - Math.exp(-dt * (go > pull ? 12 : 6)));
  if (Math.abs(p - go) > .0005) { pull = p; moving = true; } else pull = go;
  if (light < lightTo) { light = Math.min(lightTo, light + dt * 1.5); moving = true; }
  if (intro && base.x !== base.to && Math.abs(base.to - base.x) < base.it[base.i].w * .7) { intro = false; lightTo = 1; base.w = 4.2; label(); }
  /* длинная страница в центре сама медленно листается */
  const o = base.it[base.i]; let drift = false;
  if (o.long && !opened && !moving && !down && o.run && !calm.matches) { o.t = ((o.t || 0) + dt * 36) % (o.run * 2); o.y = o.t < o.run ? o.t : o.run * 2 - o.t; drift = true; }
  /* обложка в центре мягко поворачивается за курсором; ушёл курсор, встала ровно */
  const hot = opened || down ? null : o, soft = 1 - Math.exp(-dt * 8); let alive = false; if (!hot) ga = 0; if (ga) bent.add(hot);
  if (ga) { tx += (gx - tx) * soft; ty += (gy - ty) * soft; alive = Math.abs(gx - tx) + Math.abs(gy - ty) > .004; }
  bent.forEach(o => { const to = o === hot ? ga : 0, r = to - o.a; if (Math.abs(r) > .002) { o.a += r * soft; alive = true; } else { o.a = to; if (!to) bent.delete(o); } });
  if (!bent.size) tx = ty = 0;
  if (lx !== lgx || ly !== lgy) {
    const m = 1 - Math.exp(-dt * 3.2); lx += (lgx - lx) * m; ly += (lgy - ly) * m; if (Math.abs(lgx - lx) + Math.abs(lgy - ly) < .002) { lx = lgx; ly = lgy; } else alive = true;
    tones.style.transform = `translate3d(${(lx * 7).toFixed(3)}%,${(ly * 7).toFixed(3)}%,0)`;
  }
  draw(base, moving); if (ghost) draw(ghost, moving); if (view) draw(view, moving);
  room.classList.toggle('rest', !moving);
  raf = moving || drift || alive || (down && down.on) ? requestAnimationFrame(frame) : 0;
  if (!moving) { ahead(); if (opened) sharpen(); }
}
/* в покое заранее подгружаем следующие слайды серии, чтобы раскрылась сразу чёткой */
let aheadFor = '', aheadT = 0;
function ahead() { const w = base.it[base.i].work; if (aheadFor === w.id || opened) return; aheadFor = w.id; clearTimeout(aheadT); aheadT = setTimeout(() => { const lite = narrow.matches || navigator.connection && navigator.connection.saveData; (w.k === 'long' ? w.p.slice(0, 1) : w.s.slice(1, lite ? 2 : 5)).forEach(([n, a, b, k]) => { const m = new Image(); m.fetchPriority = 'low'; m.src = `${k & 1 ? 'm' : 'i'}/${n}.webp`; }); }, 450); }

/* ---------- управление ---------- */
const cur = () => !opened ? base : view;       // null: открыта страница или серия ещё загружается
let moved = 0;
room.addEventListener('pointermove', e => { if (!fine.matches || calm.matches || intro) return; lgx = clamp(e.clientX / W * 2 - 1, -1, 1); lgy = clamp(e.clientY / H * 2 - 1, -1, 1); wake(); });
root.addEventListener('pointerleave', () => { lgx = lgy = 0; wake(); });
function follow(R) { const i = R.stop(R.near(R.to)); if (i !== R.i) { R.i = i; ga = 0; label(); } }
function letGo() { if (down) { down = null; room.classList.remove('drag'); } }
function hurry() { if (!intro) return; intro = false; rowsBox.style.opacity = ''; lightTo = 1; base.w = 8; label(); wake(); }
room.addEventListener('pointerdown', e => { moved = 0; const R = cur(); if (!R || room.classList.contains('zoomed') || e.button || !e.isPrimary || e.target.closest('.btn,button,nav')) return; down = { id: e.pointerId, R, sx: e.clientX, sy: e.clientY, on: false, path: [], from: R.i }; });
addEventListener('pointermove', e => {
  if (!down || e.pointerId !== down.id) return; if (e.pointerType === 'mouse' && !e.buttons) return release(e); const R = down.R, dx = e.clientX - down.sx, dy = e.clientY - down.sy;
  if (!down.on) { if (Math.hypot(dx, dy) < 7) return; hurry(); down.on = true; down.vert = e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx); down.start = R.to; down.x0 = down.vert ? e.clientY : e.clientX; room.classList.add('drag'); }
  const pos = down.vert ? e.clientY : e.clientX, all = pos - down.x0; moved = Math.max(moved, Math.abs(all), 7);
  let to = down.start - all * (e.pointerType === 'mouse' ? 1.2 : 1.05);
  if (!R.loop) { const a = R.at(0), b = R.at(R.it.length - 1); if (to < a) to = a - (a - to) * .3; if (to > b) to = b + (to - b) * .3; }
  R.to = to; R.w = 32; down.path.push([performance.now(), pos]); if (down.path.length > 8) down.path.shift(); follow(R); wake();
});
function release(e) {
  if (!down || e.pointerId !== down.id) return; const D = down; down = null; room.classList.remove('drag'); if (!D.on) return;
  const R = D.R, now = performance.now(), P = D.path.filter(p => now - p[0] < 110), a = P[0], b = P[P.length - 1], v = P.length > 1 && b[0] > a[0] ? -(b[1] - a[1]) / (b[0] - a[0]) * 1000 : 0, went = R.to - D.start;
  const i = R.near(R.to + v * .2); if (i === D.from && (Math.abs(v) > 220 || Math.abs(went) > R.it[i].w * .16)) R.step(Math.sign(Math.abs(v) > 220 ? v : went), 8.5); else R.go(i, 8.5);
}
addEventListener('pointerup', release); addEventListener('pointercancel', release);

let wheelT = 0, wheelLast = 0, wheelSum = 0, wheelAny = 0, wheelTick = false, stale = false;
room.addEventListener('wheel', e => {
  if (e.ctrlKey || e.target.closest('.page')) return; e.preventDefault(); hurry();
  const R = cur(), k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1, d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * k, now = performance.now(), idle = now - wheelAny;
  if (!d) return; wheelAny = now;
  if (stale) { if (idle < 220) return; stale = false; }                                      // остаток инерции тачпада после клика или Esc
  if (!R) { if (page) page.scrollBy({ top: d, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  /* щелчок колеса мыши это одна работа. Если страница увеличена, щелчок приходит меньшим числом, узнаём его по целым делениям колеса */
  wheelTick = Math.abs(d) >= 80 || Math.abs(d) >= 25 && !!e.wheelDelta && e.wheelDelta % 120 === 0 && (idle > 120 || wheelTick);
  if (wheelTick) { if (now - wheelLast > 85) { wheelLast = now; R.step(Math.sign(d)); } return; }
  if (now - wheelLast < 200) return;
  wheelSum += d; R.to += d * 1.25; if (!R.loop) R.to = clamp(R.to, R.at(0) - 60, R.at(R.it.length - 1) + 60); R.w = 22; follow(R); wake();   // тачпад: плавно, в конце встаём на ближайшую
  clearTimeout(wheelT); wheelT = setTimeout(() => { const i = Math.abs(wheelSum) < 14 ? R.i : R.near(R.to + Math.sign(wheelSum) * R.it[R.i].w * .3); wheelSum = 0; R.go(R === cur() ? i : R.i, 9); }, 110);
}, { passive: false });

addEventListener('keydown', e => {
  moved = 0;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape' && opened) return leave();
  if (page && opened) {
    /* клавиши прокрутки работают, даже если фокус на кнопке в шапке */
    const full = page.clientHeight * .88, y = page.contains(document.activeElement) ? 0 : { ArrowDown: 80, ArrowUp: -80, PageDown: full, PageUp: -full, Home: -1e6, End: 1e6 }[e.key];
    if (y) { e.preventDefault(); page.scrollBy({ top: y, behavior: calm.matches ? 'auto' : 'smooth' }); } return;
  }
  const s = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key], R = cur(), a = document.activeElement;
  if (!R) return;
  if (s > 0 && R === view && atEnd()) { e.preventDefault(); if (!e.repeat) goNext(); return; }
  if (s) { e.preventDefault(); hurry(); R.step(s); if (R === base && (a === document.body || a.classList.contains('it'))) grab(R.it[R.i]); }
  else if (e.key === 'Enter' && a === document.body && !opened) openBtn.click();
});
openBtn.onclick = () => { hurry(); visit('#' + base.it[base.i].work.id, true); };
back.onclick = leave;
E('prev').onclick = () => view && view.step(-1); E('next').onclick = () => { if (!view) return; if (atEnd()) goNext(); else view.step(1); };
E('left').onclick = () => { hurry(); base.step(-1); }; E('right').onclick = () => { hurry(); base.step(1); };
E('lang').onclick = () => { lang = lang === 'ru' ? 'kk' : 'ru'; try { localStorage.setItem('lang', lang); } catch {} tongue(); speak(); requestAnimationFrame(() => { layout(); wake(); }); };
[...DATA.groups, 0].forEach((_, g) => {
  const b = document.createElement('button'); b.type = 'button'; tabs.append(b);
  b.onclick = () => {
    hurry(); if (g === 5) { if (base !== rows.more) visit('#more'); return; }
    if (base !== rows.main) { try { history.pushState(null, '', location.pathname + location.search); } catch {} rows.main.jump(rows.main.it.findIndex(o => o.work.g === g)); setBase('main'); } else base.go(base.it.findIndex(o => o.work.g === g));
  };
});
room.addEventListener('scroll', () => { room.scrollLeft = room.scrollTop = 0; });
addEventListener('resize', () => { layout(); wake(); });

/* ---------- прогрев: волну света, наклон и тень двери видеокарта первый раз собирает до 0,3 с, это был бы рывок при первом листании.
   Рисуем их заранее крошечными в углу, пока грузятся миниатюры ---------- */
function warm() {
  const w = DATA.works.find(w => w.z) || DATA.works[0], n = w.s[0][0], box = document.createElement('div'); box.className = 'warm'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<div class="wave" style="background:${tones.lastChild ? tones.lastChild.style.background : ''}"></div>
    <div class="it on" style="visibility:visible;transform:translate3d(1.5px,1.5px,0) perspective(1300px) rotateX(3deg) rotateY(4deg) scale(1.01)"><s style="background-image:linear-gradient(var(--veil),var(--veil)),url(t/${n}.webp)"></s><span class="pic" style="background-image:url(t/${n}.webp)"><img src="t/${n}.webp" alt=""><img class="obj" src="t/${n}.webp" alt="" style="mask-image:url(k/${n}.png);-webkit-mask-image:url(k/${n}.png);transform:translate3d(1.3px,1.2px,0) scale(1.02)"><u style="opacity:.5;will-change:transform,opacity;transform:translate3d(6%,5%,0)"></u></span><i style="--s:.3"></i></div>
    <div class="it door on" style="visibility:visible;transform:translate3d(.5px,.5px,0) rotate(1.2deg) scale(.96)"><span class="pic" style="background-image:url(t/${n}.webp)"></span><span class="dt" style="padding:20px 2px"></span></div><div class="page cut" style="display:block"><div class="verso" style="width:30px;height:30px"></div></div>`;
  room.append(box); const v = box.firstChild; v.animate([{ opacity: .3, maskSize: '60% 60%', webkitMaskSize: '60% 60%' }, { opacity: 1, maskSize: '300% 300%', webkitMaskSize: '300% 300%' }], { duration: 700, fill: 'both' });
  setTimeout(() => box.remove(), 1000);
}

/* ---------- вход: все работы проносятся мимо, свет загорается на первой ---------- */
rows.main = makeRow(DATA.more.length ? [...DATA.works, hasMore] : DATA.works); rows.more = makeRow(DATA.more); rows.more.el.hidden = true; base = rows.main;
const hero = Math.max(0, DATA.works.findIndex(w => w.id === HERO)); base.i = hero;
E('vcap').inert = true; intro = !location.hash && !calm.matches; speak(); layout(); if (!calm.matches) warm();
if (!intro) { light = lightTo = 1; route(true); label(); wake(); }
else {
  const R = base, D = R.total * .9, n = R.it.length, near = [0, 1, -1, 2, -2].map(k => R.it[(hero + k + n) % n]); near[0].img.fetchPriority = 'high'; near.forEach(load); rowsBox.style.opacity = 0;
  R.x = R.to - D; draw(R, true);
  let left = R.it.length * .25; const most = new Promise(ok => R.it.forEach(o => { const m = new Image(); m.onload = m.onerror = () => { if (--left < 0 || left < 1 && ok) ok(); }; m.src = `t/${o.n}.webp`; }));
  Promise.race([most, new Promise(ok => setTimeout(ok, 1100))]).then(() => { if (!intro) return; rowsBox.style.opacity = ''; rowsBox.animate([{ opacity: 0 }, { opacity: 1 }], 260); R.w = 2.15; R.v = R.w * (R.to - R.x); lightTo = .9; wake(); });
}
Promise.race([document.fonts ? document.fonts.load('620 40px Medeo', 'Нұ').catch(() => {}) : 0, new Promise(ok => setTimeout(ok, 1200))]).then(() => room.classList.remove('wait'));
document.fonts && document.fonts.ready.then(() => { if (!intro) { layout(); wake(); } });
})();
