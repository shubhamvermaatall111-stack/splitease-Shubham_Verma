import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import partyRoutes from './party.routes.js';
import analyticsRoutes from './analytics.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/parties', partyRoutes);
apiRouter.use('/analytics', analyticsRoutes);
