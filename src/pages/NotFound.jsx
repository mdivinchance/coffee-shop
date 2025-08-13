import React from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../contexts/I18nContext';

const NotFound = () => {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-gradient-to-br from-light-pink via-white to-light-pink dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center">
        {/* 404 Illustration */}
        <div className="mb-8">
          <div className="relative">
            {/* Coffee Cup SVG */}
            <div className="w-48 h-48 mx-auto mb-6 relative">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full text-primary dark:text-secondary"
                fill="currentColor"
              >
                {/* Coffee Cup */}
                <path d="M40 80 L40 160 Q40 180 60 180 L120 180 Q140 180 140 160 L140 80 Z" />
                {/* Handle */}
                <path d="M140 100 Q160 100 160 120 Q160 140 140 140" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                {/* Coffee */}
                <ellipse cx="90" cy="85" rx="45" ry="8" className="text-accent" />
                {/* Steam */}
                <path d="M70 60 Q75 50 70 40 Q65 30 70 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
                <path d="M90 60 Q95 50 90 40 Q85 30 90 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
                <path d="M110 60 Q115 50 110 40 Q105 30 110 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
              </svg>
            </div>
            
            {/* 404 Text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl font-bold text-white dark:text-gray-900 opacity-80">
                404
              </span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        <div className="space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold text-primary dark:text-white">
            {t('notFound.title')}
          </h1>
          
          <p className="text-xl text-gray-600 dark:text-gray-300">
            {t('notFound.subtitle')}
          </p>
          
          <p className="text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
            {t('notFound.description')}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            to="/"
            className="btn-primary inline-flex items-center px-8 py-3 text-lg font-medium rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {t('notFound.backHome')}
          </Link>
          
          <span className="text-gray-400 dark:text-gray-500 hidden sm:inline">
            {t('notFound.or')}
          </span>
          
          <Link
            to="/#menu"
            className="btn-secondary inline-flex items-center px-8 py-3 text-lg font-medium rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            {t('notFound.browseMenu')}
          </Link>
        </div>

        {/* Decorative Elements */}
        <div className="mt-16 flex justify-center space-x-8 opacity-30">
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
