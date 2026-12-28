import * as listaService from '../services/listaDorinte.service.js';
import { citesteId } from '../utils/citesteId.js';

// Fiecare utilizator lucreaza doar cu propria lista: id-ul vine din token, nu din cerere
export async function lista(req, res) {
  res.json(await listaService.listaMea(req.utilizator.id));
}

export async function adauga(req, res) {
  res.status(201).json(await listaService.adauga(req.utilizator.id, req.body));
}

export async function elimina(req, res) {
  await listaService.elimina(req.utilizator.id, citesteId(req.params.carteId, 'cărții'));
  res.status(204).end();
}
