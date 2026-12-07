// Verificarea continutului fisierelor incarcate si stergerea lor
import { open, unlink } from 'node:fs/promises';

// Primii octeti ai fiecarui format ("semnatura"); un fisier .exe redenumit in .pdf nu ii are
const SEMNATURI = {
  '.png': (b) => b[0] === 0x89 && b.toString('latin1', 1, 4) === 'PNG',
  '.jpg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  '.webp': (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP',
  '.pdf': (b) => b.toString('latin1', 0, 5) === '%PDF-',
};

export async function formatReal(cale) {
  const fisier = await open(cale, 'r');
  try {
    const { buffer } = await fisier.read(Buffer.alloc(12), 0, 12, 0);
    return Object.keys(SEMNATURI).find((extensie) => SEMNATURI[extensie](buffer)) ?? null;
  } finally {
    await fisier.close();
  }
}

// Stergerea nu opreste operatia daca fisierul lipseste deja
export async function stergeFisier(cale) {
  await unlink(cale).catch(() => {});
}
