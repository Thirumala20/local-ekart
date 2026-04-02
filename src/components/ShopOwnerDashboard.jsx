import React, { useState } from 'react';
import { FaBox, FaShoppingCart, FaDollarSign, FaUsers, FaPlus, FaEdit, FaTrash, FaEye } from 'react-icons/fa';

const ShopOwnerDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([
    { id: 1, name: 'Artisan Sourdough', price: 5.99, stock: 20, category: 'Bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=100&h=100&fit=crop' },
    { id: 2, name: 'Chocolate Croissant', price: 3.99, stock: 15, category: 'Bakery', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=100&h=100&fit=crop' }
  ]);
  const [orders, setOrders] = useState([
    { id: 'ORD001', customer: 'John Doe', items: 3, total: 45.97, status: 'pending', date: '2024-01-15' },
    { id: 'ORD002', customer: 'Jane Smith', items: 2, total: 23.98, status: 'completed', date: '2024-01-14' }
  ]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '', category: '' });

  const stats = {
    totalProducts: products.length,
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + order.total, 0).toFixed(2),
    pendingOrders: orders.filter(o => o.status === 'pending').length
  };

  const handleAddProduct = () => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? { ...editingProduct, ...newProduct } : p));
    } else {
      setProducts([...products, { ...newProduct, id: Date.now() }]);
    }
    setShowAddModal(false);
    setEditingProduct(null);
    setNewProduct({ name: '', price: '', stock: '', category: '' });
  };

  const handleDeleteProduct = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setNewProduct(product);
    setShowAddModal(true);
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(order => order.id === orderId ? { ...order, status: newStatus } : order));
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '36px', color: 'white', marginBottom: '10px' }}>Shop Owner Dashboard</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>Manage your products, track orders, and grow your business</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
      }}>
        <div className="dashboard-stats-card">
          <FaBox style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>{stats.totalProducts}</h3>
          <p>Total Products</p>
        </div>
        <div className="dashboard-stats-card">
          <FaShoppingCart style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>{stats.totalOrders}</h3>
          <p>Total Orders</p>
        </div>
        <div className="dashboard-stats-card">
          <FaDollarSign style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>£{stats.totalRevenue}</h3>
          <p>Total Revenue</p>
        </div>
        <div className="dashboard-stats-card">
          <FaUsers style={{ fontSize: '30px', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '28px' }}>{stats.pendingOrders}</h3>
          <p>Pending Orders</p>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #eee', background: '#f9f9f9' }}>
          <button
            onClick={() => setActiveTab('products')}
            style={{
              padding: '15px 30px',
              background: activeTab === 'products' ? 'white' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'products' ? '3px solid #667eea' : 'none',
              cursor: 'pointer',
              fontWeight: '600',
              color: activeTab === 'products' ? '#667eea' : '#666'
            }}
          >
            Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            style={{
              padding: '15px 30px',
              background: activeTab === 'orders' ? 'white' : 'transparent',
              border: 'none',
              borderBottom: activeTab === 'orders' ? '3px solid #667eea' : 'none',
              cursor: 'pointer',
              fontWeight: '600',
              color: activeTab === 'orders' ? '#667eea' : '#666'
            }}
          >
            Orders
          </button>
        </div>

        <div style={{ padding: '30px' }}>
          {activeTab === 'products' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '24px' }}>Product Management</h2>
                <button
                  onClick={() => setShowAddModal(true)}
                  style={{
                    padding: '10px 20px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    borderRadius: '10px',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <FaPlus /> Add Product
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                      <th style={{ padding: '12px' }}>Image</th>
                      <th style={{ padding: '12px' }}>Product Name</th>
                      <th style={{ padding: '12px' }}>Category</th>
                      <th style={{ padding: '12px' }}>Price</th>
                      <th style={{ padding: '12px' }}>Stock</th>
                      <th style={{ padding: '12px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px' }}>
                          <img src={product.image} alt={product.name} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} />
                        </td>
                        <td style={{ padding: '12px', fontWeight: '500' }}>{product.name}</td>
                        <td style={{ padding: '12px' }}>{product.category}</td>
                        <td style={{ padding: '12px', color: '#667eea', fontWeight: 'bold' }}>£{product.price}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '12px',
                            background: product.stock > 10 ? '#e8f5e9' : '#fff3e0',
                            color: product.stock > 10 ? '#4caf50' : '#ff9800',
                            fontSize: '12px'
                          }}>
                            {product.stock} in stock
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => handleEditProduct(product)} style={{ padding: '6px', background: '#2196f3', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>
                              <FaEdit />
                            </button>
                            <button onClick={() => handleDeleteProduct(product.id)} style={{ padding: '6px', background: '#ff4757', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>Order Management</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                      <th style={{ padding: '12px' }}>Order ID</th>
                      <th style={{ padding: '12px' }}>Customer</th>
                      <th style={{ padding: '12px' }}>Date</th>
                      <th style={{ padding: '12px' }}>Items</th>
                      <th style={{ padding: '12px' }}>Total</th>
                      <th style={{ padding: '12px' }}>Status</th>
                      <th style={{ padding: '12px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px', fontWeight: '500' }}>{order.id}</td>
                        <td style={{ padding: '12px' }}>{order.customer}</td>
                        <td style={{ padding: '12px' }}>{order.date}</td>
                        <td style={{ padding: '12px' }}>{order.items}</td>
                        <td style={{ padding: '12px', color: '#667eea', fontWeight: 'bold' }}>£{order.total}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            background: order.status === 'pending' ? '#fff3e0' : '#e8f5e9',
                            color: order.status === 'pending' ? '#ff9800' : '#4caf50'
                          }}>
                            {order.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>
                          {order.status === 'pending' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'completed')}
                              style={{
                                padding: '6px 12px',
                                background: '#4caf50',
                                border: 'none',
                                borderRadius: '6px',
                                color: 'white',
                                cursor: 'pointer'
                              }}
                            >
                              Mark Complete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000
        }} onClick={() => setShowAddModal(false)}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '20px' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            <input
              type="text"
              placeholder="Product Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
              style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }}
            />
            <input
              type="text"
              placeholder="Category"
              value={newProduct.category}
              onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
              style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }}
            />
            <input
              type="number"
              placeholder="Price"
              value={newProduct.price}
              onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
              style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }}
            />
            <input
              type="number"
              placeholder="Stock"
              value={newProduct.stock}
              onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
              style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px' }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleAddProduct} style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>
                {editingProduct ? 'Update' : 'Add'} Product
              </button>
              <button onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: '12px', background: '#ccc', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopOwnerDashboard;
