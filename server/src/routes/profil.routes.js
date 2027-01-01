import { Router } from 'express';
import { autentificare } from '../middleware/auth.js';
import { primestePoza } from '../middleware/incarcare.js';
import {
  citeste,
  modifica,
  schimbaParola,
  incarcaPoza,
  stergePoza,
} from '../controllers/profil.controller.js';

const router = Router();

router.use(autentificare);

/**
 * @openapi
 * /profil:
 *   get:
 *     summary: Profilul utilizatorului curent (RF-08)
 *     tags: [Profil]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: 'id, numeComplet, email, rol, telefon, adresa, pozaProfil, dataCreare' }
 *       401: { description: Neautentificat }
 *   put:
 *     summary: Modifică numele, telefonul și adresa (RF-08)
 *     tags: [Profil]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [numeComplet]
 *             properties:
 *               numeComplet: { type: string, maxLength: 150, example: Ana Popescu }
 *               telefon: { type: string, maxLength: 20, example: '0722 123 456' }
 *               adresa: { type: string, maxLength: 250, example: 'Str. Unirii 10, Craiova' }
 *     responses:
 *       200: { description: Profilul actualizat }
 *       400: { description: Date invalide }
 */
router.get('/', citeste);
router.put('/', modifica);

/**
 * @openapi
 * /profil/parola:
 *   put:
 *     summary: Schimbă parola; cere parola curentă (RF-08)
 *     tags: [Profil]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [parolaCurenta, parolaNoua]
 *             properties:
 *               parolaCurenta: { type: string }
 *               parolaNoua: { type: string, minLength: 6 }
 *     responses:
 *       204: { description: Parola a fost schimbată }
 *       400: { description: Parola curentă greșită sau parola nouă prea scurtă }
 */
router.put('/parola', schimbaParola);

/**
 * @openapi
 * /profil/poza:
 *   post:
 *     summary: Încarcă poza de profil, PNG, JPG sau WEBP, maximum 5 MB (RF-08)
 *     tags: [Profil]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [fisier]
 *             properties:
 *               fisier: { type: string, format: binary }
 *     responses:
 *       200: { description: Profilul, cu noua poză }
 *       400: { description: Lipsește fișierul, tip greșit sau fișier prea mare }
 *   delete:
 *     summary: Șterge poza de profil (RF-08)
 *     tags: [Profil]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Profilul, fără poză }
 */
router.post('/poza', primestePoza, incarcaPoza);
router.delete('/poza', stergePoza);

export default router;
