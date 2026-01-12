
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './database.js';
import authRoutes from './routes/auth.js';
import balanceRoutes from './routes/balance.js';
import transactionRoutes from './routes/transactions.js';
import ratesRoutes from './routes/rates.js';
import { authenticateToken } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Routes
app.get('/', (req, res) => {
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

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 API Documentation: http://localhost:${PORT}/`);
});