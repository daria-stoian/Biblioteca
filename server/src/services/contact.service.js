// Mesajele de contact: trimiterea (RF-05) si citirea lor de catre administrator (RF-23)
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { text, dinLista } from '../utils/validare.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const STATUSURI_MESAJ = ['Necitit', 'Citit', 'Raspuns_Trimis'];

// Oricine poate trimite un mesaj; daca e autentificat, mesajul se leaga si de contul lui
export async function trimiteMesaj(corp, utilizatorId = null) {
  const date = {
    numeExpeditor: text(corp?.numeExpeditor, 'Numele', { obligatoriu: true, max: 100 }),
    emailExpeditor: text(corp?.emailExpeditor, 'Emailul', {
      obligatoriu: true,
      max: 150,
    })?.toLowerCase(),
    mesaj: text(corp?.mesaj, 'Mesajul', { obligatoriu: true, max: 2000 }),
    utilizatorId,
  };
  if (!EMAIL_REGEX.test(date.emailExpeditor))
    throw new AppError(400, 'Adresa de email nu este validă.');
  await prisma.contact.create({ data: date });
}

// ADMINISTRARE (RF-23)

export async function listaMesaje({ status } = {}) {
  const where =
    status && status !== 'toate' ? { status: dinLista(status, 'Statusul', STATUSURI_MESAJ) } : {};
  const [mesaje, necitite] = await Promise.all([
    prisma.contact.findMany({
      where,
      orderBy: { dataTrimitere: 'desc' },
      include: { utilizator: { select: { id: true, numeComplet: true } } },
    }),
    prisma.contact.count({ where: { status: 'Necitit' } }),
  ]);
  return { mesaje, necitite };
}

export async function schimbaStatus(id, status) {
  if (!(await prisma.contact.findUnique({ where: { id } })))
    throw new AppError(404, 'Mesajul nu a fost găsit.');
  return prisma.contact.update({
    where: { id },
    data: { status: dinLista(status, 'Statusul', STATUSURI_MESAJ) },
  });
}

export async function stergeMesaj(id) {
  if (!(await prisma.contact.findUnique({ where: { id } })))
    throw new AppError(404, 'Mesajul nu a fost găsit.');
  await prisma.contact.delete({ where: { id } });
}
