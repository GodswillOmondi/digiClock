import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export interface ClockData {
  hours: string;
  minutes: string;
  seconds: string;
  timeString: string;
  dateString: string;
  period: 'AM' | 'PM';
  rawDate: Date;
}

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export function formatClockData(now: Date, use24Hour: boolean): ClockData {
  const rawHours = now.getHours();
  const displayHours = use24Hour ? rawHours : rawHours % 12 || 12;
  const hours = String(displayHours).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const period: 'AM' | 'PM' = rawHours >= 12 ? 'PM' : 'AM';

  const dayName = DAYS[now.getDay()];
  const monthName = MONTHS[now.getMonth()];
  const dateNum = String(now.getDate()).padStart(2, '0');
  const year = now.getFullYear();

  // Matches reference photo: "WED - OCT 21, 2026"
  const dateString = `${dayName} - ${monthName} ${dateNum}, ${year}`;
  const timeString = `${hours}:${minutes}:${seconds}`;

  return {
    hours,
    minutes,
    seconds,
    timeString,
    dateString,
    period,
    rawDate: now,
  };
}

/**
 * Synchronizes automatically with the system clock, aligning each tick
 * to the exact start of the next system second so the display never drifts.
 */
export function useSystemClock(use24Hour: boolean, enabled = true): ClockData {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!enabled) return;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let active = true;

    const scheduleNextTick = () => {
      const current = new Date();
      if (!active) return;
      setNow(current);
      const msUntilNextSecond = 1000 - current.getMilliseconds();
      timeoutId = setTimeout(scheduleNextTick, msUntilNextSecond);
    };

    const syncAppState = (state: string | null) => {
      if (state === 'active' || state === null) {
        if (timeoutId) clearTimeout(timeoutId);
        scheduleNextTick();
      } else if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };

    if (AppState.currentState === 'active' || AppState.currentState === null) {
      scheduleNextTick();
    }
    const subscription = AppState.addEventListener('change', syncAppState);

    return () => {
      active = false;
      if (timeoutId) clearTimeout(timeoutId);
      subscription.remove();
    };
  }, [enabled]);

  return formatClockData(now, use24Hour);
}
