import { useState, useEffect } from 'react';
import { useSelectedDate } from '../context/DateContext.jsx';

export function useDailyLog() {
  const { selectedDate } = useSelectedDate();
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Placeholder until Firestore/API integration is wired up
    setLog({
      date: selectedDate,
      meals: [],
      waterMl: 0,
      weightKg: null,
      sleepHours: null,
      workouts: [],
    });
    setLoading(false);
  }, [selectedDate]);

  return { log, loading };
}
