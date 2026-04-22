import React, { useEffect, useState } from 'react';
import { FaSearch, FaMapMarkerAlt } from 'react-icons/fa';

const HeroSection = ({ searchQuery, setSearchQuery }) => {
  const [localQuery, setLocalQuery] = useState(searchQuery);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(localQuery);
    }, 250);

    return () => clearTimeout(timer);
  }, [localQuery, setSearchQuery]);

  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '80px 20px',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute',
        top: '-50%',
        right: '-10%',
        width: '500px',
        height: '500px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '50%',
        animation: 'pulse 4s ease-in-out infinite'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-30%',
        left: '-5%',
        width: '400px',
        height: '400px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '50%'
      }} />
      
      <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
        <h1 style={{
          fontSize: '52px',
          color: 'white',
          marginBottom: '20px',
          fontWeight: '800',
          animation: 'fadeInUp 0.6s ease-out'
        }}>
          Support Nearby <span style={{ background: 'white', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Small Businesses</span>
        </h1>
        
        <p style={{
          fontSize: '18px',
          color: 'rgba(255,255,255,0.9)',
          marginBottom: '40px',
          animation: 'fadeInUp 0.6s ease-out 0.1s backwards'
        }}>
          Discover local shops, browse products, and collect in-store. Connect with your neighborhood retailers today.
        </p>

        <div style={{
          display: 'flex',
          gap: '15px',
          maxWidth: '600px',
          margin: '0 auto',
          animation: 'fadeInUp 0.6s ease-out 0.2s backwards',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          <div style={{
            flex: 1,
            position: 'relative',
            minWidth: '250px'
          }}>
            <FaSearch style={{
              position: 'absolute',
              left: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#999'
            }} />
            <input
              type="text"
              placeholder="Search shops or products..."
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 20px 14px 45px',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none'
              }}
            />
          </div>
          <button type="button" style={{
            padding: '14px 32px',
            background: 'white',
            border: 'none',
            borderRadius: '12px',
            color: '#667eea',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'transform 0.3s ease'
          }}>
            Search
          </button>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '30px',
          marginTop: '40px',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
            <FaMapMarkerAlt />
            <span>Discover nearby stores</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
            <span>⭐ 4.8</span>
            <span>Average Rating</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
            <span>🏪 100+</span>
            <span>Local Shops</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
};

export default HeroSection;
