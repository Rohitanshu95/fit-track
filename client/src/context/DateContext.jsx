import { createContext, useContext, useState } from 'react';
import { formatDateKey } from '../utils/date.js';

const DateContext = createContext({
  selectedDate: formatDateKey(new Date()),
  setSelectedDate: () => {},
});

export function DateProvider({ children }) {
  const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()));

  return (
    <DateContext.Provider value={{ selectedDate, setSelectedDate }}>
      {children}
    </DateContext.Provider>
  );
}

export function useSelectedDate() {
  return useContext(DateContext);
}
