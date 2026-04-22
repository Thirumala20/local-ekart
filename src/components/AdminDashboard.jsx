import React, { useEffect, useState } from 'react';
import { FaUsers, FaStore, FaShoppingCart, FaExclamationTriangle, FaBan, FaCheckCircle } from 'react-icons/fa';
import api from '../api';

const AdminDashboard = ({ fallbackShops = [], fallbackOrders = [], onCatalogChange }) => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [shops, setShops] = useState(fallbackShops);
  const [orders, setOrders] = useState(fallbackOrders);
  const [flaggedProducts, setFlaggedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadAdminSummary = async () => {
    try {
      const response = await api.get('/admin/summary');
      setUsers(response.data.users || []);
      setShops(response.data.shops || []);
      setOrders(response.data.orders || []);
      setFlaggedProducts(response.data.flaggedProducts || []);
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to load admin dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminSummary();
  }, []);

  const stats = {
    totalUsers: users.length,
    totalShops: shops.length,
    totalOrders: orders.length,
    flaggedItems: flaggedProducts.length
  };

  const toggleUserStatus = async (userId) => {
    try {
      const response = await api.put(`/admin/users/${userId}/status`);
      setUsers(users.map(user => user.id === userId ? response.data : user));
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update user');
    }
  };

  const removeShop = async (shopId) => {
    if (!window.confirm('Are you sure you want to remove this shop?')) return;

    try {
      await api.delete(`/admin/shops/${shopId}`);
      setShops(shops.filter(shop => shop.id !== shopId));
      onCatalogChange?.();
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to remove shop');
    }
  };

  const handleFlaggedProduct = async (productId, action) => {
    try {
      if (action === 'remove') {
        await api.delete(`/admin/flagged-products/${productId}`);
        setFlaggedProducts(flaggedProducts.filter(product => product.id !== productId));
        return;
      }

      const response = await api.put(`/admin/flagged-products/${productId}`, { status: 'approved' });
      setFlaggedProducts(flaggedProducts.map(product => product.id === productId ? response.data : product));
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update flagged content');
    }
  };

  if (isLoading) {
    return <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', color: 'white' }}>Loading admin dashboard...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '36px', color: 'white', marginBottom: '10px' }}>Admin Dashboard</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>Manage users, shops, and monitor platform activity</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <div className="dashboard-stats-card"><FaUsers style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>{stats.totalUsers}</h3><p>Total Users</p></div>
        <div className="dashboard-stats-card"><FaStore style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>{stats.totalShops}</h3><p>Registered Shops</p></div>
        <div className="dashboard-stats-card"><FaShoppingCart style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>{stats.totalOrders}</h3><p>Total Orders</p></div>
        <div className="dashboard-stats-card"><FaExclamationTriangle style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>{stats.flaggedItems}</h3><p>Flagged Items</p></div>
      </div>

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #eee', background: '#f9f9f9', overflowX: 'auto' }}>
          {['users', 'shops', 'flagged'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '15px 30px',
                background: activeTab === tab ? 'white' : 'transparent',
                border: 'none',
                borderBottom: activeTab === tab ? '3px solid #667eea' : 'none',
                cursor: 'pointer',
                fontWeight: '600',
                color: activeTab === tab ? '#667eea' : '#666'
              }}
            >
              {tab === 'users' ? 'Users Management' : tab === 'shops' ? 'Shops Management' : 'Flagged Content'}
            </button>
          ))}
        </div>

        <div style={{ padding: '30px' }}>
          {activeTab === 'users' && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}><th style={{ padding: '12px' }}>Name</th><th style={{ padding: '12px' }}>Email</th><th style={{ padding: '12px' }}>Role</th><th style={{ padding: '12px' }}>Shop</th><th style={{ padding: '12px' }}>Status</th><th style={{ padding: '12px' }}>Joined</th><th style={{ padding: '12px' }}>Actions</th></tr></thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px', fontWeight: '500' }}>{user.name}</td>
                      <td style={{ padding: '12px' }}>{user.email}</td>
                      <td style={{ padding: '12px' }}>{user.role}</td>
                      <td style={{ padding: '12px' }}>{user.shopName || '-'}</td>
                      <td style={{ padding: '12px' }}>{user.status}</td>
                      <td style={{ padding: '12px' }}>{user.joined}</td>
                      <td style={{ padding: '12px' }}>
                        {user.role !== 'admin' && (
                          <button onClick={() => toggleUserStatus(user.id)} style={{ padding: '6px 12px', background: user.status === 'active' ? '#ff9800' : '#4caf50', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            {user.status === 'active' ? <FaBan /> : <FaCheckCircle />}
                            {user.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'shops' && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}><th style={{ padding: '12px' }}>Shop Name</th><th style={{ padding: '12px' }}>Category</th><th style={{ padding: '12px' }}>Owner</th><th style={{ padding: '12px' }}>Rating</th><th style={{ padding: '12px' }}>Products</th><th style={{ padding: '12px' }}>Actions</th></tr></thead>
                <tbody>
                  {shops.map(shop => (
                    <tr key={shop.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px', fontWeight: '500' }}>{shop.name}</td>
                      <td style={{ padding: '12px' }}>{shop.category}</td>
                      <td style={{ padding: '12px' }}>{shop.owner}</td>
                      <td style={{ padding: '12px' }}>{shop.rating}</td>
                      <td style={{ padding: '12px' }}>{shop.products?.length || 0}</td>
                      <td style={{ padding: '12px' }}><button onClick={() => removeShop(shop.id)} style={{ padding: '6px 12px', background: '#ff4757', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>Remove Shop</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'flagged' && flaggedProducts.map(product => (
            <div key={product.id} style={{ background: '#f9f9f9', padding: '20px', borderRadius: '12px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <h3 style={{ marginBottom: '5px' }}>{product.name}</h3>
                <p style={{ color: '#666', fontSize: '14px' }}>Shop: {product.shop}</p>
                <p style={{ color: '#ff9800', fontSize: '14px' }}>Reason: {product.reason}</p>
                <p style={{ fontSize: '12px', color: '#999' }}>Status: {product.status}</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => handleFlaggedProduct(product.id, 'approve')} style={{ padding: '8px 16px', background: '#4caf50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>Approve</button>
                <button onClick={() => handleFlaggedProduct(product.id, 'remove')} style={{ padding: '8px 16px', background: '#ff4757', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
