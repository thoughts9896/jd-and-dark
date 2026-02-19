import { useState, useMemo } from 'react';
import './Calendar.css';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAYS_OF_WEEK = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

function Calendar({ onDateSelect, selectedDay }) {
  const [displayDate, setDisplayDate] = useState(new Date());

  const month = displayDate.getMonth();
  const year = displayDate.getFullYear();

  const { firstDay, lastDay } = useMemo(() => {
    return {
      firstDay: new Date(year, month, 1).getDay(),
      lastDay: new Date(year, month + 1, 0).getDate(),
    };
  }, [year, month]);

  const today = new Date();
  const isToday = (day) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  const prev = () => {
    setDisplayDate((d) => {
      const nd = new Date(d);
      nd.setMonth(nd.getMonth() - 1);
      return nd;
    });
  };

  const next = () => {
    setDisplayDate((d) => {
      const nd = new Date(d);
      nd.setMonth(nd.getMonth() + 1);
      return nd;
    });
  };

  const handleDayClick = (day) => {
    const selectedDate = new Date(year, month, day);
    const dayOfWeek = selectedDate.getDay();
    onDateSelect({
      display: `${DAYS_OF_WEEK[dayOfWeek]}, ${MONTHS[month]} ${day}`,
      dateTime: `${MONTHS[month]} ${day}, ${year} at`,
      day,
      month,
      year,
    });
  };

  const empties = [];
  for (let i = 0; i < firstDay; i++) {
    empties.push(<div key={`empty-${i}`} className="empty"></div>);
  }

  const days = [];
  for (let j = 1; j <= lastDay; j++) {
    const isSelected =
      selectedDay &&
      selectedDay.day === j &&
      selectedDay.month === month &&
      selectedDay.year === year;
    days.push(
      <div
        key={j}
        className={`day${isToday(j) ? ' crnt-day' : ''}${isSelected ? ' selected' : ''}`}
        onClick={() => handleDayClick(j)}
      >
        {j}
      </div>
    );
  }

  return (
    <div className="calendar-widget dates">
      <div className="top-bar">
        <span onClick={prev}>
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M9.12210136,12 L16.0596461,18.9393399 C16.352647,19.2321253 16.3528218,19.706999 16.0600364,20 C15.7672509,20.293001 15.2923772,20.2931757 14.9993763,20.0003903 L7,12 L14.9993763,3.99960971 C15.2923772,3.70682428 15.7672509,3.70699902 16.0600364,4 C16.3528218,4.29300098 16.352647,4.76787468 16.0596461,5.0606601 L9.12210136,12 Z"></path>
          </svg>
        </span>
        <div className="mnth-year">
          <h2>{`${MONTHS[month]} ${year}`}</h2>
        </div>
        <span onClick={next}>
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M8.22083109,4 C8.51380539,3.70718788 8.9886791,3.70731936 9.28149122,4.00029365 L17.2763084,12 L9.28047689,19.9997063 C8.98766478,20.2926806 8.51279106,20.2928121 8.21981676,20 C7.92684246,19.7071879 7.92671099,19.2323142 8.21952311,18.9393399 L15.1555752,12 L8.22053744,5.06066013 C7.92772532,4.76768583 7.92785679,4.29281212 8.22083109,4 Z"></path>
          </svg>
        </span>
      </div>
      <div className="week-days">
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>
      <div className="calendar">
        {empties}
        {days}
      </div>
    </div>
  );
}

export default Calendar;
