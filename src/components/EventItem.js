import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import dayjs from 'dayjs';

const EventItem = ({ event }) => {
  const isAllDay = !!event.start?.date;
  const startTime = isAllDay
    ? 'All Day'
    : dayjs(event.start?.dateTime).format('hh:mm A');
  const endTime = isAllDay ? '' : ` - ${dayjs(event.end?.dateTime).format('hh:mm A')}`;

  return (
    <View style={styles.container}>
      <View style={styles.dot} />
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>
          {event.summary || '(No Title)'}
        </Text>
        <Text style={styles.time}>
          {startTime}{endTime}
        </Text>
        {event.location ? (
          <Text style={styles.location} numberOfLines={1}>
            📍 {event.location}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4285F4',
    marginTop: 5,
    marginRight: 12,
  },
  details: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', color: '#1a1a1a' },
  time: { fontSize: 13, color: '#666', marginTop: 2 },
  location: { fontSize: 12, color: '#999', marginTop: 2 },
});

export default EventItem;