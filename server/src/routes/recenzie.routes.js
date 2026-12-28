import { Router } from 'express';
import { autentificare } from '../middleware/auth.js';
import { adauga, sterge } from '../controllers/recenzie.controller.js';

const router = Router();

router.use(autentificare);

/**
 * @openapi
 * components:
 *   schemas:
 *     Recenzie:
 *       type: object
 *       properties:
 *         id: { type: integer }
 *         nota: { type: integer, minimum: 1, maximum: 5 }
 *         comentariu: { type: string, nullable: true }
 *         dataPostare: { type: string, format: date-time }
 *         utilizator:
 *           type: object
 *           properties:
 *             id: { type: integer }
 *             numeComplet: { type: string }
 */

/**
 * @openapi
 * /recenzii:
 *   post:
 *     summary: Publică o recenzie pentru o carte împrumutată (RF-15)
 *     description: O singură recenzie pentru fiecare carte. Doar cititorii care au împrumutat cartea cel puțin o dată.
 *     tags: [Recenzii]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [carteId, nota]
 *             properties:
 *               carteId: { type: integer, example: 1 }
 *               nota: { type: integer, minimum: 1, maximum: 5, example: 5 }
 *               comentariu: { type: string, maxLength: 2000, example: O carte care merită citită. }
 *     responses:
 *       201:
 *         description: Recenzia publicată
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Recenzie' }
 *       400: { description: Notă sau comentariu invalid }
 *       401: { description: Neautentificat }
 *       403: { description: Utilizatorul nu a împrumutat cartea }
 *       404: { description: Cartea nu există }
 *       409: { description: Există deja o recenzie a utilizatorului pentru această carte }
 */
router.post('/', adauga);

/**
 * @openapi
 * /recenzii/{id}:
 *   delete:
 *     summary: Șterge o recenzie proprie; administratorul poate șterge orice recenzie (RF-15)
 *     tags: [Recenzii]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Recenzia a fost ștearsă }
 *       403: { description: Recenzia aparține altui utilizator }
 *       404: { description: Recenzia nu există }
 */
router.delete('/:id', sterge);

export default router;
