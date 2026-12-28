// Lista de dorinte (RF-14): cartile pe care cititorul vrea sa le citeasca mai tarziu
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { intreg } from '../utils/validare.js';

const campuriCarte = {
  id: true,
  titlu: true,
  imagineCoperta: true,
  status: true,
  autor: { select: { numeAutor: true } },
};

export async function listaMea(utilizatorId) {
  return prisma.listaDorinte.findMany({
    where: { utilizatorId },
    orderBy: { dataAdaugare: 'desc' },
    select: { dataAdaugare: true, carte: { select: campuriCarte } },
  });
}

export async function adauga(utilizatorId, corp) {
  const carteId = intreg(corp?.carteId, 'Cartea');
  if (!(await prisma.carte.findUnique({ where: { id: carteId }, select: { id: true } }))) {
    throw new AppError(404, 'Cartea nu a fost găsită.');
  }
  // Cheia tabelului este perechea (utilizator, carte): o carte apare o singura data in lista
  const cheie = { utilizatorId_carteId: { utilizatorId, carteId } };
  if (await prisma.listaDorinte.findUnique({ where: cheie })) {
    throw new AppError(409, 'Cartea este deja în lista ta de dorințe.');
  }
  return prisma.listaDorinte.create({
    data: { utilizatorId, carteId },
    select: { dataAdaugare: true, carte: { select: campuriCarte } },
  });
}

export async function elimina(utilizatorId, carteId) {
  const cheie = { utilizatorId_carteId: { utilizatorId, carteId } };
  if (!(await prisma.listaDorinte.findUnique({ where: cheie }))) {
    throw new AppError(404, 'Cartea nu se află în lista ta de dorințe.');
  }
  await prisma.listaDorinte.delete({ where: cheie });
}
