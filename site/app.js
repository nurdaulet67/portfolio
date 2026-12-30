/* Четвёртая версия: спираль работ на входе, дальше разделы по типам, у каждого своя сцена (scenes.js).
   Состав, порядок и названия лежат в data.js, его собирает Portfolio-materials/tools/room4/build4.py */
'use strict';
(() => {
const E = id => document.getElementById(id), root = document.documentElement, { works, ring, feed, cut } = window.DATA, byId = new Map(works.map(w => [w.id, w]));
const calm = matchMedia('(prefers-reduced-motion:reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };

/* ---------- тексты ---------- */
const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; }, num = (n, a, b, c) => `${n}\u00a0${plural(n, a, b, c)}`;
const TEXT = {
  ru: { page: 'Нурдаулет, графический дизайнер', name: 'Нурдаулет', role: 'Графический дизайнер', facts: 'Больше 1\u00a0000 макетов для 30+\u00a0брендов', other: 'Қазақша', nav: 'Разделы', back: 'Все работы', tg: 'Написать в\u00a0Telegram', wa: 'Написать в\u00a0WhatsApp', end: ['Нужен', 'дизайн?'], want: 'Нужно похожее?',
    text: 'Напишите, что нужно: отвечу в\u00a0течение дня, скажу цену и\u00a0срок. Сначала пришлю примеры, вместе выберем стиль. Три круга правок входят в\u00a0стоимость.', next: 'Следующая работа', slide: (t, i, n) => n > 1 ? `${t}, ${i} из ${n}` : t, at: (i, n) => `${i} из ${n}`, prev: 'Предыдущий слайд', fwd: 'Следующий слайд', close: 'Закрыть',
    msg: (t, k) => t ? `Здравствуйте, Нурдаулет! Понравилась ваша работа «${t}» (${k}), нужен похожий дизайн.` : 'Здравствуйте, Нурдаулет! Пишу с вашего сайта, нужен дизайн.' },
  kk: { page: 'Нұрдәулет, графикалық дизайнер', name: 'Нұрдәулет', role: 'Графикалық дизайнер', facts: '30+\u00a0брендке 1\u00a0000-нан астам макет', other: 'Русский', nav: 'Бөлімдер', back: 'Жұмыстар', tg: 'Telegram арқылы жазу', wa: 'WhatsApp арқылы жазу', end: ['Дизайн', 'керек пе?'], want: 'Осындай дизайн керек пе?',
    text: 'Не керегін жазыңыз: бір күн ішінде жауап беремін, бағасы мен мерзімін айтамын. Алдымен үлгілер жіберемін, стильді бірге таңдаймыз. Үш рет түзету бағаға кіреді.', next: 'Келесі жұмыс', slide: (t, i, n) => n > 1 ? `${t}, ${i}-слайд, барлығы ${n}` : t, at: (i, n) => `${i} / ${n}`, prev: 'Алдыңғы слайд', fwd: 'Келесі слайд', close: 'Жабу',
    msg: (t, k) => t ? `Сәлеметсіз бе, Нұрдәулет! «${t}» (${k}) деген жұмысыңыз ұнады, осыған ұқсас дизайн керек.` : 'Сәлеметсіз бе, Нұрдәулет! Сайтыңыздан жазып отырмын, дизайн керек.' }
};
/* что это за работа: подпись под названием в открытой серии */
const KIND = {
  ru: { card: n => `${num(n, 'карточка', 'карточки', 'карточек')} товара`, rich: () => 'Rich content для карточки товара', ad: n => `${num(n, 'креатив', 'креатива', 'креативов')} для таргета`, car: n => `Карусель, ${num(n, 'слайд', 'слайда', 'слайдов')}`, posts: n => num(n, 'пост', 'поста', 'постов'), post: () => 'Пост', tri: () => 'Баннер на три поста в ленте', reel: n => `${num(n, 'обложка', 'обложки', 'обложек')} Reels`, yt: n => `${num(n, 'обложка', 'обложки', 'обложек')} YouTube`, head: () => 'Шапка YouTube-канала', banner: () => 'Баннер', deck: n => `Презентация, ${num(n, 'слайд', 'слайда', 'слайдов')}`, offer: n => `Коммерческое предложение, ${num(n, 'слайд', 'слайда', 'слайдов')}`, box: () => 'Упаковка, четыре стороны', stand: n => `Ролл-ап, ${num(n, 'стенд', 'стенда', 'стендов')}`, book: n => num(n, 'обложка', 'обложки', 'обложек'), mag: () => 'Журнал: обложка и развороты', leaf: () => 'Буклет', flyer: n => `${num(n, 'макет', 'макета', 'макетов')} для печати`, poster: () => 'Постер' },
  kk: { card: n => `${n} тауар карточкасы`, rich: () => 'Тауар карточкасына арналған rich content', ad: n => `Таргетке арналған ${n} креатив`, car: n => `Карусель, ${n} слайд`, posts: n => `${n} пост`, post: () => 'Пост', tri: () => 'Лентадағы үш постқа арналған баннер', reel: n => `${n} Reels мұқабасы`, yt: n => `${n} YouTube мұқабасы`, head: () => 'YouTube арнасының баннері', banner: () => 'Баннер', deck: n => `Презентация, ${n} слайд`, offer: n => `Коммерциялық ұсыныс, ${n} слайд`, box: () => 'Қаптама, төрт жағы', stand: n => `Ролл-ап, ${n} стенд`, book: n => `${n} мұқаба`, mag: () => 'Журнал: мұқабасы мен беттері', leaf: () => 'Буклет', flyer: n => `Баспаға арналған ${n} макет`, poster: () => 'Постер' }
};
const about = (w, l) => { const s = KIND[l][w.k === 'join' ? 'car' : w.k || w.t](w.s.length), a = w.a && w.a[l]; return a ? `${a[0].toUpperCase()}${a.slice(1)}, ${s}` : s; };
const count = t => works.filter(w => w.t === t), total = t => count(t).reduce((s, w) => s + w.s.length, 0);
/* раздел: тип, сцена, короткое имя в шапке, огромный заголовок, строка под ним, тон света */
const SEC = [
  { id: 'card', make: 'cards', nav: ['Карточки', 'Карточкалар'], ru: ['Карточки', 'товаров'], kk: ['Тауар', 'карточкалары'], sub: { ru: () => `${num(count('card').length, 'товар', 'товара', 'товаров')}, ${num(total('card'), 'карточка', 'карточки', 'карточек')}`, kk: () => `${count('card').length} тауар, ${total('card')} карточка` }, c: [.43, .085, 165] },
  { id: 'rich', make: 'rich', nav: ['Rich content', 'Rich content'], ru: ['Rich content'], kk: ['Rich content'], sub: { ru: () => 'Описание товара картинками внутри карточки', kk: () => 'Тауардың суретті толық сипаттамасы' }, c: [.4, .035, 235] },
  { id: 'ad', make: 'ads', nav: ['Таргет', 'Таргет'], ru: ['Креативы', 'для таргета'], kk: ['Таргет', 'креативтері'], sub: { ru: () => `${num(count('ad').length, 'проект', 'проекта', 'проектов')}, ${num(total('ad'), 'креатив', 'креатива', 'креативов')}`, kk: () => `${count('ad').length} жоба, ${total('ad')} креатив` }, c: [.47, .115, 246] },
  { id: 'car', make: 'cars', nav: ['Карусели', 'Карусельдер'], ru: ['Карусели'], kk: ['Карусельдер'], sub: { ru: () => `${num(count('car').length, 'карусель', 'карусели', 'каруселей')}, ${num(total('car'), 'слайд', 'слайда', 'слайдов')}`, kk: () => `${count('car').length} карусель, ${total('car')} слайд` }, c: [.47, .115, 48] },
  { id: 'post', make: 'posts', nav: ['Посты', 'Посттар'], ru: ['Посты'], kk: ['Посттар'], c: [.34, .012, 210] },
  { id: 'reel', make: 'reels', nav: ['Reels', 'Reels'], ru: ['Обложки', 'Reels'], kk: ['Reels', 'мұқабалары'], sub: { ru: () => num(total('reel'), 'обложка', 'обложки', 'обложек'), kk: () => `${total('reel')} мұқаба` }, c: [.42, .075, 200] },
  { id: 'yt', make: 'tube', nav: ['YouTube', 'YouTube'], ru: ['Обложки', 'YouTube'], kk: ['YouTube', 'мұқабалары'], c: [.42, .13, 25] },
  { id: 'deck', make: 'decks', nav: ['Презентации', 'Презентациялар'], ru: ['Презентации'], kk: ['Презентациялар'], sub: { ru: () => `${num(count('deck').length, 'презентация', 'презентации', 'презентаций')}, ${num(total('deck'), 'слайд', 'слайда', 'слайдов')}`, kk: () => `${count('deck').length} презентация, ${total('deck')} слайд` }, c: [.38, .055, 255] },
  { id: 'print', make: 'print', nav: ['Полиграфия', 'Полиграфия'], ru: ['Полиграфия'], kk: ['Полиграфия'], sub: { ru: () => 'Упаковка, стенды, учебники, журнал, буклеты, листовки и\u00a0постеры', kk: () => 'Қаптама, стендтер, оқулықтар, журнал, буклеттер, флаерлер мен постерлер' }, c: [.95, .005, 85], lite: true }
];
const END = [.43, .085, 165];
const saved = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
let lang = [new URLSearchParams(location.search).get('lang'), saved(), (navigator.language || '').slice(0, 2)].find(l => l === 'ru' || l === 'kk') || 'ru';
root.lang = lang; const t = () => TEXT[lang], said = [], words = fn => { said.push(fn); fn(lang); };

const srcset = ([n, w]) => `s/${n}.webp ${Math.min(w, 480)}w` + (w > 480 ? `, m/${n}.webp ${Math.min(w, 960)}w` : '') + (w > 960 ? `, i/${n}.webp ${w}w` : '');
/* ширина картинки: число в px или [доля экрана на телефоне, на компьютере] в процентах. В сценах хватает двойной плотности, в открытой серии полная */
const wideOf = (z, full) => Math.ceil((typeof z === 'number' ? z : innerWidth * z[innerWidth <= 640 ? 0 : 1] / 100) * (full ? 1 : Math.min(1, 2 / (devicePixelRatio || 1)))) + 'px';
const pic = (s, sizes, lazy = true, full = false) => { const m = new Image(); if (lazy) m.loading = 'lazy'; m.decoding = full ? 'async' : 'sync'; /* в сценах картинка появляется сразу готовой, без пустой плитки */ m.alt = ''; m.draggable = false; m.sizes = wideOf(sizes, full); m.srcset = srcset(s); return m; };

/* ---------- разделы и сцены ---------- */
const mouse = { x: 0, y: 0 }, scenes = []; let opened = null, raf = 0, last = 0;
const kick = () => { if (!raf && !document.hidden && !opened) { last = performance.now(); raf = requestAnimationFrame(frame); } };
const make = window.Scenes({ works, feed, cut, calm, fine, pic, el, words, mouse, kick }), secs = [];
const mega = (h, lines) => { h.textContent = ''; for (const s of lines) { const a = el('span'), b = el('b'); b.textContent = s; a.append(b); if (h.firstChild) h.append(' '); h.append(a); } };
SEC.forEach((c, i) => {
  const s = el('section', `sec s-${c.id}`), head = el('div', 'head'), h = el('h2', 'mega'); s.id = 's-' + c.id; head.append(h); words(l => mega(h, c[l])); if (c.sub) { const p = el('p', 'sub'); words(l => p.textContent = c.sub[l]()); head.append(p); } s.append(head); E('sections').append(s);
  scenes.push(...make[c.make](s, head)); const b = el('button'); b.type = 'button'; words(l => b.textContent = c.nav[l === 'ru' ? 0 : 1]); h.tabIndex = -1; const o = { s, c, b, h }; b.onclick = () => go(o); E('nav').append(b); secs.push(o);
});
/* пункт меню: заголовок раздела встаёт под шапку, у первого вместе с товарами вокруг */
const go = o => { const h = o.h.getBoundingClientRect(), bar = innerWidth <= 1180 ? 118 : 84, y = scrollY + h.top - (o === secs[0] ? Math.max(bar, (innerHeight + bar - h.height) / 2) : bar); goal = null; scrollTo({ top: y, behavior: calm.matches ? 'auto' : 'smooth' }); o.h.focus({ preventScroll: true }); };
const near = new IntersectionObserver(l => { for (const e of l) { const s = scenes.filter(s => s.el === e.target); s.forEach(s => s.vis = e.isIntersecting); } kick(); }, { rootMargin: '30% 0px 30% 0px' }); scenes.forEach(s => near.observe(s.el));
const show = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); } }, { threshold: .25 }); secs.forEach(o => show.observe(o.h));
/* холст один: в начале спираль вокруг имени, в конце веер работ под вопросом */
E('sections').addEventListener('dragstart', e => e.preventDefault());
/* потянул работу мышью: это не нажатие, серия не открывается */
let held = null; E('sections').addEventListener('pointerdown', e => held = [e.clientX, e.clientY], true); E('sections').addEventListener('click', e => { if (held && e.detail && Math.hypot(e.clientX - held[0], e.clientY - held[1]) > 9) { e.preventDefault(); e.stopPropagation(); } held = null; }, true);
/* сеть моргнула: картинка пробует ещё раз, а не остаётся битой */
let tries = 0;   /* хвост #1, #2 нужен браузеру: тот же адрес он второй раз не запрашивает */
const bad = new Set(), again = m => { if (!bad.delete(m)) return; const a = m.getAttribute('srcset'), b = m.getAttribute('src'); const fresh = u => u.replace(/\.webp(#\d+)?/g, `.webp#${++tries}`); if (a) m.srcset = fresh(a); else if (b) m.src = fresh(b); };
document.addEventListener('error', e => { const m = e.target; if (m.tagName !== 'IMG') return; m.classList.add('bad'); bad.add(m); m._try = (m._try || 0) + 1; if (m._try < 5) setTimeout(() => again(m), 1200 * m._try); }, true);
document.addEventListener('load', e => { const m = e.target; if (m.tagName === 'IMG' && m.classList.contains('bad')) { m._try = 0; bad.delete(m); m.classList.remove('bad'); } }, true); addEventListener('online', () => [...bad].forEach(m => { m._try = 0; again(m); }));
const stage = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting && hero) { hero.move(e.target.firstElementChild, e.target === E('end') ? E('last') : null); where(); } }, { rootMargin: '10% 0px' }); stage.observe(E('hero')); stage.observe(E('end'));

