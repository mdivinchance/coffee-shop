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
    <section id="hero" className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary-800 to-primary-900 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="relative z-10 max-w-site mx-auto px-4 text-center text-white">
        <div className="space-y-8">
          {/* Main Title */}
          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            {t('hero.title')}
            <span className="block text-secondary text-4xl md:text-6xl mt-2">
              ☕
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl font-medium text-gray-200 max-w-2xl mx-auto">
            {t('hero.subtitle')}
          </p>

          {/* Description */}
          <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
            {t('hero.description')}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
            <button
              onClick={() => scrollToSection('menu')}
              className="btn-secondary px-8 py-4 text-lg font-semibold rounded-full hover:scale-105 transform transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              {t('hero.bookNow')}
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="px-8 py-4 text-lg font-semibold border-2 border-white text-white hover:bg-white hover:text-primary rounded-full transition-all duration-300 hover:scale-105 transform shadow-lg hover:shadow-xl"
            >
              {t('hero.contactUs')}
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <button
          onClick={() => scrollToSection('about')}
          className="text-white hover:text-secondary transition-colors duration-300"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      </div>
    </section>
  );
};

export default Hero;
