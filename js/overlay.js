import { cache } from './cache.js';

export function setupOverlay() {
  const backdrop = document.getElementById('overlayBackdrop');
  const closeBtn = document.getElementById('overlayClose');
  const prevBtn = document.getElementById('overlayPrev');
  const nextBtn = document.getElementById('overlayNext');

  // klick neben die karte -> overlay zu
  backdrop.addEventListener('click', closeOverlay);

  // x button -> overlay zu
  closeBtn.addEventListener('click', closeOverlay);

  // pfeile links/rechts
  prevBtn.addEventListener('click', () => navigate(-1));
  nextBtn.addEventListener('click', () => navigate(1));

  // tastatur support
  document.addEventListener('keydown', (e) => {
    const overlay = document.getElementById('overlay');
    if (overlay.hidden) return;

    if (e.key === 'Escape') closeOverlay();
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  });
}

// overlay öffnen
export function openOverlayById(id) {
  const overlay = document.getElementById('overlay');
  overlay.hidden = false;

  // hintergrund nicht scrollen lassen
  document.body.classList.add('no-scroll');

  renderOverlay(id);
}

// overlay schließen
export function closeOverlay() {
  const overlay = document.getElementById('overlay');
  overlay.hidden = true;

  // scroll wieder aktiv
  document.body.classList.remove('no-scroll');
}

// hier baue ich den overlay inhalt
function renderOverlay(id) {
  const details = cache.details.get(id);
  const model = cache.list.get(id);

  // sicherheit falls mal was fehlt
  if (!details || !model) return;

  const img =
    details.sprites?.other?.['official-artwork']?.front_default ||
    details.sprites?.front_default ||
    '';

  // stats vorbereiten
  const stats = details.stats.map(s => ({
    key: s.stat.name,
    label: formatStatName(s.stat.name),
    value: s.base_stat
  }));

  const content = document.getElementById('overlayContent');

  // deutscher name kommt jetzt aus dem model (wurde schon beim laden gesetzt)
  content.innerHTML = createOverlayHtml(
    id,
    model.nameDe,
    model.nameEn,
    img,
    model.types,
    stats
  );

  // balken animation nach dem rendern
  animateBars(stats);
}

// html template fürs overlay
function createOverlayHtml(id, nameDe, nameEn, img, types, stats) {
  const badges = types.map(t => `<span class="badge">${capitalize(t)}</span>`).join('');

  const rows = stats.map(s => `
    <div class="stat-row">
      <div>${s.label}</div>
      <div class="bar"><div data-stat="${s.key}"></div></div>
      <div>${s.value}</div>
    </div>
  `).join('');

  return `
    <div class="detail-head">
      <img class="detail-img" src="${img}" alt="${capitalize(nameEn)}">
      <div>
        <h2 class="detail-title">${nameDe}</h2>
        <p class="detail-sub" data-current-id="${id}">#${String(id).padStart(3, '0')} · ${capitalize(nameEn)}</p>
        <div class="badges">${badges}</div>
      </div>
    </div>

    <div class="stats">
      <h3>stats</h3>
      ${rows}
    </div>
  `;
}

// balkenbreite setzen (kleine animation)
function animateBars(stats) {
  const max = 200;

  for (const s of stats) {
    const el = document.querySelector(`[data-stat="${s.key}"]`);
    if (!el) continue;

    const pct = Math.min(100, Math.round((s.value / max) * 100));

    // damit es sauber animiert
    requestAnimationFrame(() => {
      el.style.width = `${pct}%`;
    });
  }
}

// navigation im overlay (nur durch geladene pokemon ids)
function navigate(dir) {
  const overlay = document.getElementById('overlay');
  if (overlay.hidden) return;

  const ids = Array.from(cache.list.keys()).sort((a, b) => a - b);
  const currentId = getCurrentOverlayId();

  const idx = ids.indexOf(currentId);
  if (idx < 0) return;

  const nextIndex = (idx + dir + ids.length) % ids.length;
  renderOverlay(ids[nextIndex]);
}

// aktuelle id aus dem overlay holen
function getCurrentOverlayId() {
  const el = document.querySelector('[data-current-id]');
  return el ? Number(el.dataset.currentId) : -1;
}

// mini helper
function capitalize(str) {
  return str ? str[0].toUpperCase() + str.slice(1) : '';
}

// labels etwas schöner machen
function formatStatName(key) {
  const map = {
    hp: 'hp',
    attack: 'attack',
    defense: 'defense',
    'special-attack': 'sp. atk',
    'special-defense': 'sp. def',
    speed: 'speed'
  };
  return map[key] || key;
}