function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016), y = scrollY, vh = innerHeight; last = now; let more = false;
  for (const s of scenes) if (s.vis && s.tick(y, vh, dt, now)) more = true; if (more && !opened && !document.hidden) raf = requestAnimationFrame(frame);
}
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.x += (e.clientX / innerWidth * 2 - 1 - mouse.x) * .25; mouse.y += (e.clientY / innerHeight * 2 - 1 - mouse.y) * .25; }, { passive: true });
document.addEventListener('visibilitychange', kick);

/* ---------- мягкая прокрутка ---------- */
/* колесо мыши крутит рывками, поэтому страница плавно догоняет. Тачпад, телефон, клавиши и полоса прокрутки работают как обычно */
let goal = null, put = 0, glide = 0, then = 0;
const slide = now => { glide = 0; if (goal === null || Math.abs(scrollY - put) > 3) { goal = null; return; } const dt = Math.min(.05, (now - then) / 1000 || .016), d = goal - put; then = now; put = Math.abs(d) < .6 ? goal : put + d * (1 - Math.exp(-dt * 8.5)); scrollTo({ top: put, behavior: 'instant' }); put = Math.abs(scrollY - put) < 2 ? put : scrollY; if (put !== goal) glide = requestAnimationFrame(slide); else goal = null; };
if (fine.matches) addEventListener('wheel', e => { if (calm.matches || opened || e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; if (!(e.deltaMode === 1 || Math.abs(e.deltaY) >= 60 && Math.abs(e.wheelDeltaY) % 120 === 0)) { goal = null; return; } e.preventDefault(); if (goal === null) { put = scrollY; then = performance.now(); } goal = clamp((goal === null ? scrollY : goal) + e.deltaY * (e.deltaMode === 1 ? 36 : 1), 0, root.scrollHeight - innerHeight); if (!glide) glide = requestAnimationFrame(slide); }, { passive: false });

/* ---------- свет ---------- */
const lamp = E('light').querySelectorAll('i'), rays = ([L, C, h]) => L > .8 ? [[.978, .003, h], [.94, .006, h], [.868, .01, h]] : [[L, C, h], [L * .6, C * .8, h], [L * .29, C * .4, h]], css = ([L, C, h]) => `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${h})`, shade = c => rays(c).map(css); let lit = -1, side = 0;
const hex = (L, C, h) => { h *= Math.PI / 180; const a = C * Math.cos(h), b = C * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => { v = clamp(v, 0, 1); return Math.round((v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055) * 255).toString(16).padStart(2, '0'); }).join(''); };
const roof = ([L, C, h]) => L > .8 ? [.957, .005, h] : [L * .7, C * .88, h]; let day = false, dusk = -1;
function light(i) {
  if (i === lit) return; lit = i; const tone = SEC[i].c, [a, b, c] = shade(tone), n = lamp[side ^= 1];
  n.style.setProperty('--a', a); n.style.setProperty('--b', b); n.style.setProperty('--c', c); n.classList.add('on'); lamp[side ^ 1].classList.remove('on'); day = tone[0] > .8; dusk = -1;
}
/* перед концом страницы свет гаснет вместе с прокруткой, как в зале перед показом: d от 0 (горит) до 1 (темно) */
function dim(d) {
  if (d === dusk) return; dusk = d; const from = SEC[lit].c, blend = (p, q) => [p[0] + (q[0] - p[0]) * d, p[1] + (q[1] - p[1]) * d * d + Math.sin(d * Math.PI) * .008, d > 0 ? q[2] : p[2]], now = blend(roof(from), roof(END)), A = rays(from), Z = rays(END), n = E('dusk');
  n.style.opacity = d > 0 ? 1 : 0; if (d > 0) ['--a', '--b', '--c'].forEach((v, i) => n.style.setProperty(v, css(blend(A[i], Z[i])))); root.classList.toggle('dusk', d > 0 && d < 1); root.classList.toggle('lite', day && d < .5);
  E('bar').style.setProperty('--t', css(now)); E('theme').content = hex(...now);   /* полоса браузера на телефоне того же цвета */
  E('end').classList.toggle('lit', d > .66); E('want').classList.toggle('in', d > .52);
}
/* ---------- где мы на странице ---------- */
let hero = null, heroLen = 1, was = 0, turn = 0, mark = -2, tops = [], whole = 0, here = null, wide = 0, high = 0;   /* whole: высота страницы, снятая вместе с tops */
function where() {
  const y = scrollY, vh = innerHeight, p = clamp(y / heroLen, 0, 1), end = tops.length ? tops[SEC.length] : 9e9; E('role').parentNode.style.opacity = clamp(1 - p * 3.2, 0, 1); if (hero) hero.scroll(p, y - was, clamp((y - end + vh * .52) / (vh * .9), 0, 1)); was = y; root.classList.toggle('named', p > .77 || !hero && y > vh * .5); root.classList.toggle('past', y > heroLen * .92); E('name').style.opacity = root.classList.contains('nogl') ? clamp(1 - p * 1.7, 0, 1) : ''; if (Math.abs(y - turn) > (y > turn ? 24 : 12)) { root.classList.toggle('down', y > turn && y > heroLen + 200); turn = y; }
  let i = 0; tops.forEach((q, k) => { if (k < SEC.length && q <= y + vh * .4) i = k; }); light(i); const k = clamp(((y + vh - end) / vh - .06) / .66, 0, 1), d = k * k * (3 - 2 * k); dim(d); const at = d > .5 || !tops.length || tops[0] > y + vh * .4 ? -1 : i; if (at !== mark) { mark = at; const n = E('nav'); [...n.children].forEach((b, k) => { if (k === at) { b.setAttribute('aria-current', 'true'); if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: b.offsetLeft - n.clientWidth / 2 + b.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' }); } else b.removeAttribute('aria-current'); }); }
  if (tops.length && innerWidth === wide) here = spot();   /* место помним заранее: при смене размера браузер сам сдвигает прокрутку раньше нас */
  kick();
}
E('brand').onclick = () => scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });

/* ---------- размеры: заголовки по ширине экрана ---------- */
/* все строки одного размера: самая длинная встаёт ровно по ширине */
function fit(h, W, high) { h.style.fontSize = '100px'; const w = Math.max(...[...h.children].map(s => s.firstChild.offsetWidth)); h.style.fontSize = Math.min(W / (w + 5.8) * 100, high) + 'px'; }
function layout() {
  secs.forEach(o => { o.s.style.contentVisibility = ''; });   /* меряем всё сразу, потом дальние разделы снова спят */
  const pad = parseFloat(getComputedStyle(secs[0].s).paddingLeft), W = root.clientWidth - pad * 2, tall = innerWidth < innerHeight * .85; secs.forEach(o => fit(o.h, W, innerHeight * (tall ? .24 : o.c.ru.length > 1 ? .33 : .42))); { const w = E('want'); w.classList.toggle('row', !tall); if (tall) fit(w, W * .84, innerHeight * .19); else { w.style.fontSize = '100px'; w.style.fontSize = Math.min(W * .78 / (w.offsetWidth + 5.8) * 100, innerHeight * (innerHeight < 521 ? .15 : .22)) + 'px'; } }
  const n = E('name'); n.style.fontSize = '100px'; n.style.fontSize = Math.min(innerWidth * (tall ? .8 : .66) / n.offsetWidth * 100, innerHeight * .3) + 'px'; heroLen = Math.max(1, E('hero').offsetHeight - n.parentNode.offsetHeight);
  scenes.forEach(s => s.layout()); tops = [...secs.map(o => o.s), E('end')].map(e => e.getBoundingClientRect().top + scrollY); whole = tops.at(-1) + E('end').offsetHeight; { const H = secs.map(o => { const c = getComputedStyle(o.s); return o.s.getBoundingClientRect().height - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); }); secs.forEach((o, i) => { if (!i) return; /* в первом разделе товары висят выше своего края, его не обрезаем */ o.s.style.containIntrinsicBlockSize = H[i].toFixed(2) + 'px'; o.s.style.contentVisibility = 'auto'; }); } if (hero) hero.size();
}

/* ---------- открытая серия ---------- */
const nextImg = new Image(), oneImg = new Image(); nextImg.alt = ''; E('next').prepend(nextImg); E('one').prepend(oneImg);
const view = E('view'), box = E('slides'), scroll = E('scroll'); let target = null, after = null, backTo = null, slideEls = [], from = null, stay = false, seenH = 0, seenTop = 0, hook = null;
const flow = (() => { const o = []; for (const c of SEC) for (const w of works) if (w.t === c.id || c.id === 'post' && w.t === 'feed') o.push(w); return o; })();
/* ровные ряды: высоты подобраны так, чтобы края рядов совпадали */
function rows(r, W, gap, want, max) {
  const n = r.length, best = [0], cut = [0]; for (let j = 1; j <= n; j++) { best[j] = Infinity; for (let i = Math.max(0, j - max), sum = r.slice(i, j).reduce((a, b) => a + b, 0); i < j; sum -= r[i], i++) { const h = (W - gap * (j - i - 1)) / sum, cost = best[i] + Math.log(h / want) ** 2 * (h > want ? 1.3 : 1); if (cost < best[j]) { best[j] = cost; cut[j] = i; } } }
  const out = []; for (let j = n; j > 0; j = cut[j]) out.unshift([cut[j], j]); return out.map(([a, b]) => { const h = (W - gap * (b - a - 1)) / r.slice(a, b).reduce((x, y) => x + y, 0); return { a, b, h: b - a > 2 ? h : Math.min(h, want * 1.45) }; });
}
function fill(w) {
  const [L, C, h] = w.c.split(' ').map(Number), c = shade([clamp(L + .13, .3, .48), Math.min(.12, C * 1.05), h]); view.style.setProperty('--a', c[0]); view.style.setProperty('--b', c[1]); view.style.setProperty('--c', c[2]); box.textContent = ''; box.className = w.k === 'join' ? 'join' : ''; slideEls = []; const all = w.long ? w.p : w.s;
  all.forEach((s, i) => { const e = el(w.long ? 'div' : 'button', w.long ? 'part' : ''); if (!w.long) { e.type = 'button'; e.style.background = s[3]; e.onclick = () => { if (innerWidth > 640) big(i, e); }; } const m = pic(s, 600, i > 5, true); if (w.long) m.srcset = `m/${s[0]}.webp 800w, i/${s[0]}.webp ${s[1]}w`; e.append(m); box.append(e); slideEls.push(e); });
  after = flow[(flow.indexOf(w) + 1) % flow.length]; const a = E('next'); a.href = '#' + after.id; nextImg.src = `s/${after.s[0][0]}.webp`; label(); links(); hook = null; seenH = 0; place();
}
function label() { const w = opened; if (!w) return; E('vt').textContent = w[lang]; E('kind').textContent = about(w, lang); E('nextT').textContent = after[lang]; slideEls.forEach((e, i) => { const s = t().slide(w[lang], i + 1, slideEls.length); if (w.long) e.firstChild.alt = s; else e.setAttribute('aria-label', s); }); }
/* какой слайд сейчас в середине экрана: после поворота телефона возвращаемся к нему же */
const aim = () => { if (!opened || !slideEls.length || !seenH) return null; if (hook && Math.abs(scroll.scrollTop - hook.y) < 3) return hook; const m = scroll.scrollTop + seenH / 2 - seenTop; if (scroll.scrollTop < 60) return null; let best = null, d = 1e9; slideEls.forEach((e, i) => { const a = parseFloat(e.style.top), h = parseFloat(e.style.height), k = m < a ? a - m : m > a + h ? m - a - h : 0; if (k < d) { d = k; best = { i, f: clamp((m - a) / h, 0, 1) }; } }); return best; };
const settle = k => { const a = scroll.getBoundingClientRect(); seenH = scroll.clientHeight; seenTop = box.getBoundingClientRect().top - a.top + scroll.scrollTop; if (k) { const e = slideEls[k.i]; scroll.scrollTop = parseFloat(e.style.top) + parseFloat(e.style.height) * k.f + seenTop - seenH / 2; hook = { ...k, y: scroll.scrollTop }; } };
function place() { const k = aim(); arrange(); if (opened) settle(k); }
function arrange() {
  const w = opened; if (!w) return; const sum = w.s.reduce((a, s) => a + s[1] / s[2], 0), solo = !w.long && innerWidth > 980 && (w.s.length === 1 ? sum < 1 : w.s.length === 2 && sum < 1.3); scroll.classList.toggle('solo', solo); box.style.width = ''; const W = box.clientWidth, ph = innerWidth <= 640, gap = w.k === 'join' ? 0 : ph ? 10 : clamp(innerWidth * .011, 10, 18); let y = 0; const set = (e, x, y, a, b) => { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = a + 'px'; e.style.height = b + 'px'; e.firstChild.sizes = Math.ceil(a) + 'px'; };
  if (solo) { /* один или два вертикальных макета: слева они целиком, справа название и кнопки */ const c = getComputedStyle(scroll), g = gap * (w.s.length - 1), h = Math.min(Math.max(440, scroll.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom)), ((scroll.clientWidth - parseFloat(c.paddingLeft) * 2) * (g ? .6 : .56) - g) / sum); let x = 0; w.s.forEach((s, i) => { const a = h * s[1] / s[2]; set(slideEls[i], x, 0, a, h); x += a + gap; }); box.style.width = x - gap + 'px'; box.style.height = h + 'px'; return; }
  if (w.long) { const a = Math.min(W, 820), x = (W - a) / 2; w.p.forEach((s, i) => { const h = a * s[2] / s[1]; set(slideEls[i], x, y, a, h + .6); y += h; }); box.style.height = y + 'px'; return; }
  const r = w.s.map(s => s[1] / s[2]), plan = ph ? r.map((k, i) => ({ a: i, b: i + 1, h: W / k })) : rows(r, W, gap, Math.max(420, (innerHeight - 68) * .8), 6);
  for (const { a, b, h: full } of plan) { const h = ph ? full : Math.min(full, Math.max(440, (innerHeight - 68) * 1.02)); let x = 0; for (let i = a; i < b; i++) { const q = h * r[i]; set(slideEls[i], x, y, q + (gap ? 0 : .5), h); x += q + gap; } y += h + (gap || 12); } box.style.height = y - (gap || 12) + 'px';
}
function change(fn, a, to) {   /* плитка сама становится первым слайдом */
  if (!document.startViewTransition || calm.matches || document.hidden) return fn(); if (a) a.style.viewTransitionName = 'work'; const v = document.startViewTransition(() => { if (a) a.style.viewTransitionName = ''; fn(); const e = to(); if (e) e.style.viewTransitionName = 'work'; });
  v.ready.catch(() => {}); v.updateCallbackDone.catch(() => {}); v.finished.catch(() => {}).then(() => { const e = to(); if (e) e.style.viewTransitionName = ''; });
}
const seen = e => { if (!e) return null; const b = e.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && b.width ? e : null; }, flat = a => !a ? null : a.querySelector(':scope > .pic') || (a.matches('.feed a, .wall a, .poster') ? a : a.matches('.ph') ? a.querySelector('.st') : a.matches('.deck') ? [...a.querySelectorAll('.pile > span')].sort((x, y) => (y.style.zIndex || 0) - (x.style.zIndex || 0))[0] : a.matches('.fold') ? a.querySelector('.pn') : null), home = id => E('sections').querySelector(`a[data-id="${id}"]`);
function route() {
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch {} const w = byId.get(id) || null, prev = target; if (w === prev) return; target = w; hide(); const src = from && w && from.id === w.id ? from : null; from = null;
  if (w) { const first = !prev, a = first && src && src.a; if (first) { backTo = a || home(w.id); stay = !!(src && src.ring); } change(() => { opened = w; view.hidden = false; document.body.classList.add('locked'); E('page').inert = true; if (hero) hero.stop(true); fill(w); const k = src && src.n ? w.s.findIndex(s => s[0] === src.n) : 0; scroll.scrollTop = k > 0 ? Math.max(0, slideEls[k].offsetTop + box.offsetTop - 90) : 0; E('vt').focus({ preventScroll: true }); }, a ? seen(flat(a)) : null, () => a && flat(a) && !w.long ? slideEls[Math.max(0, w.s.findIndex(s => s[0] === (src.n || w.s[0][0])))] : null); }
  else { const back = stay ? null : seen(backTo) ? backTo : home(prev.id), a = prev.long || stay ? null : seen(slideEls[0]); change(() => { opened = null; view.hidden = true; document.body.classList.remove('locked'); E('page').inert = false; links(); if (hero) hero.stop(false); if (back && !seen(back) && scrollY > heroLen) back.scrollIntoView({ block: 'center' }); if (back && (scrollY > heroLen || seen(back))) back.focus({ preventScroll: true }); tongue(); where(); kick(); }, a && flat(back) ? a : null, () => a && seen(back) ? flat(back) : null); }
  document.title = w ? `${w[lang]}. ${t().page}` : t().page; tongue();
}
let deep = 0; const open = (id, n) => { from = { id, n, ring: 1 }; deep = 1; location.hash = id; };   /* из спирали: после закрытия страница остаётся на месте */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; if (a.id === 'next') { e.preventDefault(); history.replaceState(history.state, '', a.href); route(); } else if (a.dataset.id) { from = { id: a.dataset.id, n: a.dataset.n, a }; deep = 1; } });
addEventListener('hashchange', route); addEventListener('popstate', route); const leave = () => { if (deep && location.hash) { deep = 0; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); route(); } }; E('back').onclick = leave;

