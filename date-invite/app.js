import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { annotate } from 'rough-notation';
import { MODELS } from './objects.js';
import { createBackground } from './bg.js';

const $ = (s, r = document) => r.querySelector(s);
const params = new URLSearchParams(location.search);
// настройки конкретного сайта (имя, песня, скрытые варианты) — задаются в index.html через window.INVITE
const CFG = window.INVITE || {};
const FROM = (params.get('from') || '').trim().slice(0, 30);
const TO = (params.get('to') ?? CFG.to ?? 'Лейла').trim().slice(0, 30);
// куда отправлять ответ: Telegram-юзернейм (можно поменять параметром ?tg=)
const TG = (params.get('tg') ?? CFG.tg ?? 'slutslut').replace(/[^A-Za-z0-9_]/g, '').slice(0, 32);

/* ================= данные ================= */
const STEPS = [
  {
    id: 'place', label: 'Куда', icon: '📍', face: 'joy', bubble: 'Ура-а-а! 💗',
    title: 'Отлично! 🥰<br>Куда <em>пойдём</em>?', sub: 'Выбирай, я подстроюсь',
    options: [
      { e: '🎬', t: 'Кино', m: 'popcorn', say: 'Чур, последний ряд 😏' },
      { e: '🍸', t: 'Бар', m: 'cocktail', say: 'Коктейльчик? 🍹' },
      { e: '🎮', t: 'PlayStation', m: 'gamepad', say: 'Проигравший платит 😈' },
      { e: '🌳', t: 'Прогулка', m: 'tree', say: 'Закат и кофе с собой ☕' },
      { e: '🎳', t: 'Боулинг', m: 'bowling', say: 'Страйк — и ты моя 🎳' },
      { e: '🎤', t: 'Караоке', m: 'mic', say: 'Споём дуэтом? 🎶' },
    ],
  },
  {
    id: 'food', label: 'Едим', icon: '🍽️', face: 'think', bubble: 'Хмм… 🤔',
    title: 'А что ты <em>предпочтёшь</em> поесть?', sub: 'Самый важный вопрос вечера',
    options: [
      { e: '🍕', t: 'Пицца', m: 'pizza', say: 'Пепперони — классика 🍕' },
      { e: '🍔', t: 'Бургеры', m: 'burger', say: 'С двойным сыром! 🧀' },
      { e: '🥪', t: 'Клаб-сэндвич', m: 'club', say: 'Элегантно 😌' },
      { e: '🍣', t: 'Суши', m: 'sushi', say: 'Палочки наготове 🥢' },
      { e: '🍝', t: 'Паста', m: 'pasta', say: 'Как в кино про собачек 🍝' },
      { e: '🌯', t: 'Шаурма', m: 'shawarma', say: 'Честный выбор 😎' },
    ],
  },
  {
    id: 'dessert', label: 'Десерт', icon: '🍰', face: 'love', bubble: 'Сладкоежка? 😋',
    title: 'А на <em>десерт</em>?', sub: 'Без сладкого свидание не считается',
    options: [
      { e: '🍦', t: 'Мороженое', m: 'icecream', say: 'Три шарика! 🍦' },
      { e: '🍩', t: 'Пончики', m: 'donut', say: 'С посыпкой 🌈' },
      { e: '🍰', t: 'Чизкейк', m: 'cheesecake', say: 'Нью-Йорк, детка 🗽' },
      { e: '💗', t: 'Я и так сладкая', m: 'heart', say: 'Это точно, я покраснел 😳' },
    ],
  },
  {
    id: 'ride', label: 'Дорога', icon: '🚕', face: 'cool', bubble: 'Подготовил варианты 😎', list: true,
    title: 'Как <em>поедем</em>?', sub: 'Выбирай, как тебе комфортнее',
    options: [
      { e: '🚕', t: 'Такси', say: 'Вызову самое лучшее 🚕' },
      { e: '🚗', t: 'Заберёшь меня сам', say: 'Буду у подъезда 🚗' },
      { e: '🫶', t: 'Пешком за ручку', say: 'Самый романтичный 🫶' },
    ],
  },
  { id: 'when', label: 'Когда', icon: '🗓️', face: 'happy', bubble: 'Уже считаю часы ⏳', kind: 'when', title: 'Когда <em>встречаемся</em>?', sub: 'Выбери день и время' },
  { id: 'love', label: 'Жду', icon: '💘', face: 'think', bubble: 'Честно-честно? 👀', kind: 'slider', title: 'И последний вопрос… 😏<br>Насколько ты <em>ждёшь</em> нашу встречу?', sub: 'Тяни сердечко' },
];
// убрать варианты, скрытые настройкой сайта (например hide: ['Караоке', 'Боулинг'])
if (Array.isArray(CFG.hide)) STEPS.forEach((st) => { if (st.options) st.options = st.options.filter((o) => !CFG.hide.includes(o.t)); });
// даты от сегодняшнего дня до CFG.dateUntil (например '2026-12-31') — считаются в момент открытия
function datesUntil(until) {
  const end = new Date(`${until}T23:59:59`);
  const fmt = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });
  const out = [];
  for (let d = new Date(), i = 0; d <= end && i < 62; d.setDate(d.getDate() + 1), i++) {
    out.push(i === 0 ? `сегодня, ${d.getDate()} ${fmt.formatToParts(d).find((x) => x.type === 'month').value}` : fmt.format(d));
  }
  return out;
}
const UNTIL = typeof CFG.dateUntil === 'string' ? datesUntil(CFG.dateUntil) : [];
const DAYS = UNTIL.length ? UNTIL : Array.isArray(CFG.days) && CFG.days.length ? CFG.days : ['Пятница', 'Суббота'];
// каждый час с 22:00 до 16:00 (через ночь)
const TIMES = Array.isArray(CFG.times) && CFG.times.length ? CFG.times : [22, 23, ...Array.from({ length: 17 }, (_, h) => h)].map((h) => `${String(h).padStart(2, '0')}:00`);
// картинки с Pinterest (фан-арт Hello Kitty × Spider-Man), показываются прямо с pinimg.com
const PIN = {
  hang: 'https://i.pinimg.com/736x/db/72/6b/db726bbe2811d8a08449d27879b14d28.jpg',
  hug: 'https://i.pinimg.com/736x/cf/ed/96/cfed96806115d5c6e2770b746ca5304c.jpg',
  duo: 'https://i.pinimg.com/736x/f4/3a/fe/f43afe277baacf7ab546256530dba04e.jpg',
  stickers: 'https://i.pinimg.com/736x/51/85/bb/5185bb179382271508e7953d00d9f689.jpg',
};
const NO_LINES = ['Не-а 😏', 'Мимо!', 'Попробуй ещё 😜', 'Кнопка устала…', 'Ладно, жми 😈'];

