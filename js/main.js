import { fetchPokemonList, fetchPokemonDetailsByUrl, fetchPokemonSpecies } from './api.js';
import { renderCards, replaceCards } from './render.js';
import { cache } from './cache.js';
import { setupOverlay, openOverlayById } from './overlay.js';

const INITIAL_LIMIT = 10;
const LOAD_MORE_LIMIT = 20;

const grid = document.getElementById('cardGrid');
const loadBtn = document.getElementById('loadMoreBtn');
const loading = document.getElementById('loading');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const msg = document.getElementById('message');

let offset = 0;
let firstLoad = true;
let loadingState = false;

init();

function init() {
  setupOverlay();
  grid.onclick = onCardClick;
  loadBtn.onclick = loadNext;
  searchInput.oninput = () => searchBtn.disabled = searchInput.value.length < 3;
  searchBtn.onclick = search;
  resetBtn.onclick = reset;
  loadNext();
}

// lädt pokemon
async function loadNext() {
  if (loadingState) return;
  loadingState = true;

  loading.hidden = false;
  loadBtn.disabled = true;

  const limit = firstLoad ? INITIAL_LIMIT : LOAD_MORE_LIMIT;

  const list = await fetchPokemonList(offset, limit);
  const details = await Promise.all(list.map(p => fetchPokemonDetailsByUrl(p.url)));

  const models = await Promise.all(details.map(buildModel));

  models.forEach(m => cache.list.set(m.id, m));
  renderCards(grid, models);

  offset += limit;
  firstLoad = false;

  loading.hidden = true;
  loadBtn.disabled = false;
  loadingState = false;
}

// baut das karten model inkl deutschem namen
async function buildModel(d) {
  const species = await fetchPokemonSpecies(d.id);
  const de = species.names.find(n => n.language.name === 'de');

  return {
    id: d.id,
    nameEn: d.name,
    nameDe: de ? de.name : d.name,
    types: d.types.map(t => t.type.name),
    imageUrl: d.sprites.other['official-artwork'].front_default
  };
}

// klick auf karte
function onCardClick(e) {
  const card = e.target.closest('.card');
  if (!card) return;
  openOverlayById(Number(card.dataset.id));
}

// suche
function search() {
  const term = searchInput.value.toLowerCase();
  const result = [...cache.list.values()].filter(p => p.nameEn.includes(term));
  result.length === 0 ? msg.hidden = false : msg.hidden = true;
  replaceCards(grid, result);
  loadBtn.disabled = true;
  resetBtn.hidden = false;
}

// suche zurücksetzen
function reset() {
  replaceCards(grid, [...cache.list.values()]);
  resetBtn.hidden = true;
  loadBtn.disabled = false;
  msg.hidden = true;
  searchInput.value = '';
  searchBtn.disabled = true;
}
