const CHEIE_TOKEN = 'biblioweb_token';

export const tokenStocat = {
  citeste: () => localStorage.getItem(CHEIE_TOKEN),
  salveaza: (token) => localStorage.setItem(CHEIE_TOKEN, token),
  sterge: () => localStorage.removeItem(CHEIE_TOKEN),
};

// Functie apelata cand serverul raspunde 401 (token expirat), setata de AuthContext
let laExpirareaSesiunii = () => {};
export function setLaExpirareaSesiunii(functie) {
  laExpirareaSesiunii = functie;
}

export class EroareApi extends Error {
  constructor(status, mesaj) {
    super(mesaj);
    this.status = status;
  }
}

// fisier: true => raspunsul este un fisier (de exemplu PDF), nu JSON
async function cerere(cale, { metoda = 'GET', corp, fisier = false } = {}) {
  const antete = {};
  const token = tokenStocat.citeste();
  if (token) antete.Authorization = `Bearer ${token}`;
  // Un FormData (fisiere) isi pune singur Content-Type-ul, cu separatorul dintre campuri
  const esteFormular = corp instanceof FormData;
  if (corp !== undefined && !esteFormular) antete['Content-Type'] = 'application/json';

  let raspuns;
  try {
    raspuns = await fetch(`/api${cale}`, {
      method: metoda,
      headers: antete,
      body: esteFormular || corp === undefined ? corp : JSON.stringify(corp),
    });
  } catch {
    throw new EroareApi(0, 'Serverul nu răspunde. Verifică dacă API-ul este pornit.');
  }

  if (raspuns.ok && fisier) return raspuns.blob();
  const date = await raspuns.json().catch(() => null);

  if (!raspuns.ok) {
    if (raspuns.status === 401 && token) laExpirareaSesiunii();
    throw new EroareApi(raspuns.status, date?.eroare || `Eroare ${raspuns.status}`);
  }
  return date;
}

// Un singur fisier, in campul "fisier", asa cum il asteapta serverul
function formular(fisier) {
  const date = new FormData();
  date.append('fisier', fisier);
  return date;
}

function interogare(parametri) {
  const p = new URLSearchParams();
  for (const [cheie, valoare] of Object.entries(parametri)) {
    if (valoare !== undefined && valoare !== null && valoare !== '') p.set(cheie, valoare);
  }
  const text = p.toString();
  return text ? `?${text}` : '';
}

