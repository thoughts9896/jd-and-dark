import { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ContactForm() {
  const [status, setStatus] = useState('');
  const [statusColor, setStatusColor] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);

    const email = data.get('email')?.trim();
    if (!EMAIL_REGEX.test(email)) {
      setStatus('Please enter a valid email address.');
      setStatusColor('red');
      return;
    }

    // Trim whitespace from text fields
    for (const [key, value] of data.entries()) {
      if (typeof value === 'string') {
        data.set(key, value.trim());
      }
    }

    const isSending = status === 'sending';

    try {
      setStatus('sending');
      const response = await fetch('https://formspree.io/f/mgolanyk', {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        setStatus('Message sent successfully!');
        setStatusColor('green');
        form.reset();
      } else {
        setStatus('Something went wrong. Try again.');
        setStatusColor('red');
      }
    } catch {
      setStatus('Something went wrong. Try again.');
      setStatusColor('red');
    }
  };

  return (
    <form id="contact-form" onSubmit={handleSubmit} className="premium-form">
      {/* Honeypot field for spam protection */}
      <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex="-1" autoComplete="off" />

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="fname">First Name *</label>
          <input type="text" name="fname" id="fname" className="name-input" required maxLength={80} placeholder="First" />
        </div>
        <div className="form-group">
          <label htmlFor="lname">Last Name *</label>
          <input type="text" name="lname" id="lname" className="name-input" required maxLength={80} placeholder="Last" />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input type="email" name="email" id="email" className="name-input" required maxLength={320} placeholder="your@email.com" />
      </div>

      <div className="form-group">
        <label htmlFor="sub">Subject</label>
        <input type="text" name="sub" id="sub" className="name-input" maxLength={200} placeholder="Subject" />
      </div>

      <div className="form-group">
        <label htmlFor="msg">Message</label>
        <textarea name="msg" id="msg" className="msg-input" rows="3" maxLength={2000} placeholder="Message"></textarea>
      </div>

      <button type="submit" className="submit-btn highlight-btn" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending...' : 'Send Message'}
      </button>
      {status && <p style={{ color: statusColor, marginTop: '1rem' }}>{status}</p>}
    </form>
  );
}

export default ContactForm;
