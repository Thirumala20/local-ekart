import React, { useState } from 'react';
import { FaShoppingCart, FaStore, FaStar } from 'react-icons/fa';
import defaultShopImage from '../styles/images/default-shop.jpg';

const ProductCard = ({ product, onAddToCart }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageSrc, setImageSrc] = useState(product.image || defaultShopImage);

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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <FaStore style={{ color: '#667eea', fontSize: '12px' }} />
          <span style={{ fontSize: '13px', color: '#666' }}>{product.shopName}</span>
        </div>
        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea', marginBottom: '10px' }}>
          £{product.price}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#888' }}>In Stock: {product.stock}</span>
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
  );
};

export default ProductCard;
