import * as rezervareService from '../services/rezervare.service.js';
import { citesteId } from '../utils/citesteId.js';

export async function aleMele(req, res) {
  res.json(await rezervareService.rezervarileMele(req.utilizator.id));
}

export async function anuleaza(req, res) {
  res.json(
    await rezervareService.anuleaza(req.utilizator.id, citesteId(req.params.id, 'rezervării')),
  );
}