const answers = {};
let stepIndex = -1;
let annotation = null;

/* ================= фон и 3D ================= */
const bg = createBackground($('#bg'));

const hero = $('#hero');
const modelBox = $('#modelBox');
// на телефоне рисуем в разрешении пониже — так 3D не мешает музыке и не тормозит
const renderer = new THREE.WebGLRenderer({ antialias: devicePixelRatio < 2, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 600 ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
modelBox.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight('#ffffff', '#ffb6c9', 2.4));
const key = new THREE.DirectionalLight('#ffffff', 2.4);
key.position.set(3, 6, 5);
scene.add(key);
const rim = new THREE.PointLight('#ff6fa0', 30, 20);
rim.position.set(-4, 2, -3);
scene.add(rim);
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(0, 2.2, 6.4);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableZoom = false;
controls.enablePan = false;
controls.enableDamping = true;
controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
controls.autoRotateSpeed = 3;
controls.target.set(0, 0, 0);

const cache = new Map();
function getModel(key) {
  if (!cache.has(key)) {
    const obj = MODELS[key]();
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const holder = new THREE.Group();
    obj.position.sub(center);
    holder.add(obj);
    holder.scale.setScalar(2.7 / Math.max(size.x, size.y, size.z));
    holder.userData.tick = obj.userData.tick;
    holder.userData.base = holder.scale.x;
    cache.set(key, holder);
  }
  return cache.get(key);
}

let current = null;
let popT = 1;
function showModel(key) {
  if (current) scene.remove(current);
  if (!key) { hero.classList.remove('has-model'); current = null; return; }
  current = getModel(key);
  current.rotation.set(0, 0, 0);
  scene.add(current);
  popT = 0;
  hero.classList.add('has-model');
}

function resizeHero() {
  const r = modelBox.getBoundingClientRect();
  const w = Math.max(1, r.width), h = Math.max(1, r.height);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resizeHero).observe(modelBox);

const clock = new THREE.Clock();
(function loop() {
  const t = clock.getElapsedTime();
  if (current) {
    popT = Math.min(1, popT + 0.045);
    const e = 1 - Math.pow(1 - popT, 3) * Math.cos(popT * 6); // упругое появление
    current.scale.setScalar(current.userData.base * Math.max(0.01, e));
    current.position.y = Math.sin(t * 2) * 0.06;
    current.userData.tick?.(t);
  }
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
})();

// 3D-превью для карточек: рендерим каждую модель в картинку
const thumbs = new Map();
function makeThumbs() {
  const tr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  tr.setPixelRatio(1);
  tr.setSize(300, 240);
  tr.outputColorSpace = THREE.SRGBColorSpace;
  tr.toneMapping = THREE.ACESFilmicToneMapping;
  const ts = new THREE.Scene();
  ts.add(new THREE.HemisphereLight('#ffffff', '#ffb6c9', 2.4));
  const k = new THREE.DirectionalLight('#ffffff', 2.4);
  k.position.set(3, 6, 5);
  ts.add(k);
  const tc = new THREE.PerspectiveCamera(34, 300 / 240, 0.1, 100);
  tc.position.set(0, 2.4, 6.2);
  tc.lookAt(0, 0, 0);
  const keys = new Set(STEPS.flatMap((s) => (s.options || []).map((o) => o.m).filter(Boolean)));
  keys.forEach((key) => {
    const m = getModel(key);
    m.scale.setScalar(m.userData.base);
    m.rotation.set(0, -0.5, 0);
    ts.add(m);
    tr.render(ts, tc);
    thumbs.set(key, tr.domElement.toDataURL('image/png'));
    ts.remove(m);
  });
  tr.dispose();
}
try { makeThumbs(); } catch (e) { console.warn('3D thumbs failed', e); }

/* ================= стикеры по бокам: Человек-паук и Hello Kitty ================= */
['spidey', 'kitty'].forEach((n) => {
  const w = document.createElement('div');
  w.className = `side ${n}`;
  w.setAttribute('aria-hidden', 'true');
  w.innerHTML = `<img src="assets/${n}-0.png" alt="" draggable="false">`;
  w.addEventListener('animationend', (e) => { if (e.animationName !== 'float') { w.classList.remove('jump', 'shake'); w.style.animationDelay = ''; } });
  $('#card').appendChild(w);
});
// на каждом экране — своя пара: assets/spidey-N.png + assets/kitty-N.png
const SIDE_COUNT = 7;
for (let k = 1; k < SIDE_COUNT; k++) ['spidey', 'kitty'].forEach((n) => { new Image().src = `assets/${n}-${k}.png`; });
let sideToken = 0;
function setSides(k) {
  const token = ++sideToken;
  ['spidey', 'kitty'].forEach((n, i) => {
    const img = $(`.side.${n} img`);
    const src = `assets/${n}-${k % SIDE_COUNT}.png`;
    if (img.getAttribute('src') === src) return;
    const pre = new Image();
    pre.src = src;
    (pre.decode ? pre.decode() : Promise.resolve()).catch(() => {}).then(() => {
      if (token !== sideToken) return;
      img.src = src;
      img.classList.remove('pop');
      void img.offsetWidth;
      img.style.animationDelay = i * 0.12 + 's';
      img.classList.add('pop');
    });
  });
}
function cheer(kind = 'jump', who = ['spidey', 'kitty']) {
  who.forEach((n, i) => {
    const s = $(`.side.${n}`);
    s.classList.remove('jump', 'shake');
    void s.offsetWidth;
    s.style.animationDelay = i * 0.08 + 's';
    s.classList.add(kind);
  });
}
// 3D-наклон стикеров за мышкой / наклоном телефона
const root = document.documentElement.style;
addEventListener('pointermove', (e) => {
  root.setProperty('--tx', (e.clientX / innerWidth - 0.5).toFixed(3));
  root.setProperty('--ty', (e.clientY / innerHeight - 0.5).toFixed(3));
});
addEventListener('deviceorientation', (e) => {
  if (e.gamma == null) return;
  root.setProperty('--tx', Math.max(-0.5, Math.min(0.5, e.gamma / 60)).toFixed(3));
  root.setProperty('--ty', Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60)).toFixed(3));
});

