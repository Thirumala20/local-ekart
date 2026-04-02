import React, { useState } from 'react';
import { FaUsers, FaStore, FaShoppingCart, FaExclamationTriangle, FaBan, FaCheckCircle, FaEye } from 'react-icons/fa';

const AdminDashboard = ({ shops, orders }) => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'customer', status: 'active', joined: '2024-01-01' },
    { id: 2, name: 'Maria Garcia', email: 'maria@example.com', role: 'shopowner', status: 'active', joined: '2024-01-02', shop: 'Sunrise Bakery' },
    { id: 3, name: 'David Chen', email: 'david@example.com', role: 'shopowner', status: 'suspended', joined: '2024-01-03', shop: 'Tech Haven' }
  ]);
  const [shopsList, setShopsList] = useState(shops);
  const [flaggedProducts, setFlaggedProducts] = useState([
    { id: 1, name: 'Suspicious Item', shop: 'Random Shop', reason: 'Inappropriate content', status: 'pending' }
  ]);

  const stats = {
    totalUsers: users.length,
    totalShops: shopsList.length,
    totalOrders: orders.length,
    flaggedItems: flaggedProducts.length
  };

  const toggleUserStatus = (userId) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: user.status === 'active' ? 'suspended' : 'active' } : user
    ));
  };

  const removeShop = (shopId) => {
    if (window.confirm('Are you sure you want to remove this shop?')) {
      setShopsList(shopsList.filter(shop => shop.id !== shopId));
    }
  };

  const handleFlaggedProduct = (productId, action) => {
    if (action === 'remove') {
      setFlaggedProducts(flaggedProducts.filter(p => p.id !== productId));
    } else {
      setFlaggedProducts(flaggedProducts.map(p => 
        p.id === productId ? { ...p, status: 'approved' } : p
      ));
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '36px', color: 'white', marginBottom: '10px' }}>Admin Dashboard</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>Manage users, shops, and monitor platform activity</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
      }}>
        <div className="dashboard-stats-card">
          <FaUsers style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>{stats.totalUsers}</h3>
          <p>Total Users</p>
        </div>
        <div className="dashboard-stats-card">
          <FaStore style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>{stats.totalShops}</h3>
          <p>Registered Shops</p>
        </div>
        <div className="dashboard-stats-card">
          <FaShoppingCart style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>{stats.totalOrders}</h3>
          <p>Total Orders</p>
        </div>
        <div className="dashboard-stats-card">
          <FaExclamationTriangle style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>{stats.flaggedItems}</h3>
          <p>Flagged Items</p>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #eee', background: '#f9f9f9', overflowX: 'auto' }}>
          <button
            onClick={() => setActiveTab('users')}
            style={{
              padding: '15px 30px',
              background: activeTab === 'users' ? 'white' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'users' ? '3px solid #667eea' : 'none',
              cursor: 'pointer',
              fontWeight: '600',
              color: activeTab === 'users' ? '#667eea' : '#666'
            }}
          >
            Users Management
          </button>
          <button
            onClick={() => setActiveTab('shops')}
            style={{
              padding: '15px 30px',
              background: activeTab === 'shops' ? 'white' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'shops' ? '3px solid #667eea' : 'none',
              cursor: 'pointer',
              fontWeight: '600',
              color: activeTab === 'shops' ? '#667eea' : '#666'
            }}
          >
            Shops Management
          </button>
          <button
            onClick={() => setActiveTab('flagged')}
            style={{
              padding: '15px 30px',
              background: activeTab === 'flagged' ? 'white' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'flagged' ? '3px solid #667eea' : 'none',
              cursor: 'pointer',
              fontWeight: '600',
              color: activeTab === 'flagged' ? '#667eea' : '#666'
            }}
          >
            Flagged Content
          </button>
        </div>

        <div style={{ padding: '30px' }}>
          {activeTab === 'users' && (
            <div>
              <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>User Management</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                      <th style={{ padding: '12px' }}>Name</th>
                      <th style={{ padding: '12px' }}>Email</th>
                      <th style={{ padding: '12px' }}>Role</th>
                      <th style={{ padding: '12px' }}>Shop</th>
                      <th style={{ padding: '12px' }}>Status</th>
                      <th style={{ padding: '12px' }}>Joined</th>
                      <th style={{ padding: '12px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px', fontWeight: '500' }}>{user.name}</td>
                        <td style={{ padding: '12px' }}>{user.email}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            background: user.role === 'admin' ? '#ffebee' : user.role === 'shopowner' ? '#e8f5e9' : '#e3f2fd',
                            color: user.role === 'admin' ? '#f44336' : user.role === 'shopowner' ? '#4caf50' : '#2196f3',
                            fontSize: '12px'
                          }}>
                            {user.role}
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>{user.shop || '-'}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            background: user.status === 'active' ? '#e8f5e9' : '#ffebee',
                            color: user.status === 'active' ? '#4caf50' : '#f44336'
                          }}>
                            {user.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>{user.joined}</td>
                        <td style={{ padding: '12px' }}>
                          <button
                            onClick={() => toggleUserStatus(user.id)}
                            style={{
                              padding: '6px 12px',
                              background: user.status === 'active' ? '#ff9800' : '#4caf50',
                              border: 'none',
                              borderRadius: '6px',
                              color: 'white',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}
                          >
                            {user.status === 'active' ? <FaBan /> : <FaCheckCircle />}
                            {user.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'shops' && (
            <div>
              <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>Shop Management</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                      <th style={{ padding: '12px' }}>Shop Name</th>
                      <th style={{ padding: '12px' }}>Category</th>
                      <th style={{ padding: '12px' }}>Owner</th>
                      <th style={{ padding: '12px' }}>Rating</th>
                      <th style={{ padding: '12px' }}>Products</th>
                      <th style={{ padding: '12px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shopsList.map(shop => (
                      <tr key={shop.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px', fontWeight: '500' }}>{shop.name}</td>
                        <td style={{ padding: '12px' }}>{shop.category}</td>
                        <td style={{ padding: '12px' }}>{shop.owner}</td>
                        <td style={{ padding: '12px' }}>⭐ {shop.rating}</td>
                        <td style={{ padding: '12px' }}>{shop.products?.length || 0}</td>
                        <td style={{ padding: '12px' }}>
                          <button
                            onClick={() => removeShop(shop.id)}
                            style={{
                              padding: '6px 12px',
                              background: '#ff4757',
                              border: 'none',
                              borderRadius: '6px',
                              color: 'white',
                              cursor: 'pointer'
                            }}
                          >
                            Remove Shop
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'flagged' && (
            <div>
              <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>Flagged Content Review</h2>
              {flaggedProducts.map(product => (
                <div key={product.id} style={{
                  background: '#f9f9f9',
                  padding: '20px',
                  borderRadius: '12px',
                  marginBottom: '15px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap'
                }}>
                  <div>
                    <h3 style={{ marginBottom: '5px' }}>{product.name}</h3>
                    <p style={{ color: '#666', fontSize: '14px' }}>Shop: {product.shop}</p>
                    <p style={{ color: '#ff9800', fontSize: '14px' }}>Reason: {product.reason}</p>
                    <p style={{ fontSize: '12px', color: '#999' }}>Status: {product.status}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => handleFlaggedProduct(product.id, 'approve')}
                      style={{
                        padding: '8px 16px',
                        background: '#4caf50',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer'
                      }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleFlaggedProduct(product.id, 'remove')}
                      style={{
                        padding: '8px 16px',
                        background: '#ff4757',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer'
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;