import React from 'react';
import EmailTest from '../components/EmailTest/EmailTest';
import Header from '../components/Header';
import Footer from '../components/Footer';

const EmailTestPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              Email System Testing
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              This page allows you to test the email functionality of the booking system.
              You can validate email addresses and test email sending capabilities.
            </p>
            <div className="mt-4 p-4 bg-yellow-100 border border-yellow-400 rounded-lg max-w-2xl mx-auto">
              <p className="text-yellow-800 text-sm">
                <strong>Note:</strong> This testing interface is only available in development mode.
                It will not be accessible in production.
              </p>
            </div>
          </div>
          <EmailTest />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EmailTestPage;
