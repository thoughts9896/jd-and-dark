import { useState } from 'react';
import './ServiceDetails.css';

function ServiceDetails({ dateTime, selectedTime, onNext }) {
  const [collapsed, setCollapsed] = useState(false);

  const toggle = () => {
    setCollapsed((prev) => !prev);
  };

  return (
    <div className="service-details details">
      <div className="timing-details">
        <div className="hide" onClick={toggle}>
          <h4>
            Service Details
            <span>
              <i
                className={`fa-solid fa-chevron-up${collapsed ? ' rotate' : ''}`}
                style={{ color: '#000000' }}
              ></i>
            </span>
          </h4>
        </div>
        <div className={`tym${collapsed ? ' hidden' : ''}`}>
          <p id="sy">Style My Ride</p>
          <span className="date-time">{dateTime || 'March 26, 2025 at'}</span>{' '}
          <span id="time">{selectedTime || '10:00 am'}</span>
          <div className="adr">
            <p>San Francisco</p>
            <p>Staff member #1</p>
            <p>1hr</p>
            <p>$50</p>
          </div>
        </div>
        <hr />
      </div>
      <button className="next-btn" onClick={onNext}>
        Next
      </button>
    </div>
  );
}

export default ServiceDetails;
