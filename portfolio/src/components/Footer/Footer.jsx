import React, { useState } from 'react';
import './Footer.css';
import footer_logo from '../../assets/AMEENn.png';
import user from '../../assets/user_icon.svg';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-top-left">
          <img src={footer_logo} alt="Ameen K Nejeeb" className="footer-logo" />
          <p>
            Full-Stack Developer from Kerala, India, building responsive and
            reliable web applications.
          </p>
        </div>

        <form className="footer-top-right" onSubmit={handleSubscribe}>
          <div className="footer-email-input">
            <img src={user} alt="" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <button type="submit" className="footer-subscribe">
            {subscribed ? 'Subscribed' : 'Subscribe'}
          </button>
        </form>
      </div>

      <div className="footer-divider" />

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Ameen K Nejeeb. All rights reserved.</span>
        <div className="footer-bottom-right">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Projects</a>
          <a href="#contact">Contact</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;