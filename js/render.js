// rendert karten ins grid
export function renderCards(grid, cards) {
  grid.insertAdjacentHTML(
    'beforeend',
    cards.map(createCardHtml).join('')
  );
}

// ersetzt alle karten (z.b. suche)
export function replaceCards(grid, cards) {
  grid.innerHTML = '';
  renderCards(grid, cards);
}

// erster buchstabe groß
export function capitalize(str) {
  return str ? str[0].toUpperCase() + str.slice(1) : '';
}

// farbe je nach typ
export function typeColor(type) {
  const map = {
    fire: '#ffe1d6',
    water: '#dbeeff',
    grass: '#ddf7dd',
    electric: '#fff1bf',
    poison: '#f1ddff',
    bug: '#eef6d6',
    normal: '#f5f5f5'
  };
  return map[type] || map.normal;
}

// html für eine karte
function createCardHtml(p) {
  return `
    <article class="card" data-id="${p.id}" style="background:${typeColor(p.types[0])}">
      <h2 class="card-name">${capitalize(p.nameEn)}</h2>
      <p class="card-name-de">${p.nameDe}</p>
      <p class="card-types">${p.types.map(capitalize).join(' / ')}</p>
      <img class="card-img" src="${p.imageUrl}" alt="${p.nameEn}">
    </article>
  `;
}
