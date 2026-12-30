import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import carteRoutes from './carte.routes.js';
import autorRoutes from './autor.routes.js';
import categorieRoutes from './categorie.routes.js';
import imprumutRoutes from './imprumut.routes.js';
import recenzieRoutes from './recenzie.routes.js';
import listaDorinteRoutes from './listaDorinte.routes.js';
import profilRoutes from './profil.routes.js';
import evenimentRoutes from './eveniment.routes.js';
import rezervareRoutes from './rezervare.routes.js';
import contactRoutes from './contact.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/carti', carteRoutes);
router.use('/autori', autorRoutes);
router.use('/categorii', categorieRoutes);
router.use('/imprumuturi', imprumutRoutes);
router.use('/recenzii', recenzieRoutes);
router.use('/lista-dorinte', listaDorinteRoutes);
router.use('/profil', profilRoutes);
router.use('/evenimente', evenimentRoutes);
router.use('/rezervari', rezervareRoutes);
router.use('/contact', contactRoutes);

export default router;
