import { Router } from 'express';
import { autentificare } from '../middleware/auth.js';
import { aleMele, anuleaza } from '../controllers/rezervare.controller.js';

const router = Router();

router.use(autentificare);

/**
 * @openapi
 * /rezervari/ale-mele:
 *   get:
 *     summary: Rezervările utilizatorului curent (RF-17)
 *     description: Statusul este Activa, Anulata sau Finalizata (rezervare activă la un eveniment trecut).
 *     tags: [Evenimente]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Rezervările, cu evenimentul fiecăreia }
 */
router.get('/ale-mele', aleMele);

/**
 * @openapi
 * /rezervari/{id}/anulare:
 *   post:
 *     summary: Anulează o rezervare proprie, înainte de eveniment (RF-17)
 *     tags: [Evenimente]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Rezervarea anulată }
 *       403: { description: Rezervarea aparține altui utilizator }
 *       409: { description: Rezervare deja anulată sau eveniment trecut }
 */
router.post('/:id/anulare', anuleaza);

export default router;
