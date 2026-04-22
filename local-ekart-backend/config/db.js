const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 8889),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'local_ekart',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
});

const query = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);
  return rows;
};

const toUser = (row) => row && ({
  id: Number(row.id),
  name: row.name,
  email: row.email,
  password: row.password,
  role: row.role,
  phone: row.phone || '',
  shopName: row.shop_name || '',
  status: row.status,
  joined: row.joined instanceof Date ? row.joined.toISOString().slice(0, 10) : row.joined
});

const toShop = (row) => row && ({
  id: Number(row.id),
  name: row.name,
  category: row.category,
  distance: Number(row.distance),
  rating: Number(row.rating),
  owner: row.owner,
  ownerId: row.owner_id === null || row.owner_id === undefined ? null : Number(row.owner_id),
  phone: row.phone || '',
  address: row.address || '',
  imageUrl: row.image_url || '',
  products: []
});

const toProduct = (row) => row && ({
  id: Number(row.id),
  name: row.name,
  price: Number(row.price),
  stock: Number(row.stock),
  imageUrl: row.image_url || '',
  dietType: row.diet_type || 'veg',
  shopId: Number(row.shop_id),
  shopName: row.shop_name,
  category: row.category,
  averageRating: Number(row.average_rating || 0),
  reviewCount: Number(row.review_count || 0)
});

const toProductReview = (row) => row && ({
  id: Number(row.id),
  productId: Number(row.product_id),
  userId: Number(row.user_id),
  userName: row.user_name || '',
  rating: Number(row.rating),
  reviewText: row.review_text || '',
  createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
});

const toFlaggedProduct = (row) => row && ({
  id: Number(row.id),
  name: row.name,
  shop: row.shop,
  reason: row.reason,
  status: row.status
});

const toOrder = (row, items = []) => row && ({
  id: Number(row.id),
  userId: Number(row.user_id),
  customer: row.customer,
  total: Number(row.total),
  status: row.status,
  pickupLocation: row.pickup_location,
  date: row.order_date instanceof Date ? row.order_date.toISOString() : row.order_date,
  items
});

const toPaymentMethod = (row) => row && ({
  id: Number(row.id),
  provider: row.provider,
  holderName: row.holder_name,
  lastFour: row.last_four,
  expiryMonth: row.expiry_month,
  expiryYear: row.expiry_year,
  isDefault: Boolean(row.is_default)
});

module.exports = {
  pool,
  query,
  toUser,
  toShop,
  toProduct,
  toProductReview,
  toFlaggedProduct,
  toOrder,
  toPaymentMethod
};
