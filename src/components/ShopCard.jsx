import React, { useState } from 'react';
import { FaStar, FaMapMarkerAlt, FaClock, FaShoppingCart, FaHeart, FaRegHeart } from 'react-icons/fa';
import defaultShopImage from '../styles/images/default-shop.jpg';
import DietBadge from './DietBadge';

const ShopCard = ({ shop, onAddToCart, onToggleFavorite, isFavorite = false, canFavorite = false }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProducts, setShowProducts] = useState(false);
  const [imageSrc, setImageSrc] = useState(shop.image || defaultShopImage);

  return (
    <div className="shop-card" style={{
      background: 'white',
      borderRadius: '20px',
      overflow: 'hidden',
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-10px)'}
    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
        <img 
          src={imageSrc} 
          alt={shop.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
          onError={() => setImageSrc(defaultShopImage)}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        />
        <div style={{
          position: 'absolute',
          top: '15px',
          right: '15px',
          background: 'rgba(0,0,0,0.7)',
          padding: '5px 10px',
          borderRadius: '20px',
          color: 'white',
          fontSize: '12px',
          fontWeight: '600'
        }}>
          {shop.distance} km away
        </div>
        <div style={{
          position: 'absolute',
          bottom: '15px',
          left: '15px',
          background: 'rgba(0,0,0,0.7)',
          padding: '5px 10px',
          borderRadius: '20px',
          color: 'white',
          fontSize: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '5px'
        }}>
          <FaStar style={{ color: '#FFD700' }} /> {shop.rating}
        </div>
        {canFavorite && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleFavorite?.(shop.id);
            }}
            style={{
              position: 'absolute',
              top: '15px',
              left: '15px',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.95)',
              color: isFavorite ? '#e53935' : '#666',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {isFavorite ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}
      </div>

      <div style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '20px', marginBottom: '8px', color: '#333' }}>{shop.name}</h3>
        <p style={{ color: '#666', marginBottom: '12px', fontSize: '14px' }}>{shop.category}</p>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px', fontSize: '13px', color: '#888' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <FaMapMarkerAlt /> {shop.address}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <FaClock /> Open until 9 PM
          </span>
        </div>

        <button
          onClick={() => setShowProducts(!showProducts)}
          style={{
            width: '100%',
            padding: '12px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            borderRadius: '12px',
            color: 'white',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'transform 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        >
          {showProducts ? 'Hide Products' : 'View Products'} ({shop.products.length})
        </button>

        {showProducts && (
          <div style={{ marginTop: '15px' }}>
            {shop.products.map(product => (
              <div key={product.id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                borderBottom: '1px solid #eee',
                transition: 'background 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f9f9f9'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <div>
                  <h4 style={{ fontSize: '14px', marginBottom: '4px' }}>{product.name}</h4>
                  <div style={{ marginBottom: '4px' }}><DietBadge type={product.dietType} compact /></div>
                  <p style={{ color: '#667eea', fontWeight: 'bold' }}>£{product.price}</p>
                  <p style={{ fontSize: '12px', color: '#888' }}>Stock: {product.stock}</p>
                </div>
                <button
                  onClick={() => onAddToCart(product, shop.id, shop.name)}
                  style={{
                    padding: '8px 16px',
                    background: '#4CAF50',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '12px'
                  }}
                >
                  <FaShoppingCart /> Add
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopCard;
