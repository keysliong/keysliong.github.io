import { SEED, CATEGORIES, STATUSES } from './seed.js';
import { firebaseConfig, OWNER_UID } from './config.js';
import { icon, GLYPHS } from './icons.js';

const V = '12.6.0';
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const modal = $('#modal');

// ---------- состояние ----------
const state = {
  remote: new Map(),      // проекты из базы (перекрывают стартовые)
  likes: new Map(),       // id -> число лайков
  myLikes: new Set(),
  user: null,
  profile: {},           // users/{uid}: имя и аватарка
  fb: null,               // { db, auth, fs, au }
  filter: { cat: 'all', status: 'all', q: '' },
  shotCache: new Map(),
};
const isOwner = () => !!state.user && !!OWNER_UID && state.user.uid === OWNER_UID;

function projects({ withHidden = false } = {}) {
  const map = new Map(SEED.map(p => [p.id, { ...p, seed: true }]));
  for (const [id, r] of state.remote) map.set(id, { ...(map.get(id) || {}), ...r, id });
  let list = [...map.values()].filter(p => !p.deleted);
  if (!withHidden) list = list.filter(p => !p.hidden);
  return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
}
const getProject = id => projects({ withHidden: isOwner() }).find(p => p.id === id);

// ---------- утилиты ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => {
  u = String(u || '').trim();
  if (/^(https?:|mailto:)/i.test(u) || /^(img\/|data:image\/)/.test(u)) return u;
  return '';
};
const validColor = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#d0bcff';
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2800);
}
function inline(s) {
  return s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
      const url = safeUrl(u.replace(/&amp;/g, '&'));
      return url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${t}</a>` : t;
    });
}
function md(src) {
  const lines = esc(src || '').split(/\r?\n/);
  let out = '', list = false, para = [];
  const flush = () => { if (para.length) { out += `<p>${inline(para.join(' '))}</p>`; para = []; } };
  const close = () => { if (list) { out += '</ul>'; list = false; } };
  for (const raw of lines) {
    const l = raw.trim();
    let m;
    if (!l) { flush(); close(); continue; }
    if ((m = l.match(/^(#{1,3})\s+(.*)$/))) { flush(); close(); const lv = Math.min(3, m[1].length + 1); out += `<h${lv}>${inline(m[2])}</h${lv}>`; continue; }
    if ((m = l.match(/^[-*•]\s+(.*)$/))) { flush(); if (!list) { out += '<ul>'; list = true; } out += `<li>${inline(m[1])}</li>`; continue; }
    close(); para.push(l);
  }
  flush(); close();
  return out;
}
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };

// Иконка всегда в форме печеньки. «fill» — картинка заполняет форму целиком,
// «contain» — вписана внутрь на цветном фоне (для пиксель-арта и иконок с прозрачным фоном).
const fitCls = p => safeUrl(p.icon) ? (p.iconFit === 'contain' ? ' pixel' : ' fill') : ' g';
function iconHtml(p, cls = 'app-icon cookie') {
  const src = safeUrl(p.icon);
  const inner = src ? `<img src="${esc(src)}" alt="">` : icon(GLYPHS[p.glyph] ? p.glyph : 'sparkle', 'glyph');
  return `<div class="${cls}${fitCls(p)}">${inner}</div>`;
}
const statusHtml = s => STATUSES[s] ? `<span class="status ${s}" title="${esc(STATUSES[s].hint)}">${STATUSES[s].label}</span>` : '';

// скриншоты, загруженные с сайта, лежат в коллекции shots и подставляются по ссылке «shot:<id>»
async function resolveShot(ref) {
  if (!String(ref).startsWith('shot:')) return safeUrl(ref);
  const id = ref.slice(5);
  if (state.shotCache.has(id)) return state.shotCache.get(id);
  const fb = await firebase();
  if (!fb) return '';
  const p = fb.fs.getDoc(fb.fs.doc(fb.db, 'shots', id)).then(s => s.exists() ? s.data().data : '').catch(() => '');
  state.shotCache.set(id, p);
  return p;
}
function hydrateShots(root = document) {
  root.querySelectorAll('img[data-shot]').forEach(async img => {
    const src = await resolveShot(img.dataset.shot);
    if (src) img.src = src;
    img.removeAttribute('data-shot');
  });
}
const shotImg = (ref, attrs = '') => String(ref).startsWith('shot:')
  ? `<img data-shot="${esc(ref)}" alt="" ${attrs}>`
  : `<img src="${esc(safeUrl(ref))}" alt="" ${attrs}>`;

// ---------- Firebase ----------
let fbPromise;
function firebase() {
  if (!fbPromise) fbPromise = (async () => {
    try {
      const base = `https://www.gstatic.com/firebasejs/${V}/`;
      const [{ initializeApp }, fs, au] = await Promise.all([
        import(base + 'firebase-app.js'), import(base + 'firebase-firestore.js'), import(base + 'firebase-auth.js'),
      ]);
      const fapp = initializeApp(firebaseConfig);
      const db = fs.getFirestore(fapp);
      const auth = au.getAuth(fapp);
      auth.languageCode = 'ru';
      return { db, auth, fs, au };
    } catch (e) {
      console.warn('Firebase недоступен', e);
      return null;
    }
  })();
  return fbPromise;
}

async function startData() {
  const fb = await firebase();
  if (!fb) return;
  state.fb = fb;
  const { fs, db, au, auth } = fb;
  fs.onSnapshot(fs.collection(db, 'projects'), snap => {
    state.remote = new Map(snap.docs.map(d => [d.id, d.data()]));
    render();
    loadLikes();
  }, e => console.warn('projects', e));
  au.onAuthStateChanged(auth, async user => {
    state.user = user;
    state.myLikes.clear();
    state.profile = {};
    renderAccount();
    if (user) await loadProfile();
    if (user) await loadMyLikes();
    render();
  });
}

