import axiosClient from './axiosClient';

import {CALENDAR_BASE_URL} from '../../config';


// Fetches calendar events for the specified year and month.
export const fetchCalendarEvents = async (year, month) => {

  try {

    // First and last day of the given month
    const startDate = new Date(year, month, 1).toISOString();
    const endDate = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

    // Fetch events from Google Calendar API
    const response = await axiosClient.get(
      `${CALENDAR_BASE_URL}/calendars/primary/events`,
      {
        params: {
          timeMin: startDate,
          timeMax: endDate,
          singleEvents: true,
          orderBy: 'startTime',
        },
      },
    );

    return response.data.items || [];

  } catch (error) {
    throw new Error(error.message || 'Failed to fetch events');
  }

};


// Filters calendar events that match a specific date.
export const fetchEventsByDate = (events, dateString) => {

  // dateString format: 'YYYY-MM-DD'
  return events.filter((event) => {

    const eventDate = event.start?.date || event.start?.dateTime?.split('T')[0];

    return eventDate === dateString;

  });

};


// Creates a new calendar event in the user's Google Calendar.
export const createCalendarEvent = async (eventData) => {

  try {

    const event = {
      summary: eventData.title,
      description: eventData.description,
      location: eventData.location,
      start: {
        dateTime: eventData.startDateTime,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      end: {
        dateTime: eventData.endDateTime,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    };

    // Send the event creation request to Google Calendar API
    const response = await axiosClient.post(
      `${CALENDAR_BASE_URL}/calendars/primary/events`,
      event,
    );

    return response.data;

  } catch (error) {
    throw new Error(error.message || 'Failed to create event');
  }

};
