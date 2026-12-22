
import 'dotenv/config'; // first, because the modules below read the environment
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { initDatabase } from './database.js';
import authRoutes from './routes/auth.js';
import balanceRoutes from './routes/balance.js';
import transactionRoutes from './routes/transactions.js';
import ratesRoutes from './routes/rates.js';
import { authenticateToken } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

// The web version of the app, built with `npm run build:web` in mobile/.
const WEB_APP = fileURLToPath(new URL('../mobile/dist', import.meta.url));

 
app.use(cors());
app.use(express.json());

 
initDatabase();

 
app.get(existsSync(WEB_APP) ? '/api' : ['/', '/api'], (req, res) => {
  res.json({
    message: 'Currency Exchange API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      balance: '/api/balance',
      transactions: '/api/transactions',
      rates: '/api/rates'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/balance', authenticateToken, balanceRoutes);
app.use('/api/transactions', authenticateToken, transactionRoutes);
app.use('/api/rates', ratesRoutes);

 
if (existsSync(WEB_APP)) {
  app.use(express.static(WEB_APP, { extensions: ['html'] }));
  app.get(/^\/(?!api(\/|$))/, (req, res) => res.sendFile('index.html', { root: WEB_APP }));
}

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 API Documentation: http://localhost:${PORT}/api`);
});