import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import db from '../database.js';

// Without a configured secret a random one is used, so sessions end when the server restarts.
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; 

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // The account may be gone, for example after the database was reset.
    if (!db.prepare('SELECT 1 FROM users WHERE id = ? AND email = ?').get(user.userId, user.email)) {
      return res.status(401).json({ error: 'Account no longer exists' });
    }
    req.user = user;
    next();
  });
};

export const generateToken = (userId, email) => {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};