export const api = {
  // Autentificare
  login: (email, parola) => cerere('/auth/login', { metoda: 'POST', corp: { email, parola } }),
  inregistrare: (numeComplet, email, parola) =>
    cerere('/auth/register', { metoda: 'POST', corp: { numeComplet, email, parola } }),
  eu: () => cerere('/auth/me'),

  // Catalog
  carti: (filtre) => cerere(`/carti${interogare(filtre)}`),
  carte: (id) => cerere(`/carti/${id}`),
  categorii: () => cerere('/categorii'),
  autori: (cautare) => cerere(`/autori${interogare({ cautare })}`),
  autor: (id) => cerere(`/autori/${id}`),
  recomandari: () => cerere('/carti/recomandari'),
  // PDF-ul cere token, deci nu se poate deschide printr-un simplu link: vine ca fisier (Blob)
  pdf: (carteId) => cerere(`/carti/${carteId}/pdf`, { fisier: true }),

  // Imprumuturi
  imprumuta: (carteId) => cerere('/imprumuturi', { metoda: 'POST', corp: { carteId } }),
  imprumuturileMele: () => cerere('/imprumuturi/ale-mele'),
  adaugaRecenzie: (recenzie) => cerere('/recenzii', { metoda: 'POST', corp: recenzie }),
  stergeRecenzie: (id) => cerere(`/recenzii/${id}`, { metoda: 'DELETE' }),
  listaDorinte: () => cerere('/lista-dorinte'),
  adaugaInLista: (carteId) => cerere('/lista-dorinte', { metoda: 'POST', corp: { carteId } }),
  eliminaDinLista: (carteId) => cerere(`/lista-dorinte/${carteId}`, { metoda: 'DELETE' }),
  profil: () => cerere('/profil'),
  modificaProfil: (date) => cerere('/profil', { metoda: 'PUT', corp: date }),
  schimbaParola: (date) => cerere('/profil/parola', { metoda: 'PUT', corp: date }),
  incarcaPoza: (fisier) => cerere('/profil/poza', { metoda: 'POST', corp: formular(fisier) }),
  stergePoza: () => cerere('/profil/poza', { metoda: 'DELETE' }),
  evenimente: (perioada) => cerere(`/evenimente${interogare({ perioada })}`),
  eveniment: (id) => cerere(`/evenimente/${id}`),
  rezerva: (evenimentId) => cerere(`/evenimente/${evenimentId}/rezervari`, { metoda: 'POST' }),
  rezervarileMele: () => cerere('/rezervari/ale-mele'),
  anuleazaRezervare: (id) => cerere(`/rezervari/${id}/anulare`, { metoda: 'POST' }),
  trimiteMesaj: (date) => cerere('/contact', { metoda: 'POST', corp: date }),
  returneaza: (id) => cerere(`/imprumuturi/${id}/returnare`, { metoda: 'POST' }),
  prelungeste: (id) => cerere(`/imprumuturi/${id}/prelungire`, { metoda: 'POST' }),

  // Administrare (doar cu token de administrator, serverul verifica rolul la fiecare cerere)
  admin: {
    coperti: () => cerere('/carti/coperti'),
    adaugaCarte: (date) => cerere('/carti', { metoda: 'POST', corp: date }),
    modificaCarte: (id, date) => cerere(`/carti/${id}`, { metoda: 'PUT', corp: date }),
    schimbaStatus: (id, status) =>
      cerere(`/carti/${id}/status`, { metoda: 'PATCH', corp: { status } }),
    stergeCarte: (id) => cerere(`/carti/${id}`, { metoda: 'DELETE' }),
    incarcaCoperta: (id, fisier) =>
      cerere(`/carti/${id}/coperta`, { metoda: 'POST', corp: formular(fisier) }),
    incarcaPdf: (id, fisier) =>
      cerere(`/carti/${id}/pdf`, { metoda: 'POST', corp: formular(fisier) }),
    stergePdf: (id) => cerere(`/carti/${id}/pdf`, { metoda: 'DELETE' }),

    adaugaAutor: (date) => cerere('/autori', { metoda: 'POST', corp: date }),
    modificaAutor: (id, date) => cerere(`/autori/${id}`, { metoda: 'PUT', corp: date }),
    stergeAutor: (id) => cerere(`/autori/${id}`, { metoda: 'DELETE' }),

    adaugaCategorie: (date) => cerere('/categorii', { metoda: 'POST', corp: date }),
    modificaCategorie: (id, date) => cerere(`/categorii/${id}`, { metoda: 'PUT', corp: date }),
    stergeCategorie: (id) => cerere(`/categorii/${id}`, { metoda: 'DELETE' }),

    imprumuturiDeschise: () => cerere('/imprumuturi'),

    adaugaEveniment: (date) => cerere('/evenimente', { metoda: 'POST', corp: date }),
    modificaEveniment: (id, date) => cerere(`/evenimente/${id}`, { metoda: 'PUT', corp: date }),
    stergeEveniment: (id) => cerere(`/evenimente/${id}`, { metoda: 'DELETE' }),

    mesaje: (status) => cerere(`/contact${interogare({ status })}`),
    statusMesaj: (id, status) =>
      cerere(`/contact/${id}/status`, { metoda: 'PATCH', corp: { status } }),
    stergeMesaj: (id) => cerere(`/contact/${id}`, { metoda: 'DELETE' }),
  },
};
