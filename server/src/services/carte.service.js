import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { readdir, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { DOSAR_COPERTI_INCARCATE, DOSAR_PDF } from '../middleware/incarcare.js';
import { formatReal, stergeFisier } from '../utils/fisiere.js';
import { raspunsPaginat } from '../utils/paginare.js';
import { text, intreg, dinLista } from '../utils/validare.js';

// Ce se afiseaza pe fiecare carte din catalog
const campuriLista = {
  id: true,
  titlu: true,
  anPublicare: true,
  imagineCoperta: true,
  status: true,
  autor: { select: { id: true, numeAutor: true } },
  categorie: { select: { id: true, numeCategorie: true } },
};

// Cautare dupa titlu si filtrare dupa categorie
export async function listaCarti({ cautare, categorieId, paginare }) {
  const where = {};
  if (cautare?.trim()) where.titlu = { contains: cautare.trim(), mode: 'insensitive' };
  if (categorieId) where.categorieId = categorieId;

  // Cele doua interogari pornesc in paralel, pagina curenta si numarul total de rezultate
  const [carti, total] = await Promise.all([
    prisma.carte.findMany({
      where,
      orderBy: { titlu: 'asc' },
      skip: paginare.skip,
      take: paginare.take,
      select: campuriLista,
    }),
    prisma.carte.count({ where }),
  ]);

  return raspunsPaginat(carti, total, paginare);
}

// Pagina de start
const NUMAR_RECOMANDARI = 6;
const oZecimala = (x) => Math.round(x * 10) / 10;

export async function recomandari() {
  const [note, imprumuturi, celeMaiNoi] = await Promise.all([
    prisma.recenzie.groupBy({
      by: ['carteId'],
      _avg: { nota: true },
      _count: { nota: true },
      orderBy: [{ _avg: { nota: 'desc' } }, { _count: { nota: 'desc' } }],
      take: NUMAR_RECOMANDARI,
    }),
    prisma.imprumut.groupBy({
      by: ['carteId'],
      _count: { carteId: true },
      orderBy: { _count: { carteId: 'desc' } },
      take: NUMAR_RECOMANDARI,
    }),
    // Cele mai mari id-uri sunt cele mai noi
    prisma.carte.findMany({
      orderBy: { id: 'desc' },
      take: NUMAR_RECOMANDARI,
      select: campuriLista,
    }),
  ]);

  // Datele cartilor din primele doua liste
  const iduri = [...new Set([...note, ...imprumuturi].map((g) => g.carteId))];
  const carti = await prisma.carte.findMany({ where: { id: { in: iduri } }, select: campuriLista });
  const dupaId = new Map(carti.map((c) => [c.id, c]));

  return {
    celeMaiBineNotate: note.map((g) => ({
      ...dupaId.get(g.carteId),
      notaMedie: oZecimala(g._avg.nota),
      numarRecenzii: g._count.nota,
    })),
    celeMaiImprumutate: imprumuturi.map((g) => ({
      ...dupaId.get(g.carteId),
      numarImprumuturi: g._count.carteId,
    })),
    celeMaiNoi,
  };
}

// Autor, categorie, descriere, coperta, disponibilitate si recenzii
export async function detaliiCarte(id) {
  const carte = await prisma.carte.findUnique({
    where: { id },
    include: {
      autor: { select: { id: true, numeAutor: true, biografie: true } },
      categorie: { select: { id: true, numeCategorie: true } },
      recenzii: {
        orderBy: { dataPostare: 'desc' },
        select: {
          id: true,
          nota: true,
          comentariu: true,
          dataPostare: true,
          utilizator: { select: { id: true, numeComplet: true } },
        },
      },
    },
  });

  if (!carte) throw new AppError(404, 'Cartea nu a fost găsită.');

  // Fisierul PDF nu se trimite: descarcarea e permisa doar cu imprumut activ
  const { fisierPdf, ...rest } = carte;
  const note = carte.recenzii.map((r) => r.nota);

  return {
    ...rest,
    arePdf: Boolean(fisierPdf),
    disponibila: carte.status === 'Disponibil',
    notaMedie: note.length ? oZecimala(note.reduce((a, b) => a + b, 0) / note.length) : null,
    numarRecenzii: note.length,
  };
}

// ADMINISTRARE
const DOSAR_COPERTI = new URL('../../public/coperti/', import.meta.url);

// Copertele existente pe server, din care administratorul alege una:
// cele din proiect (public/coperti) si cele incarcate (uploads/coperti), servite toate la /coperti
export async function copertiDisponibile() {
  const fisiere = [...(await readdir(DOSAR_COPERTI)), ...(await readdir(DOSAR_COPERTI_INCARCATE))];
  return fisiere
    .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
    .sort()
    .map((f) => `/coperti/${f}`);
}

// Verifica si curata datele din formular; arunca 400 cu un mesaj clar la prima problema
async function dateCarte(corp) {
  const date = {
    titlu: text(corp.titlu, 'Titlul', { obligatoriu: true, max: 200 }),
    isbn: text(corp.isbn, 'ISBN-ul', { max: 20 }),
    anPublicare: intreg(corp.anPublicare, 'Anul publicării', {
      min: 1000,
      max: new Date().getFullYear() + 1,
    }),
    numarPagini: intreg(corp.numarPagini, 'Numărul de pagini', { min: 1, max: 20000 }),
    descriere: text(corp.descriere, 'Descrierea', { max: 2000 }),
    imagineCoperta: text(corp.imagineCoperta, 'Coperta', { max: 300 }),
    status: dinLista(corp.status ?? 'Disponibil', 'Statusul', ['Disponibil', 'Indisponibil']),
    autorId: intreg(corp.autorId, 'Autorul'),
    categorieId: intreg(corp.categorieId, 'Categoria'),
  };

  if (date.imagineCoperta && !(await copertiDisponibile()).includes(date.imagineCoperta)) {
    throw new AppError(400, 'Coperta aleasă nu există pe server.');
  }
  if (!(await prisma.autor.findUnique({ where: { id: date.autorId } }))) {
    throw new AppError(400, 'Autorul ales nu există.');
  }
  if (!(await prisma.categorie.findUnique({ where: { id: date.categorieId } }))) {
    throw new AppError(400, 'Categoria aleasă nu există.');
  }
  return date;
}

async function verificaIsbnUnic(isbn, idExclus) {
  if (!isbn) return;
  const existenta = await prisma.carte.findUnique({ where: { isbn } });
  if (existenta && existenta.id !== idExclus) {
    throw new AppError(409, `ISBN-ul ${isbn} aparține deja cărții „${existenta.titlu}”.`);
  }
}

export async function adaugaCarte(corp) {
  const date = await dateCarte(corp);
  await verificaIsbnUnic(date.isbn);
  return prisma.carte.create({ data: date, select: campuriLista });
}

export async function modificaCarte(id, corp) {
  const existenta = await prisma.carte.findUnique({ where: { id } });
  if (!existenta) throw new AppError(404, 'Cartea nu a fost găsită.');
  const date = await dateCarte(corp);
  await verificaIsbnUnic(date.isbn, id);
  const carte = await prisma.carte.update({ where: { id }, data: date, select: campuriLista });
  if (existenta.imagineCoperta !== date.imagineCoperta)
    await stergeCopertaNefolosita(existenta.imagineCoperta);
  return carte;
}

// Marcarea rapida ca disponibila / indisponibila, fara formularul complet
export async function schimbaStatus(id, status) {
  dinLista(status, 'Statusul', ['Disponibil', 'Indisponibil']);
  if (!(await prisma.carte.findUnique({ where: { id } })))
    throw new AppError(404, 'Cartea nu a fost găsită.');
  return prisma.carte.update({ where: { id }, data: { status }, select: campuriLista });
}

// O carte cu istoric (imprumuturi sau recenzii) nu se sterge: istoricul trebuie pastrat
export async function stergeCarte(id) {
  const carte = await prisma.carte.findUnique({
    where: { id },
    select: { titlu: true, _count: { select: { imprumuturi: true, recenzii: true } } },
  });
  if (!carte) throw new AppError(404, 'Cartea nu a fost găsită.');
  if (carte._count.imprumuturi > 0 || carte._count.recenzii > 0) {
    throw new AppError(
      409,
      `„${carte.titlu}” are împrumuturi sau recenzii și nu poate fi ștearsă. O poți marca drept indisponibilă.`,
    );
  }
  const stearsa = await prisma.carte.delete({ where: { id } });
  await stergeCopertaNefolosita(stearsa.imagineCoperta);
  if (stearsa.fisierPdf) await stergeFisier(path.join(DOSAR_PDF, stearsa.fisierPdf));
}

// O coperta incarcata se sterge de pe disc cand nicio carte nu o mai foloseste
async function stergeCopertaNefolosita(imagineCoperta) {
  if (!imagineCoperta) return;
  const cale = path.join(DOSAR_COPERTI_INCARCATE, path.basename(imagineCoperta));
  if (!existsSync(cale)) return;
  if ((await prisma.carte.count({ where: { imagineCoperta } })) === 0) await stergeFisier(cale);
}

// Pasi comuni: fisierul exista, cartea exista, continutul este unul dintre formatele acceptate, intoarce cartea si numele final al fisierului
async function verificaFisierPrimit(id, fisier, { formate, mesajLipsa, mesajInvalid }) {
  if (!fisier) throw new AppError(400, mesajLipsa);
  const carte = await prisma.carte.findUnique({ where: { id } });
  if (!carte) {
    await stergeFisier(fisier.path);
    throw new AppError(404, 'Cartea nu a fost găsită.');
  }
  const format = await formatReal(fisier.path);
  if (!formate.includes(format)) {
    await stergeFisier(fisier.path);
    throw new AppError(400, mesajInvalid);
  }
  // Extensia a venit din tipul declarat de browser, care se ia dupa numele fisierului.
  // O imagine WEBP salvata cu numele .jpg primeste aici extensia ei reala.
  let nume = fisier.filename;
  if (path.extname(nume) !== format) {
    nume = path.basename(nume, path.extname(nume)) + format;
    await rename(fisier.path, path.join(path.dirname(fisier.path), nume));
  }
  return { carte, nume };
}

export async function seteazaCoperta(id, fisier) {
  const { carte, nume } = await verificaFisierPrimit(id, fisier, {
    formate: ['.png', '.jpg', '.webp'],
    mesajLipsa: 'Alege o imagine pentru copertă.',
    mesajInvalid:
      'Fișierul nu este o imagine PNG, JPG sau WEBP. Dacă vine de pe internet, poate fi în alt format (de exemplu AVIF): deschide-l în Paint și salvează-l ca PNG.',
  });
  const actualizata = await prisma.carte.update({
    where: { id },
    data: { imagineCoperta: `/coperti/${nume}` },
    select: campuriLista,
  });
  await stergeCopertaNefolosita(carte.imagineCoperta);
  return actualizata;
}

export async function seteazaPdf(id, fisier) {
  const { carte, nume } = await verificaFisierPrimit(id, fisier, {
    formate: ['.pdf'],
    mesajLipsa: 'Alege un fișier PDF.',
    mesajInvalid: 'Fișierul trimis nu este un PDF valid.',
  });
  await prisma.carte.update({ where: { id }, data: { fisierPdf: nume } });
  if (carte.fisierPdf) await stergeFisier(path.join(DOSAR_PDF, carte.fisierPdf));
  return { arePdf: true };
}

export async function stergePdf(id) {
  const carte = await prisma.carte.findUnique({ where: { id } });
  if (!carte) throw new AppError(404, 'Cartea nu a fost găsită.');
  if (!carte.fisierPdf) return;
  await prisma.carte.update({ where: { id }, data: { fisierPdf: null } });
  await stergeFisier(path.join(DOSAR_PDF, carte.fisierPdf));
}

// PDF-ul il poate citi doar cine are cartea imprumutata acum (si administratorul)
export async function pdfPentruCitire(id, utilizator) {
  const carte = await prisma.carte.findUnique({
    where: { id },
    select: { titlu: true, fisierPdf: true },
  });
  if (!carte) throw new AppError(404, 'Cartea nu a fost găsită.');
  if (!carte.fisierPdf) throw new AppError(404, 'Această carte nu are versiune PDF.');

  if (utilizator.rol !== 'Administrator') {
    const imprumut = await prisma.imprumut.findFirst({
      where: { carteId: id, utilizatorId: utilizator.id, dataReturnare: null },
    });
    if (!imprumut) throw new AppError(403, 'Poți citi PDF-ul doar cât timp ai cartea împrumutată.');
  }

  // basename: in baza se pastreaza doar numele fisierului, niciodata o cale
  const cale = path.join(DOSAR_PDF, path.basename(carte.fisierPdf));
  if (!existsSync(cale)) throw new AppError(404, 'Fișierul PDF nu a fost găsit pe server.');
  return { cale, titlu: carte.titlu };
}
