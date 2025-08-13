import React, { useState } from 'react';
import api from '../../config/api';
import './EmailTest.css';

const EmailTest = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);

  // Get email system status
  const checkEmailStatus = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/booking/debug/email-status');
      setEmailStatus(response.data.data);
    } catch (error) {
      console.error('Error checking email status:', error);
      setEmailStatus({ error: 'Failed to check email status' });
    } finally {
      setLoading(false);
    }
  };

  // Test email sending
  const testEmailSending = async () => {
    if (!email) {
      alert('Please enter an email address');
      return;
    }

    try {
      setLoading(true);
      const response = await api.post('/api/booking/debug/test-email', { email });
      setResults(response.data.data);
    } catch (error) {
      console.error('Error testing email:', error);
      setResults({ 
        success: false, 
        error: error.response?.data?.message || 'Failed to test email' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Validate email
  const validateEmail = async () => {
    if (!email) {
      alert('Please enter an email address');
      return;
    }

    try {
      setLoading(true);
      const response = await api.post('/api/booking/debug/validate-email', { email });
      setResults(response.data.data);
    } catch (error) {
      console.error('Error validating email:', error);
      setResults({ 
        success: false, 
        error: error.response?.data?.message || 'Failed to validate email' 
      });
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    checkEmailStatus();
  }, []);

  return (
    <div className="email-test">
      <h2>Email System Testing</h2>
      
      {/* Email Status */}
      <div className="email-status">
        <h3>Email System Status</h3>
        {emailStatus ? (
          <div className={`status-card ${emailStatus.configured ? 'configured' : 'not-configured'}`}>
            <p><strong>Configured:</strong> {emailStatus.configured ? '✅ Yes' : '❌ No'}</p>
            <p><strong>Test Mode:</strong> {emailStatus.testMode ? '🧪 Enabled' : '📧 Disabled'}</p>
            <p><strong>Email User:</strong> {emailStatus.environment.emailUser}</p>
            {emailStatus.lastTest && (
              <div className="last-test">
                <p><strong>Last Test:</strong> {new Date(emailStatus.lastTest.timestamp).toLocaleString()}</p>
                <p><strong>Result:</strong> {emailStatus.lastTest.success ? '✅ Passed' : '❌ Failed'}</p>
              </div>
            )}
          </div>
        ) : (
          <p>Loading status...</p>
        )}
        <button onClick={checkEmailStatus} disabled={loading}>
          Refresh Status
        </button>
      </div>

      {/* Email Testing */}
      <div className="email-testing">
        <h3>Test Email Functionality</h3>
        <div className="input-group">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email address to test"
            className="email-input"
          />
        </div>
        
        <div className="button-group">
          <button 
            onClick={validateEmail} 
            disabled={loading || !email}
            className="validate-btn"
          >
            {loading ? 'Validating...' : 'Validate Email'}
          </button>
          
          <button 
            onClick={testEmailSending} 
            disabled={loading || !email}
            className="test-btn"
          >
            {loading ? 'Testing...' : 'Test Email Sending'}
          </button>
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="results">
          <h3>Test Results</h3>
          <div className={`result-card ${results.success ? 'success' : 'error'}`}>
            {results.error ? (
              <p className="error">❌ {results.error}</p>
            ) : (
              <>
                <p className="success-status">
                  {results.success ? '✅ Success' : '❌ Failed'}
                </p>
                
                {results.isValid !== undefined && (
                  <div className="validation-results">
                    <h4>Email Validation Results</h4>
                    <p><strong>Valid:</strong> {results.isValid ? '✅ Yes' : '❌ No'}</p>
                    
                    {results.checks && (
                      <div className="checks">
                        <p><strong>Format:</strong> {results.checks.format ? '✅' : '❌'}</p>
                        <p><strong>Domain:</strong> {results.checks.domain ? '✅' : '❌'}</p>
                        <p><strong>MX Record:</strong> {results.checks.mx ? '✅' : '❌'}</p>
                        <p><strong>Not Disposable:</strong> {results.checks.disposable ? '✅' : '❌'}</p>
                        <p><strong>SMTP:</strong> {results.checks.smtp ? '✅' : '❌'}</p>
                      </div>
                    )}
                    
                    {results.errors && results.errors.length > 0 && (
                      <div className="errors">
                        <h5>Errors:</h5>
                        <ul>
                          {results.errors.map((error, index) => (
                            <li key={index} className="error">{error}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {results.warnings && results.warnings.length > 0 && (
                      <div className="warnings">
                        <h5>Warnings:</h5>
                        <ul>
                          {results.warnings.map((warning, index) => (
                            <li key={index} className="warning">{warning}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
                
                {results.tests && (
                  <div className="test-results">
                    <h4>Email Sending Test Results</h4>
                    <p><strong>Configuration:</strong> {results.tests.configuration ? '✅' : '❌'}</p>
                    <p><strong>Validation:</strong> {results.tests.validation ? '✅' : '❌'}</p>
                    <p><strong>Sending:</strong> {results.tests.sending ? '✅' : '❌'}</p>
                    
                    {results.details && results.details.sending && (
                      <div className="sending-details">
                        <p><strong>Message ID:</strong> {results.details.sending.messageId}</p>
                        <p><strong>Message:</strong> {results.details.sending.message}</p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailTest;
