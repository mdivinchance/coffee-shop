import React from 'react';
import { useI18n } from '../../contexts/I18nContext';

const About = () => {
  const { t } = useI18n();

  return (
    <section id="about" className="py-20 bg-white dark:bg-gray-900">
      <div className="max-w-site mx-auto px-4">
        <div className="text-center">
          <h2 className="section-title dark:text-white">{t('about.title')}</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            {t('about.description')}
          </p>
        </div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-primary dark:text-secondary mb-2">15+</div>
            <p className="text-gray-600 dark:text-gray-300">{t('about.experience')}</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary dark:text-secondary mb-2">1000+</div>
            <p className="text-gray-600 dark:text-gray-300">{t('about.customers')}</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary dark:text-secondary mb-2">25+</div>
            <p className="text-gray-600 dark:text-gray-300">{t('about.awards')}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
