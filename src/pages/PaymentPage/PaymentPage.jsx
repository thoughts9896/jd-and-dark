import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BackButton from '../../components/BackButton/BackButton';
import CloseButton from '../../components/CloseButton/CloseButton';
import IntlTelInput from 'intl-tel-input/react';
import 'intl-tel-input/build/css/intlTelInput.css';
import './PaymentPage.css';

function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { selectedDate, selectedTime } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate booking process
    setTimeout(() => {
      setIsSubmitting(false);
      alert('Booking Complete!');
      navigate('/');
    }, 1500);
  };

  return (
    <div className="payment-page-container">
      <BackButton />
      <CloseButton />
      <div className="payment-page-content">
        {/* Left Column: Details & Payment */}
        <div className="left-column">
          <h2 className="section-title">Client Details</h2>
          <form className="client-form" id="payment-form" onSubmit={handleSubmit}>
            {/* Honeypot field for spam protection */}
            <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex="-1" autoComplete="off" />

            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input type="text" id="name" required maxLength={120} placeholder="Enter your full name" />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input type="email" id="email" required maxLength={320} placeholder="name@example.com" />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <IntlTelInput
                initOptions={{ separateDialCode: true }}
                inputProps={{
                  id: 'phone',
                  style: { width: '100%', backgroundColor: '#f9f9f9', border: '1px solid #ddd', color: '#333' }
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="msg">Special Requests (Optional)</label>
              <textarea id="msg" rows="3" maxLength={1000} placeholder="Any specific requirements?"></textarea>
            </div>
          </form>

          <h2 className="section-title" style={{ marginTop: '3rem' }}>Payment Method</h2>
          <div className="payment-methods">
            <div
              className={`payment-method-card ${paymentMethod === 'card' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('card')}
            >
              <i className="fa-regular fa-credit-card"></i>
              <span>Card</span>
            </div>
            <div
              className={`payment-method-card ${paymentMethod === 'apple' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('apple')}
            >
              <i className="fa-brands fa-apple"></i>
              <span>Pay</span>
            </div>
            <div
              className={`payment-method-card ${paymentMethod === 'paypal' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('paypal')}
            >
              <i className="fa-brands fa-paypal"></i>
              <span>PayPal</span>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="right-column">
          <div className="order-summary-card">
            <h3>Order Summary</h3>

            <div className="summary-details">
              <p>
                <span>Service</span>
                <strong>Style My Ride</strong>
              </p>
              <p>
                <span>Date</span>
                <strong>{selectedDate?.dateTime || 'March 26, 2025'}</strong>
              </p>
              <p>
                <span>Time</span>
                <strong>{selectedTime || '10:00 am'}</strong>
              </p>
              <p>
                <span>Location</span>
                <strong>San Francisco</strong>
              </p>
              <p>
                <span>Staff</span>
                <strong>Staff Member #1</strong>
              </p>
              <p>
                <span>Duration</span>
                <strong>1 hr</strong>
              </p>
            </div>

            <div className="total-section">
              <span className="total-label">Total Amount</span>
              <span className="total-price">$50</span>
            </div>

            <button type="submit" form="payment-form" className="book-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Complete Booking'}
            </button>

            <p className="disclaimer">
              By completing your booking, you agree to receive related SMS notifications regarding your appointment status.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentPage;
