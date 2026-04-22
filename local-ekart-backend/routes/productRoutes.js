const express = require('express');
const {
  getProducts,
  getOwnerProducts,
  getProductReviews,
  upsertProductReview,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { uploadProductImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/mine', protect, getOwnerProducts);
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', protect, upsertProductReview);
router.post('/', protect, uploadProductImage.single('image'), createProduct);
router.put('/:id', protect, uploadProductImage.single('image'), updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;
