import React, { useState, useEffect } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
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
import CustomerAccount from './components/CustomerAccount';
import Footer from './components/Footer';
import api, { assetUrl } from './api';
import { SHOP_CATEGORIES } from './constants/categories';
import './styles/App.css';
import bakeryImage from './styles/images/bakery.jpg';
import groceryImage from './styles/images/grocery.jpg';
import electronicsImage from './styles/images/electronics.jpg';
import defaultShopImage from './styles/images/default-shop.jpg';

const App = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('customer');
  const [currentUser, setCurrentUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [productCategory, setProductCategory] = useState('all');
  const [productDietType, setProductDietType] = useState('all');
  const [productSortBy, setProductSortBy] = useState('name-asc');
  const [favoriteShopIds, setFavoriteShopIds] = useState([]);
  const [favoriteShops, setFavoriteShops] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState('');
  const [orders, setOrders] = useState([]);
  const [shops, setShops] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  const categories = ['all', ...SHOP_CATEGORIES];
  const shopImages = {
    Bakery: bakeryImage,
    Groceries: groceryImage,
    Electronics: electronicsImage,
    Health: defaultShopImage,
    Restaurants: defaultShopImage,
    Clothing: defaultShopImage
  };

  const withShopImage = (shop) => ({
    ...shop,
    image: shop.imageUrl ? assetUrl(shop.imageUrl) : (shopImages[shop.category] || defaultShopImage),
    products: (shop.products || []).map(product => ({
      ...product,
      shopId: shop.id,
      shopName: shop.name,
      image: product.imageUrl ? assetUrl(product.imageUrl) : (shopImages[shop.category] || defaultShopImage)
    }))
  });

  const withProductImage = (product) => ({
    ...product,
    image: product.imageUrl ? assetUrl(product.imageUrl) : (shopImages[product.category] || defaultShopImage)
  });

  const loadCatalog = async () => {
    try {
      const [shopsResponse, productsResponse] = await Promise.all([
        api.get('/shops'),
        api.get('/products')
      ]);

      setShops(shopsResponse.data.map(withShopImage));
      setAllProducts(productsResponse.data.map(withProductImage));
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to load shops from backend');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('localEkartUser');
    const storedToken = localStorage.getItem('localEkartToken');

    if (storedUser && storedToken) {
      try {
        const user = JSON.parse(storedUser);
        setCurrentUser(user);
        setIsLoggedIn(true);
        setUserRole(user.role || 'customer');
      } catch (error) {
        localStorage.removeItem('localEkartUser');
        localStorage.removeItem('localEkartToken');
      }
    }

    setAuthReady(true);
  }, []);

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    const loadOrders = async () => {
      if (!isLoggedIn || userRole !== 'customer') {
        setOrders([]);
        return;
      }

      try {
        const response = await api.get('/orders');
        setOrders(response.data);
      } catch (error) {
        alert(error.response?.data?.message || 'Unable to load orders');
      }
    };

    loadOrders();
  }, [isLoggedIn, userRole]);

  useEffect(() => {
    const loadCustomerData = async () => {
      if (!isLoggedIn || userRole !== 'customer') {
        setFavoriteShopIds([]);
        setFavoriteShops([]);
        setPaymentMethods([]);
        setSelectedPaymentMethodId('');
        return;
      }

      try {
        const [favoriteIdsResponse, favoriteShopsResponse, paymentMethodsResponse] = await Promise.all([
          api.get('/shops/favorites/ids'),
          api.get('/shops/favorites/list'),
          api.get('/auth/payment-methods')
        ]);

        const methods = paymentMethodsResponse.data || [];
        setFavoriteShopIds(favoriteIdsResponse.data || []);
        setFavoriteShops(favoriteShopsResponse.data || []);
        setPaymentMethods(methods);
        setSelectedPaymentMethodId(String(methods.find((method) => method.isDefault)?.id || ''));
      } catch (error) {
        alert(error.response?.data?.message || 'Unable to load account data');
      }
    };

    loadCustomerData();
  }, [isLoggedIn, userRole]);

  const filteredShops = shops.filter(shop => {
    const matchesCategory = selectedCategory === 'all' || shop.category === selectedCategory;
    const matchesSearch = shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shop.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredProducts = [...allProducts]
    .filter((product) => {
      const normalizedSearch = productSearchQuery.trim().toLowerCase();
      const matchesSearch = !normalizedSearch
        || product.name.toLowerCase().includes(normalizedSearch)
        || (product.shopName || '').toLowerCase().includes(normalizedSearch)
        || (product.category || '').toLowerCase().includes(normalizedSearch);
      const matchesCategory = productCategory === 'all' || product.category === productCategory;
      const matchesDietType = productDietType === 'all' || product.dietType === productDietType;

      return matchesSearch && matchesCategory && matchesDietType;
    })
    .sort((left, right) => {
      switch (productSortBy) {
        case 'price-asc':
          return Number(left.price) - Number(right.price);
        case 'price-desc':
          return Number(right.price) - Number(left.price);
        case 'stock-desc':
          return Number(right.stock) - Number(left.stock);
        case 'name-desc':
          return right.name.localeCompare(left.name);
        case 'name-asc':
        default:
          return left.name.localeCompare(right.name);
      }
    });

  const addToCart = (product, shopId, shopName) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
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
      setCart(prev => prev.map(item => item.id === productId ? { ...item, quantity: newQuantity } : item));
    }
  };

  const placeOrder = async () => {
    if (!isLoggedIn) {
      setIsCartOpen(false);
      setIsLoginOpen(true);
      return;
    }

    if (paymentMethods.length > 0 && !selectedPaymentMethodId) {
      alert('Select a payment method before placing the order');
      return;
    }

    try {
      const response = await api.post('/orders', {
        items: cart,
        pickupLocation: 'Store Pickup',
        paymentMethodId: selectedPaymentMethodId || null
      });

      setOrders(prev => [response.data, ...prev]);
      setCart([]);
      setIsCartOpen(false);
      alert('Order placed successfully! You can pick it up from the store.');
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to place order');
    }
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2);
  };

  const routeForRole = (role) => {
    if (role === 'shopowner') return '/shop/dashboard';
    if (role === 'admin') return '/admin';
    return '/';
  };

  const handleLogin = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('localEkartToken', response.data.token);
      localStorage.setItem('localEkartUser', JSON.stringify(response.data.user));
      setCurrentUser(response.data.user);
      setIsLoggedIn(true);
      setUserRole(response.data.user.role);
      setIsLoginOpen(false);
      navigate(routeForRole(response.data.user.role));
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('localEkartToken');
    localStorage.removeItem('localEkartUser');
    setIsLoggedIn(false);
    setUserRole('customer');
    setCurrentUser(null);
    setCart([]);
    setOrders([]);
    navigate('/');
  };

  const handleRegister = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      localStorage.setItem('localEkartToken', response.data.token);
      localStorage.setItem('localEkartUser', JSON.stringify(response.data.user));
      setCurrentUser(response.data.user);
      setIsLoggedIn(true);
      setUserRole(response.data.user.role);
      setIsRegisterOpen(false);
      navigate(routeForRole(response.data.user.role));
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed');
    }
  };

  const requireCustomerLogin = () => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return false;
    }

    if (userRole !== 'customer') {
      alert('This action is available only for customer accounts');
      return false;
    }

    return true;
  };

  const refreshFavoriteShops = async () => {
    const [favoriteIdsResponse, favoriteShopsResponse] = await Promise.all([
      api.get('/shops/favorites/ids'),
      api.get('/shops/favorites/list')
    ]);

    setFavoriteShopIds(favoriteIdsResponse.data || []);
    setFavoriteShops(favoriteShopsResponse.data || []);
  };

  const toggleFavoriteShop = async (shopId) => {
    if (!requireCustomerLogin()) {
      return;
    }

    try {
      if (favoriteShopIds.includes(shopId)) {
        await api.delete(`/shops/${shopId}/favorite`);
      } else {
        await api.post(`/shops/${shopId}/favorite`);
      }

      await refreshFavoriteShops();
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update favorites');
    }
  };

  const handleSubmitReview = async (productId, payload) => {
    if (!requireCustomerLogin()) {
      return;
    }

    try {
      await api.post(`/products/${productId}/reviews`, payload);
      await loadCatalog();
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to save review');
      throw error;
    }
  };

  const addPaymentMethod = async (paymentForm) => {
    if (!requireCustomerLogin()) {
      return;
    }

    try {
      const response = await api.post('/auth/payment-methods', paymentForm);
      const updatedMethods = [response.data, ...paymentMethods.filter((method) => method.id !== response.data.id)]
        .map((method) => ({ ...method, isDefault: response.data.isDefault ? method.id === response.data.id : method.isDefault }));
      setPaymentMethods(updatedMethods);
      if (response.data.isDefault || !selectedPaymentMethodId) {
        setSelectedPaymentMethodId(String(response.data.id));
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to save payment method');
      throw error;
    }
  };

  const deletePaymentMethod = async (methodId) => {
    try {
      await api.delete(`/auth/payment-methods/${methodId}`);
      const remainingMethods = paymentMethods.filter((method) => method.id !== methodId);
      setPaymentMethods(remainingMethods);
      if (String(selectedPaymentMethodId) === String(methodId)) {
        setSelectedPaymentMethodId(String(remainingMethods.find((method) => method.isDefault)?.id || remainingMethods[0]?.id || ''));
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to remove payment method');
    }
  };

  const setDefaultPaymentMethod = async (methodId) => {
    try {
      const response = await api.put(`/auth/payment-methods/${methodId}/default`);
      setPaymentMethods(paymentMethods.map((method) => ({ ...method, isDefault: method.id === response.data.id })));
      setSelectedPaymentMethodId(String(response.data.id));
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to update default payment method');
    }
  };

  const browsePage = (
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
          {isLoading ? (
            <p style={{ color: 'white', fontSize: '18px' }}>Loading shops...</p>
          ) : filteredShops.map(shop => (
            <ShopCard
              key={shop.id}
              shop={shop}
              onAddToCart={addToCart}
              onToggleFavorite={toggleFavoriteShop}
              isFavorite={favoriteShopIds.includes(shop.id)}
              canFavorite={isLoggedIn && userRole === 'customer'}
            />
          ))}
        </div>
      </div>
    </>
  );

  const productsPage = (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <h2 style={{ fontSize: '36px', color: 'white', marginBottom: '30px', textAlign: 'center' }}>All Products</h2>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '24px',
        background: 'rgba(255,255,255,0.12)',
        padding: '18px',
        borderRadius: '16px',
        backdropFilter: 'blur(10px)'
      }}>
        <input
          type="text"
          placeholder="Search products, shops, categories"
          value={productSearchQuery}
          onChange={(event) => setProductSearchQuery(event.target.value)}
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: '10px',
            border: 'none',
            outline: 'none',
            fontSize: '15px'
          }}
        />
        <select
          value={productCategory}
          onChange={(event) => setProductCategory(event.target.value)}
          style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: 'none', outline: 'none', fontSize: '15px' }}
        >
          <option value="all">All Categories</option>
          {SHOP_CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <select
          value={productDietType}
          onChange={(event) => setProductDietType(event.target.value)}
          style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: 'none', outline: 'none', fontSize: '15px' }}
        >
          <option value="all">All Types</option>
          <option value="veg">Veg</option>
          <option value="nonveg">Non Veg</option>
        </select>
        <select
          value={productSortBy}
          onChange={(event) => setProductSortBy(event.target.value)}
          style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: 'none', outline: 'none', fontSize: '15px' }}
        >
          <option value="name-asc">Name A-Z</option>
          <option value="name-desc">Name Z-A</option>
          <option value="price-asc">Price Low to High</option>
          <option value="price-desc">Price High to Low</option>
          <option value="stock-desc">Stock High to Low</option>
        </select>
      </div>
      <div style={{ color: 'rgba(255,255,255,0.9)', marginBottom: '20px', fontSize: '15px' }}>
        {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'} found
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
        {filteredProducts.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={addToCart}
            canReview={isLoggedIn && userRole === 'customer'}
            onSubmitReview={handleSubmitReview}
            onRequireLogin={() => {
              if (!isLoggedIn) {
                setIsLoginOpen(true);
              }
            }}
          />
        ))}
      </div>
      {!isLoading && filteredProducts.length === 0 && (
        <div style={{
          marginTop: '24px',
          padding: '24px',
          borderRadius: '16px',
          background: 'rgba(255,255,255,0.12)',
          color: 'white',
          textAlign: 'center'
        }}>
          No products match the current search or filters.
        </div>
      )}
    </div>
  );

  const accountPage = (
    <CustomerAccount
      favoriteShops={favoriteShops}
      paymentMethods={paymentMethods}
      onRemoveFavorite={toggleFavoriteShop}
      onAddPaymentMethod={addPaymentMethod}
      onDeletePaymentMethod={deletePaymentMethod}
      onSetDefaultPaymentMethod={setDefaultPaymentMethod}
    />
  );

  if (!authReady) {
    return null;
  }

  return (
    <HeroUIProvider>
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Navbar
          isLoggedIn={isLoggedIn}
          userRole={userRole}
          currentUser={currentUser}
          cartCount={cart.length}
          onCartClick={() => setIsCartOpen(true)}
          onLoginClick={() => setIsLoginOpen(true)}
          onLogout={handleLogout}
          onRegisterClick={() => setIsRegisterOpen(true)}
        />

        <Routes>
          <Route
            path="/"
            element={
              userRole === 'shopowner'
                ? <Navigate to="/shop/dashboard" replace />
                : userRole === 'admin'
                  ? <Navigate to="/admin" replace />
                  : browsePage
            }
          />
          <Route
            path="/products"
            element={
              userRole === 'shopowner'
                ? <Navigate to="/shop/dashboard" replace />
                : userRole === 'admin'
                  ? <Navigate to="/admin" replace />
                  : productsPage
            }
          />
          <Route
            path="/orders"
            element={
              isLoggedIn && userRole === 'customer'
                ? <OrderHistory orders={orders} />
                : <Navigate to="/" replace />
            }
          />
          <Route
            path="/account"
            element={
              isLoggedIn && userRole === 'customer'
                ? accountPage
                : <Navigate to="/" replace />
            }
          />
          <Route path="/shop" element={<Navigate to="/shop/dashboard" replace />} />
          <Route
            path="/shop/dashboard"
            element={
              isLoggedIn && userRole === 'shopowner'
                ? <ShopOwnerDashboard view="dashboard" onCatalogChange={loadCatalog} />
                : <Navigate to="/" replace />
            }
          />
          <Route
            path="/shop/products"
            element={
              isLoggedIn && userRole === 'shopowner'
                ? <ShopOwnerDashboard view="products" onCatalogChange={loadCatalog} />
                : <Navigate to="/" replace />
            }
          />
          <Route
            path="/shop/orders"
            element={
              isLoggedIn && userRole === 'shopowner'
                ? <ShopOwnerDashboard view="orders" onCatalogChange={loadCatalog} />
                : <Navigate to="/" replace />
            }
          />
          <Route
            path="/shop/profile"
            element={
              isLoggedIn && userRole === 'shopowner'
                ? <ShopOwnerDashboard view="profile" onCatalogChange={loadCatalog} />
                : <Navigate to="/" replace />
            }
          />
          <Route
            path="/admin"
            element={
              isLoggedIn && userRole === 'admin'
                ? <AdminDashboard fallbackShops={shops} fallbackOrders={orders} onCatalogChange={loadCatalog} />
                : <Navigate to="/" replace />
            }
          />
          <Route path="*" element={<Navigate to={routeForRole(userRole)} replace />} />
        </Routes>

        <Footer />

        {userRole === 'customer' && (
          <CartModal
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onPlaceOrder={placeOrder}
            total={getCartTotal()}
            paymentMethods={paymentMethods}
            selectedPaymentMethodId={selectedPaymentMethodId}
            onSelectPaymentMethod={setSelectedPaymentMethodId}
          />
        )}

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
