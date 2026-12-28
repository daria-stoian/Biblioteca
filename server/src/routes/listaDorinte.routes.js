import { Router } from 'express';
import { autentificare } from '../middleware/auth.js';
import { lista, adauga, elimina } from '../controllers/listaDorinte.controller.js';

const router = Router();

router.use(autentificare);

/**
 * @openapi
 * /lista-dorinte:
 *   get:
 *     summary: Lista de dorințe a utilizatorului curent, cele mai noi primele (RF-14)
 *     tags: [Lista de dorințe]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Cărțile din listă, cu data adăugării
 *       401: { description: Neautentificat }
 *   post:
 *     summary: Adaugă o carte în lista de dorințe (RF-14)
 *     tags: [Lista de dorințe]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [carteId]
 *             properties:
 *               carteId: { type: integer, example: 1 }
 *     responses:
 *       201: { description: Cartea a fost adăugată }
 *       404: { description: Cartea nu există }
 *       409: { description: Cartea este deja în listă }
 */
router.get('/', lista);
router.post('/', adauga);

/**
 * @openapi
 * /lista-dorinte/{carteId}:
 *   delete:
 *     summary: Scoate o carte din lista de dorințe (RF-14)
 *     tags: [Lista de dorințe]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: carteId, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Cartea a fost scoasă din listă }
 *       404: { description: Cartea nu se află în listă }
 */
router.delete('/:carteId', elimina);

export default router;
