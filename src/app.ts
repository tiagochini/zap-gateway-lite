import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { errorMiddleware } from './middlewares/error.middleware.js';
import { healthRoutes } from './routes/health.routes.js';
import { instancesRoutes } from './routes/instances.routes.js';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/health', healthRoutes);
app.use('/instances', instancesRoutes);

app.use(errorMiddleware);
