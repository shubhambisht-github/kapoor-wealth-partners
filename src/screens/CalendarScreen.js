import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';

import useCalendar from '../hooks/useCalendar';
import { fetchEventsByDate } from '../api/calendarApi';

import EventItem from '../components/EventItem';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';


const CalendarScreen = ({ navigation }) => {

  const today = dayjs().format('YYYY-MM-DD');
  const [selectedDate, setSelectedDate] = useState(today);
  const [currentMonth, setCurrentMonth] = useState({
    year: dayjs().year(),
    month: dayjs().month(), // 0-indexed
  });

  const { events, loading, error, loadEvents } = useCalendar();


  useEffect(() => {
    loadEvents(currentMonth.year, currentMonth.month);
  }, [currentMonth, loadEvents]);

  useFocusEffect(
    React.useCallback(() => {
      loadEvents(currentMonth.year, currentMonth.month);
    }, [currentMonth.month, currentMonth.year, loadEvents])
  );


  // Build marked dates for the calendar
  const markedDates = events.reduce((acc, event) => {
    const date = event.start?.date || event.start?.dateTime?.split('T')[0];
    if (date) {
      acc[date] = { marked: true, dotColor: '#4285F4' };
    }
    return acc;
  }, {});

  
  // Highlight selected date
  if (selectedDate) {
    markedDates[selectedDate] = {
      ...markedDates[selectedDate],
      selected: true,
      selectedColor: '#4285F4',
    };
  }

  
  const selectedEvents = fetchEventsByDate(events, selectedDate);

  const handleMonthChange = (month) => {
    setCurrentMonth({
      year: month.year,
      month: month.month - 1, // calendar returns 1-indexed
    });
  };

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => loadEvents(currentMonth.year, currentMonth.month)}
      />
    );
  }


  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Calendar</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateEvent', { date: selectedDate })}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Calendar */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        onMonthChange={handleMonthChange}
        markedDates={markedDates}
        theme={{
          todayTextColor: '#4285F4',
          arrowColor: '#4285F4',
          dotColor: '#4285F4',
          selectedDayBackgroundColor: '#4285F4',
        }}
      />

      {/* Events for selected date */}
      <View style={styles.eventsContainer}>
        <Text style={styles.eventsTitle}>
          {dayjs(selectedDate).format('dddd, MMMM D')}
        </Text>

        {loading ? (
          <LoadingState message="Loading events..." />
        ) : selectedEvents.length === 0 ? (
          <EmptyState message="No events for this day." />
        ) : (
          <FlatList
            data={selectedEvents}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <EventItem event={item} />}
          />
        )}
      </View>
    </View>
  );

};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a1a' },
  addButton: {
    backgroundColor: '#4285F4',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: { color: '#fff', fontWeight: '600' },
  eventsContainer: { flex: 1, paddingTop: 12 },
  eventsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#444',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
});

export default CalendarScreen;
