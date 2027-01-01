// Evenimentele bibliotecii: listarea (RF-04) si administrarea lor (RF-22)
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { intreg, text, dinLista } from '../utils/validare.js';

// locuriDisponibile = capacitatea evenimentului; locuriRezervate = rezervarile active
export const cuLocuriLibere = (e) => ({
  ...e,
  locuriLibere: Math.max(0, e.locuriDisponibile - e.locuriRezervate),
});
export const aTrecut = (e, acum = new Date()) => new Date(e.dataOra) <= acum;

export async function listaEvenimente({ perioada } = {}) {
  const trecute =
    dinLista(perioada ?? 'viitoare', 'Perioada', ['viitoare', 'trecute']) === 'trecute';
  const acum = new Date();
  const evenimente = await prisma.eveniment.findMany({
    where: trecute ? { dataOra: { lte: acum } } : { dataOra: { gt: acum } },
    // Viitoarele: cel mai apropiat primul. Trecutele: cel mai recent primul
    orderBy: { dataOra: trecute ? 'desc' : 'asc' },
  });
  return evenimente.map(cuLocuriLibere);
}

export async function detaliiEveniment(id) {
  const eveniment = await prisma.eveniment.findUnique({ where: { id } });
  if (!eveniment) throw new AppError(404, 'Evenimentul nu a fost găsit.');
  return cuLocuriLibere(eveniment);
}

// ADMINISTRARE (RF-22)

function dateEveniment(corp) {
  const dataOra = new Date(corp?.dataOra);
  if (!corp?.dataOra || Number.isNaN(dataOra.getTime()))
    throw new AppError(400, 'Data și ora nu sunt valide.');
  return {
    titluEveniment: text(corp?.titluEveniment, 'Titlul', { obligatoriu: true, max: 200 }),
    descriere: text(corp?.descriere, 'Descrierea', { max: 2000 }),
    locatie: text(corp?.locatie, 'Locația', { max: 200 }),
    dataOra,
    locuriDisponibile: intreg(corp?.locuriDisponibile, 'Numărul de locuri', { min: 1, max: 10000 }),
  };
}

export async function adaugaEveniment(corp) {
  const date = dateEveniment(corp);
  if (aTrecut(date)) throw new AppError(400, 'Data evenimentului trebuie să fie în viitor.');
  return cuLocuriLibere(await prisma.eveniment.create({ data: date }));
}

export async function modificaEveniment(id, corp) {
  const existent = await prisma.eveniment.findUnique({ where: { id } });
  if (!existent) throw new AppError(404, 'Evenimentul nu a fost găsit.');
  const date = dateEveniment(corp);
  // Capacitatea nu poate scadea sub rezervarile deja facute
  if (date.locuriDisponibile < existent.locuriRezervate) {
    throw new AppError(
      409,
      `Nu poți reduce locurile sub ${existent.locuriRezervate}, numărul rezervărilor active.`,
    );
  }
  return cuLocuriLibere(await prisma.eveniment.update({ where: { id }, data: date }));
}

export async function stergeEveniment(id) {
  const eveniment = await prisma.eveniment.findUnique({ where: { id } });
  if (!eveniment) throw new AppError(404, 'Evenimentul nu a fost găsit.');
  // Un eveniment viitor cu participanti nu dispare fara stirea lor; unul trecut se poate sterge
  if (!aTrecut(eveniment) && eveniment.locuriRezervate > 0) {
    throw new AppError(
      409,
      `Evenimentul are rezervări active (${eveniment.locuriRezervate}) și nu poate fi șters. Poți modifica data sau descrierea.`,
    );
  }
  await prisma.eveniment.delete({ where: { id } }); // rezervarile lui se sterg odata cu el (onDelete: Cascade)
}
