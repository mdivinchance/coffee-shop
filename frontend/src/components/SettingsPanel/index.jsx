import React, { useState, useRef, useEffect } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useTheme } from '../../contexts/ThemeContext';

const SettingsPanel = () => {
  const { language, setLanguage, t, languages } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        panelRef.current &&
        buttonRef.current &&
        !panelRef.current.contains(event.target) &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageChange = (langCode) => {
    setLanguage(langCode);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block">
      {/* Settings Toggle Button - Circular Gear Icon */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '40px',
          height: '40px',
          background: 'rgba(59, 20, 28, 0.8)',
          borderRadius: '50%',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: '1.1rem',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
        }}
        onMouseEnter={(e) => {
          e.target.style.background = '#f3961c';
          e.target.style.transform = 'scale(1.05)';
          e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
        }}
        onMouseLeave={(e) => {
          e.target.style.background = 'rgba(59, 20, 28, 0.8)';
          e.target.style.transform = 'scale(1)';
          e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
        }}
        title={t('settings.language') + ' & ' + t('settings.theme')}
      >
        <i className="fas fa-cog settings-panel-gear"></i>
      </button>

      {/* Settings Panel */}
      {isOpen && (
        <div
          ref={panelRef}
          style={{
            position: 'absolute',
            right: '0',
            top: 'calc(100% + 8px)',
            minWidth: '240px',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            padding: '16px',
            zIndex: 1000,
            animation: 'slideDown 0.2s ease-out'
          }}
          className="dark:bg-gray-800 dark:border-gray-700"
        >
          {/* Arrow */}
          <div
            style={{
              position: 'absolute',
              top: '-6px',
              right: '16px',
              width: '12px',
              height: '12px',
              background: '#fff',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              borderRight: 'none',
              borderBottom: 'none',
              transform: 'rotate(45deg)'
            }}
            className="dark:bg-gray-800 dark:border-gray-700"
          ></div>
          
          {/* Language Section */}
          <div style={{ marginBottom: '16px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: '600',
                color: '#3b141c',
                fontSize: '0.9rem'
              }}
              className="dark:text-gray-300"
            >
              {t('settings.language')}
            </label>
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                background: '#fff',
                color: '#3b141c',
                fontSize: '0.9rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              className="dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 hover:border-secondary focus:border-secondary focus:outline-none"
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#f3961c';
              }}
              onMouseLeave={(e) => {
                if (document.activeElement !== e.target) {
                  e.target.style.borderColor = '#ddd';
                }
              }}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Section */}
          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: '600',
                color: '#3b141c',
                fontSize: '0.9rem'
              }}
              className="dark:text-gray-300"
            >
              {t('settings.theme')}
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                background: '#fff',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              className="dark:bg-gray-700 dark:border-gray-600 hover:border-secondary"
              onClick={toggleTheme}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#f3961c';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#ddd';
              }}
            >
              <div className="flex items-center">
                {theme === 'light' ? (
                  <>
                    <i className="fas fa-sun" style={{ color: '#ffa500', marginRight: '8px' }}></i>
                    <span style={{ color: '#3b141c', fontSize: '0.9rem' }} className="dark:text-gray-300">
                      {t('settings.lightMode')}
                    </span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-moon" style={{ color: '#87ceeb', marginRight: '8px' }}></i>
                    <span style={{ color: '#3b141c', fontSize: '0.9rem' }} className="dark:text-gray-300">
                      {t('settings.darkMode')}
                    </span>
                  </>
                )}
              </div>
              <div
                style={{
                  position: 'relative',
                  width: '50px',
                  height: '26px',
                  background: theme === 'dark' ? '#3b141c' : '#ccc',
                  borderRadius: '13px',
                  transition: 'all 0.3s ease',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: theme === 'dark' ? '26px' : '2px',
                    width: '22px',
                    height: '22px',
                    background: theme === 'dark' ? '#333' : 'white',
                    borderRadius: '50%',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                  }}
                ></div>
                <i
                  className="fas fa-sun"
                  style={{
                    position: 'absolute',
                    left: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '0.8rem',
                    color: '#ffa500',
                    opacity: theme === 'light' ? 1 : 0.3,
                    transition: 'all 0.3s ease'
                  }}
                ></i>
                <i
                  className="fas fa-moon"
                  style={{
                    position: 'absolute',
                    right: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '0.8rem',
                    color: '#87ceeb',
                    opacity: theme === 'dark' ? 1 : 0.3,
                    transition: 'all 0.3s ease'
                  }}
                ></i>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPanel;
