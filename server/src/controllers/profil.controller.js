import * as profilService from '../services/profil.service.js';

// Toate operatiile privesc utilizatorul din token: nimeni nu poate modifica profilul altcuiva
export async function citeste(req, res) {
  res.json(await profilService.profil(req.utilizator.id));
}

export async function modifica(req, res) {
  res.json(await profilService.modificaProfil(req.utilizator.id, req.body));
}

export async function schimbaParola(req, res) {
  await profilService.schimbaParola(req.utilizator.id, req.body);
  res.status(204).end();
}

export async function incarcaPoza(req, res) {
  res.json(await profilService.seteazaPoza(req.utilizator.id, req.file));
}

export async function stergePoza(req, res) {
  res.json(await profilService.stergePoza(req.utilizator.id));
}
