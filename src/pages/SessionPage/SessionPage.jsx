import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/BackButton/BackButton';
import CloseButton from '../../components/CloseButton/CloseButton';
import Calendar from '../../components/Calendar/Calendar';
import TimeSlotGrid from '../../components/TimeSlotGrid/TimeSlotGrid';
import ServiceDetails from '../../components/ServiceDetails/ServiceDetails';
import './SessionPage.css';

function SessionPage() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('10:00 am');

  const handleDateSelect = (dateInfo) => {
    setSelectedDate(dateInfo);
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
  };

  const handleNext = () => {
    navigate('/payment', {
      state: {
        selectedDate,
        selectedTime,
      },
    });
  };

  return (
    <div className="session-page">
      <BackButton />
      <CloseButton />
      <div className="main">
        <h1>Style My Ride</h1>
        <p className="ch">
          Check out our availability and book the date and time that works for
          you
        </p>
        <h3>Select a date and time</h3>
        <hr className="hr1" />
        <div className="session">
          <Calendar
            onDateSelect={handleDateSelect}
            selectedDay={selectedDate}
          />
          <TimeSlotGrid
            dateDisplay={selectedDate?.display}
            selectedTime={selectedTime}
            onTimeSelect={handleTimeSelect}
          />
          <ServiceDetails
            dateTime={selectedDate?.dateTime}
            selectedTime={selectedTime}
            onNext={handleNext}
          />
        </div>
      </div>
    </div>
  );
}

export default SessionPage;
