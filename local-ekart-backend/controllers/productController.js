const { query, toProduct, toShop, toProductReview } = require('../config/db');

const PRODUCT_SELECT = `SELECT p.*, s.name AS shop_name, s.category,
       COALESCE(AVG(pr.rating), 0) AS average_rating,
       COUNT(pr.id) AS review_count
       FROM products p
       JOIN shops s ON s.id = p.shop_id
       LEFT JOIN product_reviews pr ON pr.product_id = p.id`;

const getProducts = async (req, res, next) => {
  try {
    const products = await query(
      `${PRODUCT_SELECT}
       GROUP BY p.id, s.name, s.category
       ORDER BY p.id`
    );

    res.json(products.map(toProduct));
  } catch (error) {
    next(error);
  }
};

const getOwnerShop = async (user) => {
  const rows = await query('SELECT * FROM shops WHERE owner_id = ? OR name = ? LIMIT 1', [user.id, user.shopName]);
  return toShop(rows[0]);
};

const getOwnerProducts = async (req, res, next) => {
  try {
    const shop = await getOwnerShop(req.user);

    if (!shop) {
      res.status(404);
      return next(new Error('Shop not found for this owner'));
    }

    const products = await query(
      `${PRODUCT_SELECT}
       WHERE p.shop_id = ?
       GROUP BY p.id, s.name, s.category
       ORDER BY p.id`,
      [shop.id]
    );

    const productReviews = await query(
      `SELECT pr.*, u.name AS user_name
       FROM product_reviews pr
       JOIN users u ON u.id = pr.user_id
       WHERE pr.product_id IN (
         SELECT id FROM products WHERE shop_id = ?
       )
       ORDER BY pr.created_at DESC`,
      [shop.id]
    );

    const reviewsByProductId = new Map();
    productReviews.forEach((row) => {
      const productId = Number(row.product_id);
      reviewsByProductId.set(productId, [...(reviewsByProductId.get(productId) || []), toProductReview(row)]);
    });

    res.json({
      shop,
      products: products.map((row) => ({
        ...toProduct(row),
        reviews: reviewsByProductId.get(Number(row.id)) || []
      }))
    });
  } catch (error) {
    next(error);
  }
};

const getProductReviews = async (req, res, next) => {
  try {
    const productRows = await query('SELECT id FROM products WHERE id = ?', [req.params.id]);

    if (productRows.length === 0) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    const reviewRows = await query(
      `SELECT pr.*, u.name AS user_name
       FROM product_reviews pr
       JOIN users u ON u.id = pr.user_id
       WHERE pr.product_id = ?
       ORDER BY pr.updated_at DESC, pr.created_at DESC`,
      [req.params.id]
    );

    res.json(reviewRows.map(toProductReview));
  } catch (error) {
    next(error);
  }
};

const upsertProductReview = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      res.status(403);
      return next(new Error('Customer access required'));
    }

    const { rating, reviewText = '' } = req.body;
    const numericRating = Number(rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      res.status(400);
      return next(new Error('Rating must be an integer between 1 and 5'));
    }

    const productRows = await query('SELECT id FROM products WHERE id = ?', [req.params.id]);

    if (productRows.length === 0) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    await query(
      `INSERT INTO product_reviews (product_id, user_id, rating, review_text)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), review_text = VALUES(review_text), updated_at = CURRENT_TIMESTAMP`,
      [req.params.id, req.user.id, numericRating, reviewText.trim()]
    );

    const [reviewRow] = await query(
      `SELECT pr.*, u.name AS user_name
       FROM product_reviews pr
       JOIN users u ON u.id = pr.user_id
       WHERE pr.product_id = ? AND pr.user_id = ?`,
      [req.params.id, req.user.id]
    );

    res.status(201).json(toProductReview(reviewRow));
  } catch (error) {
    next(error);
  }
};

const getProductWithRatings = async (id) => {
  const rows = await query(
    `${PRODUCT_SELECT}
     WHERE p.id = ?
     GROUP BY p.id, s.name, s.category`,
    [id]
  );
  return rows[0];
};

const createProduct = async (req, res, next) => {
  try {
    const shop = await getOwnerShop(req.user);

    if (!shop) {
      res.status(404);
      return next(new Error('Shop not found for this owner'));
    }

    const { name, price, stock, category, dietType = 'veg' } = req.body;
    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : '';

    if (!name || price === undefined || stock === undefined) {
      res.status(400);
      return next(new Error('Product name, price, and stock are required'));
    }

    if (!['veg', 'nonveg'].includes(dietType)) {
      res.status(400);
      return next(new Error('Diet type must be veg or nonveg'));
    }

    if (category) {
      await query('UPDATE shops SET category = ? WHERE id = ?', [category, shop.id]);
    }

    const id = Date.now();
    await query(
      'INSERT INTO products (id, shop_id, name, price, stock, image_url, diet_type) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, shop.id, name, Number(price), Number(stock), imageUrl, dietType]
    );

    const row = await getProductWithRatings(id);
    res.status(201).json(toProduct(row));
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT p.*, s.owner_id, s.name AS shop_name, s.category
       FROM products p
       JOIN shops s ON s.id = p.shop_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    const existing = rows[0];

    if (!existing) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    if (req.user.role !== 'admin' && Number(existing.owner_id) !== req.user.id && existing.shop_name !== req.user.shopName) {
      res.status(403);
      return next(new Error('Not allowed to update this product'));
    }

    const { name, price, stock, category, dietType } = req.body;
    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : existing.image_url;
    const nextDietType = dietType || existing.diet_type || 'veg';

    if (!['veg', 'nonveg'].includes(nextDietType)) {
      res.status(400);
      return next(new Error('Diet type must be veg or nonveg'));
    }

    await query(
      `UPDATE products
       SET name = ?, price = ?, stock = ?, image_url = ?, diet_type = ?
       WHERE id = ?`,
      [
        name ?? existing.name,
        price === undefined ? existing.price : Number(price),
        stock === undefined ? existing.stock : Number(stock),
        imageUrl,
        nextDietType,
        req.params.id
      ]
    );

    if (category) {
      await query('UPDATE shops SET category = ? WHERE id = ?', [category, existing.shop_id]);
    }

    const row = await getProductWithRatings(req.params.id);
    res.json(toProduct(row));
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT p.*, s.owner_id, s.name AS shop_name
       FROM products p
       JOIN shops s ON s.id = p.shop_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    const existing = rows[0];

    if (!existing) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    if (req.user.role !== 'admin' && Number(existing.owner_id) !== req.user.id && existing.shop_name !== req.user.shopName) {
      res.status(403);
      return next(new Error('Not allowed to delete this product'));
    }

    await query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getOwnerProducts,
  getProductReviews,
  upsertProductReview,
  createProduct,
  updateProduct,
  deleteProduct
};