async function loadLikes() {
  const { fs, db } = state.fb || {};
  if (!fs) return;
  await Promise.all(projects({ withHidden: true }).map(async p => {
    try {
      const c = await fs.getCountFromServer(fs.collection(db, 'projects', p.id, 'likes'));
      state.likes.set(p.id, c.data().count);
    } catch { /* нет доступа или сети */ }
  }));
  document.querySelectorAll('[data-likes]').forEach(el => { el.textContent = state.likes.get(el.dataset.likes) ?? 0; });
}
async function loadMyLikes() {
  const { fs, db } = state.fb;
  await Promise.all(projects().map(async p => {
    try {
      const s = await fs.getDoc(fs.doc(db, 'projects', p.id, 'likes', state.user.uid));
      if (s.exists()) state.myLikes.add(p.id);
    } catch { }
  }));
}
async function toggleLike(id) {
  if (!state.user) return openAuth('login', 'Войдите, чтобы ставить лайки');
  if (!state.user.emailVerified) return toast('Сначала подтвердите почту — письмо уже у вас в ящике');
  const { fs, db } = state.fb;
  const ref = fs.doc(db, 'projects', id, 'likes', state.user.uid);
  const on = state.myLikes.has(id);
  // если проект только в стартовом списке — создаём его в базе, чтобы лайкам было куда лечь
  try {
    if (on) { await fs.deleteDoc(ref); state.myLikes.delete(id); state.likes.set(id, Math.max(0, (state.likes.get(id) || 1) - 1)); }
    else { await fs.setDoc(ref, { at: fs.serverTimestamp() }); state.myLikes.add(id); state.likes.set(id, (state.likes.get(id) || 0) + 1); }
    render();
  } catch (e) { toast('Не получилось: ' + e.code); }
}

// ---------- шапка ----------
function renderTheme() {
  const t = document.documentElement.dataset.theme;
  $('#themeBtn').innerHTML = icon(t === 'dark' ? 'sun' : 'moon');
}
$('#themeBtn').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  localStorage.setItem('theme', t);
  renderTheme();
};
$('#addBtn').innerHTML = `${icon('plus')} Проект`;
$('#addBtn').onclick = () => openEditor();

// полоска «подтвердите почту» под шапкой
function renderVerify() {
  let bar = $('#verifyBar');
  const need = state.user && !state.user.emailVerified;
  if (!need) { bar?.remove(); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'verifyBar'; bar.className = 'verify-bar'; $('.top').after(bar); }
  bar.innerHTML = `${icon('mail')}<span>Подтвердите почту <b>${esc(state.user.email)}</b>: мы отправили на неё письмо со ссылкой.</span>
    <button class="btn small tonal" data-v="check">${icon('check')} Я подтвердил</button>
    <button class="btn small outline" data-v="send">${icon('refresh')} Отправить ещё раз</button>`;
  bar.onclick = async e => {
    const v = e.target.closest('[data-v]')?.dataset.v;
    if (v === 'send') {
      try { await state.fb.au.sendEmailVerification(state.user, linkSettings('verify')); toast('Письмо отправлено ещё раз'); }
      catch (x) { toast(authError(x.code)); }
    }
    if (v === 'check') {
      if (await refreshVerified()) toast('Почта подтверждена, спасибо!');
      else toast('Пока не подтверждена. Проверьте папку «Спам»');
    }
  };
}
async function refreshVerified() {
  if (!state.user) return false;
  await state.user.reload();
  if (state.user.emailVerified) {
    await state.user.getIdToken(true);
    state.user = state.fb.auth.currentUser;
    renderAccount(); render();
    return true;
  }
  return false;
}
window.addEventListener('focus', () => { if (state.user && !state.user.emailVerified) refreshVerified().catch(() => {}); });

function renderAccount() {
  renderVerify();
  const box = $('#account');
  $('#addBtn').hidden = !isOwner();
  if (!state.user) {
    box.innerHTML = `<button class="btn small" id="loginBtn">Войти</button>`;
    $('#loginBtn').onclick = () => openAuth('login');
    return;
  }
  const name = state.user.displayName || state.user.email || 'Аккаунт';
  box.innerHTML = `<button class="avatar cookie" id="avatarBtn" title="${esc(name)}" aria-label="Меню аккаунта">${avatarInner()}</button>`;
  $('#avatarBtn').onclick = e => { e.stopPropagation(); toggleMenu(); };
}
function toggleMenu() {
  const old = $('.menu');
  if (old) return old.remove();
  const name = state.user.displayName || 'Без имени';
  const m = document.createElement('div');
  m.className = 'menu';
  m.innerHTML = `
    <div class="who"><div class="who-row"><span class="avatar cookie small">${avatarInner()}</span><div><b>${esc(name)}</b><small>${esc(state.user.email || '')}</small>${state.user.emailVerified ? '' : '<br><span class="status alpha">почта не подтверждена</span>'}${isOwner() ? '<br><span class="status release">владелец</span>' : ''}</div></div></div>
    ${isOwner() ? `<button data-a="add">${icon('plus')} Новый проект</button>` : ''}
    <button data-a="profile">${icon('user')} Профиль и аватарка</button>
    <button data-a="out">${icon('logout')} Выйти</button>`;
  document.body.append(m);
  m.onclick = async e => {
    const a = e.target.closest('button')?.dataset.a;
    m.remove();
    if (a === 'add') openEditor();
    if (a === 'out') { await state.fb.au.signOut(state.fb.auth); toast('Вы вышли'); }
    if (a === 'profile') openProfile();
  };
}
document.addEventListener('click', e => { if (!e.target.closest('.menu')) $('.menu')?.remove(); });

