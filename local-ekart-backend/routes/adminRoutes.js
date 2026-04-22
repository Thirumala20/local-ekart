const express = require('express');
const {
  getAdminSummary,
  updateUserStatus,
  deleteShop,
  updateFlaggedProduct,
  deleteFlaggedProduct
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/summary', protect, (req, res, next) => {
  if (req.user.role !== 'admin') {
    res.status(403);
    return next(new Error('Admin access required'));
  }

  getAdminSummary(req, res, next);
});

router.use(protect, (req, res, next) => {
  if (req.user.role !== 'admin') {
    res.status(403);
    return next(new Error('Admin access required'));
  }

  next();
});

router.put('/users/:id/status', updateUserStatus);
router.delete('/shops/:id', deleteShop);
router.put('/flagged-products/:id', updateFlaggedProduct);
router.delete('/flagged-products/:id', deleteFlaggedProduct);

module.exports = router;
