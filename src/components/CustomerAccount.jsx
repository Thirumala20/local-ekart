import React, { useState } from 'react';
import { FaCreditCard, FaHeart, FaMapMarkerAlt, FaTrash, FaStar } from 'react-icons/fa';
import defaultShopImage from '../styles/images/default-shop.jpg';
import { assetUrl } from '../api';

const emptyPaymentForm = {
  provider: 'Visa',
  holderName: '',
  cardNumber: '',
  expiryMonth: '',
  expiryYear: '',
  isDefault: false
};

const CustomerAccount = ({
  favoriteShops = [],
  paymentMethods = [],
  onRemoveFavorite,
  onAddPaymentMethod,
  onDeletePaymentMethod,
  onSetDefaultPaymentMethod
}) => {
  const [paymentForm, setPaymentForm] = useState(emptyPaymentForm);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onAddPaymentMethod(paymentForm);
    setPaymentForm(emptyPaymentForm);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '36px', color: 'white', marginBottom: '10px' }}>My Account</h1>
        <p style={{ color: 'rgba(255,255,255,0.82)' }}>Manage your favorite shops and saved payment methods</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
        <section style={{ background: 'white', borderRadius: '20px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <FaHeart style={{ color: '#ff5a78' }} />
            <h2 style={{ fontSize: '22px' }}>Favorite Shops</h2>
          </div>

          {favoriteShops.length === 0 ? (
            <p style={{ color: '#666' }}>You have not saved any shops yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '14px' }}>
              {favoriteShops.map((shop) => (
                <div key={shop.id} style={{ border: '1px solid #eee', borderRadius: '14px', overflow: 'hidden' }}>
                  <img
                    src={shop.imageUrl ? assetUrl(shop.imageUrl) : defaultShopImage}
                    alt={shop.name}
                    style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'start' }}>
                      <div>
                        <h3 style={{ fontSize: '18px', marginBottom: '6px' }}>{shop.name}</h3>
                        <p style={{ color: '#666', marginBottom: '8px' }}>{shop.category}</p>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '13px', color: '#777' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FaMapMarkerAlt /> {shop.address || 'Address not added'}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FaStar style={{ color: '#f5b301' }} /> {Number(shop.rating || 0).toFixed(1)}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveFavorite(shop.id)}
                        style={{ border: 'none', background: '#ffe8ed', color: '#c62828', borderRadius: '10px', cursor: 'pointer', padding: '10px' }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={{ background: 'white', borderRadius: '20px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <FaCreditCard style={{ color: '#667eea' }} />
            <h2 style={{ fontSize: '22px' }}>Payment Methods</h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px', marginBottom: '22px' }}>
            <select
              value={paymentForm.provider}
              onChange={(event) => setPaymentForm({ ...paymentForm, provider: event.target.value })}
              style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
            >
              <option value="Visa">Visa</option>
              <option value="Mastercard">Mastercard</option>
              <option value="UPI">UPI</option>
              <option value="Paytm">Paytm</option>
              <option value="PhonePe">PhonePe</option>
            </select>
            <input
              type="text"
              placeholder="Cardholder or account name"
              value={paymentForm.holderName}
              onChange={(event) => setPaymentForm({ ...paymentForm, holderName: event.target.value })}
              required
              style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
            />
            <input
              type="text"
              placeholder="Card or account number"
              value={paymentForm.cardNumber}
              onChange={(event) => setPaymentForm({ ...paymentForm, cardNumber: event.target.value })}
              required
              style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
              <input
                type="text"
                placeholder="MM"
                value={paymentForm.expiryMonth}
                onChange={(event) => setPaymentForm({ ...paymentForm, expiryMonth: event.target.value })}
                required
                style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
              />
              <input
                type="text"
                placeholder="YYYY"
                value={paymentForm.expiryYear}
                onChange={(event) => setPaymentForm({ ...paymentForm, expiryYear: event.target.value })}
                required
                style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#444' }}>
              <input
                type="checkbox"
                checked={paymentForm.isDefault}
                onChange={(event) => setPaymentForm({ ...paymentForm, isDefault: event.target.checked })}
              />
              Set as default
            </label>
            <button type="submit" style={{ padding: '12px 16px', border: 'none', borderRadius: '10px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
              Save Payment Method
            </button>
          </form>

          {paymentMethods.length === 0 ? (
            <p style={{ color: '#666' }}>No payment methods saved yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {paymentMethods.map((method) => (
                <div key={method.id} style={{ border: '1px solid #eee', borderRadius: '14px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <strong>{method.provider}</strong>
                        {method.isDefault && <span style={{ background: '#e8f1ff', color: '#1c5ed6', padding: '4px 8px', borderRadius: '999px', fontSize: '12px', fontWeight: '700' }}>Default</span>}
                      </div>
                      <p style={{ color: '#555', marginBottom: '4px' }}>{method.holderName}</p>
                      <p style={{ color: '#777', fontSize: '14px' }}>Ending in {method.lastFour} · {method.expiryMonth}/{method.expiryYear}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {!method.isDefault && (
                        <button type="button" onClick={() => onSetDefaultPaymentMethod(method.id)} style={{ border: 'none', background: '#eef3ff', color: '#3156d3', borderRadius: '10px', cursor: 'pointer', padding: '10px 12px', fontWeight: '600' }}>
                          Default
                        </button>
                      )}
                      <button type="button" onClick={() => onDeletePaymentMethod(method.id)} style={{ border: 'none', background: '#ffe8ed', color: '#c62828', borderRadius: '10px', cursor: 'pointer', padding: '10px' }}>
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CustomerAccount;
