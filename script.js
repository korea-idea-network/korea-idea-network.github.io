/* KIN — Korea Idea Network · скрипт сайта */

/* ============ НАСТРОЙКИ ============ */

// 1) Google Analytics: вставь свой идентификатор вместо G-XXXXXXXXXX
const GA_ID = 'G-HEGTRPFV43';

// 2) Встречи и фото. Фото кладутся в папку img/ с такими именами.
//    Чтобы добавить фото, допиши имя файла в список photos.
//    Первое фото в списке — обложка карточки.
const EVENTS = [
  {
    id: 'open-2712',
    date: '27.12.2026 · Sky Cloud',
    title: 'Открытие клуба',
    text: 'Месяц KIN и итоги года: квест, интервью, фуршет от DAISUSHI, старт KIN Content Challenge.',
    color: '#7C4DEB', tagBg: '#F1EBFF', tagColor: '#5B2FC9',
    photos: ['2026-12-27-01.jpg','2026-12-27-02.jpg','2026-12-27-03.jpg','2026-12-27-04.jpg','2026-12-27-05.jpg','2026-12-27-06.jpg','2026-12-27-07.jpg','2026-12-27-08.jpg','2026-12-27-09.jpg','2026-12-27-10.jpg']
  },
  {
    id: 'meet-0612',
    date: '06.12.2026 · Инчхон',
    title: 'Первая живая встреча',
    text: '30 человек, брейншторм в группах и распаковка блога. Оценка — 8,5 из 10.',
    color: '#2B4BFF', tagBg: '#EEF1FF', tagColor: '#2B4BFF',
    photos: ['2026-12-06-01.jpg','2026-12-06-02.jpg','2026-12-06-03.jpg','2026-12-06-04.jpg','2026-12-06-05.jpg','2026-12-06-06.jpg','2026-12-06-07.jpg','2026-12-06-08.jpg','2026-12-06-09.jpg','2026-12-06-10.jpg']
  }
  // Кино 11.12 с CGV: добавьте блок по образцу выше, когда появятся фото (2026-12-11-01.jpg и т.д.)
];

/* ============ КОД (ниже менять не нужно) ============ */
const T = window.KIN_T || (x => x);
EVENTS.forEach(ev => { ev.date = T(ev.date); ev.title = T(ev.title); ev.text = T(ev.text); });

// Google Analytics
if (GA_ID && !GA_ID.includes('XXXX')) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);
}
function track(name, params) {
  if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
}

// Заглушка, если фото ещё не загружено
function placeholder(img, label) {
  const swap = () => {
    const d = document.createElement('div');
    d.className = 'ph';
    d.textContent = label || T('Фото скоро появится');
    img.replaceWith(d);
  };
  if (img.complete && img.naturalWidth === 0) swap();
  else img.addEventListener('error', swap, { once: true });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('img[data-ph]').forEach(img => placeholder(img, img.dataset.ph));

  // Клики по кнопкам «Подать заявку» и Instagram
  document.querySelectorAll('[data-track]').forEach(a => {
    a.addEventListener('click', () => track(a.dataset.track.startsWith('apply') ? 'apply_click' : a.dataset.track.startsWith('email') ? 'email_click' : 'instagram_click', { place: a.dataset.track }));
  });

  // Карточки встреч
  const cards = document.getElementById('event-cards');
  if (!cards) return;
  const gallery = document.getElementById('gallery');
  const gTitle = document.getElementById('gallery-title');
  const gThumbs = document.getElementById('gallery-thumbs');
  let openId = null;

  EVENTS.forEach(ev => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile event';
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'gallery');
    b.innerHTML =
      '<div class="cover" style="background:' + ev.color + '">' +
        '<img src="img/' + ev.photos[0] + '" alt="' + ev.title + '">' +
        '<span class="count"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/></svg>' + ev.photos.length + ' ' + T('фото') + '</span>' +
      '</div>' +
      '<div class="event-body">' +
        '<span class="tag" style="background:' + ev.tagBg + ';color:' + ev.tagColor + '">' + ev.date + '</span>' +
        '<h3>' + ev.title + '</h3><p style="color:var(--muted)">' + ev.text + '</p>' +
        '<span class="more">' + T('Смотреть фото →') + '</span>' +
      '</div>';
    const cover = b.querySelector('.cover img');
    cover.addEventListener('error', () => cover.remove(), { once: true });
    b.addEventListener('click', () => toggle(ev, b));
    cards.appendChild(b);
  });

  function toggle(ev, btn) {
    cards.querySelectorAll('.event').forEach(x => x.setAttribute('aria-expanded', 'false'));
    if (openId === ev.id) { openId = null; gallery.hidden = true; return; }
    openId = ev.id;
    btn.setAttribute('aria-expanded', 'true');
    gTitle.textContent = ev.title + ' · ' + ev.date.split(' · ')[0];
    gThumbs.innerHTML = '';
    ev.photos.forEach((p, i) => {
      const t = document.createElement('button');
      t.type = 'button';
      t.setAttribute('aria-label', T('Открыть фото') + ' ' + (i + 1));
      const im = document.createElement('img');
      im.loading = 'lazy';
      im.src = 'img/' + p;
      im.alt = ev.title + ', ' + T('Фото') + ' ' + (i + 1);
      placeholder(im, T('Фото') + ' ' + (i + 1));
      t.appendChild(im);
      t.addEventListener('click', () => openLightbox(ev, i));
      gThumbs.appendChild(t);
    });
    gallery.hidden = false;
    gallery.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
    track('gallery_open', { event: ev.id });
  }
  document.getElementById('gallery-close').addEventListener('click', () => {
    openId = null; gallery.hidden = true;
    cards.querySelectorAll('.event').forEach(x => x.setAttribute('aria-expanded', 'false'));
  });

  // Просмотр фото на весь экран
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-caption');
  let cur = null, idx = 0, lastFocus = null;
  function show() {
    lbImg.src = 'img/' + cur.photos[idx];
    lbImg.alt = cur.title + ', ' + T('Фото') + ' ' + (idx + 1);
    lbCap.textContent = cur.title + ' · ' + (idx + 1) + ' / ' + cur.photos.length;
  }
  function openLightbox(ev, i) {
    lastFocus = document.activeElement;
    cur = ev; idx = i; show();
    lb.hidden = false; document.body.style.overflow = 'hidden';
    document.getElementById('lb-close').focus();
  }
  function closeLightbox() {
    lb.hidden = true; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  const step = d => { idx = (idx + d + cur.photos.length) % cur.photos.length; show(); };
  document.getElementById('lb-close').addEventListener('click', closeLightbox);
  document.getElementById('lb-prev').addEventListener('click', () => step(-1));
  document.getElementById('lb-next').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    x0 = null;
  });
});
