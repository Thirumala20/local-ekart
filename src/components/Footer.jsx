import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram, FaGithub, FaHeart } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer style={{
      background: '#1a1a2e',
      color: 'white',
      padding: '60px 20px 30px',
      marginTop: '60px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '40px',
        marginBottom: '40px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '20px' }}>🛒</span>
            </div>
            <h3 style={{ fontSize: '20px' }}>Local E-Kart</h3>
          </div>
          <p style={{ color: '#aaa', lineHeight: '1.6' }}>
            Supporting nearby small businesses by connecting them with local customers through our digital marketplace.
          </p>
        </div>

        <div>
          <h4 style={{ marginBottom: '20px', fontSize: '18px' }}>Quick Links</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>About Us</a></li>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>How it Works</a></li>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>Become a Seller</a></li>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>Contact Us</a></li>
          </ul>
        </div>

        <div>
          <h4 style={{ marginBottom: '20px', fontSize: '18px' }}>Support</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>Help Center</a></li>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>Privacy Policy</a></li>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>Terms of Service</a></li>
            <li style={{ marginBottom: '10px' }}><a href="#" style={{ color: '#aaa', textDecoration: 'none' }}>Refund Policy</a></li>
          </ul>
        </div>

        <div>
          <h4 style={{ marginBottom: '20px', fontSize: '18px' }}>Follow Us</h4>
          <div style={{ display: 'flex', gap: '15px' }}>
            <a href="#" style={{ color: '#aaa', fontSize: '24px', transition: 'color 0.3s' }}><FaFacebook /></a>
            <a href="#" style={{ color: '#aaa', fontSize: '24px', transition: 'color 0.3s' }}><FaTwitter /></a>
            <a href="#" style={{ color: '#aaa', fontSize: '24px', transition: 'color 0.3s' }}><FaInstagram /></a>
            <a href="#" style={{ color: '#aaa', fontSize: '24px', transition: 'color 0.3s' }}><FaGithub /></a>
          </div>
        </div>
      </div>

      <div style={{
        textAlign: 'center',
        paddingTop: '30px',
        borderTop: '1px solid #333',
        color: '#aaa'
      }}>
        <p>Made with <FaHeart style={{ color: '#ff4757', display: 'inline', verticalAlign: 'middle' }} /> for local communities | © 2024 Local E-Kart. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;