import cors from 'cors';
import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';

const app: Express = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    service: 'vendorhub-backend',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

export default app;
