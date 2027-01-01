// Rezervarile la evenimente (RF-16, RF-17)
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { inTranzactie } from '../utils/tranzactie.js';
import { aTrecut, cuLocuriLibere } from './eveniment.service.js';

// Ca la imprumuturi, statusul afisat se calculeaza: o rezervare activa la un eveniment trecut este Finalizata
const descrieRezervare = (r) => ({
  ...r,
  status: r.status === 'Activa' && aTrecut(r.eveniment) ? 'Finalizata' : r.status,
  eveniment: cuLocuriLibere(r.eveniment),
});

export async function rezerva(utilizatorId, evenimentId) {
  // Verificarile si cresterea numarului de locuri rezervate se fac impreuna, intr-o tranzactie:
  // doua cereri simultane nu pot ocupa amandoua ultimul loc
  const rezervare = await inTranzactie(async (tx) => {
    const eveniment = await tx.eveniment.findUnique({ where: { id: evenimentId } });
    if (!eveniment) throw new AppError(404, 'Evenimentul nu a fost găsit.');
    if (aTrecut(eveniment))
      throw new AppError(409, 'Nu mai poți rezerva un loc la un eveniment trecut.');
    const existenta = await tx.rezervareEveniment.findFirst({
      where: { utilizatorId, evenimentId, status: 'Activa' },
    });
    if (existenta) throw new AppError(409, 'Ai deja o rezervare activă la acest eveniment.');
    if (eveniment.locuriRezervate >= eveniment.locuriDisponibile) {
      throw new AppError(409, 'Ne pare rău, nu mai sunt locuri libere.');
    }

    await tx.eveniment.update({
      where: { id: evenimentId },
      data: { locuriRezervate: { increment: 1 } },
    });
    return tx.rezervareEveniment.create({
      data: { utilizatorId, evenimentId },
      include: { eveniment: true },
    });
  });
  return descrieRezervare(rezervare);
}

export async function rezervarileMele(utilizatorId) {
  const rezervari = await prisma.rezervareEveniment.findMany({
    where: { utilizatorId },
    include: { eveniment: true },
    orderBy: { eveniment: { dataOra: 'asc' } },
  });
  return rezervari.map(descrieRezervare);
}

// RF-17: anularea o poate face doar titularul rezervarii, inainte de eveniment
export async function anuleaza(utilizatorId, rezervareId) {
  const rezervare = await inTranzactie(async (tx) => {
    const r = await tx.rezervareEveniment.findUnique({
      where: { id: rezervareId },
      include: { eveniment: true },
    });
    if (!r) throw new AppError(404, 'Rezervarea nu a fost găsită.');
    if (r.utilizatorId !== utilizatorId)
      throw new AppError(403, 'Nu poți anula rezervarea altcuiva.');
    if (r.status === 'Anulata') throw new AppError(409, 'Rezervarea a fost deja anulată.');
    if (aTrecut(r.eveniment)) throw new AppError(409, 'Evenimentul a avut deja loc.');

    await tx.eveniment.update({
      where: { id: r.evenimentId },
      data: { locuriRezervate: { decrement: 1 } },
    });
    return tx.rezervareEveniment.update({
      where: { id: rezervareId },
      data: { status: 'Anulata' },
      include: { eveniment: true },
    });
  });
  return descrieRezervare(rezervare);
}
