import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcrypt';
import db from '../database.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const GUEST_BALANCE_PLN = 10000;

const isText = (value) => typeof value === 'string' && value.trim() !== '';

 
router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    
    if (!isText(email) || !isText(password) || !isText(fullName)) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    
    const passwordHash = await bcrypt.hash(password, 10);

    
    const result = db.prepare(
      'INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)'
    ).run(email, passwordHash, fullName);

    const userId = result.lastInsertRowid;

    
    db.prepare(
      'INSERT INTO wallets (user_id, currency_code, balance) VALUES (?, ?, ?)'
    ).run(userId, 'PLN', 0);

    
    const token = generateToken(userId, email);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: userId,
        email,
        fullName
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

 
// A throwaway account with virtual money, so the app can be tried without registering.
router.post('/guest', (req, res) => {
  try {
    const email = `guest-${crypto.randomUUID()}@guest.invalid`;
    const fullName = 'Guest';

    const createGuest = db.transaction(() => {
      // '!' is not a bcrypt hash, so nobody can sign in to this account with a password.
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)'
      ).run(email, '!', fullName);

      db.prepare(
        'INSERT INTO wallets (user_id, currency_code, balance) VALUES (?, ?, ?)'
      ).run(lastInsertRowid, 'PLN', GUEST_BALANCE_PLN);

      return lastInsertRowid;
    });

    const id = createGuest();

    res.status(201).json({
      message: 'Guest account created',
      token: generateToken(id, email),
      user: { id, email, fullName }
    });
  } catch (error) {
    console.error('Guest login error:', error);
    res.status(500).json({ error: 'Guest login failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isText(email) || !isText(password)) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    
    const user = db.prepare(
      'SELECT id, email, password_hash, full_name FROM users WHERE email = ?'
    ).get(email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    
    const token = generateToken(user.id, user.email);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

 
router.get('/me', authenticateToken, (req, res) => {
      try {
        const user = db.prepare(
          'SELECT id, email, full_name, created_at FROM users WHERE id = ?'
        ).get(req.user.userId);
    
        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }
    
        res.json({ user });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
      }
    });

export default router;
