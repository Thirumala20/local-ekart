import React, { useState, useEffect } from 'react';
import { HeroUIProvider } from '@heroui/react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ShopCard from './components/ShopCard';
import ProductCard from './components/ProductCard';
import CartModal from './components/CartModal';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import ShopOwnerDashboard from './components/ShopOwnerDashboard';
import AdminDashboard from './components/AdminDashboard';
import OrderHistory from './components/OrderHistory';
import Footer from './components/Footer';
import './styles/App.css';
import bakeryImage from './styles/images/bakery.jpg';
import groceryImage from './styles/images/grocery.jpg';
import electronicsImage from './styles/images/electronics.jpg';
import defaultShopImage from './styles/images/default-shop.jpg';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('customer');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState({ lat: 40.7128, lng: -74.0060 });
  const [orders, setOrders] = useState([]);

  const categories = ['all', 'Bakery', 'Groceries', 'Electronics', 'Health', 'Restaurants', 'Clothing'];

  const shopImages = {
    Bakery: bakeryImage,
    Groceries: groceryImage,
    Electronics: electronicsImage,
    Health: defaultShopImage,
    Restaurants: defaultShopImage,
    Clothing: defaultShopImage
  };

  const shops = [
    { id: 1, name: 'Sunrise Bakery', category: 'Bakery', distance: 0.3, rating: 4.8, image: shopImages.Bakery, owner: 'Maria Garcia', phone: '+1 234 567 890', address: '123 Main St', products: [{ id: 101, name: 'Artisan Sourdough', price: 5.99, stock: 20 }, { id: 102, name: 'Chocolate Croissant', price: 3.99, stock: 15 }] },
    { id: 2, name: 'Green Grocers', category: 'Groceries', distance: 0.5, rating: 4.6, image: shopImages.Groceries, owner: 'John Smith', phone: '+1 234 567 891', address: '456 Oak Ave', products: [{ id: 201, name: 'Organic Apples', price: 4.99, stock: 50 }, { id: 202, name: 'Fresh Milk', price: 3.49, stock: 30 }] },
    { id: 3, name: 'Tech Haven', category: 'Electronics', distance: 0.8, rating: 4.7, image: shopImages.Electronics, owner: 'David Chen', phone: '+1 234 567 892', address: '789 Tech Blvd', products: [{ id: 301, name: 'Wireless Mouse', price: 29.99, stock: 25 }, { id: 302, name: 'USB-C Cable', price: 12.99, stock: 40 }] },
    { id: 4, name: 'Wellness Pharmacy', category: 'Health', distance: 0.2, rating: 4.9, image: shopImages.Health, owner: 'Sarah Johnson', phone: '+1 234 567 893', address: '321 Health St', products: [{ id: 401, name: 'Vitamin C', price: 15.99, stock: 100 }, { id: 402, name: 'First Aid Kit', price: 24.99, stock: 20 }] },
    { id: 5, name: 'Pasta Paradise', category: 'Restaurants', distance: 0.6, rating: 4.5, image: shopImages.Restaurants, owner: 'Marco Rossi', phone: '+1 234 567 894', address: '654 Italian Way', products: [{ id: 501, name: 'Fresh Pasta', price: 8.99, stock: 35 }, { id: 502, name: 'Tomato Sauce', price: 5.99, stock: 45 }] },
    { id: 6, name: 'Fashion Hub', category: 'Clothing', distance: 1.1, rating: 4.4, image: shopImages.Clothing, owner: 'Emma Wilson', phone: '+1 234 567 895', address: '987 Fashion Ave', products: [{ id: 601, name: 'Cotton T-Shirt', price: 19.99, stock: 50 }, { id: 602, name: 'Jeans', price: 49.99, stock: 30 }] }
  ];

  const allProducts = shops.flatMap(shop => 
    shop.products.map(product => ({ ...product, shopName: shop.name, shopId: shop.id, image: shop.image }))
  );

  const filteredShops = shops.filter(shop => {
    const matchesCategory = selectedCategory === 'all' || shop.category === selectedCategory;
    const matchesSearch = shop.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         shop.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product, shopId, shopName) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1, shopId, shopName }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(prev => prev.map(item => 
        item.id === productId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const placeOrder = () => {
    const newOrder = {
      id: Date.now(),
      items: [...cart],
      total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      date: new Date().toISOString(),
      status: 'pending',
      pickupLocation: 'Store Pickup'
    };
    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    alert('Order placed successfully! You can pick it up from the store.');
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2);
  };

  const handleLogin = (email, password, role) => {
    setIsLoggedIn(true);
    setUserRole(role);
    setIsLoginOpen(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole('customer');
    setCart([]);
  };

  const handleRegister = (userData) => {
    setIsLoggedIn(true);
    setUserRole(userData.role);
    setIsRegisterOpen(false);
  };

  return (
    <HeroUIProvider>
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Navbar 
          isLoggedIn={isLoggedIn}
          userRole={userRole}
          cartCount={cart.length}
          onCartClick={() => setIsCartOpen(true)}
          onLoginClick={() => setIsLoginOpen(true)}
          onLogout={handleLogout}
          onRegisterClick={() => setIsRegisterOpen(true)}
          setActiveTab={setActiveTab}
          activeTab={activeTab}
        />

        {activeTab === 'browse' && (
          <>
            <HeroSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
            
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
              <div style={{ marginBottom: '40px', overflowX: 'auto', whiteSpace: 'nowrap', paddingBottom: '10px' }}>
                {categories.map(cat => (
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
                {filteredShops.map(shop => (
                  <ShopCard key={shop.id} shop={shop} onAddToCart={addToCart} />
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'products' && (
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
            <h2 style={{ fontSize: '36px', color: 'white', marginBottom: '30px', textAlign: 'center' }}>All Products</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
              {allProducts.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && isLoggedIn && (
          <OrderHistory orders={orders} />
        )}

        {activeTab === 'dashboard' && userRole === 'shopowner' && (
          <ShopOwnerDashboard />
        )}

        {activeTab === 'admin' && userRole === 'admin' && (
          <AdminDashboard shops={shops} orders={orders} />
        )}

        <Footer />

        <CartModal 
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onUpdateQuantity={updateQuantity}
          onRemove={removeFromCart}
          onPlaceOrder={placeOrder}
          total={getCartTotal()}
        />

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
    </HeroUIProvider>
  );
};

export default App;
