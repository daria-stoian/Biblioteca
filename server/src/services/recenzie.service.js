// Recenziile cartilor (RF-15): o nota de la 1 la 5 si un comentariu optional
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { intreg, text } from '../utils/validare.js';

// Ce se trimite clientului pentru o recenzie (aceeasi forma ca in detaliile cartii)
const campuriRecenzie = {
  id: true,
  nota: true,
  comentariu: true,
  dataPostare: true,
  utilizator: { select: { id: true, numeComplet: true } },
};

export async function adaugaRecenzie(utilizatorId, corp) {
  const carteId = intreg(corp?.carteId, 'Cartea');
  const nota = intreg(corp?.nota, 'Nota', { min: 1, max: 5 });
  const comentariu = text(corp?.comentariu, 'Comentariul', { max: 2000 });

  if (!(await prisma.carte.findUnique({ where: { id: carteId }, select: { id: true } }))) {
    throw new AppError(404, 'Cartea nu a fost găsită.');
  }

  // Recenzia o poate scrie doar cine a avut cartea: a imprumutat-o cel putin o data
  const imprumut = await prisma.imprumut.findFirst({
    where: { carteId, utilizatorId },
    select: { id: true },
  });
  if (!imprumut)
    throw new AppError(403, 'Poți scrie o recenzie doar pentru o carte pe care ai împrumutat-o.');

  // Cel mult o recenzie pentru fiecare carte (garantat si de @@unique in baza de date)
  const existenta = await prisma.recenzie.findFirst({
    where: { carteId, utilizatorId },
    select: { id: true },
  });
  if (existenta) throw new AppError(409, 'Ai publicat deja o recenzie pentru această carte.');

  return prisma.recenzie.create({
    data: { carteId, utilizatorId, nota, comentariu },
    select: campuriRecenzie,
  });
}

// Recenzia o poate sterge autorul ei; administratorul poate sterge orice recenzie (moderare)
export async function stergeRecenzie(id, utilizator) {
  const recenzie = await prisma.recenzie.findUnique({
    where: { id },
    select: { utilizatorId: true },
  });
  if (!recenzie) throw new AppError(404, 'Recenzia nu a fost găsită.');
  if (recenzie.utilizatorId !== utilizator.id && utilizator.rol !== 'Administrator') {
    throw new AppError(403, 'Poți șterge doar recenziile tale.');
  }
  await prisma.recenzie.delete({ where: { id } });
}
