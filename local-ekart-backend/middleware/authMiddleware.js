const jwt = require('jsonwebtoken');
const { query, toUser } = require('../config/db');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized, token missing'));
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'local_ekart_dev_secret');
    const rows = await query('SELECT * FROM users WHERE id = ?', [decoded.userId]);
    const user = toUser(rows[0]);

    if (!user) {
      res.status(401);
      return next(new Error('Not authorized, user not found'));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    next(new Error('Not authorized, token failed'));
  }
};

module.exports = { protect };
