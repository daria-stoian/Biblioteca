import * as carteService from '../services/carte.service.js';
import { citestePaginare } from '../utils/paginare.js';
import { citesteId } from '../utils/citesteId.js';

export async function lista(req, res) {
  const { cautare, categorieId } = req.query;
  const rezultat = await carteService.listaCarti({
    cautare,
    categorieId: categorieId ? citesteId(categorieId, 'categoriei') : undefined,
    paginare: citestePaginare(req.query),
  });
  res.json(rezultat);
}

export async function recomandari(req, res) {
  res.json(await carteService.recomandari());
}

export async function detalii(req, res) {
  res.json(await carteService.detaliiCarte(citesteId(req.params.id, 'cărții')));
}

// Administrare
export async function coperti(req, res) {
  res.json(await carteService.copertiDisponibile());
}

export async function adauga(req, res) {
  res.status(201).json(await carteService.adaugaCarte(req.body ?? {}));
}

export async function modifica(req, res) {
  res.json(await carteService.modificaCarte(citesteId(req.params.id, 'cărții'), req.body ?? {}));
}

export async function schimbaStatus(req, res) {
  res.json(await carteService.schimbaStatus(citesteId(req.params.id, 'cărții'), req.body?.status));
}

export async function sterge(req, res) {
  await carteService.stergeCarte(citesteId(req.params.id, 'cărții'));
  res.status(204).end();
}

// Fisiere: coperta si PDF
export async function incarcaCoperta(req, res) {
  res.json(await carteService.seteazaCoperta(citesteId(req.params.id, 'cărții'), req.file));
}

export async function incarcaPdf(req, res) {
  res.json(await carteService.seteazaPdf(citesteId(req.params.id, 'cărții'), req.file));
}

export async function stergePdf(req, res) {
  await carteService.stergePdf(citesteId(req.params.id, 'cărții'));
  res.status(204).end();
}

// PDF-ul se deschide in browser (inline), nu se descarca automat
export async function citestePdf(req, res) {
  const { cale, titlu } = await carteService.pdfPentruCitire(
    citesteId(req.params.id, 'cărții'),
    req.utilizator,
  );
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(titlu)}.pdf`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.sendFile(cale);
}
