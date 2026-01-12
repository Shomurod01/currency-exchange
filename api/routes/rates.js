import express from 'express';
import axios from 'axios';
import db from '../database.js';

const router = express.Router();
const NBP_API_BASE = 'https://api.nbp.pl/api';

// Fetch and cache current rates from NBP
const fetchAndCacheRates = async () => {
  try {
    // Fetch currency tables from NBP (Table C contains buy/sell rates)
    const response = await axios.get(`${NBP_API_BASE}/exchangerates/tables/C?format=json`);
    const rates = response.data[0].rates;

    // Update database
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

// Get current exchange rates
router.get('/current', async (req, res) => {
  try {
    // Check if we have recent cached data (less than 1 hour old)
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

    // Fetch fresh data from NBP
    const rates = await fetchAndCacheRates();
    
    const updatedRates = db.prepare('SELECT * FROM exchange_rates').all();
    
    res.json({ 
      rates: updatedRates,
      source: 'nbp',
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    // Return cached data even if old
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

// Get specific currency rate
router.get('/currency/:code', async (req, res) => {
  try {
    const { code } = req.params;
    
    let rate = db.prepare(
      'SELECT * FROM exchange_rates WHERE currency_code = ?'
    ).get(code.toUpperCase());

    // If not found or old, try to refresh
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

// Get historical rates
router.get('/history/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const { days = 30 } = req.query;

    // Try to fetch from NBP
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

    // Cache historical data
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO historical_rates (currency_code, rate, date)
      VALUES (?, ?, ?)
    `);

    for (const item of historicalData) {
      insertStmt.run(code.toUpperCase(), item.rate, item.date);
    }

    res.json({ 
      currency: code.toUpperCase(),
      rates: historicalData
    });
  } catch (error) {
    console.error('Historical rates error:', error);
    
    // Fallback to cached data
    const cached = db.prepare(`
      SELECT date, rate FROM historical_rates 
      WHERE currency_code = ? 
      ORDER BY date DESC 
      LIMIT ?
    `).all(req.params.code.toUpperCase(), parseInt(req.query.days || 30));

    if (cached.length > 0) {
      return res.json({ 
        currency: req.params.code.toUpperCase(),
        rates: cached,
        source: 'cache'
      });
    }

    res.status(404).json({ error: 'Historical data not available' });
  }
});

// Force refresh rates (admin/maintenance endpoint)
router.post('/refresh', async (req, res) => {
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