// ---------- профиль: имя и аватарка ----------
function avatarInner() {
  const src = state.profile.avatar;
  if (src && /^data:image\//.test(src)) return `<img src="${esc(src)}" alt="">`;
  const name = state.user?.displayName || state.user?.email || '?';
  return esc(name.trim()[0]?.toUpperCase() || '?');
}
async function loadProfile() {
  const { fs, db } = state.fb;
  try {
    const snap = await fs.getDoc(fs.doc(db, 'users', state.user.uid));
    state.profile = snap.exists() ? snap.data() : {};
  } catch { state.profile = {}; }
  renderAccount();
}
// квадратная картинка из центра фото, сжатая в WebP
function squareAvatar(file, size = 256) {
  return new Promise((res, rej) => {
    if (!file?.type.startsWith('image/')) return rej(new Error('Это не картинка'));
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(img.src);
      let q = 0.86, url = c.toDataURL('image/webp', q);
      while (url.length > 150_000 && q > 0.4) { q -= 0.1; url = c.toDataURL('image/webp', q); }
      res(url);
    };
    img.onerror = () => rej(new Error('Не удалось открыть картинку'));
    img.src = URL.createObjectURL(file);
  });
}
function openProfile() {
  let avatar = state.profile.avatar || '';
  modal.className = '';
  modal.innerHTML = `
    <form class="m-wrap" id="prof" novalidate>
      <div class="m-head"><h2>Профиль</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button></div>
      <div class="m-body">
        <div class="prof-top">
          <label class="prof-ava cookie" title="Загрузить фото">
            <span id="profPrev"></span>
            <span class="prof-edit">${icon('image')}</span>
            <input type="file" accept="image/*" id="avaFile" hidden>
          </label>
          <div class="prof-actions">
            <label class="btn tonal small">${icon('image')} Загрузить фото<input type="file" accept="image/*" id="avaFile2" hidden></label>
            <button type="button" class="btn outline small" id="avaDel">${icon('trash')} Убрать</button>
            <small style="color:var(--muted)">Подойдёт любая картинка — обрежем по центру до квадрата. Можно перетащить файл на аватарку.</small>
          </div>
        </div>
        <label class="field"><span>Имя</span><input name="nick" maxlength="60" autocomplete="nickname" value="${esc(state.user.displayName || '')}" required></label>
        <div class="error" id="profErr" role="alert"></div>
        <div class="m-foot">
          <button type="button" class="btn outline" data-close>Отмена</button>
          <button class="btn" type="submit">${icon('check')} Сохранить</button>
        </div>
      </div>
    </form>`;
  const f = $('#prof'), err = $('#profErr');
  const draw = () => {
    $('#profPrev').innerHTML = avatar ? `<img src="${esc(avatar)}" alt="">` : `<b>${esc((f.nick.value || state.user.email || '?')[0].toUpperCase())}</b>`;
    $('#avaDel').hidden = !avatar;
  };
  const take = async file => {
    err.textContent = '';
    try { avatar = await squareAvatar(file); draw(); } catch (x) { err.textContent = x.message; }
  };
  $('#avaFile').onchange = e => take(e.target.files[0]);
  $('#avaFile2').onchange = e => take(e.target.files[0]);
  const drop = $('.prof-ava');
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('drag'); };
  drop.ondragleave = () => drop.classList.remove('drag');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('drag'); take(e.dataTransfer.files[0]); };
  $('#avaDel').onclick = () => { avatar = ''; draw(); };
  f.nick.oninput = () => { if (!avatar) draw(); };
  modal.querySelectorAll('[data-close]').forEach(b => b.onclick = () => modal.close());
  f.onsubmit = async e => {
    e.preventDefault();
    const name = f.nick.value.trim().slice(0, 60);
    if (!name) { err.textContent = 'Введите имя'; return; }
    const btn = f.querySelector('[type=submit]'); btn.disabled = true;
    const { fs, db, au } = state.fb;
    try {
      if (name !== state.user.displayName) await au.updateProfile(state.user, { displayName: name });
      const data = { name, avatar, updatedAt: fs.serverTimestamp() };
      await fs.setDoc(fs.doc(db, 'users', state.user.uid), data);
      state.profile = { name, avatar };
      renderAccount();
      modal.close(); toast('Профиль сохранён');
    } catch (x) { err.textContent = 'Не удалось сохранить: ' + (x.code || x.message); btn.disabled = false; }
  };
  draw();
  modal.showModal();
}