/* ---------- слайд на весь экран ---------- */
const one = E('one'); let at = 0, swiped = false, sx = null; oneImg.draggable = false;
function big(i) { const n = opened.s.length; at = (i + n) % n; const s = opened.s[at]; oneImg.width = s[1]; oneImg.height = s[2]; oneImg.style.width = `min(100vw - 24px, (100dvh - 72px) * ${s[1] / s[2]})`; oneImg.src = `m/${s[0]}.webp`; const f = new Image(); f.src = `i/${s[0]}.webp`; f.decode().then(() => { if (opened && opened.s[at] === s) oneImg.src = f.src; }, () => {}); oneImg.alt = t().slide(opened[lang], at + 1, n); E('oneN').textContent = n > 1 ? t().at(at + 1, n) : ''; E('oneL').hidden = E('oneR').hidden = n < 2; one.setAttribute('aria-label', opened[lang]); if (one.hidden) { one.hidden = false; view.inert = true; E('oneX').focus(); } new Image().src = `i/${opened.s[(at + 1) % n][0]}.webp`; }
function hide() { if (one.hidden) return; one.hidden = true; view.inert = false; const e = slideEls[at]; if (e && opened) { e.scrollIntoView({ block: 'nearest' }); e.focus({ preventScroll: true }); } }
E('oneX').onclick = hide; E('oneL').onclick = () => big(at - 1); E('oneR').onclick = () => big(at + 1); one.addEventListener('click', e => { if (e.target === one && !swiped) hide(); swiped = false; });
one.addEventListener('pointerdown', e => { sx = e.target.closest('button') ? null : e.clientX; swiped = false; }); one.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) { swiped = true; big(at + (e.clientX < sx ? 1 : -1)); } sx = null; });
addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (!one.hidden) { if (e.key === 'Escape') hide(); else if (e.key === 'ArrowLeft') big(at - 1); else if (e.key === 'ArrowRight') big(at + 1); else return; e.preventDefault(); } else if (opened && e.key === 'Escape') leave(); });
addEventListener('keydown', e => { if (e.key !== 'Tab') return; const b = !one.hidden ? one : opened ? view : null; if (!b) return; const f = [...b.querySelectorAll('a[href],button')].filter(x => x.offsetParent), a = document.activeElement; if (e.shiftKey && (a === f[0] || !b.contains(a) || a === E('vt'))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } });

/* ---------- язык ---------- */
/* если язык стоит в адресе, он всегда совпадает с тем, что на экране */
function tongue() { const u = new URL(location); if (u.searchParams.has('lang') && u.searchParams.get('lang') !== lang) { u.searchParams.set('lang', lang); history.replaceState(history.state, '', u); } }
/* раздел в сообщении: у карточек и карусели одного товара название общее */
const inSec = w => { const s = SEC.find(s => s.id === (w.t === 'feed' ? 'post' : w.t)); return s ? s.nav[lang === 'ru' ? 0 : 1] : ''; };
function links() { const m = encodeURIComponent(t().msg(opened ? opened[lang] : '', opened && inSec(opened))); document.querySelectorAll('[data-to]').forEach(a => { a.href = a.dataset.to === 'tg' ? `https://t.me/nurdqulet?text=${m}` : `https://wa.me/77067461277?text=${m}`; if (a.classList.contains('big')) a.textContent = t()[a.dataset.to]; }); }
function speak() {
  root.lang = lang; said.forEach(f => f(lang)); document.title = opened ? `${opened[lang]}. ${t().page}` : t().page; E('name').textContent = E('brand').textContent = t().name; E('role').textContent = t().role; E('facts').textContent = t().facts; for (const b of [E('lang'), E('lang2')]) { b.textContent = t().other; b.lang = lang === 'ru' ? 'kk' : 'ru'; } E('nav').setAttribute('aria-label', t().nav); E('backText').textContent = t().back;
  mega(E('want'), t().end); E('askT').textContent = t().want; E('wantText').textContent = E('askP').textContent = t().text; E('nextL').textContent = t().next; E('oneL').ariaLabel = t().prev; E('oneR').ariaLabel = t().fwd; E('oneX').ariaLabel = t().close; label(); links();
}
E('lang').onclick = E('lang2').onclick = () => { lang = lang === 'ru' ? 'kk' : 'ru'; try { localStorage.setItem('lang', lang); } catch {} tongue(); const p = spot(); speak(); layout(); stand(p); place(); where(); };

