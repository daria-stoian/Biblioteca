// Profilul utilizatorului (RF-08): nume, telefon, adresa, poza de profil si schimbarea parolei
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { rename } from 'node:fs/promises';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { text } from '../utils/validare.js';
import { formatReal, stergeFisier } from '../utils/fisiere.js';
import { DOSAR_POZE } from '../middleware/incarcare.js';
import { LUNGIME_MINIMA_PAROLA, RUNDE_BCRYPT } from './auth.service.js';

// Aceleasi campuri ca la autentificare, plus data crearii contului; niciodata parolaHash
const campuriProfil = {
  id: true,
  numeComplet: true,
  email: true,
  rol: true,
  telefon: true,
  adresa: true,
  pozaProfil: true,
  dataCreare: true,
};

const TELEFON_REGEX = /^\+?[0-9 ()-]{6,20}$/;

export async function profil(id) {
  const utilizator = await prisma.utilizator.findUnique({ where: { id }, select: campuriProfil });
  if (!utilizator) throw new AppError(404, 'Utilizatorul nu mai există.');
  return utilizator;
}

// Emailul nu se schimba aici: este identitatea contului
export async function modificaProfil(id, corp) {
  const date = {
    numeComplet: text(corp?.numeComplet, 'Numele complet', { obligatoriu: true, max: 150 }),
    telefon: text(corp?.telefon, 'Telefonul', { max: 20 }),
    adresa: text(corp?.adresa, 'Adresa', { max: 250 }),
  };
  if (date.telefon && !TELEFON_REGEX.test(date.telefon)) {
    throw new AppError(
      400,
      'Telefonul poate conține doar cifre, spații, paranteze, cratime și + la început.',
    );
  }
  return prisma.utilizator.update({ where: { id }, data: date, select: campuriProfil });
}

export async function schimbaParola(id, corp) {
  const { parolaCurenta, parolaNoua } = corp ?? {};
  if (!parolaCurenta || !parolaNoua)
    throw new AppError(400, 'Completează parola curentă și parola nouă.');
  if (parolaNoua.length < LUNGIME_MINIMA_PAROLA) {
    throw new AppError(
      400,
      `Parola nouă trebuie să aibă cel puțin ${LUNGIME_MINIMA_PAROLA} caractere.`,
    );
  }

  const utilizator = await prisma.utilizator.findUnique({ where: { id } });
  if (!utilizator) throw new AppError(404, 'Utilizatorul nu mai există.');
  // 400, nu 401: in client, 401 inseamna sesiune expirata si ar deconecta utilizatorul
  if (!(await bcrypt.compare(parolaCurenta, utilizator.parolaHash))) {
    throw new AppError(400, 'Parola curentă nu este corectă.');
  }

  await prisma.utilizator.update({
    where: { id },
    data: { parolaHash: await bcrypt.hash(parolaNoua, RUNDE_BCRYPT) },
  });
}

// Pozele incarcate se pastreaza in uploads/poze si se servesc la /poze-profil
const caleaPozei = (pozaProfil) => path.join(DOSAR_POZE, path.basename(pozaProfil));

export async function seteazaPoza(id, fisier) {
  if (!fisier) throw new AppError(400, 'Alege o imagine.');

  // Ca la coperte: formatul se ia din continut, iar fisierul primeste extensia lui reala
  const format = await formatReal(fisier.path);
  if (!['.png', '.jpg', '.webp'].includes(format)) {
    await stergeFisier(fisier.path);
    throw new AppError(400, 'Fișierul nu este o imagine PNG, JPG sau WEBP.');
  }
  let nume = fisier.filename;
  if (path.extname(nume) !== format) {
    nume = path.basename(nume, path.extname(nume)) + format;
    await rename(fisier.path, path.join(DOSAR_POZE, nume));
  }

  const { pozaProfil: veche } = await prisma.utilizator.findUnique({
    where: { id },
    select: { pozaProfil: true },
  });
  const utilizator = await prisma.utilizator.update({
    where: { id },
    data: { pozaProfil: `/poze-profil/${nume}` },
    select: campuriProfil,
  });
  if (veche) await stergeFisier(caleaPozei(veche));
  return utilizator;
}

export async function stergePoza(id) {
  const { pozaProfil } = await prisma.utilizator.findUnique({
    where: { id },
    select: { pozaProfil: true },
  });
  const utilizator = await prisma.utilizator.update({
    where: { id },
    data: { pozaProfil: null },
    select: campuriProfil,
  });
  if (pozaProfil) await stergeFisier(caleaPozei(pozaProfil));
  return utilizator;
}