// ---------- главная ----------
function renderHome() {
  const all = projects({ withHidden: isOwner() });
  const f = state.filter;
  const q = f.q.trim().toLowerCase();
  const list = all.filter(p =>
    (f.cat === 'all' || p.category === f.cat) &&
    (f.status === 'all' || p.status === f.status) &&
    (!q || [p.title, p.tagline, ...(p.tags || []), ...(p.platforms || [])].join(' ').toLowerCase().includes(q)));
  const cats = Object.entries(CATEGORIES).filter(([k]) => all.some(p => p.category === k));
  const sts = Object.entries(STATUSES).filter(([k]) => all.some(p => p.status === k));
  const icons = all.filter(p => p.icon).slice(0, 4);
  const pos = [
    { s: 58, x: 4, y: 8, c: '#d0bcff' }, { s: 40, x: 56, y: 2, c: '#ffb3cf' },
    { s: 42, x: 52, y: 52, c: '#a6e3ff' }, { s: 34, x: 10, y: 64, c: '#ffd8a8' },
  ];

  app.innerHTML = `
    <section class="hero">
      <div>
        <h1>Делаю <span class="grad">красивые</span> приложения и моды</h1>
        <p>Привет! Я keysliong. Здесь собраны мои проекты: приложения в стиле Material You, утилиты для Windows и моды для Minecraft. Жми на любой — там скриншоты, описание и ссылки на скачивание.</p>
        <div class="hero-stats">
          <div class="stat"><b>${all.filter(p => !p.hidden).length}</b><span>${plural(all.length, 'проект', 'проекта', 'проектов')}</span></div>
          <div class="stat"><b>${all.filter(p => p.status === 'release' && !p.hidden).length}</b><span>в релизе</span></div>
          <div class="stat"><b>${new Set(all.flatMap(p => p.platforms || [])).size}</b><span>платформ</span></div>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        ${icons.map((p, i) => `<a class="orb cookie${fitCls(p)}" href="#/p/${esc(p.id)}" tabindex="-1" style="width:${pos[i].s}%;height:${pos[i].s}%;left:${pos[i].x}%;top:${pos[i].y}%;background:${validColor(p.accent || pos[i].c)};animation-duration:${30 + i * 9}s"><img src="${esc(safeUrl(p.icon))}" alt="" style="animation-duration:${30 + i * 9}s"></a>`).join('')}
      </div>
    </section>

    <div class="toolbar">
      <div class="chips" role="group" aria-label="Категория">
        <button class="chip ${f.cat === 'all' ? 'on' : ''}" data-cat="all">Все</button>
        ${cats.map(([k, v]) => `<button class="chip ${f.cat === k ? 'on' : ''}" data-cat="${k}">${v}</button>`).join('')}
      </div>
      <label class="search">${icon('search')}<input id="q" type="search" placeholder="Поиск по проектам и тегам" value="${esc(f.q)}"></label>
    </div>
    <div class="chips" role="group" aria-label="Стадия" style="margin:-8px 0 26px">
      <button class="chip ${f.status === 'all' ? 'on' : ''}" data-st="all">Любая стадия</button>
      ${sts.map(([k, v]) => `<button class="chip ${f.status === k ? 'on' : ''}" data-st="${k}">${v.label}</button>`).join('')}
    </div>

    ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<p class="empty">${icon('search', 'ic big')}<br>Ничего не нашлось</p>`}
  `;
  app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { f.cat = b.dataset.cat; renderHome(); });
  app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { f.status = b.dataset.st; renderHome(); });
  const qi = $('#q');
  qi.oninput = () => { f.q = qi.value; const pos = qi.selectionStart; renderHome(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  hydrateShots(app);
}

function card(p, i) {
  const cover = p.shots?.[0];
  const accent = validColor(p.accent);
  const coverHtml = cover
    ? shotImg(cover, 'class="shot" loading="lazy"')
    : (safeUrl(p.icon) ? `<div class="big-icon cookie${fitCls(p)}"><img src="${esc(safeUrl(p.icon))}" alt=""></div>` : `<div class="big-icon cookie g">${icon(GLYPHS[p.glyph] ? p.glyph : 'sparkle', 'glyph')}</div>`);
  return `
    <a class="card" href="#/p/${esc(p.id)}" style="--accent:${accent};animation-delay:${Math.min(i, 8) * 60}ms">
      <div class="card-cover">${coverHtml}${statusHtml(p.status)}${p.hidden ? '<span class="hidden-badge">скрыт</span>' : ''}</div>
      <div class="card-body">
        <div class="card-head">${iconHtml(p)}<div><h3>${esc(p.title)}</h3><small style="color:var(--muted)">${esc(CATEGORIES[p.category] || '')}${p.version ? ' · v' + esc(p.version) : ''}</small></div></div>
        <p>${esc(p.tagline)}</p>
        <div class="card-foot">
          <div class="tags">${(p.tags || []).slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <span class="likes" title="Лайки">${icon('heart', state.myLikes.has(p.id) ? 'ic heart on' : 'ic heart')} <span data-likes="${esc(p.id)}">${state.likes.get(p.id) ?? 0}</span></span>
        </div>
      </div>
    </a>`;
}


// ---------- скачивание ----------
// downloads: [{ label, os: windows|mac|android|linux|minecraft|file, url, size(байт), note }]
const OS_NAMES = { windows: 'Windows', mac: 'macOS', android: 'Android', linux: 'Linux', minecraft: 'Minecraft', file: 'Файл' };
const OS_ICON = { windows: 'windows', mac: 'apple', android: 'android', linux: 'download', minecraft: 'cube', file: 'file' };
function myOS() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|Mac/i.test(ua)) return 'mac';
  if (/Linux/i.test(ua)) return 'linux';
  return 'windows';
}
const fmtSize = b => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + ' МБ' : Math.max(1, Math.round(b / 1024)) + ' КБ';
const fileName = url => decodeURIComponent(String(url).split('?')[0].split('/').pop() || '');
function bestDownload(list) {
  const os = myOS();
  return list.find(d => d.os === os && !d.alt) || list.find(d => d.os === os) || list.find(d => !d.alt) || list[0];
}
function downloadsHtml(list) {
  if (!list.length) return '';
  const best = bestDownload(list);
  return `<section class="dl" id="download">
    <h2>${icon('download')} Скачать</h2>
    <div class="dl-grid">${list.map(d => `
      <a class="dl-item ${d === best ? 'best' : ''}" href="${esc(safeUrl(d.url))}" download data-dl>
        <span class="dl-os">${icon(OS_ICON[d.os] || 'file')}</span>
        <span class="dl-text"><b>${esc(d.label || OS_NAMES[d.os] || 'Скачать')}</b>
          <small title="${esc(fileName(d.url))}">${esc([OS_NAMES[d.os], d.note, fmtSize(d.size)].filter(Boolean).join(' · '))}</small></span>
        <span class="dl-go">${icon('download')}</span>
        ${d === best ? '<span class="dl-badge">для вас</span>' : ''}
      </a>`).join('')}</div>
    <p class="dl-hint">Файлы скачиваются прямо отсюда. Windows может предупредить о неизвестном издателе — нажмите «Подробнее» → «Выполнить в любом случае».</p>
  </section>`;
}

// ---------- страница проекта ----------
function renderProject(id) {
  const p = getProject(id);
  if (!p) {
    app.innerHTML = state.fb ? `<a class="back" href="#/">${icon('back')} Все проекты</a><p class="empty">Проект не найден</p>` : `<div class="skeleton" style="margin-top:40px"></div>`;
    return;
  }
  document.title = `${p.title} — keysliong`;
  const accent = validColor(p.accent);
  const links = (p.links || []).filter(l => safeUrl(l.url));
  const primary = links.find(l => l.primary) || null;
  const shots = p.shots || [];
  const dls = (p.downloads || []).filter(d => safeUrl(d.url));
  const best = dls.length ? bestDownload(dls) : null;
  const liked = state.myLikes.has(p.id);

  app.innerHTML = `
    <div style="--accent:${accent}">
      <a class="back" href="#/">${icon('back')} Все проекты</a>
      <section class="p-hero">
        ${iconHtml(p, 'p-icon cookie')}
        <div>
          <div class="p-meta">${statusHtml(p.status)}${p.version ? `<span class="tag">v${esc(p.version)}</span>` : ''}<span class="tag">${esc(CATEGORIES[p.category] || '')}</span>${p.hidden ? '<span class="tag">скрыт от всех</span>' : ''}</div>
          <h1>${esc(p.title)}</h1>
          <p class="tagline">${esc(p.tagline)}</p>
          <div class="p-actions">
            ${best ? `<a class="btn" href="${esc(safeUrl(best.url))}" download data-dl>${icon('download')} Скачать${best.os && OS_NAMES[best.os] && best.os !== 'file' ? ' для ' + OS_NAMES[best.os] : ''}${best.size ? ` <small class="btn-size">${fmtSize(best.size)}</small>` : ''}</a>${dls.length > 1 ? `<a class="btn outline" href="#download" id="allDl">Все версии</a>` : ''}`
              : primary ? `<a class="btn" href="${esc(safeUrl(primary.url))}" target="_blank" rel="noopener">${icon('download')} ${esc(primary.label)}</a>` : ''}
            <button class="btn ${liked ? 'like-btn on' : 'tonal like-btn'}" id="likeBtn">${icon('heart', liked ? 'ic heart on' : 'ic heart')} <span data-likes="${esc(p.id)}">${state.likes.get(p.id) ?? 0}</span></button>
            <button class="btn outline" id="shareBtn">${icon('share')} Поделиться</button>
            ${isOwner() ? `<button class="btn outline" id="editBtn">${icon('edit')} Изменить</button>` : ''}
          </div>
        </div>
      </section>

      ${shots.length ? `<div class="gallery ${shots.length === 1 ? 'single' : ''}">${shots.map((s, i) => `<button data-i="${i}" aria-label="Открыть скриншот ${i + 1}">${shotImg(s, 'loading="lazy"')}</button>`).join('')}</div>` : ''}

      <div class="p-body">
        <div class="p-main">${downloadsHtml(dls)}<article class="prose">${md(p.description) || '<p>Описание скоро появится.</p>'}</article></div>
        <aside class="side">
          ${links.length ? `<div class="side-card"><h4>Ссылки</h4><div class="links-list">${links.map(l => `<a class="btn ${l === primary ? '' : 'outline'} small" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener"><span>${esc(l.label)}</span>${icon('external')}</a>`).join('')}</div></div>` : ''}
          ${p.platforms?.length ? `<div class="side-card"><h4>Платформы</h4><div class="tags">${p.platforms.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>` : ''}
          ${p.tags?.length ? `<div class="side-card"><h4>Теги</h4><div class="tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>` : ''}
          <div class="side-card"><h4>Стадия</h4>${statusHtml(p.status)}<p style="margin:8px 0 0;color:var(--muted);font-size:14px">${esc(STATUSES[p.status]?.hint || '')}</p></div>
        </aside>
      </div>
    </div>`;

  $('#likeBtn').onclick = () => toggleLike(p.id);
  const all = $('#allDl');
  if (all) all.onclick = e => { e.preventDefault(); $('#download').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  app.querySelectorAll('[data-dl]').forEach(a => a.addEventListener('click', () => toast('Загрузка началась')));
  $('#shareBtn').onclick = async () => {
    const url = location.href;
    if (navigator.share) { try { await navigator.share({ title: p.title, text: p.tagline, url }); return; } catch { } }
    await navigator.clipboard.writeText(url); toast('Ссылка скопирована');
  };
  if ($('#editBtn')) $('#editBtn').onclick = () => openEditor(p);
  app.querySelectorAll('.gallery button').forEach(b => b.onclick = () => openLightbox(shots, +b.dataset.i));
  hydrateShots(app);
}

// ---------- лайтбокс ----------
function openLightbox(list, i) {
  const lb = $('#lightbox');
  const show = async () => {
    lb.innerHTML = `
      <img alt="Скриншот ${i + 1}">
      <button class="icon-btn lb-close" aria-label="Закрыть">${icon('close')}</button>
      ${list.length > 1 ? `<button class="icon-btn lb-prev" aria-label="Назад">${icon('left')}</button><button class="icon-btn lb-next" aria-label="Вперёд">${icon('right')}</button><span class="lb-count">${i + 1} / ${list.length}</span>` : ''}`;
    lb.querySelector('img').src = await resolveShot(list[i]);
  };
  const close = () => { lb.hidden = true; document.removeEventListener('keydown', key); };
  const go = d => { i = (i + d + list.length) % list.length; show(); };
  const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
  lb.onclick = e => {
    if (e.target.closest('.lb-prev')) return go(-1);
    if (e.target.closest('.lb-next')) return go(1);
    if (e.target.tagName !== 'IMG') close();
  };
  document.addEventListener('keydown', key);
  lb.hidden = false;
  show();
}

// ---------- вход и регистрация ----------
// Куда вернуть человека после ссылки из письма (страница Firebase покажет кнопку «Продолжить»)
const SITE_URL = 'https://keysliong.github.io/';
// Письмо ведёт на нашу страницу keysliong-projects.web.app/auth (красивый сброс пароля и подтверждение почты)
const AUTH_PAGE = 'https://keysliong-projects.web.app/auth';
const linkSettings = from => ({ url: `${AUTH_PAGE}?then=${from}`, handleCodeInApp: true });

const passField = (name, label, auto, hint = '') => `
  <label class="field"><span>${label}</span>
    <span class="pass-wrap"><input name="${name}" type="password" minlength="6" autocomplete="${auto}" required>
    <button type="button" class="pass-eye" data-eye aria-label="Показать пароль">${icon('eye')}</button></span>
    ${hint ? `<small>${hint}</small>` : ''}</label>`;

function sentScreen(title, html, extra = '') {
  modal.className = '';
  modal.innerHTML = `<div class="m-body sent" style="padding:32px 26px">
    ${icon('mail')}
    <h2 style="margin:0;font-family:var(--display);font-size:22px">${title}</h2>
    <p style="margin:0;color:var(--muted)">${html}</p>
    ${extra}
    <button class="btn" data-close>Понятно</button></div>`;
  modal.querySelector('[data-close]').onclick = () => modal.close();
  if (!modal.open) modal.showModal();
}

async function openAuth(mode = 'login', note = '', opts = {}) {
  const fb = await firebase();
  if (!fb) return toast('Нет связи с сервером аккаунтов');
  const { au, auth } = fb;
  let email = opts.email || '';
  modal.className = '';
  const titles = { login: 'Аккаунт', register: 'Аккаунт', reset: 'Сброс пароля', newpass: 'Новый пароль' };
  const submits = { login: 'Войти', register: 'Создать аккаунт', reset: 'Отправить письмо', newpass: 'Сохранить пароль' };
  const draw = () => {
    modal.innerHTML = `
      <form class="m-wrap" novalidate>
        <div class="m-head"><h2>${titles[mode]}</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button></div>
        <div class="m-body">
          ${note ? `<p style="margin:0;color:var(--muted)">${esc(note)}</p>` : ''}
          ${mode === 'login' || mode === 'register' ? `<div class="tabs"><button type="button" data-m="login" class="${mode === 'login' ? 'on' : ''}">Вход</button><button type="button" data-m="register" class="${mode === 'register' ? 'on' : ''}">Регистрация</button></div>` : ''}
          ${mode === 'reset' ? `<p style="margin:0;color:var(--muted)">Введите почту аккаунта — пришлём ссылку, по которой можно задать новый пароль.</p>` : ''}
          ${mode === 'register' ? `<label class="field"><span>Имя</span><input name="nick" maxlength="60" autocomplete="nickname" required></label>` : ''}
          ${mode === 'newpass'
            ? `<p style="margin:0;color:var(--muted)">Аккаунт: <b>${esc(email)}</b></p>`
            : `<label class="field"><span>Почта</span><input name="email" type="email" autocomplete="email" required value="${esc(email)}"></label>`}
          ${mode === 'login' ? passField('pass', 'Пароль', 'current-password') : ''}
          ${mode === 'register' || mode === 'newpass' ? passField('pass', mode === 'newpass' ? 'Новый пароль' : 'Пароль', 'new-password', 'Не меньше 6 символов') + passField('pass2', 'Повторите пароль', 'new-password') : ''}
          <div class="error" id="authErr" role="alert"></div>
          <div class="m-foot">
            ${mode === 'login' ? `<button type="button" class="btn outline small" data-m="reset">Забыли пароль?</button>` : ''}
            ${mode === 'reset' ? `<button type="button" class="btn outline small" data-m="login">${icon('back')} Назад</button>` : ''}
            <button class="btn" type="submit">${submits[mode]}</button>
          </div>
        </div>
      </form>`;
    const form = modal.querySelector('form');
    const err = $('#authErr');
    modal.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { email = form.email?.value.trim() || email; mode = b.dataset.m; note = ''; draw(); });
    modal.querySelector('[data-close]').onclick = () => modal.close();
    modal.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => {
      const inp = b.previousElementSibling, show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.innerHTML = icon(show ? 'eyeOff' : 'eye');
      b.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
    });
    [...form.querySelectorAll('input')].find(i => !i.value)?.focus();

    form.onsubmit = async e => {
      e.preventDefault();
      err.textContent = '';
      const v = n => (form[n]?.value || '').trim();
      if (form.email) email = v('email');
      // проверки до запроса к серверу
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return void (err.textContent = 'Проверьте почту — похоже, в ней ошибка');
      if (mode === 'register' && !v('nick')) return void (err.textContent = 'Введите имя');
      if (form.pass && form.pass.value.length < 6) return void (err.textContent = 'Пароль должен быть не короче 6 символов');
      if (form.pass2 && form.pass.value !== form.pass2.value) return void (err.textContent = 'Пароли не совпадают');
      const btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      try {
        if (mode === 'login') {
          await au.signInWithEmailAndPassword(auth, email, form.pass.value);
          modal.close(); toast('С возвращением!');
        }
        if (mode === 'register') {
          const c = await au.createUserWithEmailAndPassword(auth, email, form.pass.value);
          await au.updateProfile(c.user, { displayName: v('nick') });
          await au.sendEmailVerification(c.user, linkSettings('verify'));
          state.user = c.user;
          renderAccount();
          sentScreen('Проверьте почту', `Мы отправили письмо на <b>${esc(email)}</b>. Нажмите в нём на ссылку, чтобы подтвердить аккаунт. Если письма нет — загляните в «Спам».`);
        }
        if (mode === 'reset') {
          await au.sendPasswordResetEmail(auth, email, linkSettings('reset'));
          sentScreen('Письмо отправлено', `Если аккаунт с почтой <b>${esc(email)}</b> есть, в нём будет ссылка для нового пароля. Ссылка действует 1 час. Не пришло — проверьте «Спам».`);
        }
        if (mode === 'newpass') {
          await au.confirmPasswordReset(auth, opts.code, form.pass.value);
          await au.signInWithEmailAndPassword(auth, email, form.pass.value).catch(() => {});
          modal.close(); toast('Пароль изменён, вы вошли');
        }
      } catch (x) {
        err.textContent = authError(x.code);
        btn.disabled = false;
      }
    };
  };
  draw();
  if (!modal.open) modal.showModal();
}

// Ссылки из писем: ?mode=…&oobCode=… (если письма ведут прямо на сайт) или ?from=… (возврат со страницы Firebase)
async function handleEmailLinks() {
  const q = new URLSearchParams(location.search);
  const mode = q.get('mode'), code = q.get('oobCode'), from = q.get('from');
  if (!mode && !from) return;
  history.replaceState(null, '', location.pathname + location.hash);
  const fb = await firebase();
  if (!fb) return;
  const { au, auth } = fb;
  try {
    if (mode === 'resetPassword' && code) {
      const email = await au.verifyPasswordResetCode(auth, code);
      return openAuth('newpass', '', { email, code });
    }
    if (mode === 'verifyEmail' && code) {
      await au.applyActionCode(auth, code);
      await auth.authStateReady?.();
      if (state.user) await refreshVerified();
      return sentScreen('Почта подтверждена', 'Спасибо! Теперь можно ставить лайки.');
    }
    if (mode === 'recoverEmail' && code) {
      const info = await au.checkActionCode(auth, code);
      await au.applyActionCode(auth, code);
      return sentScreen('Почта возвращена', `Для аккаунта снова используется <b>${esc(info.data.email)}</b>. На всякий случай смените пароль.`);
    }
  } catch (x) {
    sentScreen('Ссылка не сработала', authError(x.code), `<button class="btn tonal" id="again">${icon('refresh')} Отправить новое письмо</button>`);
    $('#again').onclick = () => openAuth(mode === 'verifyEmail' ? 'login' : 'reset');
    return;
  }
  if (from === 'reset') openAuth('login', 'Пароль изменён. Войдите с новым паролем.');
  if (from === 'forgot') openAuth('reset');
  if (from === 'verify') {
    await auth.authStateReady?.();
    if (state.user && await refreshVerified()) toast('Почта подтверждена, спасибо!');
  }
}

function authError(code) {
  return ({
    'auth/invalid-credential': 'Неверная почта или пароль',
    'auth/invalid-login-credentials': 'Неверная почта или пароль',
    'auth/wrong-password': 'Неверный пароль',
    'auth/user-not-found': 'Такого аккаунта нет',
    'auth/user-disabled': 'Этот аккаунт отключён',
    'auth/email-already-in-use': 'Эта почта уже зарегистрирована — попробуйте войти',
    'auth/weak-password': 'Слишком простой пароль',
    'auth/invalid-email': 'Неправильная почта',
    'auth/missing-email': 'Введите почту',
    'auth/missing-password': 'Введите пароль',
    'auth/too-many-requests': 'Слишком много попыток, подождите несколько минут',
    'auth/network-request-failed': 'Нет интернета',
    'auth/expired-action-code': 'Срок ссылки истёк. Запросите новое письмо.',
    'auth/invalid-action-code': 'Ссылка уже использована или неверна. Запросите новое письмо.',
    'auth/unauthorized-continue-uri': 'Сайт не разрешён для ссылок из писем',
  })[code] || 'Что-то пошло не так (' + code + ')';
}

// ---------- редактор проекта (только владелец) ----------
function compress(file, max, quality = 0.82) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let q = quality, url = c.toDataURL('image/webp', q);
      while (url.length > 850_000 && q > 0.4) { q -= 0.1; url = c.toDataURL('image/webp', q); }
      URL.revokeObjectURL(img.src);
      url.length > 900_000 ? rej(new Error('Картинка слишком большая')) : res(url);
    };
    img.onerror = () => rej(new Error('Не удалось прочитать картинку'));
    img.src = URL.createObjectURL(file);
  });
}
const slug = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[а-я]/g, ch => ({ а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' }[ch])).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

function openEditor(p = null) {
  if (!isOwner()) return;
  const isNew = !p;
  const d = p ? structuredClone({ ...p, createdAt: undefined, updatedAt: undefined }) : { category: 'app', status: 'wip', accent: '#d0bcff', shots: [], links: [], tags: [], platforms: [], order: projects({ withHidden: true }).length + 1 };
  let shots = [...(d.shots || [])];
  let ic = d.icon || '';
  modal.className = 'wide';
  modal.innerHTML = `
    <form class="m-wrap" id="ed">
      <div class="m-head"><h2>${isNew ? 'Новый проект' : 'Изменить: ' + esc(d.title)}</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button></div>
      <div class="m-body">
        <div class="row">
          <label class="field"><span>Название</span><input name="title" required maxlength="80" value="${esc(d.title)}"></label>
          <label class="field"><span>Адрес страницы</span><input name="id" required pattern="[a-z0-9-]{2,48}" value="${esc(d.id)}" ${isNew ? '' : 'disabled'}><small>латиница, цифры и «-»: keysliong.github.io/#/p/<b>адрес</b></small></label>
        </div>
        <label class="field"><span>Коротко, одной строкой</span><input name="tagline" maxlength="140" value="${esc(d.tagline)}"></label>
        <div class="field"><span>Стадия</span>
          <div class="status-pick">${Object.entries(STATUSES).map(([k, v]) => `<label><input type="radio" name="status" value="${k}" ${d.status === k ? 'checked' : ''}>${statusHtml(k)}</label>`).join('')}</div>
        </div>
        <div class="row3">
          <label class="field"><span>Категория</span><select name="category">${Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}" ${d.category === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <label class="field"><span>Версия</span><input name="version" maxlength="20" value="${esc(d.version)}" placeholder="1.0.0"></label>
          <label class="field"><span>Цвет</span><input name="accent" type="color" value="${validColor(d.accent)}" style="height:48px;padding:4px"></label>
        </div>
        <div class="row">
          <label class="field"><span>Теги</span><input name="tags" value="${esc((d.tags || []).join(', '))}" placeholder="Rust, Minecraft, Мод"><small>через запятую</small></label>
          <label class="field"><span>Платформы</span><input name="platforms" value="${esc((d.platforms || []).join(', '))}" placeholder="Windows, Android"><small>через запятую</small></label>
        </div>
        <label class="field"><span>Описание</span><textarea name="description" rows="10" maxlength="20000">${esc(d.description)}</textarea><small>Первый абзац — крупно. «## Заголовок», «- пункт списка», **жирный**, *курсив*, [текст](ссылка)</small></label>
        <label class="field"><span>Ссылки</span><textarea name="links" rows="3" placeholder="Скачать для Windows | https://...&#10;GitHub | https://github.com/...">${esc((d.links || []).map(l => `${l.label} | ${l.url}`).join('\n'))}</textarea><small>Каждая с новой строки: «Название | адрес». Первая станет большой кнопкой «Скачать».</small></label>
        <label class="field"><span>Файлы для скачивания</span><textarea name="downloads" rows="3" placeholder="windows | Установщик | https://github.com/.../Setup.exe | 120&#10;android | APK | https://.../app.apk | 10">${esc((d.downloads || []).map(x => [x.os, x.label, x.url, x.size ? Math.round(x.size / 1048576 * 10) / 10 : ''].join(' | ')).join('\n'))}</textarea><small>«Система | Название | прямая ссылка | размер в МБ». Системы: windows, mac, android, linux, minecraft, file. Кнопка «Скачать» сама выберет файл под систему посетителя.</small></label>
        <div class="field"><span>Иконка</span>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
            <div id="icPrev">${iconHtml({ icon: ic, glyph: d.glyph })}</div>
            <label class="btn tonal small">${icon('image')} Загрузить<input type="file" accept="image/*" id="icFile" hidden></label>
            <select name="glyph" title="Значок, если нет картинки" style="padding:9px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface-2)">${Object.entries(GLYPHS).map(([k, v]) => `<option value="${k}" ${d.glyph === k ? 'selected' : ''}>Значок: ${v}</option>`).join('')}</select>
            <select name="iconFit" style="padding:9px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface-2)">
              <option value="fill" ${d.iconFit !== 'contain' ? 'selected' : ''}>Заполнить форму</option>
              <option value="contain" ${d.iconFit === 'contain' ? 'selected' : ''}>Вписать в форму</option>
            </select>
            <button type="button" class="btn outline small" id="icDel">Убрать картинку</button>
          </div>
        </div>
        <div class="field"><span>Скриншоты</span>
          <div class="shot-list" id="shots"></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">
            <label class="btn tonal small">${icon('plus')} Загрузить файлы<input type="file" accept="image/*" multiple id="shFile" hidden></label>
            <button type="button" class="btn outline small" id="shUrl">${icon('link')} По ссылке</button>
          </div>
          <small>Картинки сжимаются автоматически. Первая станет обложкой карточки.</small>
        </div>
        <div class="row">
          <label class="field"><span>Порядок на главной</span><input name="order" type="number" value="${esc(d.order ?? 99)}"></label>
          <label class="check" style="align-self:end;padding-bottom:12px"><input type="checkbox" name="hidden" ${d.hidden ? 'checked' : ''}> Скрыть от всех (черновик)</label>
        </div>
        <div class="error" id="edErr"></div>
        <div class="m-foot">
          ${isNew ? '' : '<button type="button" class="btn danger" id="delBtn" style="margin-right:auto">Удалить</button>'}
          <button type="button" class="btn outline" data-close>Отмена</button>
          <button class="btn" type="submit">${isNew ? 'Опубликовать' : 'Сохранить'}</button>
        </div>
      </div>
    </form>`;
  const f = $('#ed');
  const err = $('#edErr');
  modal.querySelectorAll('[data-close]').forEach(b => b.onclick = () => modal.close());
  f.iconFit.onchange = () => { $('#icPrev').innerHTML = iconHtml({ icon: ic, glyph: f.glyph.value, iconFit: f.iconFit.value }); };
  if (isNew) f.title.oninput = () => { if (!f.id.dataset.touched) f.id.value = slug(f.title.value); };
  if (isNew) f.id.oninput = () => { f.id.dataset.touched = '1'; };

  const drawShots = () => {
    const box = $('#shots');
    box.innerHTML = shots.map((s, i) => `<div class="shot-item">${shotImg(s)}${i ? `<button type="button" class="mv" data-mv="${i}" title="Сделать первым">${icon('star')}</button>` : ''}<button type="button" data-rm="${i}" title="Убрать">${icon('close')}</button></div>`).join('') || '<small style="color:var(--muted)">Пока нет скриншотов</small>';
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { shots.splice(+b.dataset.rm, 1); drawShots(); });
    box.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const [x] = shots.splice(+b.dataset.mv, 1); shots.unshift(x); drawShots(); });
    hydrateShots(box);
  };
  drawShots();

  $('#icFile').onchange = async e => {
    try { ic = await compress(e.target.files[0], 256, 0.9); $('#icPrev').innerHTML = iconHtml({ icon: ic, iconFit: f.iconFit.value }); } catch (x) { err.textContent = x.message; }
  };
  $('#icDel').onclick = () => { ic = ''; $('#icPrev').innerHTML = iconHtml({ glyph: f.glyph.value }); };
  f.glyph.onchange = () => { if (!ic) $('#icPrev').innerHTML = iconHtml({ glyph: f.glyph.value }); };
  $('#shUrl').onclick = () => {
    const u = prompt('Ссылка на картинку (https://...)');
    if (u && safeUrl(u)) { shots.push(u.trim()); drawShots(); }
  };
  $('#shFile').onchange = async e => {
    const { fs, db } = state.fb;
    err.textContent = 'Загружаю…';
    for (const file of e.target.files) {
      try {
        const data = await compress(file, 1600);
        const ref = await fs.addDoc(fs.collection(db, 'shots'), { data, at: fs.serverTimestamp() });
        state.shotCache.set(ref.id, Promise.resolve(data));
        shots.push('shot:' + ref.id);
        drawShots();
      } catch (x) { err.textContent = x.message; return; }
    }
    err.textContent = '';
    e.target.value = '';
  };

  if ($('#delBtn')) $('#delBtn').onclick = async () => {
    if (!confirm(`Удалить «${d.title}» с сайта? Это нельзя отменить.`)) return;
    const { fs, db } = state.fb;
    try {
      if (p.seed) await fs.setDoc(fs.doc(db, 'projects', p.id), { deleted: true, updatedAt: fs.serverTimestamp() });
      else await fs.deleteDoc(fs.doc(db, 'projects', p.id));
      modal.close(); location.hash = '#/'; toast('Проект удалён');
    } catch (x) { err.textContent = 'Не удалось: ' + x.code; }
  };

  f.onsubmit = async e => {
    e.preventDefault();
    const id = isNew ? f.id.value.trim() : d.id;
    if (isNew && projects({ withHidden: true }).some(x => x.id === id)) { err.textContent = 'Такой адрес уже занят'; return; }
    const list = s => s.split(',').map(x => x.trim()).filter(Boolean).slice(0, 20);
    const links = f.links.value.split('\n').map(l => l.split('|')).filter(a => a.length >= 2)
      .map(([label, ...u], i) => ({ label: label.trim().slice(0, 60), url: u.join('|').trim(), primary: i === 0 }))
      .filter(l => l.label && /^https?:\/\//.test(l.url)).slice(0, 12);
    const downloads = f.downloads.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(a => a.length >= 3)
      .map(([os, label, url, mb]) => ({ os: OS_NAMES[os] ? os : 'file', label: label.slice(0, 60), url, size: Math.round((parseFloat(String(mb).replace(',', '.')) || 0) * 1048576) }))
      .filter(x => /^https:\/\//.test(x.url)).slice(0, 16);
    const data = {
      title: f.title.value.trim(), tagline: f.tagline.value.trim(),
      status: f.status.value || 'wip', category: f.category.value, version: f.version.value.trim(),
      accent: f.accent.value, tags: list(f.tags.value), platforms: list(f.platforms.value),
      description: f.description.value, links, downloads, icon: ic, iconFit: f.iconFit.value, glyph: f.glyph.value, shots,
      order: Number(f.order.value) || 0, hidden: f.hidden.checked, deleted: false,
      updatedAt: state.fb.fs.serverTimestamp(),
    };
    if (isNew || !state.remote.has(id)) data.createdAt = state.fb.fs.serverTimestamp();
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await state.fb.fs.setDoc(state.fb.fs.doc(state.fb.db, 'projects', id), data);
      modal.close();
      toast(isNew ? 'Проект опубликован' : 'Сохранено');
      location.hash = '#/p/' + id;
    } catch (x) { err.textContent = 'Не удалось сохранить: ' + (x.code || x.message); btn.disabled = false; }
  };
  modal.showModal();
}

// ---------- роутер ----------
function render() {
  const h = location.hash.replace(/^#\/?/, '');
  const m = h.match(/^p\/([\w-]+)/);
  if (m) renderProject(m[1]);
  else { document.title = 'keysliong — проекты'; renderHome(); }
}
let lastRoute = '';
window.addEventListener('hashchange', () => {
  render();
  if (location.hash !== lastRoute) { scrollTo({ top: 0, behavior: 'instant' }); lastRoute = location.hash; }
});
lastRoute = location.hash;

$('#year').textContent = new Date().getFullYear();
renderTheme();
renderAccount();
render();
startData();
handleEmailLinks();
