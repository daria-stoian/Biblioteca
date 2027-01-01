import * as evenimentService from '../services/eveniment.service.js';
import * as rezervareService from '../services/rezervare.service.js';
import { citesteId } from '../utils/citesteId.js';

export async function lista(req, res) {
  res.json(await evenimentService.listaEvenimente({ perioada: req.query.perioada }));
}

export async function detalii(req, res) {
  res.json(await evenimentService.detaliiEveniment(citesteId(req.params.id, 'evenimentului')));
}

export async function adauga(req, res) {
  res.status(201).json(await evenimentService.adaugaEveniment(req.body));
}

export async function modifica(req, res) {
  res.json(
    await evenimentService.modificaEveniment(citesteId(req.params.id, 'evenimentului'), req.body),
  );
}

export async function sterge(req, res) {
  await evenimentService.stergeEveniment(citesteId(req.params.id, 'evenimentului'));
  res.status(204).end();
}

export async function rezerva(req, res) {
  res
    .status(201)
    .json(
      await rezervareService.rezerva(req.utilizator.id, citesteId(req.params.id, 'evenimentului')),
    );
}
