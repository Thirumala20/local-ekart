const express = require('express');
const {
  getShops,
  getShopById,
  updateMyShop,
  getShopCategories,
  getFavoriteShops,
  getFavoriteShopIds,
  addFavoriteShop,
  removeFavoriteShop
} = require('../controllers/shopController');
const { protect } = require('../middleware/authMiddleware');
const { uploadShopImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getShops);
router.get('/categories', getShopCategories);
router.get('/favorites/list', protect, getFavoriteShops);
router.get('/favorites/ids', protect, getFavoriteShopIds);
router.post('/:id/favorite', protect, addFavoriteShop);
router.delete('/:id/favorite', protect, removeFavoriteShop);
router.put('/mine', protect, uploadShopImage.single('image'), updateMyShop);
router.get('/:id', getShopById);

module.exports = router;