/* ================= персонаж ================= */
const mascot = $('#mascot');
(function buildFluff() {
  const g = $('#fluff');
  const ns = 'http://www.w3.org/2000/svg';
  const add = (cx, cy, r) => {
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r);
    c.setAttribute('fill', 'url(#mb)');
    g.appendChild(c);
  };
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    add(100 + Math.cos(a) * 54, 116 + Math.sin(a) * 50, 15);
  }
  add(100, 116, 58);
})();
function face(f) { mascot.setAttribute('class', `mascot face-${f}`); }
let bubbleTimer;
function say(text, ms = 2600) {
  const b = $('#bubble');
  b.textContent = text;
  b.classList.add('show');
  clearTimeout(bubbleTimer);
  if (ms) bubbleTimer = setTimeout(() => b.classList.remove('show'), ms);
}

/* ================= утилиты ================= */
function confetti(n = 40, set = ['💖', '💗', '💕', '✨', '🌸', '💘']) {
  const box = $('#confetti');
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'bit';
    s.textContent = set[i % set.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.fontSize = 16 + Math.random() * 22 + 'px';
    s.style.setProperty('--dx', (Math.random() - 0.5) * 200 + 'px');
    s.style.setProperty('--rot', (Math.random() - 0.5) * 720 + 'deg');
    s.style.animationDuration = 2.2 + Math.random() * 2 + 's';
    s.style.animationDelay = Math.random() * 0.5 + 's';
    box.appendChild(s);
    setTimeout(() => s.remove(), 5000);
  }
}
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}
function dots() {
  const ol = $('#dots');
  ol.innerHTML = '';
  if (stepIndex < 0) return;
  STEPS.forEach((_, i) => {
    const li = document.createElement('li');
    if (i < stepIndex) li.className = 'done';
    if (i === stepIndex) li.className = 'now';
    ol.appendChild(li);
  });
}
function clearAnno() { annotation?.remove(); annotation = null; }
function mark(el) {
  clearAnno();
  try {
    annotation = annotate(el, { type: 'circle', color: '#ff4d6d', strokeWidth: 2, padding: 6, animationDuration: 500 });
    annotation.show();
  } catch { /* необязательно */ }
}

