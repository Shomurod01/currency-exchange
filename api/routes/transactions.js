import express from 'express';
import db from '../database.js';

const router = express.Router();

 
router.get('/history', (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const transactions = db.prepare(`
      SELECT 
        id,
        transaction_type,
        from_currency,
        to_currency,
        from_amount,
        to_amount,
        exchange_rate,
        status,
        created_at
      FROM transactions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.user.userId, parseInt(limit), parseInt(offset));

    const total = db.prepare(
      'SELECT COUNT(*) as count FROM transactions WHERE user_id = ?'
    ).get(req.user.userId);

    res.json({
      transactions,
      pagination: {
        total: total.count,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Transaction history error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

 
router.post('/exchange', (req, res) => {
  const transaction = db.transaction((data) => {
    const { fromCurrency, toCurrency, amount, type } = data; 

    
    if (!fromCurrency || !toCurrency || !amount || amount <= 0) {
      throw new Error('Invalid transaction parameters');
    }

    if (fromCurrency === toCurrency) {
      throw new Error('Cannot exchange same currency');
    }

    
    const rateData = db.prepare(`
      SELECT ${type === 'BUY' ? 'ask_rate' : 'bid_rate'} as rate
      FROM exchange_rates 
      WHERE currency_code = ?
    `).get(type === 'BUY' ? toCurrency : fromCurrency);

    if (!rateData) {
      throw new Error('Exchange rate not available');
    }

    let exchangeRate = rateData.rate;
    let fromAmount;
    let toAmount;

    if (type === 'BUY') {
      toAmount = amount; 
      fromAmount = amount * exchangeRate; 
    } else {
      fromAmount = amount; 
      toAmount = amount * exchangeRate; 
    }

    const sourceWallet = db.prepare(
      'SELECT id, balance FROM wallets WHERE user_id = ? AND currency_code = ?'
    ).get(req.user.userId, fromCurrency);

    if (!sourceWallet || sourceWallet.balance < fromAmount) {
      throw new Error('Insufficient balance');
    }

    db.prepare(
      'UPDATE wallets SET balance = balance - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(fromAmount, sourceWallet.id);
    let destWallet = db.prepare(
      'SELECT id FROM wallets WHERE user_id = ? AND currency_code = ?'
    ).get(req.user.userId, toCurrency);

    if (!destWallet) {
      db.prepare(
        'INSERT INTO wallets (user_id, currency_code, balance) VALUES (?, ?, ?)'
      ).run(req.user.userId, toCurrency, toAmount);
    } else {
      db.prepare(
        'UPDATE wallets SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).run(toAmount, destWallet.id);
    }

    const txResult = db.prepare(`
      INSERT INTO transactions 
      (user_id, transaction_type, from_currency, to_currency, from_amount, to_amount, exchange_rate)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.userId, type, fromCurrency, toCurrency, fromAmount, toAmount, exchangeRate);

    return {
      transactionId: txResult.lastInsertRowid,
      fromCurrency,
      toCurrency,
      fromAmount,
      toAmount,
      exchangeRate
    };
  });

  try {
    const result = transaction(req.body);
    res.json({
      message: 'Exchange successful',
      transaction: result
    });
  } catch (error) {
    console.error('Exchange error:', error);
    res.status(400).json({ error: error.message });
  }
});

export default router;