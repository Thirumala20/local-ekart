const fs = require('fs');
const path = require('path');
const multer = require('multer');

const productsUploadDir = path.join(__dirname, '..', 'uploads', 'products');
const shopsUploadDir = path.join(__dirname, '..', 'uploads', 'shops');

fs.mkdirSync(productsUploadDir, { recursive: true });
fs.mkdirSync(shopsUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, productsUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'product';

    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image uploads are allowed'));
  }

  cb(null, true);
};

const uploadProductImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

const shopStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, shopsUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'shop';

    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const uploadShopImage = multer({
  storage: shopStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

module.exports = { uploadProductImage, uploadShopImage };