/* ================= экран 0: вопрос ================= */
const content = $('#content');
let noTries = 0;

function renderAsk() {
  document.querySelectorAll('body > #noBtn').forEach((b) => b.remove());
  stepIndex = -1;
  setSides(0);
  dots();
  showModel(null);
  face('happy');
  content.innerHTML = `
    <div class="step">
      <p class="name" id="toName"></p>
      <h1>ты пойдёшь со мной на <em>свидание</em>?</h1>
      <p class="sub" id="askSub"></p>
      <div class="yesno">
        <button class="btn" id="yesBtn">Да 💗</button>
        <button class="btn btn-ghost" id="noBtn">Нет 😢</button>
      </div>
    </div>`;
  $('#toName').textContent = TO ? `${TO},` : 'Привет! 💌';
  $('#askSub').textContent = FROM ? `${FROM} очень ждёт твой ответ…` : 'я очень жду твой ответ… 🥺';
  setTimeout(() => say('Ну пожалуйста 🥺', 3000), 900);

  const yes = $('#yesBtn');
  const no = $('#noBtn');
  yes.style.transform = `scale(${Math.min(1 + noTries * 0.12, 1.7)})`;
  yes.addEventListener('click', () => {
    startMusic();
    no.remove();
    cheer('jump');
    face('joy');
    confetti(60);
    bg.burst();
    say('УРА-А-А! 💖', 1500);
    setTimeout(() => renderStep(0), 900);
  });

  const escape = (ev) => {
    if (noTries >= NO_LINES.length - 1) return; // устала убегать — можно нажать
    ev.preventDefault();
    noTries++;
    const r = no.getBoundingClientRect();
    const pad = 16;
    const x = pad + Math.random() * (innerWidth - r.width - pad * 2);
    const y = pad + Math.random() * (innerHeight - r.height - pad * 2);
    if (no.parentElement !== document.body) document.body.appendChild(no); // fixed относительно экрана, поверх всего
    no.classList.add('runaway');
    no.style.left = x + 'px';
    no.style.top = y + 'px';
    no.textContent = NO_LINES[noTries - 1];
    yes.style.transform = `scale(${Math.min(1 + noTries * 0.12, 1.7)})`;
    cheer('shake', [noTries % 2 ? 'kitty' : 'spidey']);
    face(noTries % 2 ? 'cool' : 'kiss');
    say(['Не получишь :)', 'Хе-хе 😏', 'Слишком медленно!', 'Даже не думай 🙃'][noTries % 4], 1400);
  };
  no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') escape(e); });
  no.addEventListener('pointerdown', escape);
  no.addEventListener('click', (e) => {
    if (noTries < NO_LINES.length - 1) { escape(e); return; }
    openHell();
  });
}

function openHell() {
  const hell = $('#hell');
  const fl = $('.flames', hell);
  fl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const f = document.createElement('i');
    f.style.left = Math.random() * 100 + '%';
    f.style.animationDelay = Math.random() * 1.6 + 's';
    f.style.animationDuration = 1.2 + Math.random() * 1.2 + 's';
    f.style.transform = `scale(${0.6 + Math.random()})`;
    fl.appendChild(f);
  }
  hell.hidden = false;
  $('#rethink').focus();
}
$('#rethink').addEventListener('click', () => {
  $('#hell').hidden = true;
  noTries = 2;
  renderAsk();
  face('kiss');
  say('Вот так-то лучше 😘', 2000);
});

/* ================= шаги ================= */
function renderStep(i) {
  stepIndex = i;
  const s = STEPS[i];
  setSides(i + 1);
  dots();
  clearAnno();
  face(s.face);
  say(s.bubble);
  const backBtn = '<button class="back" id="back">← назад</button>';

  if (s.kind === 'when') return renderWhen(s, backBtn);
  if (s.kind === 'slider') return renderSlider(s, backBtn);

  const prev = answers[s.id];
  showModel(prev?.m || null);
  content.innerHTML = `
    <div class="step">
      <h2>${s.title}</h2>
      <p class="sub">${s.sub}</p>
      <div class="options ${s.list ? 'list' : ''}" role="radiogroup"></div>
      <div style="margin-top:16px"><button class="btn btn-wide" id="next" ${prev || s.auto ? '' : 'disabled'}>Дальше ➜</button></div>
      ${backBtn}
    </div>`;
  const box = $('.options', content);
  s.options.forEach((o) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.setAttribute('role', 'radio');
    const img = o.m && thumbs.get(o.m);
    b.innerHTML = s.list
      ? `<span class="e">${o.e}</span><span class="t"></span>`
      : `${img ? `<img alt="" src="${img}">` : `<span class="ph">${o.e}</span>`}<span class="t"></span>`;
    $('.t', b).textContent = s.list ? o.t : `${o.e} ${o.t}`;
    const select = () => {
      box.querySelectorAll('.opt').forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-checked', 'false'); });
      b.classList.add('sel');
      b.setAttribute('aria-checked', 'true');
      answers[s.id] = o;
      showModel(o.m || null);
      cheer('jump', [Math.random() < 0.5 ? 'spidey' : 'kitty']);
      say(o.say);
      face(['joy', 'love', 'cool', 'kiss'][Math.floor(Math.random() * 4)]);
      mark($('.t', b));
      $('#next').disabled = false;
    };
    b.addEventListener('click', select);
    box.appendChild(b);
    if (prev?.t === o.t) { b.classList.add('sel'); setTimeout(() => mark($('.t', b)), 300); }
  });
  if (s.auto && !prev) answers[s.id] = s.options[0];
  $('#next').textContent = s.auto ? s.options[0].t : 'Дальше ➜';
  if (s.auto) $('.options', content).remove();
  $('#next').addEventListener('click', () => {
    if (s.auto) say(s.options[0].say, 1200);
    next();
  });
  $('#back').addEventListener('click', back);
}

