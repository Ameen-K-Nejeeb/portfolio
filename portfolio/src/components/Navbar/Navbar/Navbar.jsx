import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './Navbar.css';
import ameen from '../../../assets/AMEENn.png';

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
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const navigateTo = (e, id, href, extraOffset = 0) => {
    if (e) e.preventDefault();

    setMenu(id);
    setMobileOpen(false);

    // Unlock scroll immediately before jumping
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';

    setTimeout(() => {
      const target = document.getElementById(id);
      if (!target) {
        if (href) window.location.hash = href;
        return;
      }

      const pillHeight =
        document.querySelector('.navbar-pill')?.getBoundingClientRect().height || 72;
      const topOffset = pillHeight + (id === 'home' ? 24 : 20 + extraOffset * 0.2);
      const scroller = document.scrollingElement || document.documentElement;
      const currentTop = scroller.scrollTop;
      const targetTop = Math.max(
        0,
        target.getBoundingClientRect().top + currentTop - topOffset
      );

      scroller.scrollTo({ top: targetTop, behavior: 'smooth' });

      // Hard fallback if smooth scroll is blocked by browser/container
      setTimeout(() => {
        if (Math.abs(scroller.scrollTop - currentTop) < 4 && id !== 'home') {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          window.location.hash = href;
        }
      }, 260);
    }, 60);
  };

  const mobileOverlay =
    typeof document !== 'undefined'
      ? createPortal(
          <>
            <div
              className={`nav-backdrop nav-backdrop--portal ${mobileOpen ? 'is-visible' : ''}`}
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
            />
            <ul
              id="primary-nav-menu"
              className={`nav-menu nav-menu--portal ${mobileOpen ? 'open' : ''}`}
            >
              <li className="nav-drawer-header">
                <span className="drawer-label">Navigation</span>
                <button
                  type="button"
                  className="nav-drawer-close"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <span />
                  <span />
                </button>
              </li>

              {NAV_ITEMS.map((item, idx) => (
                <li
                  key={item.id}
                  className={menu === item.id ? 'active' : ''}
                  style={{ '--i': idx }}
                >
                  <a
                    className="anchor-link"
                    href={item.href}
                    onClick={(e) => navigateTo(e, item.id, item.href, item.offset)}
                  >
                    {item.label}
                  </a>
                  <span className="nav-indicator" />
                </li>
              ))}

              <li className="nav-drawer-cta" style={{ '--i': NAV_ITEMS.length }}>
                <a
                  className="drawer-connect anchor-link"
                  href="#contact"
                  onClick={(e) => navigateTo(e, 'contact', '#contact', 70)}
                >
                  Let&apos;s Talk
                </a>
              </li>
            </ul>
          </>,
          document.body
        )
      : null;

  return (
    <header className={`navbar-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="navbar-pill" aria-label="Primary navigation">
        <a
          href="#home"
          className="nav-brand"
          onClick={(e) => navigateTo(e, 'home', '#home', 0)}
        >
          <span className="brand-lockup">
            {!logoError && ameen ? (
              <img
                src={ameen}
                alt="AMEEN"
                className="brand-img"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="brand-wordmark">AMEEN</span>
            )}
            <span className="brand-wave" aria-hidden="true" />
          </span>
        </a>

        {/* Desktop menu stays inline */}
        <ul className="nav-menu nav-menu--desktop">
          {NAV_ITEMS.map((item) => (
            <li key={item.id} className={menu === item.id ? 'active' : ''}>
              <a
                className="anchor-link"
                href={item.href}
                onClick={(e) => navigateTo(e, item.id, item.href, item.offset)}
              >
                {item.label}
              </a>
              <span className="nav-indicator" />
            </li>
          ))}
        </ul>

        <div className="nav-right">
          <a
            className="nav-connect anchor-link"
            href="#contact"
            onClick={(e) => navigateTo(e, 'contact', '#contact', 70)}
          >
            <span>Let&apos;s Talk</span>
          </a>

          <button
            type="button"
            className={`nav-mob-toggle ${mobileOpen ? 'is-open' : ''}`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="primary-nav-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="toggle-glow" aria-hidden="true" />
            <span className="toggle-lines" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </nav>

      {mobileOverlay}
    </header>
  );
};

export default Navbar;