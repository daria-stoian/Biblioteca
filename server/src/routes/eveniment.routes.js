import { Router } from 'express';
import { autentificare, doarAdministrator } from '../middleware/auth.js';
import {
  lista,
  detalii,
  adauga,
  modifica,
  sterge,
  rezerva,
} from '../controllers/eveniment.controller.js';

const router = Router();

/**
 * @openapi
 * components:
 *   schemas:
 *     Eveniment:
 *       type: object
 *       properties:
 *         id: { type: integer }
 *         titluEveniment: { type: string }
 *         descriere: { type: string, nullable: true }
 *         dataOra: { type: string, format: date-time }
 *         locatie: { type: string, nullable: true }
 *         locuriDisponibile: { type: integer, description: Capacitatea evenimentului }
 *         locuriRezervate: { type: integer }
 *         locuriLibere: { type: integer }
 *     DateEveniment:
 *       type: object
 *       required: [titluEveniment, dataOra, locuriDisponibile]
 *       properties:
 *         titluEveniment: { type: string, maxLength: 200, example: Seară de lectură }
 *         descriere: { type: string, maxLength: 2000 }
 *         dataOra: { type: string, format: date-time, example: '2027-02-15T18:00:00+02:00' }
 *         locatie: { type: string, maxLength: 200, example: Sala de lectură }
 *         locuriDisponibile: { type: integer, minimum: 1, example: 30 }
 */

/**
 * @openapi
 * /evenimente:
 *   get:
 *     summary: Lista evenimentelor viitoare sau trecute (RF-04)
 *     tags: [Evenimente]
 *     parameters:
 *       - { in: query, name: perioada, schema: { type: string, enum: [viitoare, trecute], default: viitoare } }
 *     responses:
 *       200:
 *         description: Evenimentele, cu locurile libere
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/Eveniment' } }
 *   post:
 *     summary: Adaugă un eveniment (RF-22, administrator)
 *     tags: [Administrare]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DateEveniment' }
 *     responses:
 *       201: { description: Evenimentul creat }
 *       400: { description: Date invalide sau dată în trecut }
 */
router.get('/', lista);
router.post('/', doarAdministrator, adauga);

/**
 * @openapi
 * /evenimente/{id}:
 *   get:
 *     summary: Detaliile unui eveniment (RF-04)
 *     tags: [Evenimente]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Evenimentul }
 *       404: { description: Evenimentul nu există }
 *   put:
 *     summary: Modifică un eveniment (RF-22, administrator)
 *     tags: [Administrare]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DateEveniment' }
 *     responses:
 *       200: { description: Evenimentul modificat }
 *       409: { description: Locurile ar scădea sub numărul rezervărilor active }
 *   delete:
 *     summary: Șterge un eveniment (RF-22, administrator)
 *     tags: [Administrare]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Evenimentul a fost șters }
 *       409: { description: Eveniment viitor cu rezervări active }
 */
router.get('/:id', detalii);
router.put('/:id', doarAdministrator, modifica);
router.delete('/:id', doarAdministrator, sterge);

/**
 * @openapi
 * /evenimente/{id}/rezervari:
 *   post:
 *     summary: Rezervă un loc la un eveniment (RF-16)
 *     description: Doar pentru evenimente viitoare, cu locuri libere, fără o altă rezervare activă a utilizatorului.
 *     tags: [Evenimente]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       201: { description: Rezervarea creată }
 *       404: { description: Evenimentul nu există }
 *       409: { description: Eveniment trecut, fără locuri libere sau rezervare deja existentă }
 */
router.post('/:id/rezervari', autentificare, rezerva);

export default router;