function renderWhen(s, backBtn) {
  showModel('clock');
  const prev = answers.when || {};
  content.innerHTML = `
    <div class="step">
      <h2>${s.title}</h2>
      <p class="sub">${s.sub}</p>
      <p class="label">День</p><div class="chips" id="days"></div>
      <p class="label">Время</p>${CFG.timeFree ? `<div class="time-pick" id="timePick">
        <div class="wheels"><div class="wheel" data-max="24"></div><b>:</b><div class="wheel" data-max="60"></div></div>
        <div class="time-type"><span>или впиши:</span><input inputmode="numeric" maxlength="2" aria-label="Часы" /><b>:</b><input inputmode="numeric" maxlength="2" aria-label="Минуты" /></div>
      </div>` : '<div class="chips" id="times"></div>'}
      <button class="btn btn-wide" id="next" disabled>Дальше ➜</button>
      ${backBtn}
    </div>`;
  const pick = { ...prev };
  if (DAYS.length === 1) pick.day = DAYS[0]; // единственный день выбран сразу
  const fill = (id, list, keyName) => {
    const box = $(id, content);
    list.forEach((v) => {
      const c = document.createElement('button');
      c.className = 'chip' + (pick[keyName] === v ? ' sel' : '');
      c.textContent = v;
      c.addEventListener('click', () => {
        box.querySelectorAll('.chip').forEach((x) => x.classList.remove('sel'));
        c.classList.add('sel');
        pick[keyName] = v;
        cheer('jump', [keyName === 'day' ? 'spidey' : 'kitty']);
        say(keyName === 'day' ? `${v} — отлично!` : `${v} — идеально ✨`, 1500);
        $('#next').disabled = !(pick.day && pick.time);
      });
      box.appendChild(c);
    });
  };
  fill('#days', DAYS, 'day');
  if (CFG.timeFree) {
    // время выбирает она сама: крутит барабаны или впечатывает цифры — одно подстраивается под другое
    const ROW = 44;
    const pad = (n) => String(n).padStart(2, '0');
    const wheels = [...content.querySelectorAll('#timePick .wheel')];
    const inputs = [...content.querySelectorAll('#timePick .time-type input')];
    const val = (pick.time || '22:00').split(':').map(Number);
    const commit = (quiet) => {
      pick.time = `${pad(val[0])}:${pad(val[1])}`;
      if (!quiet) { cheer('jump', ['kitty']); say(`${pick.time} — идеально ✨`, 1200); }
      $('#next').disabled = !(pick.day && pick.time);
    };
    wheels.forEach((w, k) => {
      const max = +w.dataset.max;
      w.innerHTML = Array.from({ length: max }, (_, n) => `<div class="cell">${pad(n)}</div>`).join('');
      const mark = () => w.querySelectorAll('.cell').forEach((c, n) => c.classList.toggle('on', n === val[k]));
      if (val[k] > 0) { w.dataset.silent = '1'; w.scrollTop = val[k] * ROW; }
      inputs[k].value = pad(val[k]);
      mark();
      let t = 0;
      w.addEventListener('scroll', () => {
        const n = Math.max(0, Math.min(max - 1, Math.round(w.scrollTop / ROW)));
        if (n !== val[k]) { val[k] = n; inputs[k].value = pad(n); mark(); }
        clearTimeout(t);
        t = setTimeout(() => { const quiet = w.dataset.silent === '1'; w.dataset.silent = ''; commit(quiet); }, 160);
      });
      w.addEventListener('click', (e) => {
        const i = [...w.children].indexOf(e.target.closest('.cell'));
        if (i >= 0) w.scrollTo({ top: i * ROW, behavior: 'smooth' });
      });
      const typed = () => {
        const n = parseInt(inputs[k].value, 10);
        if (Number.isNaN(n)) return;
        val[k] = Math.max(0, Math.min(max - 1, n));
        mark();
        w.dataset.silent = '1';
        w.scrollTo({ top: val[k] * ROW, behavior: 'smooth' });
        commit();
      };
      inputs[k].addEventListener('input', () => {
        inputs[k].value = inputs[k].value.replace(/\D/g, '').slice(0, 2);
        if (inputs[k].value.length === 2) { typed(); if (k === 0) inputs[1].focus(); }
      });
      // при нажатии поле очищается — можно сразу печатать, прежнее значение видно серым
      const clear = () => { inputs[k].placeholder = pad(val[k]); inputs[k].value = ''; };
      inputs[k].addEventListener('focus', clear);
      inputs[k].addEventListener('click', clear);
      inputs[k].addEventListener('blur', () => { if (inputs[k].value) typed(); inputs[k].value = pad(val[k]); });
    });
    commit(true);
  } else fill('#times', TIMES, 'time');
  $('#next').disabled = !(pick.day && pick.time);
  $('#next').addEventListener('click', () => { answers.when = { ...pick, t: `${pick.day}, ${pick.time}` }; next(); });
  $('#back').addEventListener('click', back);
}

