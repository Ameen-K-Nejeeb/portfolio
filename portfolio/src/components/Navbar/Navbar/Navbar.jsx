import React, { useState, useEffect } from 'react';
import './Navbar.css';
import ameen from '../../../assets/AMEENn.png';
import AnchorLink from 'react-anchor-link-smooth-scroll';
import menu_open from '../../../assets/menu_open.svg';
import menu_close from '../../../assets/menu_close.svg';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#home', offset: 0 },
  { id: 'about', label: 'About', href: '#about', offset: 70 },
  { id: 'services', label: 'Projects', href: '#services', offset: 70 },
  { id: 'contact', label: 'Contact', href: '#contact', offset: 70 },
];

const Navbar = () => {
  const [menu, setMenu] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSelect = (id) => {
    setMenu(id);
    setMobileOpen(false);
  };

  return (
    <header className={`navbar-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="navbar">
        <AnchorLink href="#home" className="nav-brand" onClick={() => handleSelect('home')}>
          <img src={ameen} alt="Ameen K Nejeeb" />
        </AnchorLink>

        <ul className={`nav-menu ${mobileOpen ? 'open' : ''}`}>
          <button
            type="button"
            className="nav-mob-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <img src={menu_close} alt="" />
          </button>

          {NAV_ITEMS.map((item) => (
            <li key={item.id} className={menu === item.id ? 'active' : ''}>
              <AnchorLink
                className="anchor-link"
                offset={item.offset}
                href={item.href}
                onClick={() => handleSelect(item.id)}
              >
                {item.label}
              </AnchorLink>
              <span className="nav-indicator" />
            </li>
          ))}
        </ul>

        <AnchorLink
          className="nav-connect anchor-link"
          offset={70}
          href="#contact"
          onClick={() => handleSelect('contact')}
        >
          Let's Talk
        </AnchorLink>

        <button
          type="button"
          className="nav-mob-open"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <img src={menu_open} alt="" />
        </button>
      </nav>

      {mobileOpen && (
        <div className="nav-backdrop" onClick={() => setMobileOpen(false)} />
      )}
    </header>
  );
};

export default Navbar;