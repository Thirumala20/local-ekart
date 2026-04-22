const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'db.json');

const initialShops = [
  {
    id: 1,
    name: 'Sunrise Bakery',
    category: 'Bakery',
    distance: 0.3,
    rating: 4.8,
    owner: 'Maria Garcia',
    phone: '+1 234 567 890',
    address: '123 Main St',
    products: [
      { id: 101, name: 'Artisan Sourdough', price: 5.99, stock: 20 },
      { id: 102, name: 'Chocolate Croissant', price: 3.99, stock: 15 }
    ]
  },
  {
    id: 2,
    name: 'Green Grocers',
    category: 'Groceries',
    distance: 0.5,
    rating: 4.6,
    owner: 'John Smith',
    phone: '+1 234 567 891',
    address: '456 Oak Ave',
    products: [
      { id: 201, name: 'Organic Apples', price: 4.99, stock: 50 },
      { id: 202, name: 'Fresh Milk', price: 3.49, stock: 30 }
    ]
  },
  {
    id: 3,
    name: 'Tech Haven',
    category: 'Electronics',
    distance: 0.8,
    rating: 4.7,
    owner: 'David Chen',
    phone: '+1 234 567 892',
    address: '789 Tech Blvd',
    products: [
      { id: 301, name: 'Wireless Mouse', price: 29.99, stock: 25 },
      { id: 302, name: 'USB-C Cable', price: 12.99, stock: 40 }
    ]
  },
  {
    id: 4,
    name: 'Wellness Pharmacy',
    category: 'Health',
    distance: 0.2,
    rating: 4.9,
    owner: 'Sarah Johnson',
    phone: '+1 234 567 893',
    address: '321 Health St',
    products: [
      { id: 401, name: 'Vitamin C', price: 15.99, stock: 100 },
      { id: 402, name: 'First Aid Kit', price: 24.99, stock: 20 }
    ]
  },
  {
    id: 5,
    name: 'Pasta Paradise',
    category: 'Restaurants',
    distance: 0.6,
    rating: 4.5,
    owner: 'Marco Rossi',
    phone: '+1 234 567 894',
    address: '654 Italian Way',
    products: [
      { id: 501, name: 'Fresh Pasta', price: 8.99, stock: 35 },
      { id: 502, name: 'Tomato Sauce', price: 5.99, stock: 45 }
    ]
  },
  {
    id: 6,
    name: 'Fashion Hub',
    category: 'Clothing',
    distance: 1.1,
    rating: 4.4,
    owner: 'Emma Wilson',
    phone: '+1 234 567 895',
    address: '987 Fashion Ave',
    products: [
      { id: 601, name: 'Cotton T-Shirt', price: 19.99, stock: 50 },
      { id: 602, name: 'Jeans', price: 49.99, stock: 30 }
    ]
  }
];

const initialUsers = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@localekart.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    phone: '',
    shopName: '',
    status: 'active',
    joined: '2026-04-01'
  }
];

const initialData = {
  shops: initialShops,
  users: initialUsers,
  orders: [],
  flaggedProducts: [
    { id: 1, name: 'Suspicious Item', shop: 'Random Shop', reason: 'Inappropriate content', status: 'pending' }
  ]
};

const readData = () => {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2));
  }

  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
};

const data = readData();

const saveData = () => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

module.exports = {
  data,
  shops: data.shops,
  users: data.users,
  orders: data.orders,
  flaggedProducts: data.flaggedProducts,
  saveData
};
