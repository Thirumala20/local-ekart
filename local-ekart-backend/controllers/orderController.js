const { pool, query, toOrder } = require('../config/db');
const VALID_ORDER_STATUSES = ['pending', 'ready_to_pickup', 'completed', 'cancelled'];

const getOrderItems = async (orderIds) => {
  if (orderIds.length === 0) return new Map();

  const placeholders = orderIds.map(() => '?').join(',');
  const rows = await query(
    `SELECT *
     FROM order_items
     WHERE order_id IN (${placeholders})
     ORDER BY id`,
    orderIds
  );
  const grouped = new Map();

  rows.forEach((row) => {
    const orderId = Number(row.order_id);
    const item = {
      id: row.product_id === null ? Number(row.id) : Number(row.product_id),
      productId: row.product_id === null ? null : Number(row.product_id),
      shopId: row.shop_id === null ? null : Number(row.shop_id),
      name: row.product_name,
      shopName: row.shop_name,
      price: Number(row.price),
      quantity: Number(row.quantity)
    };

    grouped.set(orderId, [...(grouped.get(orderId) || []), item]);
  });

  return grouped;
};

const rowsToOrders = async (rows) => {
  const ids = rows.map((row) => Number(row.id));
  const itemsByOrderId = await getOrderItems(ids);
  return rows.map((row) => toOrder(row, itemsByOrderId.get(Number(row.id)) || []));
};

const getOrders = async (req, res, next) => {
  try {
    const rows = req.user.role === 'admin'
      ? await query('SELECT * FROM orders ORDER BY order_date DESC')
      : await query('SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC', [req.user.id]);

    res.json(await rowsToOrders(rows));
  } catch (error) {
    next(error);
  }
};

const createOrder = async (req, res, next) => {
  const { items, pickupLocation = 'Store Pickup' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    return next(new Error('Order must contain at least one item'));
  }

  const id = Date.now();
  const total = Number(
    items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0).toFixed(2)
  );
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.execute(
      `INSERT INTO orders (id, user_id, customer, total, status, pickup_location, order_date)
       VALUES (?, ?, ?, ?, 'pending', ?, NOW())`,
      [id, req.user.id, req.user.name, total, pickupLocation]
    );

    for (const item of items) {
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, shop_id, product_name, shop_name, price, quantity)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          item.productId || item.id || null,
          item.shopId || null,
          item.name,
          item.shopName,
          Number(item.price),
          Number(item.quantity)
        ]
      );
    }

    await connection.commit();

    const rows = await query('SELECT * FROM orders WHERE id = ?', [id]);
    const [order] = await rowsToOrders(rows);
    res.status(201).json(order);
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

const getOwnerOrders = async (req, res, next) => {
  try {
    const shops = await query('SELECT * FROM shops WHERE owner_id = ? OR name = ? LIMIT 1', [req.user.id, req.user.shopName]);
    const shop = shops[0];

    if (!shop) {
      res.status(404);
      return next(new Error('Shop not found for this owner'));
    }

    const rows = await query(
      `SELECT DISTINCT o.*
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       WHERE oi.shop_id = ?
       ORDER BY o.order_date DESC`,
      [shop.id]
    );

    res.json(await rowsToOrders(rows));
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const nextStatus = req.body.status || '';

    const rows = await query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    const order = rows[0];

    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
      res.status(400);
      return next(new Error('Invalid order status'));
    }

    if (req.user.role !== 'admin') {
      const shops = await query('SELECT * FROM shops WHERE owner_id = ? OR name = ? LIMIT 1', [req.user.id, req.user.shopName]);
      const shop = shops[0];
      const allowedRows = shop
        ? await query('SELECT id FROM order_items WHERE order_id = ? AND shop_id = ? LIMIT 1', [req.params.id, shop.id])
        : [];

      if (allowedRows.length === 0) {
        res.status(403);
        return next(new Error('Not allowed to update this order'));
      }

      if (order.status !== 'pending' || nextStatus !== 'ready_to_pickup') {
        res.status(400);
        return next(new Error('Retailers can only change pending orders to ready to pickup'));
      }
    }

    await query('UPDATE orders SET status = ? WHERE id = ?', [nextStatus, req.params.id]);
    const updatedRows = await query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    const [updatedOrder] = await rowsToOrders(updatedRows);
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  createOrder,
  getOwnerOrders,
  updateOrderStatus
};
