import * as recenzieService from '../services/recenzie.service.js';
import { citesteId } from '../utils/citesteId.js';

export async function adauga(req, res) {
  res.status(201).json(await recenzieService.adaugaRecenzie(req.utilizator.id, req.body));
}

export async function sterge(req, res) {
  await recenzieService.stergeRecenzie(citesteId(req.params.id, 'recenziei'), req.utilizator);
  res.status(204).end();
}
