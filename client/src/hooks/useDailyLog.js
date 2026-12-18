import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSelectedDate } from '../context/DateContext.jsx';
import { getDailyLogApi, updateWaterApi } from '../services/api.js';

export function useDailyLog() {
  const { user } = useAuth();
  const { selectedDate } = useSelectedDate();
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!user) {
      setLog(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await getDailyLogApi(selectedDate);
      setLog(data);
    } catch (err) {
      setError(err.message || 'Failed to load daily log');
    } finally {
      setLoading(false);
    }
  }, [user, selectedDate]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const adjustWater = async (deltaMl) => {
    if (!log) return;
    const nextWaterMl = Math.max(0, (log.waterMl || 0) + deltaMl);
    setLog((prev) => ({ ...prev, waterMl: nextWaterMl }));
    try {
      await updateWaterApi(selectedDate, nextWaterMl);
    } catch (err) {
      setError(err.message || 'Failed to update water');
      refresh();
    }
  };

  return { log, loading, error, refresh, adjustWater };
}