function renderSlider(s, backBtn) {
  showModel('heart');
  content.innerHTML = `
    <div class="step">
      <h2>${s.title}</h2>
      <div class="pct" id="pct">0%</div>
      <input class="range" id="range" type="range" min="0" max="100" value="0" aria-label="Насколько ждёшь встречу" />
      <div class="range-note" id="note">${s.sub} 👉</div>
      <button class="btn btn-wide" id="next" disabled>Подписано! 💌</button>
      ${backBtn}
    </div>`;
  const range = $('#range');
  let fired = false;
  const upd = () => {
    const v = +range.value;
    $('#pct').textContent = v + '%';
    range.style.setProperty('--v', v + '%');
    const [txt, f] =
      v === 0 ? ['Тяни сердечко 👉', 'think'] :
      v < 25 ? ['Хм… это обидно 🥲', 'shock'] :
      v < 50 ? ['Уже теплее 🙂', 'happy'] :
      v < 80 ? ['Ооо, интересно 😏', 'cool'] :
      v < 100 ? ['Почти любовь 🥰', 'love'] : ['Всё, это любовь! 💘', 'joy'];
    $('#note').textContent = txt;
    face(f);
    $('#next').disabled = v === 0;
    if (v === 100 && !fired) { fired = true; cheer('jump'); confetti(40); bg.burst(); say('Я тоже!!! 💘', 2000); }
    if (v < 100) fired = false;
  };
  range.addEventListener('input', upd);
  $('#next').addEventListener('click', () => { answers.love = { t: range.value + '%' }; next(); });
  $('#back').addEventListener('click', back);
}

function next() {
  if (stepIndex < STEPS.length - 1) renderStep(stepIndex + 1);
  else renderFinal();
}
function back() {
  if (stepIndex <= 0) renderAsk();
  else renderStep(stepIndex - 1);
}

/* ================= финал ================= */
function planLines() {
  return STEPS.map((s) => {
    const a = answers[s.id];
    if (!a) return null;
    const val = a.v || (a.e && s.id !== 'when' && s.id !== 'love' ? `${a.e} ${a.t}` : a.t);
    return { icon: s.icon, label: s.label, val };
  }).filter(Boolean);
}

function shareText() {
  const head = FROM ? `${FROM}, да! Я иду на свидание 💖` : 'Да! Я иду на свидание 💖';
  return [head, '', '✨ План утверждён:', ...planLines().map((l) => `${l.icon} ${l.label}: ${l.val}`)].join('\n');
}

function drawTicket(svg, lines) {
  const W = 520, rowH = 38, H = 120 + lines.length * rowH;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = '';
  const rc = rough.svg(svg);
  const ink = '#2b1335';
  svg.appendChild(rc.rectangle(8, 8, W - 16, H - 16, { roughness: 1.4, stroke: ink, strokeWidth: 2.2, fill: '#fff8fb', fillStyle: 'solid' }));
  svg.appendChild(rc.rectangle(W - 128, 8, 120, H - 16, { roughness: 1.2, stroke: ink, strokeWidth: 1.5, fill: '#ffc2d6', fillStyle: 'hachure', hachureGap: 9, hachureAngle: -40 }));
  svg.appendChild(rc.line(W - 128, 20, W - 128, H - 20, { strokeLineDash: [7, 7], stroke: ink, strokeWidth: 1.6 }));
  [[W - 128, 8], [W - 128, H - 8]].forEach(([x, y]) => svg.appendChild(rc.circle(x, y, 26, { fill: '#170619', fillStyle: 'solid', stroke: ink })));
  svg.appendChild(rc.path('M452 84 c-14-12 -18-24 -9-29 c6-3 10 1 11 5 c1-4 5-8 11-5 c9 5 5 17 -13 29z', { fill: '#ff4d6d', fillStyle: 'solid', stroke: ink, strokeWidth: 1.6, roughness: 1 }));
  const text = (x, y, str, size, extra = {}) => {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('font-size', size);
    Object.entries(extra).forEach(([k, v]) => t.setAttribute(k, v));
    t.textContent = str;
    svg.appendChild(t);
    return t;
  };
  text(30, 54, '★ План утверждён ★', 36, { 'font-weight': 700 });
  svg.appendChild(rc.line(30, 66, 330, 68, { stroke: '#ff4d6d', strokeWidth: 2, roughness: 2 }));
  lines.forEach((l, i) => {
    const t = text(30, 104 + i * rowH, `${l.icon} ${l.label}: ${l.val}`, 27);
    const max = W - 128 - 30 - 14;
    const w = t.getComputedTextLength?.() || 0;
    if (w > max) t.setAttribute('font-size', Math.floor(27 * max / w));
  });
  text(W - 68, H / 2 + 30, 'НА ДВОИХ', 30, { 'text-anchor': 'middle', transform: `rotate(-90 ${W - 68} ${H / 2 + 30})`, 'font-weight': 700 });
}

