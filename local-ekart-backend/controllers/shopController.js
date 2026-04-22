const { query, toShop } = require('../config/db');
const { SHOP_CATEGORIES } = require('../constants/categories');

const getShops = async (req, res, next) => {
  try {
    const shopRows = await query('SELECT * FROM shops ORDER BY id');
    const productRows = await query(
      `SELECT p.*, s.name AS shop_name, s.category
       FROM products p
       JOIN shops s ON s.id = p.shop_id
       ORDER BY p.id`
    );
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

    res.json(shops);
  } catch (error) {
    next(error);
  }
};

const getShopById = async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM shops WHERE id = ?', [req.params.id]);
    const shop = toShop(rows[0]);

    if (!shop) {
      res.status(404);
      return next(new Error('Shop not found'));
    }

    const products = await query('SELECT * FROM products WHERE shop_id = ? ORDER BY id', [shop.id]);
    shop.products = products.map((product) => ({
      id: Number(product.id),
      name: product.name,
      price: Number(product.price),
      stock: Number(product.stock),
      imageUrl: product.image_url || '',
      dietType: product.diet_type || 'veg'
    }));

    res.json(shop);
  } catch (error) {
    next(error);
  }
};

const getOwnerShop = async (user) => {
  const rows = await query('SELECT * FROM shops WHERE owner_id = ? OR name = ? LIMIT 1', [user.id, user.shopName]);
  return toShop(rows[0]);
};

const updateMyShop = async (req, res, next) => {
  try {
    if (req.user.role !== 'shopowner') {
      res.status(403);
      return next(new Error('Shop owner access required'));
    }

    const shop = await getOwnerShop(req.user);

    if (!shop) {
      res.status(404);
      return next(new Error('Shop not found for this owner'));
    }

    const {
      name = shop.name,
      category = shop.category,
      phone = shop.phone,
      address = shop.address
    } = req.body;
    const imageUrl = req.file ? `/uploads/shops/${req.file.filename}` : shop.imageUrl || '';

    if (!name.trim()) {
      res.status(400);
      return next(new Error('Shop name is required'));
    }

    if (!SHOP_CATEGORIES.includes(category.trim())) {
      res.status(400);
      return next(new Error('Invalid shop category'));
    }

    await query(
      `UPDATE shops
       SET name = ?, category = ?, phone = ?, address = ?, image_url = ?
       WHERE id = ?`,
      [name.trim(), category.trim(), phone.trim(), address.trim(), imageUrl, shop.id]
    );

    await query(
      'UPDATE users SET shop_name = ?, phone = ? WHERE id = ?',
      [name.trim(), phone.trim(), req.user.id]
    );

    const rows = await query('SELECT * FROM shops WHERE id = ?', [shop.id]);
    res.json(toShop(rows[0]));
  } catch (error) {
    next(error);
  }
};

const getShopCategories = (req, res) => {
  res.json(SHOP_CATEGORIES);
};

const getFavoriteShops = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      return next(new Error('Customer access required'));
    }

    const rows = await query(
      `SELECT s.*
       FROM favorite_shops fs
       JOIN shops s ON s.id = fs.shop_id
       WHERE fs.user_id = ?
       ORDER BY fs.created_at DESC`,
      [req.user.id]
    );

    res.json(rows.map(toShop));
  } catch (error) {
    next(error);
  }
};

const addFavoriteShop = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      return next(new Error('Customer access required'));
    }

    const shopRows = await query('SELECT * FROM shops WHERE id = ?', [req.params.id]);

    if (shopRows.length === 0) {
      res.status(404);
      return next(new Error('Shop not found'));
    }

    await query(
      'INSERT IGNORE INTO favorite_shops (user_id, shop_id) VALUES (?, ?)',
      [req.user.id, req.params.id]
    );

    res.status(201).json({ shopId: Number(req.params.id), favorite: true });
  } catch (error) {
    next(error);
  }
};

const removeFavoriteShop = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      return next(new Error('Customer access required'));
    }

    await query('DELETE FROM favorite_shops WHERE user_id = ? AND shop_id = ?', [req.user.id, req.params.id]);
    res.json({ shopId: Number(req.params.id), favorite: false });
  } catch (error) {
    next(error);
  }
};

const getFavoriteShopIds = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      return next(new Error('Customer access required'));
    }

    const rows = await query('SELECT shop_id FROM favorite_shops WHERE user_id = ?', [req.user.id]);
    res.json(rows.map((row) => Number(row.shop_id)));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getShops,
  getShopById,
  updateMyShop,
  getShopCategories,
  getFavoriteShops,
  getFavoriteShopIds,
  addFavoriteShop,
  removeFavoriteShop
};
