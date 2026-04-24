import { useState, useCallback } from 'react';
import { fetchCalendarEvents } from '../api/calendarApi';


// Manages calendar event state and loading for the selected month.
const useCalendar = () => {

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  // Fetches calendar events for the given year and month.
  const loadEvents = useCallback(async (year, month) => {
 
    try {
    
      setLoading(true);
      setError(null);
    
      // Fetch events from the API
      const data = await fetchCalendarEvents(year, month);
    
      setEvents(data);
    
    } 
    catch (err) {
      setError(err.message);
    } 
    finally {
      setLoading(false);
    }

  }, []);


  return { events, loading, error, loadEvents };

};

export default useCalendar;