function renderFinal() {
  stepIndex = STEPS.length;
  document.body.dataset.mode = 'night';
  bg.setMode('night');
  bg.setLabels(['Да! 💖', ...planLines().slice(0, 4).map((l) => l.val), 'Жду не дождусь']);
  confetti(70, ['💖', '✨', '💘', '🌹', '💕']);
  $('.final-wrap')?.remove();
  const wrap = document.createElement('section');
  wrap.className = 'final-wrap';
  wrap.innerHTML = `
    <div class="final">
      <p class="scroll-hint">листай вниз ↓</p>
      <h1>Юхууу! 💖</h1>
      <p class="sub">Жду не дождусь! Дата и время за мной ✨</p>
      <svg class="ticket" id="ticket" role="img" aria-label="План свидания"></svg>
      <div class="polaroids" tabindex="0" aria-label="Галерея, листай вбок">
        <figure class="polaroid pin tall"><img src="${PIN.hang}" alt="Человек-паук на паутинке целует Hello Kitty" /><figcaption>чмок 💋</figcaption></figure>
        <figure class="polaroid pin"><img src="${PIN.hug}" alt="Hello Kitty и Человек-паук обнимаются" /><figcaption>обнимашки 🫂</figcaption></figure>
        <figure class="polaroid pin"><img src="${PIN.duo}" alt="Человек-паук и Hello Kitty стоят рядом" /><figcaption>это мы 🕷️🎀</figcaption></figure>
        <figure class="polaroid pin tall"><img src="${PIN.stickers}" alt="Стикеры Hello Kitty и Человек-паук" /><figcaption>стикеры для тебя 💌</figcaption></figure>
      </div>
      <p class="swipe">← листай картинки →</p>
      <div class="share">
        <a class="btn" id="tg" target="_blank" rel="noopener">Отправить ответ в Telegram ✈️</a>
        <button class="btn btn-ghost" id="copy">Скопировать</button>
        <button class="btn btn-ghost" id="again">↺ Пройти заново</button>
      </div>
    </div>`;
  $('.wrap').after(wrap);
  drawTicket($('#ticket'), planLines());
  const txt = shareText();
  $('#tg').href = TG
    ? `https://t.me/${TG}?text=${encodeURIComponent(txt)}`
    : `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(txt)}`;
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(txt); toast('Скопировано 💌'); } catch { toast('Не удалось скопировать'); }
  });
  $('#again').addEventListener('click', () => {
    wrap.remove();
    document.body.dataset.mode = 'pink';
    bg.setMode('pink');
    Object.keys(answers).forEach((k) => delete answers[k]);
    noTries = 0;
    renderAsk();
    scrollTo({ top: 0 });
  });
  scrollTo({ top: 0, behavior: 'smooth' });
}

/* ================= музыка (официальный плеер YouTube, видео всегда видно) ================= */
const SONG = { id: '_zwH08PxxJY', title: 'Гуф — Ice Baby', sub: 'наша песня 💗', ...CFG.song };
const ICON = {
  play: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="6" y="5" width="4.2" height="14" rx="1.4" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4" fill="currentColor"/></svg>',
  on: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  off: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
};
let player = null;
let ytReady = false;
let wantPlay = false;
let tapTimer = 0;
const musicBox = document.createElement('div');
musicBox.id = 'music';
musicBox.className = 'music pre';
musicBox.innerHTML = `
  <div class="music-video"><div id="ytp"></div></div>
  <div class="music-info">
    <b>${SONG.title}</b>
    <span>${SONG.sub}</span>
    <i class="eq" aria-hidden="true"><s></s><s></s><s></s><s></s><s></s></i>
  </div>
  <button type="button" class="music-btn" id="musicPlay" aria-label="Играть">${ICON.play}</button>
  <button type="button" class="music-btn ghost" id="musicMute" aria-label="Выключить звук">${ICON.on}</button>`;
