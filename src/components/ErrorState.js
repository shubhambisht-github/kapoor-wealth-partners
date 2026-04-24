import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const ErrorState = ({ message = 'Something went wrong.', onRetry }) => (
  <View style={styles.container}>
    <Text style={styles.text}>{message}</Text>
    
    {onRetry && (
      <TouchableOpacity style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>Retry</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 16, color: '#e53935', marginBottom: 12 },
  button: { paddingHorizontal: 24, paddingVertical: 10, backgroundColor: '#4285F4', borderRadius: 6 },
  buttonText: { color: '#fff', fontWeight: '600' },
});

export default ErrorState;