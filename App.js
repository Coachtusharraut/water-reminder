import React, { useState } from 'react';
import { Text, View, StyleSheet, Button, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import DateTimePicker from '@react-native-community/datetimepicker';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [time, setTime] = useState(new Date());
  const [show, setShow] = useState(false);
  const [statusText, setStatusText] = useState('No reminder set yet');

  const onChange = (event, selectedTime) => {
    setShow(Platform.OS === 'ios');
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  async function scheduleWaterReminder() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to send notifications was denied!');
      return;
    }

    await Notifications.cancelAllScheduledNotificationsAsync();

    const now = new Date();
    const triggerDate = new Date();
    triggerDate.setHours(time.getHours());
    triggerDate.setMinutes(time.getMinutes());
    triggerDate.setSeconds(0);

    // If the selected time already passed today, set it for tomorrow
    if (triggerDate <= now) {
      triggerDate.setDate(triggerDate.getDate() + 1);
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Drink Water! 💧",
        body: "Time to hydrate and stay energized.",
      },
      trigger: {
        date: triggerDate,
      },
    });

    setStatusText(`Reminder set for ${time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}! Lock your phone.`);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💧 Water Reminder Pro</Text>
      <Text style={styles.status}>{statusText}</Text>
      
      <View style={{ marginBottom: 15 }}>
        <Button title="Select Time" onPress={() => setShow(true)} color="#0055ff" />
      </View>
      
      {show && (
        <DateTimePicker
          value={time}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={onChange}
        />
      )}

      <Button title="Set Active Reminder" onPress={scheduleWaterReminder} color="#22c55e" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f8ff', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  status: { fontSize: 16, color: '#555', marginBottom: 40, textAlign: 'center' }
});