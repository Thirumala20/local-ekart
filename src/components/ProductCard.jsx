import React, { useEffect, useMemo, useState } from 'react';
import { FaShoppingCart, FaStore, FaStar, FaTimes } from 'react-icons/fa';
import defaultShopImage from '../styles/images/default-shop.jpg';
import DietBadge from './DietBadge';
import api from '../api';

const ProductCard = ({ product, onAddToCart, canReview = false, onSubmitReview, onRequireLogin }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageSrc, setImageSrc] = useState(product.image || defaultShopImage);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  const averageRatingLabel = useMemo(() => Number(product.averageRating || 0).toFixed(1), [product.averageRating]);

  useEffect(() => {
    if (!isReviewOpen) {
      return;
    }

    const loadReviews = async () => {
      try {
        setIsLoadingReviews(true);
        const response = await api.get(`/products/${product.id}/reviews`);
        setReviews(response.data || []);
      } catch (error) {
        alert(error.response?.data?.message || 'Unable to load reviews');
      } finally {
        setIsLoadingReviews(false);
      }
    };

    loadReviews();
  }, [isReviewOpen, product.id]);

  const handleSubmitReview = async () => {
    if (!canReview) {
      onRequireLogin?.();
      return;
    }

    await onSubmitReview?.(product.id, { rating: reviewRating, reviewText });
    const response = await api.get(`/products/${product.id}/reviews`);
    setReviews(response.data || []);
    setReviewText('');
    setReviewRating(5);
  };

  return (
    <div 
      className="product-card"
      style={{
        background: 'white',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: isHovered ? '0 20px 40px rgba(0,0,0,0.15)' : '0 5px 15px rgba(0,0,0,0.08)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered ? 'translateY(-5px)' : 'translateY(0)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{
        height: '220px',
        position: 'relative'
      }}>
        <img
          src={imageSrc}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setImageSrc(defaultShopImage)}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(102,126,234,0.05) 0%, rgba(118,75,162,0.35) 100%)'
        }} />
        {product.stock < 10 && (
          <div style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: '#ff4757',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '8px',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            Low Stock
          </div>
        )}
      </div>

      <div style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '8px', color: '#333' }}>{product.name}</h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaStore style={{ color: '#667eea', fontSize: '12px' }} />
            <span style={{ fontSize: '13px', color: '#666' }}>{product.shopName}</span>
          </span>
          <DietBadge type={product.dietType} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#666', fontSize: '13px' }}>
          <FaStar style={{ color: '#f5b301' }} />
          <span>{averageRatingLabel}</span>
          <span>({product.reviewCount || 0} reviews)</span>
        </div>
        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea', marginBottom: '10px' }}>
          £{product.price}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: '#888' }}>In Stock: {product.stock}</span>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => setIsReviewOpen(true)}
              style={{
                padding: '10px 14px',
                background: '#f3f6ff',
                border: 'none',
                borderRadius: '10px',
                color: '#4157c6',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              Reviews
            </button>
            <button
              onClick={() => onAddToCart(product, product.shopId, product.shopName)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '10px',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'transform 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              <FaShoppingCart /> Add to Cart
            </button>
          </div>
        </div>
      </div>

      {isReviewOpen && (
        <div
          onClick={() => setIsReviewOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '20px' }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{ width: '100%', maxWidth: '620px', background: 'white', borderRadius: '20px', maxHeight: '90vh', overflowY: 'auto', padding: '24px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'start', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '24px', marginBottom: '6px' }}>{product.name}</h3>
                <p style={{ color: '#666' }}>{averageRatingLabel} average rating · {product.reviewCount || 0} reviews</p>
              </div>
              <button type="button" onClick={() => setIsReviewOpen(false)} style={{ border: 'none', background: 'transparent', color: '#666', cursor: 'pointer', fontSize: '20px' }}>
                <FaTimes />
              </button>
            </div>

            <div style={{ border: '1px solid #eee', borderRadius: '16px', padding: '16px', marginBottom: '18px' }}>
              <h4 style={{ marginBottom: '12px' }}>Write a Review</h4>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: star <= reviewRating ? '#f5b301' : '#cfcfcf', fontSize: '20px' }}
                  >
                    <FaStar />
                  </button>
                ))}
              </div>
              <textarea
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                rows={4}
                placeholder="Share your experience with this product"
                style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #ddd', resize: 'vertical', marginBottom: '12px' }}
              />
              <button type="button" onClick={handleSubmitReview} style={{ padding: '12px 16px', border: 'none', borderRadius: '10px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
                Submit Review
              </button>
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              {isLoadingReviews ? (
                <p style={{ color: '#666' }}>Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <p style={{ color: '#666' }}>No reviews yet.</p>
              ) : reviews.map((review) => (
                <div key={review.id} style={{ border: '1px solid #eee', borderRadius: '14px', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <strong>{review.userName || 'Customer'}</strong>
                    <span style={{ color: '#777', fontSize: '13px' }}>{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', color: '#f5b301', marginBottom: '8px' }}>
                    {[1, 2, 3, 4, 5].map((star) => <FaStar key={star} style={{ opacity: star <= review.rating ? 1 : 0.25 }} />)}
                  </div>
                  <p style={{ color: '#555', lineHeight: 1.5 }}>{review.reviewText || 'No written review provided.'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
