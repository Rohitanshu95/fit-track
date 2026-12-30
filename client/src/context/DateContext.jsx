import { createContext, useContext, useState } from 'react';
import { getLocalToday } from '../utils/date.js';

const DateContext = createContext(null);

export function DateProvider({ children }) {
  const [selectedDate, setSelectedDate] = useState(() => getLocalToday());
  const todayStr = getLocalToday();

  return (
    <DateContext.Provider value={{ selectedDate, setSelectedDate, todayStr }}>
      {children}
    </DateContext.Provider>
  );
}

export function useDate() {
  const ctx = useContext(DateContext);
  if (!ctx) throw new Error('useDate must be used inside DateProvider');
  return ctx;
}
