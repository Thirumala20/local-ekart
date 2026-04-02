import React from 'react';
import { FaStore, FaUser, FaSignOutAlt, FaTachometerAlt, FaClipboardList } from 'react-icons/fa';

const Navbar = ({ isLoggedIn, userRole, onLoginClick, onRegisterClick, onLogout, setActiveTab, activeTab }) => {
  return (
    <nav
      style={{
        background: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 1000
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '15px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          onClick={() => setActiveTab('browse')}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FaStore style={{ color: 'white', fontSize: '20px' }} />
          </div>
          <span
            style={{
              fontSize: '24px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Local E-Kart
          </span>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button
            onClick={() => setActiveTab('browse')}
            style={{
              padding: '8px 16px',
              background: activeTab === 'browse' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
              color: activeTab === 'browse' ? 'white' : '#333',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
          >
            Browse Shops
          </button>

          {isLoggedIn && (
            <button
              onClick={() => setActiveTab('orders')}
              style={{
                padding: '8px 16px',
                background: activeTab === 'orders' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                color: activeTab === 'orders' ? 'white' : '#333',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <FaClipboardList /> Orders
            </button>
          )}

          {isLoggedIn && userRole === 'shopowner' && (
            <button
              onClick={() => setActiveTab('dashboard')}
              style={{
                padding: '8px 16px',
                background: activeTab === 'dashboard' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                color: activeTab === 'dashboard' ? 'white' : '#333',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <FaTachometerAlt /> Dashboard
            </button>
          )}

          {!isLoggedIn ? (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={onLoginClick}
                style={{
                  padding: '10px 24px',
                  background: 'transparent',
                  border: '2px solid #667eea',
                  borderRadius: '10px',
                  color: '#667eea',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Login
              </button>
              <button
                onClick={onRegisterClick}
                style={{
                  padding: '10px 24px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Register
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '35px',
                    height: '35px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <FaUser style={{ color: 'white', fontSize: '16px' }} />
                </div>
                <span style={{ fontWeight: '500' }}>Guest User</span>
              </div>
              <button
                onClick={onLogout}
                style={{
                  padding: '8px 16px',
                  background: '#ff4757',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FaSignOutAlt /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
