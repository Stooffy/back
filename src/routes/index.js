import { Router } from 'express';
import contactRequestRoutes from './contact-request/index.js';
import catalogRoutes from './catalog/index.js';
import orderCheckoutRoutes from './order-checkout/index.js';

const router = Router();

router.use('', contactRequestRoutes);
router.use('', catalogRoutes);
router.use('', orderCheckoutRoutes);

export default router;
