import './TimeSlotGrid.css';

const TIME_SLOTS = [
  '10:00 am',
  '10:30 am',
  '11:00 am',
  '11:30 am',
  '12:00 pm',
  '12:30 pm',
  '1:00 pm',
  '1:30 pm',
  '2:00 pm',
];

function TimeSlotGrid({ dateDisplay, selectedTime, onTimeSelect }) {
  return (
    <div className="time-slot-grid avail">
      <p className="demo">{dateDisplay || 'Month Year'}</p>
      <div className="time">
        {TIME_SLOTS.map((slot) => (
          <div
            key={slot}
            className={selectedTime === slot ? 'selected' : ''}
            onClick={() => onTimeSelect(slot)}
          >
            {slot}
          </div>
        ))}
      </div>
    </div>
  );
}

export default TimeSlotGrid;
