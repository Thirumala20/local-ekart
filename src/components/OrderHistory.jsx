import React from 'react';
import { FaCheckCircle, FaClock, FaBox, FaMapMarkerAlt } from 'react-icons/fa';

const OrderHistory = ({ orders }) => {
  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <FaCheckCircle style={{ color: '#4caf50' }} />;
      case 'ready_to_pickup': return <FaMapMarkerAlt style={{ color: '#2196f3' }} />;
      case 'pending': return <FaClock style={{ color: '#ff9800' }} />;
      default: return <FaBox style={{ color: '#667eea' }} />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return '#4caf50';
      case 'ready_to_pickup': return '#2196f3';
      case 'pending': return '#ff9800';
      default: return '#667eea';
    }
  };

  const getStatusLabel = (status) => {
    if (status === 'ready_to_pickup') return 'Ready to pickup';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '36px', color: 'white', marginBottom: '10px' }}>My Orders</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>Track and manage your orders</p>
      </div>

      {orders.length === 0 ? (
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '60px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>🛒</div>
          <h2 style={{ fontSize: '24px', marginBottom: '10px', color: '#333' }}>No Orders Yet</h2>
          <p style={{ color: '#666', marginBottom: '20px' }}>Start shopping to see your orders here</p>
          <button style={{
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            borderRadius: '10px',
            color: 'white',
            cursor: 'pointer'
          }}>
            Browse Shops
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map(order => (
            <div key={order.id} style={{
              background: 'white',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease'
            }}>
              <div style={{
                padding: '20px',
                background: '#f9f9f9',
                borderBottom: '1px solid #eee',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '15px'
              }}>
                <div>
                  <span style={{ fontWeight: 'bold', color: '#667eea' }}>Order #{order.id}</span>
                  <span style={{ marginLeft: '15px', color: '#666', fontSize: '14px' }}>
                    {new Date(order.date).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {getStatusIcon(order.status)}
                  <span style={{ color: getStatusColor(order.status), fontWeight: '500' }}>
                    {getStatusLabel(order.status)}
                  </span>
                </div>
              </div>

              <div style={{ padding: '20px' }}>
                {order.items.map((item, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: idx !== order.items.length - 1 ? '1px solid #f0f0f0' : 'none'
                  }}>
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>{item.name}</h4>
                      <p style={{ fontSize: '12px', color: '#888' }}>{item.shopName}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontWeight: 'bold', color: '#667eea' }}>£{item.price}</p>
                      <p style={{ fontSize: '12px', color: '#888' }}>Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}

                <div style={{
                  marginTop: '20px',
                  paddingTop: '15px',
                  borderTop: '2px solid #eee',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '15px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FaMapMarkerAlt style={{ color: '#667eea' }} />
                    <span style={{ color: '#666' }}>{order.pickupLocation || 'Store Pickup'}</span>
                  </div>
                  <div>
                    <span style={{ color: '#666' }}>Total: </span>
                    <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#667eea' }}>
                      £{order.total}
                    </span>
                  </div>
                </div>

                {order.status === 'ready_to_pickup' && (
                  <button style={{
                    marginTop: '15px',
                    width: '100%',
                    padding: '10px',
                    background: '#2196f3',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>
                    Ready for Pickup - Visit Store
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
