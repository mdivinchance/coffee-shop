import React from 'react';
import { useI18n } from '../../contexts/I18nContext';

const Hero = () => {
  const { t } = useI18n();

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" className="min-h-screen bg-primary">
      <div className="max-w-site mx-auto px-4 flex items-center justify-between min-h-screen text-white">
        {/* Hero Details */}
        <div className="hero-details flex-1">
          <h2 className="text-4xl md:text-5xl text-secondary font-bold mb-2" style={{ fontFamily: 'Miniver, sans-serif' }}>
            {t('hero.title')}
          </h2>
          <h3 className="text-2xl md:text-3xl font-semibold mt-2 mb-6 max-w-[70%]">
            {t('hero.subtitle')}
          </h3>
          <p className="text-lg mb-10 max-w-[70%] leading-relaxed">
            {t('hero.description')}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-6">
            <button
              onClick={() => scrollToSection('menu')}
              className="button"
              style={{
                padding: '10px 26px',
                border: '2px solid transparent',
                color: '#3b141c',
                borderRadius: '30px',
                background: '#f3961c',
                fontWeight: '500',
                transition: '0.3s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#fff';
                e.target.style.borderColor = '#fff';
                e.target.style.background = 'transparent';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#3b141c';
                e.target.style.borderColor = 'transparent';
                e.target.style.background = '#f3961c';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              {t('hero.bookNow')}
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="contact-us"
              style={{
                padding: '10px 26px',
                border: '2px solid #fff',
                color: '#fff',
                borderRadius: '30px',
                background: 'transparent',
                fontWeight: '500',
                transition: '0.3s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#3b141c';
                e.target.style.borderColor = '#f3961c';
                e.target.style.background = '#f3961c';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#fff';
                e.target.style.borderColor = '#fff';
                e.target.style.background = 'transparent';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              {t('hero.contactUs')}
            </button>
          </div>
        </div>

        {/* Hero Image */}
        <div className="hero-image-wrapper max-w-[500px] mr-8 hidden md:block">
          <img
            src="/images/coffee-hero-section.png"
            alt="Coffee Hero"
            className="w-full h-auto object-cover rounded-lg shadow-lg"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
