// speichert alle daten damit nichts doppelt geladen wird
export const cache = {
  list: new Map(),     // daten für karten
  
  details: new Map(),  // komplette pokemon daten
  species: new Map()   // species daten (deutsche namen)
};
