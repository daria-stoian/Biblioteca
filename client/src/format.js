export const formatData = (iso) =>
  new Date(iso).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });

export const formatDataOra = (iso) =>
  new Date(iso).toLocaleString('ro-RO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatLei = (suma) =>
  new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' }).format(suma);

// Textul afisat pentru fiecare status
export const textStatus = {
  Disponibil: 'Disponibilă',
  Indisponibil: 'Indisponibilă',
  Activ: 'Activ',
  Prelungit: 'Prelungit',
  Intarziat: 'Întârziat',
  Returnat: 'Returnat',
  Activa: 'Activă',
  Anulata: 'Anulată',
  Finalizata: 'Finalizată',
    Necitit: 'Necitit',
  Citit: 'Citit',
  Raspuns_Trimis: 'Răspuns trimis',
};

