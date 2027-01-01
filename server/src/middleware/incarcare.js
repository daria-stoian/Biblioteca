// Primirea fisierelor trimise din formularul de administrare (multipart/form-data), cu multer
import { mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { AppError } from '../utils/AppError.js';

// Fisierele incarcate stau in server/uploads, folder ignorat de Git
export const DOSAR_COPERTI_INCARCATE = fileURLToPath(
  new URL('../../uploads/coperti/', import.meta.url),
);
export const DOSAR_PDF = fileURLToPath(new URL('../../uploads/pdf/', import.meta.url));
export const DOSAR_POZE = fileURLToPath(new URL('../../uploads/poze/', import.meta.url));
mkdirSync(DOSAR_COPERTI_INCARCATE, { recursive: true });
mkdirSync(DOSAR_PDF, { recursive: true });
mkdirSync(DOSAR_POZE, { recursive: true });

const MB = 1024 * 1024;

function incarcator({ dosar, tipuri, marimeMaximaMb, mesajTip }) {
  return multer({
    storage: multer.diskStorage({
      destination: dosar,
      // Numele il alege serverul; numele trimis de utilizator poate contine caractere periculoase (de exemplu ../)
      filename: (req, fisier, cb) =>
        cb(null, `${Date.now()}-${randomUUID().slice(0, 8)}${tipuri[fisier.mimetype]}`),
    }),
    limits: { fileSize: marimeMaximaMb * MB, files: 1 },
    // Primul filtru: tipul declarat de browser. Continutul real se verifica dupa salvare (utils/fisiere.js)
    fileFilter: (req, fisier, cb) =>
      tipuri[fisier.mimetype] ? cb(null, true) : cb(new AppError(400, mesajTip)),
  }).single('fisier'); // un singur fisier, in campul "fisier"
}

export const primesteCoperta = incarcator({
  dosar: DOSAR_COPERTI_INCARCATE,
  tipuri: { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' },
  marimeMaximaMb: 5,
  mesajTip: 'Coperta trebuie să fie o imagine PNG, JPG sau WEBP.',
});

export const primestePdf = incarcator({
  dosar: DOSAR_PDF,
  tipuri: { 'application/pdf': '.pdf' },
  marimeMaximaMb: 50,
  mesajTip: 'Fișierul trebuie să fie de tip PDF.',
});

export const primestePoza = incarcator({
  dosar: DOSAR_POZE,
  tipuri: { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' },
  marimeMaximaMb: 5,
  mesajTip: 'Poza trebuie să fie o imagine PNG, JPG sau WEBP.',
});
