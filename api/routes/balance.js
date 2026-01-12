import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get all wallet balances
router.get('/', (req, res) => {
  try {
    const wallets = db.prepare(`
      SELECT currency_code, balance, updated_at 
      FROM wallets 
      WHERE user_id = ?
      ORDER BY currency_code
    `).all(req.user.userId);

    res.json({ wallets });
  } catch (error) {
    console.error('Balance fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch balances' });
  }
});

// Deposit funds (simulated virtual transfer)
router.post('/deposit', (req, res) => {
  try {
    const { amount, currency = 'PLN' } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Check if wallet exists, create if not
    let wallet = db.prepare(
      'SELECT id, balance FROM wallets WHERE user_id = ? AND currency_code = ?'
    ).get(req.user.userId, currency);

    if (!wallet) {
      db.prepare(
        'INSERT INTO wallets (user_id, currency_code, balance) VALUES (?, ?, ?)'
      ).run(req.user.userId, currency, amount);
    } else {
      db.prepare(
        'UPDATE wallets SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).run(amount, wallet.id);
    }

    // Record transaction
    db.prepare(`
      INSERT INTO transactions (user_id, transaction_type, from_currency, to_currency, from_amount, to_amount, exchange_rate)
      VALUES (?, 'DEPOSIT', ?, ?, ?, ?, 1.0)
    `).run(req.user.userId, currency, currency, amount, amount);

    // Get updated balance
    wallet = db.prepare(
      'SELECT balance FROM wallets WHERE user_id = ? AND currency_code = ?'
    ).get(req.user.userId, currency);

    res.json({
      message: 'Deposit successful',
      currency,
      amount,
      newBalance: wallet.balance
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ error: 'Deposit failed' });
  }
});

export default router;