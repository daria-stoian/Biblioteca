import { prisma } from '../lib/prisma.js';
import { AppError } from './AppError.js';

// Tranzactie Serializable: daca doua cereri se suprapun, PostgreSQL anuleaza una (P2034)
export async function inTranzactie(operatie) {
  try {
    return await prisma.$transaction(operatie, { isolationLevel: 'Serializable' });
  } catch (err) {
    if (err.code === 'P2034')
      throw new AppError(409, 'Operația s-a suprapus cu alta. Încearcă din nou.');
    throw err;
  }
}
