import { Router } from 'express';
import { autentificareOptionala, doarAdministrator } from '../middleware/auth.js';
import { trimite, lista, schimbaStatus, sterge } from '../controllers/contact.controller.js';

const router = Router();

/**
 * @openapi
 * /contact:
 *   post:
 *     summary: Trimite un mesaj prin formularul de contact (RF-05)
 *     description: Public. Dacă cererea are un token valid, mesajul se leagă și de contul utilizatorului.
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [numeExpeditor, emailExpeditor, mesaj]
 *             properties:
 *               numeExpeditor: { type: string, maxLength: 100, example: Ana Popescu }
 *               emailExpeditor: { type: string, maxLength: 150, example: ana@exemplu.ro }
 *               mesaj: { type: string, maxLength: 2000, example: Când se deschide sala de lectură în weekend? }
 *     responses:
 *       201: { description: Mesajul a fost trimis }
 *       400: { description: Câmpuri lipsă sau invalide }
 *   get:
 *     summary: Mesajele primite, cele mai noi primele (RF-23, administrator)
 *     tags: [Administrare]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: status, schema: { type: string, enum: [toate, Necitit, Citit, Raspuns_Trimis], default: toate } }
 *     responses:
 *       200: { description: '{ mesaje, necitite } - necitite = numărul total de mesaje necitite' }
 */
router.post('/', autentificareOptionala, trimite);
router.get('/', doarAdministrator, lista);

/**
 * @openapi
 * /contact/{id}/status:
 *   patch:
 *     summary: Marchează un mesaj ca citit, necitit sau cu răspuns trimis (RF-23, administrator)
 *     tags: [Administrare]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [Necitit, Citit, Raspuns_Trimis] }
 *     responses:
 *       200: { description: Mesajul, cu noul status }
 *       404: { description: Mesajul nu există }
 */
router.patch('/:id/status', doarAdministrator, schimbaStatus);

/**
 * @openapi
 * /contact/{id}:
 *   delete:
 *     summary: Șterge un mesaj (RF-23, administrator)
 *     tags: [Administrare]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Mesajul a fost șters }
 *       404: { description: Mesajul nu există }
 */
router.delete('/:id', doarAdministrator, sterge);

export default router;