/* ---------- запуск ---------- */
/* место на странице: раздел и доля внутри него. После новой раскладки, смены языка и обновления возвращаемся туда же */
const rest = i => Math.max(1, i < 0 ? heroLen : (tops[i + 1] || whole || root.scrollHeight) - tops[i]), spot = () => { const i = tops.findLastIndex(q => q <= scrollY + 5); return [i, (scrollY - (i < 0 ? 0 : tops[i])) / rest(i)]; }, stand = ([i, k]) => scrollTo({ top: (i < 0 ? 0 : tops[i]) + k * rest(i), behavior: 'instant' });
const resize = () => { if (innerWidth === wide && Math.abs(innerHeight - high) < (fine.matches ? 1 : 120)) return; wide = innerWidth; high = innerHeight; const p = here; layout(); if (p) stand(p); place(); where(); };
history.scrollRestoration = 'manual'; addEventListener('pagehide', () => { try { sessionStorage.setItem('place', JSON.stringify(spot())); } catch {} });
const come = (() => { try { return /reload|back_forward/.test(performance.getEntriesByType('navigation')[0].type) ? JSON.parse(sessionStorage.getItem('place')) : null; } catch { return null; } })();
speak(); resize(); if (come) stand(come); addEventListener('resize', resize); addEventListener('scroll', where, { passive: true });
const born = () => window.Hero({ canvas: E('gl'), title: E('name'), brand: E('brand'), ring, atlas: DATA.atlas, calm, onOpen: open, onBack: revive });
/* видеокарта сбрасывала холст: ставим новый на то же место */
function revive() {
  const old = E('gl'), pin = old.parentNode, c = old.cloneNode(), low = pin.parentNode === E('end'); c.className = ''; c.removeAttribute('style'); old.remove(); E('hero').firstElementChild.prepend(c); root.classList.remove('nogl'); hero = born(); if (!hero) { root.classList.add('nogl'); return; }
  if (low) hero.move(pin, E('last')); hero.ready.then(() => { hero.size(); where(); if (opened) hero.stop(true); });
}
document.fonts.load('700 100px Medeo', 'Нурдаулет').then(() => document.fonts.ready).catch(() => {}).then(() => { hero = born(); if (!hero) root.classList.add('nogl'); (hero ? hero.ready : Promise.resolve()).then(() => make.later.splice(0).forEach(f => f())); const p = come && Math.abs(spot()[1] - come[1]) < .02 ? come : spot(); layout(); stand(p); where(); if (opened && hero) hero.stop(true); });
if (location.hash) route();
})();
