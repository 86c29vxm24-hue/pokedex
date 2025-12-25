import { cache } from './cache.js';

const API_BASE = 'https://pokeapi.co/api/v2';

// holt die pokemon liste
export async function fetchPokemonList(offset, limit) {
  const res = await fetch(`${API_BASE}/pokemon?offset=${offset}&limit=${limit}`);
  if (!res.ok) throw new Error('list fetch error');
  return (await res.json()).results;
}

// holt pokemon details
export async function fetchPokemonDetailsByUrl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('details fetch error');
  const data = await res.json();
  cache.details.set(data.id, data);
  return data;
}

// holt species daten (für deutschen namen)
export async function fetchPokemonSpecies(id) {
  if (cache.species.has(id)) return cache.species.get(id);

  const res = await fetch(`${API_BASE}/pokemon-species/${id}`);
  if (!res.ok) throw new Error('species fetch error');
  const data = await res.json();
  cache.species.set(id, data);
  return data;
}
