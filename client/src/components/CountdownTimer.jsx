import { useState, useEffect, useRef } from 'react';
import './CountdownTimer.css';

const CountdownTimer = ({ endTime, startTime, compact = false, onEnd }) => {
  const [timeLeft, setTimeLeft] = useState({});
  const [isExpired, setIsExpired] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    const calculate = () => {
      const now = Date.now();
      const target = new Date(endTime).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (onEnd) onEnd();
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    calculate();
    intervalRef.current = setInterval(calculate, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [endTime, onEnd]);

  if (isExpired) {
    return compact ? (
      <span className="countdown-expired-compact">Ended</span>
    ) : (
      <div className="countdown-expired">Auction Ended</div>
    );
  }

  if (compact) {
    const { days, hours, minutes, seconds } = timeLeft;
    if (days > 0) {
      return <span className="countdown-compact">{days}d {hours}h</span>;
    }
    return (
      <span className={`countdown-compact ${hours === 0 && minutes < 5 ? 'urgent' : ''}`}>
        {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    );
  }

  return (
    <div className="countdown-timer">
      <div className="countdown-label">Time Remaining</div>
      <div className="countdown-blocks">
        {timeLeft.days > 0 && (
          <div className="countdown-block">
            <span className="countdown-value">{timeLeft.days}</span>
            <span className="countdown-unit">Days</span>
          </div>
        )}
        <div className="countdown-block">
          <span className="countdown-value">{String(timeLeft.hours).padStart(2, '0')}</span>
          <span className="countdown-unit">Hrs</span>
        </div>
        <div className="countdown-block">
          <span className="countdown-value">{String(timeLeft.minutes).padStart(2, '0')}</span>
          <span className="countdown-unit">Min</span>
        </div>
        <div className="countdown-block">
          <span className={`countdown-value ${timeLeft.hours === 0 && timeLeft.minutes < 5 ? 'urgent' : ''}`}>
            {String(timeLeft.seconds).padStart(2, '0')}
          </span>
          <span className="countdown-unit">Sec</span>
        </div>
      </div>
    </div>
  );
};

export default CountdownTimer;
