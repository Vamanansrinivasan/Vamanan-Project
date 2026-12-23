import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import pool from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import bootstrapRouter from './routes/bootstrap.js';
import authRouter from './routes/auth.js';
import inventoryRouter from './routes/inventory.js';
import menuRouter from './routes/menu.js';
import billingRouter from './routes/billing.js';
import employeesRouter from './routes/employees.js';
import analysisRouter from './routes/analysis.js';
import summaryRouter from './routes/summary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// Health check (reports both Express server and MySQL connectivity)
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      server: 'running',
      database: 'connected',
      databaseName: process.env.DB_NAME || 'smartstock_db'
    });
  } catch (err) {
    res.status(503).json({
      status: 'degraded',
      server: 'running',
      database: 'disconnected',
      error: err.message
    });
  }
});

// REST API routes
app.use('/api/bootstrap', bootstrapRouter);
app.use('/api/auth', authRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/menu', menuRouter);
app.use('/api/bills', billingRouter);
app.use('/api/employees', employeesRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/summary', summaryRouter);

// Serve built React app in production
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`SmartStock API server listening on http://localhost:${PORT}`);
});
