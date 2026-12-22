import express from 'express';
import axios from 'axios';
import db from '../database.js';
import { authenticateToken } from '../middleware/auth.js';
import { isCurrencyCode, toInteger } from '../validation.js';

const router = express.Router();
const NBP_API_BASE = 'https://api.nbp.pl/api';

 
const fetchAndCacheRates = async () => {
  try {
    
    const response = await axios.get(`${NBP_API_BASE}/exchangerates/tables/C?format=json`);
    const rates = response.data[0].rates;

    const updateStmt = db.prepare(`
      INSERT INTO exchange_rates (currency_code, currency_name, bid_rate, ask_rate, last_updated)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(currency_code) 
      DO UPDATE SET 
        bid_rate = excluded.bid_rate,
        ask_rate = excluded.ask_rate,
        last_updated = CURRENT_TIMESTAMP
    `);

    for (const rate of rates) {
      updateStmt.run(rate.code, rate.currency, rate.bid, rate.ask);
    }

    return rates;
  } catch (error) {
    console.error('NBP API error:', error.message);
    throw error;
  }
};

 
router.get('/current', async (req, res) => {
  try {
    
    const cachedRates = db.prepare(`
      SELECT * FROM exchange_rates 
      WHERE datetime(last_updated) > datetime('now', '-1 hour')
    `).all();

    if (cachedRates.length > 0) {
      return res.json({ 
        rates: cachedRates,
        source: 'cache',
        lastUpdated: cachedRates[0].last_updated
      });
    }

    
    const rates = await fetchAndCacheRates();
    
    const updatedRates = db.prepare('SELECT * FROM exchange_rates').all();
    
    res.json({ 
      rates: updatedRates,
      source: 'nbp',
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    
    const cachedRates = db.prepare('SELECT * FROM exchange_rates').all();
    
    if (cachedRates.length > 0) {
      return res.json({ 
        rates: cachedRates,
        source: 'cache_fallback',
        lastUpdated: cachedRates[0].last_updated,
        warning: 'Using cached data due to API error'
      });
    }
    
    res.status(503).json({ error: 'Unable to fetch exchange rates' });
  }
});

 
router.get('/currency/:code', async (req, res) => {
  try {
    const { code } = req.params;
    
    let rate = db.prepare(
      'SELECT * FROM exchange_rates WHERE currency_code = ?'
    ).get(code.toUpperCase());

    
    if (!rate || new Date(rate.last_updated) < new Date(Date.now() - 3600000)) {
      await fetchAndCacheRates();
      rate = db.prepare(
        'SELECT * FROM exchange_rates WHERE currency_code = ?'
      ).get(code.toUpperCase());
    }

    if (!rate) {
      return res.status(404).json({ error: 'Currency not found' });
    }

    res.json({ rate });
  } catch (error) {
    console.error('Rate fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch rate' });
  }
});

 
router.get('/history/:code', async (req, res) => {
  const code = req.params.code.toUpperCase();
  const days = toInteger(req.query.days, 30, 1, 93); // NBP answers for at most 93 days

  if (!isCurrencyCode(code)) {
    return res.status(400).json({ error: 'Invalid currency' });
  }

  try {

    
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      .toISOString().split('T')[0];

    const response = await axios.get(
      `${NBP_API_BASE}/exchangerates/rates/A/${code}/${startDate}/${endDate}?format=json`
    );

    const historicalData = response.data.rates.map(r => ({
      date: r.effectiveDate,
      rate: r.mid
    }));

    
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO historical_rates (currency_code, rate, date)
      VALUES (?, ?, ?)
    `);

    for (const item of historicalData) {
      insertStmt.run(code, item.rate, item.date);
    }

    res.json({ 
      currency: code,
      rates: historicalData
    });
  } catch (error) {
    console.error('Historical rates error:', error);
    
    const cached = db.prepare(`
      SELECT date, rate FROM historical_rates 
      WHERE currency_code = ? 
      ORDER BY date DESC 
      LIMIT ?
    `).all(code, days);

    if (cached.length > 0) {
      return res.json({ 
        currency: code,
        rates: cached,
        source: 'cache'
      });
    }

    res.status(404).json({ error: 'Historical data not available' });
  }
});

 
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    const rates = await fetchAndCacheRates();
    res.json({ 
      message: 'Rates refreshed successfully',
      count: rates.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to refresh rates' });
  }
});

export default router;
