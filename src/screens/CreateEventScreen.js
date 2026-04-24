import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import dayjs from 'dayjs';

import { createCalendarEvent } from '../api/calendarApi';
import LoadingState from '../components/LoadingState';


const CreateEventScreen = ({ navigation, route }) => {
  
  const preselectedDate = route.params?.date || dayjs().format('YYYY-MM-DD');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(preselectedDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Event title is required.');
      return false;
    }
    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Alert.alert('Validation Error', 'Date must be in YYYY-MM-DD format.');
      return false;
    }
    if (!startTime.match(/^\d{2}:\d{2}$/) || !endTime.match(/^\d{2}:\d{2}$/)) {
      Alert.alert('Validation Error', 'Time must be in HH:MM format.');
      return false;
    }
    const start = dayjs(`${date}T${startTime}`);
    const end = dayjs(`${date}T${endTime}`);
    if (end.isBefore(start) || end.isSame(start)) {
      Alert.alert('Validation Error', 'End time must be after start time.');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      await createCalendarEvent({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        startDateTime: dayjs(`${date}T${startTime}`).toISOString(),
        endDateTime: dayjs(`${date}T${endTime}`).toISOString(),
      });

      Alert.alert('Success', 'Event created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingState message="Creating event..." />;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Go back</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>New Event</Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Form */}
      <View style={styles.form}>
        {/* Title */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="Event title"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#aaa"
          />
        </View>

        {/* Date */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Date *</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={date}
            onChangeText={setDate}
            placeholderTextColor="#aaa"
            keyboardType="numbers-and-punctuation"
          />
        </View>

        {/* Time Row */}
        <View style={styles.row}>
          <View style={[styles.fieldGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Start Time *</Text>
            <TextInput
              style={styles.input}
              placeholder="HH:MM"
              value={startTime}
              onChangeText={setStartTime}
              placeholderTextColor="#aaa"
              keyboardType="numbers-and-punctuation"
            />
          </View>
          <View style={[styles.fieldGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>End Time *</Text>
            <TextInput
              style={styles.input}
              placeholder="HH:MM"
              value={endTime}
              onChangeText={setEndTime}
              placeholderTextColor="#aaa"
              keyboardType="numbers-and-punctuation"
            />
          </View>
        </View>

        {/* Location */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="Add location (optional)"
            value={location}
            onChangeText={setLocation}
            placeholderTextColor="#aaa"
          />
        </View>

        {/* Description */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add description (optional)"
            value={description}
            onChangeText={setDescription}
            placeholderTextColor="#aaa"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Create Button */}
        <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
          <Text style={styles.createButtonText}>Create Event</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
  cancelText: { fontSize: 16, color: '#888' },
  headerSpacer: { width: 50 },
  form: { padding: 16 },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1a1a1a',
    backgroundColor: '#fafafa',
  },
  textArea: { height: 100 },
  row: { flexDirection: 'row' },
  createButton: {
    backgroundColor: '#4285F4',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  createButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

export default CreateEventScreen;
