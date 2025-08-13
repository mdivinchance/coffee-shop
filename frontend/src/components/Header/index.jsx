import React, { useState, useEffect } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useCart } from '../../contexts/CartContext';
import SettingsPanel from '../SettingsPanel';

const Header = () => {
  const { t } = useI18n();
  const { getTotalItems } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  const totalItems = getTotalItems();

  return (
    <header className="fixed w-full z-50" style={{ background: '#3b141c' }}>
      <nav className="navbar section-content flex items-center justify-between" style={{ padding: '20px' }}>
        {/* Logo */}
        <button
          onClick={() => scrollToSection('hero')}
          className="nav-logo flex items-center space-x-3"
        >
          <img
            src="/images/LOGO.jpg"
            alt="Novaterra Coffee Logo"
            className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover"
          />
          <h2 className="logo-text" style={{
            color: '#fff',
            fontSize: '2rem',
            fontWeight: '600',
            margin: 0
          }}>
            Novaterra Coffee
          </h2>
        </button>

        {/* Desktop Navigation */}
        <ul className="nav-menu hidden md:flex" style={{ gap: '10px' }}>
          <li className="nav-item">
            <button
              onClick={() => scrollToSection('hero')}
              className="nav-link"
              style={{
                padding: '10px 18px',
                color: '#fff',
                fontSize: '1.12rem',
                borderRadius: '30px',
                transition: '0.3s ease',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#3b141c';
                e.target.style.background = '#f3961c';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#fff';
                e.target.style.background = 'none';
              }}
            >
              {t('nav.home')}
            </button>
          </li>
          <li className="nav-item">
            <button
              onClick={() => scrollToSection('about')}
              className="nav-link"
              style={{
                padding: '10px 18px',
                color: '#fff',
                fontSize: '1.12rem',
                borderRadius: '30px',
                transition: '0.3s ease',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#3b141c';
                e.target.style.background = '#f3961c';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#fff';
                e.target.style.background = 'none';
              }}
            >
              {t('nav.about')}
            </button>
          </li>
          <li className="nav-item">
            <button
              onClick={() => scrollToSection('menu')}
              className="nav-link"
              style={{
                padding: '10px 18px',
                color: '#fff',
                fontSize: '1.12rem',
                borderRadius: '30px',
                transition: '0.3s ease',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#3b141c';
                e.target.style.background = '#f3961c';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#fff';
                e.target.style.background = 'none';
              }}
            >
              {t('nav.menu')}
            </button>
          </li>
          <li className="nav-item">
            <button
              onClick={() => scrollToSection('gallery')}
              className="nav-link"
              style={{
                padding: '10px 18px',
                color: '#fff',
                fontSize: '1.12rem',
                borderRadius: '30px',
                transition: '0.3s ease',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#3b141c';
                e.target.style.background = '#f3961c';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#fff';
                e.target.style.background = 'none';
              }}
            >
              {t('nav.gallery')}
            </button>
          </li>
          <li className="nav-item">
            <button
              onClick={() => scrollToSection('contact')}
              className="nav-link"
              style={{
                padding: '10px 18px',
                color: '#fff',
                fontSize: '1.12rem',
                borderRadius: '30px',
                transition: '0.3s ease',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#3b141c';
                e.target.style.background = '#f3961c';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#fff';
                e.target.style.background = 'none';
              }}
            >
              {t('nav.contact')}
            </button>
          </li>

          {/* Settings Panel */}
          <li className="nav-item">
            <SettingsPanel />
          </li>
        </ul>

        {/* Mobile Menu Button */}
        <button
          id="menu-open-button"
          className="md:hidden fas fa-bars"
          style={{ color: '#fff', fontSize: '1.5rem', background: 'none', border: 'none' }}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        ></button>
      </nav>


      {/* Mobile Navigation Menu */}
      {isMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-40 md:hidden"
            style={{
              backdropFilter: 'blur(5px)',
              background: 'rgba(0, 0, 0, 0.2)'
            }}
          ></div>
          <ul
            className="nav-menu fixed top-0 z-50 md:hidden flex flex-col items-center transition-all duration-200"
            style={{
              left: '0',
              width: '300px',
              height: '100%',
              background: '#fff',
              paddingTop: '100px'
            }}
          >
            <button
              id="menu-close-button"
              className="fas fa-times absolute"
              style={{
                right: '30px',
                top: '30px',
                fontSize: '1.5rem',
                color: '#252525',
                background: 'none',
                border: 'none'
              }}
              onClick={() => setIsMenuOpen(false)}
            ></button>
            <li className="nav-item">
              <button
                onClick={() => {
                  scrollToSection('hero');
                  setIsMenuOpen(false);
                }}
                className="nav-link block"
                style={{
                  color: '#252525',
                  display: 'block',
                  marginTop: '17px',
                  fontSize: '1.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {t('nav.home')}
              </button>
            </li>
            <li className="nav-item">
              <button
                onClick={() => {
                  scrollToSection('about');
                  setIsMenuOpen(false);
                }}
                className="nav-link block"
                style={{
                  color: '#252525',
                  display: 'block',
                  marginTop: '17px',
                  fontSize: '1.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {t('nav.about')}
              </button>
            </li>
            <li className="nav-item">
              <button
                onClick={() => {
                  scrollToSection('menu');
                  setIsMenuOpen(false);
                }}
                className="nav-link block"
                style={{
                  color: '#252525',
                  display: 'block',
                  marginTop: '17px',
                  fontSize: '1.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {t('nav.menu')}
              </button>
            </li>
            <li className="nav-item">
              <button
                onClick={() => {
                  scrollToSection('gallery');
                  setIsMenuOpen(false);
                }}
                className="nav-link block"
                style={{
                  color: '#252525',
                  display: 'block',
                  marginTop: '17px',
                  fontSize: '1.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {t('nav.gallery')}
              </button>
            </li>
            <li className="nav-item">
              <button
                onClick={() => {
                  scrollToSection('contact');
                  setIsMenuOpen(false);
                }}
                className="nav-link block"
                style={{
                  color: '#252525',
                  display: 'block',
                  marginTop: '17px',
                  fontSize: '1.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {t('nav.contact')}
              </button>
            </li>
            <li className="nav-item" style={{ marginTop: '17px' }}>
              <SettingsPanel />
            </li>
          </ul>
        </>
      )}
    </header>
  );
};

export default Header;
