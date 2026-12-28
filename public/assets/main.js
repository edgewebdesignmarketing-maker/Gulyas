const toggle = document.querySelector('.nav__toggle');
const menu = document.querySelector('.nav__menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  menu.classList.toggle('is-open', open);
  document.documentElement.classList.toggle('menu-open', open);
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
});
matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));

// Hero: Der Kreis wächst vom kleinen Fenster neben der H1 bis über die ganze Fläche.
if (document.documentElement.classList.contains('motion')) {
  const hero = document.querySelector('.hero');
  const stage = hero.querySelector('.hero__stage');
  const reveal = hero.querySelector('.hero__reveal');
  const img = reveal.querySelector('img');
  const peek = hero.querySelector('.hero__peek');

  // Weiße Kopie des Textes für die Innenseite des Kreises, für Screenreader unsichtbar.
  const copy = hero.querySelector('.hero__content').cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  copy.querySelectorAll('h1, h2').forEach((h) => {
    const div = document.createElement('div');
    div.className = h.className;
    div.innerHTML = h.innerHTML;
    h.replaceWith(div);
  });
  reveal.append(copy);

  let from, focus, w, h, navH, distance, queued = false;

  function draw() {
    queued = false;
    const raw = Math.min(1, Math.max(0, (navH - hero.getBoundingClientRect().top) / distance));
    const p = Math.min(1, raw / 0.85); // letzte 15 %: Foto steht kurz still
    const grow = p * p * (3 - 2 * p);
    const x = from.x + (w / 2 - from.x) * grow;
    const y = from.y + (h / 2 - from.y) * grow;
    const r = from.r + (Math.hypot(w, h) / 2 + 2 - from.r) * grow;
    reveal.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
    // Anfangs liegt eine Gaube des Daches im kleinen Kreis, dann rückt das Foto an seinen Platz.
    const shift = Math.max(0, 1 - grow / 0.35);
    img.style.transform = `translate(${(from.x - focus.x) * shift}px, ${(from.y - focus.y) * shift}px) scale(${1 - 0.45 * shift})`;
    reveal.style.setProperty('--shade', Math.min(1, p * 5));
  }

  function measure() {
    const s = stage.getBoundingClientRect();
    const c = peek.getBoundingClientRect();
    w = s.width;
    h = s.height;
    from = { x: c.left - s.left + c.width / 2, y: c.top - s.top + c.height / 2, r: c.width / 2 };
    const cover = Math.max(w / 1600, h / 1200);
    focus = { x: w / 2 + 0.06 * 1600 * cover, y: h / 2 };
    img.style.transformOrigin = `${focus.x}px ${focus.y}px`;
    navH = parseFloat(getComputedStyle(stage).top);
    distance = hero.offsetHeight - h;
    draw();
  }

  addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }, { passive: true });
  new ResizeObserver(measure).observe(stage);
  measure();
}

// Karte erst nach Klick laden (DSGVO)
const map = document.querySelector('.map');
map.querySelector('button').addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.src = map.dataset.src;
  frame.title = 'Karte: Gulyas-Heigl, Baumgasse 15, 1030 Wien';
  map.replaceChildren(frame);
  map.classList.add('is-loaded');
});

// TODO: Versand anbinden. Bis dahin wird nichts gesendet, und das sagen wir auch.
document.querySelector('.form').addEventListener('submit', (e) => {
  e.preventDefault();
  e.target.querySelector('.form__status').textContent =
    'Das Formular ist noch nicht aktiv, Ihre Anfrage wurde nicht gesendet. Bitte rufen Sie uns an: +43 664 2879237.';
});
