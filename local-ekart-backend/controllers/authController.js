const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');
const { pool, query, toUser, toPaymentMethod } = require('../config/db');

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  shopName: user.shopName,
  status: user.status,
  joined: user.joined
});

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'customer', phone = '', shopName = '', shopAddress = '' } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const existingUsers = await query('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [email]);

    if (existingUsers.length > 0) {
      res.status(400);
      throw new Error('User already exists');
    }

    const id = Date.now();
    const hashedPassword = await bcrypt.hash(password, 10);
    const joined = new Date().toISOString().slice(0, 10);

    const connection = await pool.getConnection();
    let user;

    try {
      await connection.beginTransaction();

      await connection.execute(
        `INSERT INTO users (id, name, email, password, role, phone, shop_name, status, joined)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
        [id, name, email, hashedPassword, role, phone, shopName, joined]
      );

      if (role === 'shopowner' && shopName) {
        await connection.execute(
          `INSERT INTO shops (id, name, category, distance, rating, owner, owner_id, phone, address)
           VALUES (?, ?, 'Groceries', 0.40, 0.00, ?, ?, ?, ?)`,
          [Date.now() + 1, shopName, name, id, phone, shopAddress || '']
        );
      }

      await connection.commit();
      const [rows] = await connection.execute('SELECT * FROM users WHERE id = ?', [id]);
      user = toUser(rows[0]);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    res.status(201).json({
      user: publicUser(user),
      token: generateToken(user.id)
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    const rows = await query('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [email]);
    const user = toUser(rows[0]);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (role && role !== user.role) {
      res.status(403);
      throw new Error(`This account is registered as ${user.role}`);
    }

    if (user.status !== 'active') {
      res.status(403);
      throw new Error('This account is suspended');
    }

    res.json({
      user: publicUser(user),
      token: generateToken(user.id)
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = (req, res) => {
  res.json({ user: publicUser(req.user) });
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('Current password and new password are required');
    }

    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }

    const rows = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const user = toUser(rows[0]);

    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      res.status(401);
      throw new Error('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

const getPaymentMethods = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      throw new Error('Customer access required');
    }

    const rows = await query(
      'SELECT * FROM payment_methods WHERE user_id = ? ORDER BY is_default DESC, id DESC',
      [req.user.id]
    );

    res.json(rows.map(toPaymentMethod));
  } catch (error) {
    next(error);
  }
};

const addPaymentMethod = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      throw new Error('Customer access required');
    }

    const { provider, holderName, cardNumber, expiryMonth, expiryYear, isDefault = false } = req.body;

    if (!provider || !holderName || !cardNumber || !expiryMonth || !expiryYear) {
      res.status(400);
      throw new Error('Provider, holder name, card number, expiry month, and expiry year are required');
    }

    const lastFour = String(cardNumber).replace(/\D/g, '').slice(-4);

    if (lastFour.length !== 4) {
      res.status(400);
      throw new Error('Card number must contain at least 4 digits');
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      if (isDefault) {
        await connection.execute('UPDATE payment_methods SET is_default = 0 WHERE user_id = ?', [req.user.id]);
      }

      const [result] = await connection.execute(
        `INSERT INTO payment_methods (user_id, provider, holder_name, last_four, expiry_month, expiry_year, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, provider, holderName, lastFour, String(expiryMonth).padStart(2, '0'), String(expiryYear), isDefault ? 1 : 0]
      );

      if (!isDefault) {
        const [existingMethods] = await connection.execute('SELECT COUNT(*) AS total FROM payment_methods WHERE user_id = ?', [req.user.id]);
        if (Number(existingMethods[0].total) === 1) {
          await connection.execute('UPDATE payment_methods SET is_default = 1 WHERE id = ?', [result.insertId]);
        }
      }

      await connection.commit();

      const rows = await query('SELECT * FROM payment_methods WHERE id = ?', [result.insertId]);
      res.status(201).json(toPaymentMethod(rows[0]));
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    next(error);
  }
};

const deletePaymentMethod = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      throw new Error('Customer access required');
    }

    const rows = await query('SELECT * FROM payment_methods WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);

    if (rows.length === 0) {
      res.status(404);
      throw new Error('Payment method not found');
    }

    const wasDefault = Boolean(rows[0].is_default);
    await query('DELETE FROM payment_methods WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);

    if (wasDefault) {
      const remainingRows = await query('SELECT id FROM payment_methods WHERE user_id = ? ORDER BY id DESC LIMIT 1', [req.user.id]);
      if (remainingRows[0]) {
        await query('UPDATE payment_methods SET is_default = 1 WHERE id = ?', [remainingRows[0].id]);
      }
    }

    res.json({ message: 'Payment method removed' });
  } catch (error) {
    next(error);
  }
};

const setDefaultPaymentMethod = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      throw new Error('Customer access required');
    }

    const rows = await query('SELECT * FROM payment_methods WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);

    if (rows.length === 0) {
      res.status(404);
      throw new Error('Payment method not found');
    }

    await query('UPDATE payment_methods SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    await query('UPDATE payment_methods SET is_default = 1 WHERE id = ?', [req.params.id]);

    const updatedRows = await query('SELECT * FROM payment_methods WHERE id = ?', [req.params.id]);
    res.json(toPaymentMethod(updatedRows[0]));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
  changePassword,
  getPaymentMethods,
  addPaymentMethod,
  deletePaymentMethod,
  setDefaultPaymentMethod
};
