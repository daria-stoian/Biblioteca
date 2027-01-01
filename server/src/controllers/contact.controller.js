import * as contactService from '../services/contact.service.js';
import { citesteId } from '../utils/citesteId.js';

export async function trimite(req, res) {
  await contactService.trimiteMesaj(req.body, req.utilizator?.id ?? null);
  res
    .status(201)
    .json({ mesaj: 'Mesajul tău a fost trimis. Îți vom răspunde pe email cât mai curând.' });
}

export async function lista(req, res) {
  res.json(await contactService.listaMesaje({ status: req.query.status }));
}

export async function schimbaStatus(req, res) {
  res.json(
    await contactService.schimbaStatus(citesteId(req.params.id, 'mesajului'), req.body?.status),
  );
}

export async function sterge(req, res) {
  await contactService.stergeMesaj(citesteId(req.params.id, 'mesajului'));
  res.status(204).end();
}
