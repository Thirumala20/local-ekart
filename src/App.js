import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ShopCard from './components/ShopCard';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import ShopOwnerDashboard from './components/ShopOwnerDashboard';
import AdminDashboard from './components/AdminDashboard';
import OrderHistory from './components/OrderHistory';
import './styles/App.css';
import bakeryImage from './styles/images/bakery.jpg';
import groceryImage from './styles/images/grocery.jpg';
import electronicsImage from './styles/images/electronics.jpg';
import defaultShopImage from './styles/images/default-shop.jpg';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('customer');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [orders] = useState([]);

  const categories = ['all', 'Bakery', 'Groceries', 'Electronics', 'Health', 'Restaurants', 'Clothing'];

  const shops = [
    { id: 1, name: 'Sunrise Bakery', category: 'Bakery', distance: 0.3, rating: 4.8, image: bakeryImage, owner: 'Maria Garcia', address: '123 Main St', products: [{ id: 101, name: 'Artisan Sourdough', price: 5.99, stock: 20 }, { id: 102, name: 'Chocolate Croissant', price: 3.99, stock: 15 }] },
    { id: 2, name: 'Green Grocers', category: 'Groceries', distance: 0.5, rating: 4.6, image: groceryImage, owner: 'John Smith', address: '456 Oak Ave', products: [{ id: 201, name: 'Organic Apples', price: 4.99, stock: 50 }, { id: 202, name: 'Fresh Milk', price: 3.49, stock: 30 }] },
    { id: 3, name: 'Tech Haven', category: 'Electronics', distance: 0.8, rating: 4.7, image: electronicsImage, owner: 'David Chen', address: '789 Tech Blvd', products: [{ id: 301, name: 'Wireless Mouse', price: 29.99, stock: 25 }, { id: 302, name: 'USB-C Cable', price: 12.99, stock: 40 }] },
    { id: 4, name: 'Wellness Pharmacy', category: 'Health', distance: 0.2, rating: 4.9, image: defaultShopImage, owner: 'Sarah Johnson', address: '321 Health St', products: [{ id: 401, name: 'Vitamin C', price: 15.99, stock: 100 }, { id: 402, name: 'First Aid Kit', price: 24.99, stock: 20 }] },
    { id: 5, name: 'Pasta Paradise', category: 'Restaurants', distance: 0.6, rating: 4.5, image: defaultShopImage, owner: 'Marco Rossi', address: '654 Italian Way', products: [{ id: 501, name: 'Fresh Pasta', price: 8.99, stock: 35 }, { id: 502, name: 'Tomato Sauce', price: 5.99, stock: 45 }] },
    { id: 6, name: 'Fashion Hub', category: 'Clothing', distance: 1.1, rating: 4.4, image: defaultShopImage, owner: 'Emma Wilson', address: '987 Fashion Ave', products: [{ id: 601, name: 'Cotton T-Shirt', price: 19.99, stock: 50 }, { id: 602, name: 'Jeans', price: 49.99, stock: 30 }] }
  ];

  const filteredShops = shops.filter((shop) => {
    const matchesCategory = selectedCategory === 'all' || shop.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      shop.name.toLowerCase().includes(query) ||
      shop.category.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  const handleLogin = (email, password, role) => {
    setIsLoggedIn(true);
    setUserRole(role);
    setIsLoginOpen(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole('customer');
  };

  const handleRegister = (userData) => {
    setIsLoggedIn(true);
    setUserRole(userData.role);
    setIsRegisterOpen(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Navbar
        isLoggedIn={isLoggedIn}
        userRole={userRole}
        onLoginClick={() => setIsLoginOpen(true)}
        onRegisterClick={() => setIsRegisterOpen(true)}
        onLogout={handleLogout}
        setActiveTab={setActiveTab}
        activeTab={activeTab}
      />

      {activeTab === 'browse' && (
        <>
          <HeroSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
            <div style={{ marginBottom: '40px', overflowX: 'auto', whiteSpace: 'nowrap', paddingBottom: '10px' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '10px 24px',
                    margin: '0 8px',
                    borderRadius: '30px',
                    border: selectedCategory === cat ? 'none' : '1px solid rgba(255,255,255,0.3)',
                    background: selectedCategory === cat ? 'white' : 'rgba(255,255,255,0.1)',
                    color: selectedCategory === cat ? '#667eea' : 'white',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '30px', padding: '20px 0' }}>
              {filteredShops.map((shop) => (
                <ShopCard key={shop.id} shop={shop} />
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'orders' && isLoggedIn && <OrderHistory orders={orders} />}

      {activeTab === 'dashboard' && userRole === 'shopowner' && <ShopOwnerDashboard />}

      {activeTab === 'admin' && userRole === 'admin' && <AdminDashboard shops={shops} orders={orders} />}

      <Footer />

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLogin={handleLogin}
        onSwitchToRegister={() => {
          setIsLoginOpen(false);
          setIsRegisterOpen(true);
        }}
      />

      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onRegister={handleRegister}
        onSwitchToLogin={() => {
          setIsRegisterOpen(false);
          setIsLoginOpen(true);
        }}
      />
    </div>
  );
};

export default App;
