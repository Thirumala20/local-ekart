const { query, toUser, toShop, toFlaggedProduct } = require('../config/db');

const getAdminSummary = async (req, res, next) => {
  try {
    const [userRows, shopRows, productRows, orderRows, flaggedRows] = await Promise.all([
      query('SELECT * FROM users ORDER BY id'),
      query('SELECT * FROM shops ORDER BY id'),
      query('SELECT * FROM products ORDER BY id'),
      query('SELECT * FROM orders ORDER BY order_date DESC'),
      query('SELECT * FROM flagged_products ORDER BY id')
    ]);

    const shops = shopRows.map(toShop);

    productRows.forEach((product) => {
      const shop = shops.find((item) => item.id === Number(product.shop_id));
      if (shop) {
        shop.products.push({
          id: Number(product.id),
          name: product.name,
          price: Number(product.price),
          stock: Number(product.stock),
          imageUrl: product.image_url || '',
          dietType: product.diet_type || 'veg'
        });
      }
    });

    res.json({
      users: userRows.map((row) => {
        const { password, ...user } = toUser(row);
        return user;
      }),
      shops,
      orders: orderRows.map((order) => ({
        id: Number(order.id),
        userId: Number(order.user_id),
        customer: order.customer,
        total: Number(order.total),
        status: order.status,
        pickupLocation: order.pickup_location,
        date: order.order_date instanceof Date ? order.order_date.toISOString() : order.order_date,
        items: []
      })),
      flaggedProducts: flaggedRows.map(toFlaggedProduct)
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    const user = toUser(rows[0]);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    if (user.role === 'admin') {
      res.status(400);
      return next(new Error('Admin user cannot be suspended'));
    }

    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    await query('UPDATE users SET status = ? WHERE id = ?', [nextStatus, req.params.id]);

    const updatedRows = await query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    const { password, ...publicUser } = toUser(updatedRows[0]);
    res.json(publicUser);
  } catch (error) {
    next(error);
  }
};

const deleteShop = async (req, res, next) => {
  try {
    const result = await query('DELETE FROM shops WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      res.status(404);
      return next(new Error('Shop not found'));
    }

    res.json({ message: 'Shop removed' });
  } catch (error) {
    next(error);
  }
};

const updateFlaggedProduct = async (req, res, next) => {
  try {
    const result = await query('UPDATE flagged_products SET status = ? WHERE id = ?', [req.body.status || 'approved', req.params.id]);

    if (result.affectedRows === 0) {
      res.status(404);
      return next(new Error('Flagged product not found'));
    }

    const rows = await query('SELECT * FROM flagged_products WHERE id = ?', [req.params.id]);
    res.json(toFlaggedProduct(rows[0]));
  } catch (error) {
    next(error);
  }
};

const deleteFlaggedProduct = async (req, res, next) => {
  try {
    const result = await query('DELETE FROM flagged_products WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      res.status(404);
      return next(new Error('Flagged product not found'));
    }

    res.json({ message: 'Flagged product removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminSummary,
  updateUserStatus,
  deleteShop,
  updateFlaggedProduct,
  deleteFlaggedProduct
};
