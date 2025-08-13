import React from 'react';
import { useI18n } from '../../contexts/I18nContext';

const Footer = () => {
  const { t } = useI18n();

  return (
    <footer className="py-5 bg-dark">
      <div className="max-w-site mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-5">
          {/* Copyright Text */}
          <p className="text-white text-center md:text-left">
            {t('footer.copyright')}
          </p>

          {/* Social Links */}
          <div className="flex gap-6">
            <a
              href="#"
              className="text-white text-lg hover:text-secondary transition-colors duration-200"
              aria-label="Facebook"
            >
              <i className="fab fa-facebook"></i>
            </a>
            <a
              href="#"
              className="text-white text-lg hover:text-secondary transition-colors duration-200"
              aria-label="Instagram"
            >
              <i className="fab fa-instagram"></i>
            </a>
            <a
              href="#"
              className="text-white text-lg hover:text-secondary transition-colors duration-200"
              aria-label="Twitter"
            >
              <i className="fab fa-x-twitter"></i>
            </a>
          </div>

          {/* Policy Links */}
          <div className="text-white text-center md:text-right">
            <a
              href="#"
              className="text-white hover:text-secondary transition-colors duration-200"
            >
              Privacy policy
            </a>
            <span className="mx-2">•</span>
            <a
              href="#"
              className="text-white hover:text-secondary transition-colors duration-200"
            >
              Refund policy
            </a>
            <span className="mx-2">•</span>
            <a
              href="http://localhost:3008/admin-login"
              className="text-white hover:text-secondary transition-colors duration-200 opacity-70 text-sm hover:opacity-100"
              title="Admin Access"
              target="_blank"
              rel="noopener noreferrer"
            >
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
