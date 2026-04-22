import React, { useEffect, useState } from 'react';
import { FaBox, FaShoppingCart, FaDollarSign, FaUsers, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import api, { assetUrl } from '../api';
import defaultShopImage from '../styles/images/default-shop.jpg';
import DietBadge from './DietBadge';
import { SHOP_CATEGORIES } from '../constants/categories';

const emptyProduct = { name: '', price: '', stock: '', category: 'Groceries', dietType: 'veg', image: null };

const ShopOwnerDashboard = ({ view = 'dashboard', onCatalogChange }) => {
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState(emptyProduct);
  const [profileForm, setProfileForm] = useState({ name: '', category: 'Groceries', phone: '', address: '', image: null });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        api.get('/products/mine'),
        api.get('/orders/owner')
      ]);

      setShop(productsResponse.data.shop);
      setProfileForm({
        name: productsResponse.data.shop?.name || '',
        category: productsResponse.data.shop?.category || 'Groceries',
        phone: productsResponse.data.shop?.phone || '',
        address: productsResponse.data.shop?.address || '',
        image: null
      });
      setProducts(productsResponse.data.products || []);
      setOrders(ordersResponse.data || []);
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to load shop dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = {
    totalProducts: products.length,
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + Number(order.total), 0).toFixed(2),
    pendingOrders: orders.filter(order => order.status === 'pending').length
  };

  const closeProductModal = () => {
    setShowAddModal(false);
    setEditingProduct(null);
    setNewProduct(emptyProduct);
  };

  const handleSaveProduct = async () => {
    try {
      const formData = new FormData();
      formData.append('name', newProduct.name);
      formData.append('price', Number(newProduct.price));
      formData.append('stock', Number(newProduct.stock));
      formData.append('category', newProduct.category);
      formData.append('dietType', newProduct.dietType);

      if (newProduct.image) {
        formData.append('image', newProduct.image);
      }

      if (editingProduct) {
        const response = await api.put(`/products/${editingProduct.id}`, formData);
        setProducts(products.map(product => product.id === editingProduct.id ? response.data : product));
      } else {
        const response = await api.post('/products', formData);
        setProducts([...products, response.data]);
      }

      closeProductModal();
      onCatalogChange?.();
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter(product => product.id !== id));
      onCatalogChange?.();
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to delete product');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      price: product.price,
      stock: product.stock,
      category: product.category || shop?.category || 'Groceries',
      dietType: product.dietType || 'veg',
      image: null
    });
    setShowAddModal(true);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(orders.map(order => order.id === orderId ? response.data : order));
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update order status');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append('name', profileForm.name);
      formData.append('category', profileForm.category);
      formData.append('phone', profileForm.phone);
      formData.append('address', profileForm.address);

      if (profileForm.image) {
        formData.append('image', profileForm.image);
      }

      const response = await api.put('/shops/mine', formData);
      setShop(response.data);
      setProfileForm({
        name: response.data.name || '',
        category: response.data.category || 'Groceries',
        phone: response.data.phone || '',
        address: response.data.address || '',
        image: null
      });
      onCatalogChange?.();
      alert('Profile updated successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update profile');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New password and confirm password do not match');
      return;
    }

    try {
      await api.put('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      alert('Password updated successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update password');
    }
  };

  if (isLoading) {
    return <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', color: 'white' }}>Loading shop dashboard...</div>;
  }

  const pageTitle = {
    dashboard: shop?.name || 'Shop Dashboard',
    products: 'Manage Products',
    orders: 'Shop Orders',
    profile: 'Shop Profile'
  }[view] || 'Shop Dashboard';

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '36px', color: 'white', marginBottom: '10px' }}>{pageTitle}</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>{shop?.name || 'Manage your local shop'}</p>
      </div>

      {view === 'dashboard' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div className="dashboard-stats-card"><FaBox style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>{stats.totalProducts}</h3><p>Total Products</p></div>
          <div className="dashboard-stats-card"><FaShoppingCart style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>{stats.totalOrders}</h3><p>Total Orders</p></div>
          <div className="dashboard-stats-card"><FaDollarSign style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>£{stats.totalRevenue}</h3><p>Total Revenue</p></div>
          <div className="dashboard-stats-card"><FaUsers style={{ fontSize: '30px', marginBottom: '10px' }} /><h3 style={{ fontSize: '28px' }}>{stats.pendingOrders}</h3><p>Pending Orders</p></div>
        </div>
      )}

      {view === 'products' && (
        <div style={{ background: 'white', borderRadius: '20px', padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '15px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '24px' }}>Product Management</h2>
            <button onClick={() => setShowAddModal(true)} style={{ padding: '10px 20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaPlus /> Add Product
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}><th style={{ padding: '12px' }}>Image</th><th style={{ padding: '12px' }}>Product Name</th><th style={{ padding: '12px' }}>Type</th><th style={{ padding: '12px' }}>Category</th><th style={{ padding: '12px' }}>Price</th><th style={{ padding: '12px' }}>Stock</th><th style={{ padding: '12px' }}>Actions</th></tr></thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}><img src={product.imageUrl ? assetUrl(product.imageUrl) : defaultShopImage} alt={product.name} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} /></td>
                    <td style={{ padding: '12px', fontWeight: '500' }}>{product.name}</td>
                    <td style={{ padding: '12px' }}><DietBadge type={product.dietType} /></td>
                    <td style={{ padding: '12px' }}>{product.category}</td>
                    <td style={{ padding: '12px', color: '#667eea', fontWeight: 'bold' }}>£{product.price}</td>
                    <td style={{ padding: '12px' }}>{product.stock} in stock</td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleEditProduct(product)} style={{ padding: '6px', background: '#2196f3', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}><FaEdit /></button>
                        <button onClick={() => handleDeleteProduct(product.id)} style={{ padding: '6px', background: '#ff4757', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'orders' && (
        <div style={{ background: 'white', borderRadius: '20px', padding: '30px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}><th style={{ padding: '12px' }}>Order ID</th><th style={{ padding: '12px' }}>Customer</th><th style={{ padding: '12px' }}>Date</th><th style={{ padding: '12px' }}>Items</th><th style={{ padding: '12px' }}>Total</th><th style={{ padding: '12px' }}>Status</th><th style={{ padding: '12px' }}>Action</th></tr></thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px', fontWeight: '500' }}>{order.id}</td>
                  <td style={{ padding: '12px' }}>{order.customer}</td>
                  <td style={{ padding: '12px' }}>{new Date(order.date).toLocaleDateString()}</td>
                  <td style={{ padding: '12px' }}>{order.items.length}</td>
                  <td style={{ padding: '12px', color: '#667eea', fontWeight: 'bold' }}>£{order.total}</td>
                  <td style={{ padding: '12px' }}>{order.status === 'ready_to_pickup' ? 'Ready to pickup' : order.status}</td>
                  <td style={{ padding: '12px' }}>
                    {order.status === 'pending' && <button onClick={() => updateOrderStatus(order.id, 'ready_to_pickup')} style={{ padding: '6px 12px', background: '#4caf50', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>Mark Ready to Pickup</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          <form onSubmit={handleSaveProfile} style={{ background: 'white', borderRadius: '20px', padding: '30px' }}>
            <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>Edit Shop Profile</h2>
            <div style={{ marginBottom: '20px', textAlign: 'center' }}>
              <img
                src={profileForm.image ? URL.createObjectURL(profileForm.image) : (shop?.imageUrl ? assetUrl(shop.imageUrl) : defaultShopImage)}
                alt={profileForm.name || 'Shop'}
                style={{ width: '96px', height: '96px', objectFit: 'cover', borderRadius: '16px', border: '1px solid #ddd' }}
              />
            </div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Shop Name</label>
            <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }} />

            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Category</label>
            <select value={profileForm.category} onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value })} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
              {SHOP_CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
            </select>

            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Phone</label>
            <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }} />

            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Address</label>
            <input value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px' }} />

            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Shop Picture</label>
            <input type="file" accept="image/*" onChange={(e) => setProfileForm({ ...profileForm, image: e.target.files?.[0] || null })} style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px' }} />

            <button type="submit" style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: '600' }}>
              Save Profile
            </button>
          </form>

          <form onSubmit={handleChangePassword} style={{ background: 'white', borderRadius: '20px', padding: '30px' }}>
            <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>Change Password</h2>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Current Password</label>
            <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }} />

            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>New Password</label>
            <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required minLength={6} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }} />

            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Confirm New Password</label>
            <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required minLength={6} style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px' }} />

            <button type="submit" style={{ width: '100%', padding: '12px', background: '#4caf50', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: '600' }}>
              Change Password
            </button>
          </form>
        </div>
      )}

      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }} onClick={closeProductModal}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '20px' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            <input type="text" placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }} />
            <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
              {SHOP_CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
            </select>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="radio" name="dietType" value="veg" checked={newProduct.dietType === 'veg'} onChange={(e) => setNewProduct({ ...newProduct, dietType: e.target.value })} />
                <DietBadge type="veg" />
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="radio" name="dietType" value="nonveg" checked={newProduct.dietType === 'nonveg'} onChange={(e) => setNewProduct({ ...newProduct, dietType: e.target.value })} />
                <DietBadge type="nonveg" />
              </label>
            </div>
            <input type="number" placeholder="Price" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px' }} />
            <input type="number" placeholder="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px' }} />
            <input type="file" accept="image/*" onChange={(e) => setNewProduct({ ...newProduct, image: e.target.files?.[0] || null })} style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '8px' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleSaveProduct} style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>{editingProduct ? 'Update' : 'Add'} Product</button>
              <button onClick={closeProductModal} style={{ flex: 1, padding: '12px', background: '#ccc', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopOwnerDashboard;