document.body.appendChild(musicBox);
const playBtn = $('#musicPlay', musicBox);
const muteBtn = $('#musicMute', musicBox);
const musicSub = $('.music-info span', musicBox);
const setPlaying = (on) => {
  musicBox.classList.toggle('playing', on);
  playBtn.innerHTML = on ? ICON.pause : ICON.play;
  playBtn.setAttribute('aria-label', on ? 'Пауза' : 'Играть');
};
// телефон не дал включить звук сам — просим нажать на видео (это касание всегда работает)
const setNeedsTap = (on) => {
  musicBox.classList.toggle('needs-tap', on);
  musicSub.textContent = on ? 'нажми на видео ▶, чтобы включить' : SONG.sub;
};
const checkStarted = (ms) => {
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => {
    const st = player?.getPlayerState?.();
    if (st !== 1 && st !== 3) setNeedsTap(true);
  }, ms);
};
playBtn.addEventListener('click', () => {
  if (!player?.getPlayerState) return;
  if (player.getPlayerState() === 1) return player.pauseVideo();
  player.playVideo();
  checkStarted(1200);
});
muteBtn.addEventListener('click', () => {
  if (!player?.isMuted) return;
  const m = player.isMuted();
  m ? player.unMute() : player.mute();
  muteBtn.innerHTML = m ? ICON.on : ICON.off;
  muteBtn.setAttribute('aria-label', m ? 'Выключить звук' : 'Включить звук');
});
// ни одно видео не играет на сайте — без перехода на YouTube, просто сообщаем
function musicFallback() {
  clearTimeout(tapTimer);
  musicBox.classList.remove('needs-tap', 'playing');
  musicBox.classList.add('failed');
  musicBox.querySelector('.music-video')?.remove();
  playBtn.remove(); muteBtn.remove();
  musicSub.textContent = 'песня не загрузилась 😢';
}
// запасные видео той же песни: если владелец запретил показывать видео на сайтах, пробуем следующее
const SONG_IDS = [SONG.id, ...(Array.isArray(SONG.alts) ? SONG.alts : [])];
let songIdx = 0;
// Проверка до «Да»: плеер тихо (без звука) пробует видео по очереди и останавливается на том,
// которое реально играет на сайте. Тогда «Да» включает уже рабочее видео — сразу и со звуком.
let probing = false;
let probeTimer = 0;
function probeCurrent() {
  probing = true;
  clearTimeout(probeTimer);
  probeTimer = setTimeout(() => endProbe(), 6000); // телефон не дал даже беззвучно — оставляем как есть
  try { player.mute(); player.playVideo(); } catch {}
}
function endProbe() {
  if (!probing) return;
  probing = false;
  clearTimeout(probeTimer);
  try { player.pauseVideo(); player.seekTo(0, true); player.unMute(); } catch {}
  if (wantPlay) { try { player.playVideo(); } catch {} checkStarted(1500); }
}
function nextSong() {
  if (++songIdx >= SONG_IDS.length) { probing = false; clearTimeout(probeTimer); return musicFallback(); }
  const id = SONG_IDS[songIdx];
  if (probing) { player.loadVideoById(id); clearTimeout(probeTimer); probeTimer = setTimeout(() => endProbe(), 6000); }
  else if (wantPlay) { player.loadVideoById(id); checkStarted(2500); }
  else player.cueVideoById(id);
}
// плеер грузится заранее, пока она читает первый экран, — тогда «Да» сразу включает песню
function preloadMusic() {
  const make = () => {
    player = new YT.Player('ytp', {
      videoId: SONG.id,
      host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 0, playsinline: 1, rel: 0, modestbranding: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3 },
      events: {
        onReady: (e) => {
          ytReady = true;
          e.target.setVolume(70);
          if (wantPlay) { e.target.playVideo(); checkStarted(2000); }
          else probeCurrent();
        },
        onStateChange: (e) => {
          if (probing) { if (e.data === 1) endProbe(); return; }
          setPlaying(e.data === 1);
          if (e.data === 1 || e.data === 3) { clearTimeout(tapTimer); setNeedsTap(false); }
        },
        onError: nextSong,
      },
    });
  };
  if (window.YT?.Player) return make();
  window.onYouTubeIframeAPIReady = make;
  const sc = document.createElement('script');
  sc.src = 'https://www.youtube.com/iframe_api';
  sc.onerror = musicFallback;
  document.head.appendChild(sc);
}
// вызывается прямо в обработчике нажатия «Да»
function startMusic() {
  musicBox.classList.remove('pre');
  document.body.classList.add('has-music');
  if (wantPlay && player?.getPlayerState?.() === 1) return;
  wantPlay = true;
  if (probing) {
    // проверка ещё идёт — включаем текущее видео прямо сейчас, пока действует нажатие
    probing = false;
    clearTimeout(probeTimer);
    try { player.unMute(); player.playVideo(); } catch {}
  } else if (ytReady) { try { player.playVideo(); } catch {} }
  checkStarted(ytReady ? 1500 : 4000);
}
preloadMusic();

/* ================= конструктор ссылки ================= */
$('#makerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const u = new URL(location.href.split('?')[0]);
  ['from', 'to'].forEach((k) => { const v = String(fd.get(k) || '').trim(); if (v || k === 'to') u.searchParams.set(k, v); });
  u.searchParams.set('tg', ''); // чужие приглашения — не в мой чат
  const link = u.toString();
  $('#makerOut').textContent = link;
  try { await navigator.clipboard.writeText(link); toast('Ссылка скопирована — отправляй! 💌'); } catch { toast('Скопируй ссылку ниже'); }
});

/* ================= старт ================= */
renderAsk();
