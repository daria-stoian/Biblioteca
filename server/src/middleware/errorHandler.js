import multer from 'multer';
import { AppError } from '../utils/AppError.js';
import { config } from '../config/env.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Erori asteptate (reguli, validare)
  if (err instanceof AppError) {
    return res.status(err.status).json({ eroare: err.message });
  }

  // Fisiere incarcate: prea mari sau trimise in alt camp decat "fisier"
  if (err instanceof multer.MulterError) {
    const mesaj =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Fișierul este prea mare (maximum 5 MB pentru imagini și 50 MB pentru PDF).'
        : 'Fișierul trebuie trimis într-un singur câmp, numit „fisier”.';
    return res.status(400).json({ eroare: mesaj });
  }

  // JSON invalid in corpul cererii
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ eroare: 'Corpul cererii nu este un JSON valid.' });
  }

  // Constrangerile bazei de date
  if (err.code === 'P2002') {
    return res.status(409).json({ eroare: 'Există deja o înregistrare cu această valoare.' });
  }
  if (err.code === 'P2003') {
    return res.status(409).json({
      eroare: 'Înregistrarea este folosită în altă parte și nu poate fi modificată sau ștearsă.',
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ eroare: 'Înregistrarea nu a fost găsită.' });
  }

  console.error(err);
  res.status(500).json({
    eroare: 'A apărut o eroare internă.',
    ...(config.nodeEnv === 'development' && { detalii: err.message }),
  });
}
