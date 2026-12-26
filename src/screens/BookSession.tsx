
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabase';

export default function BookSession({
  session,
  onBack,
  onBooked,
}: {
  session: any;
  onBack: () => void;
  onBooked: () => void;
}) {
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleBooking = async () => {
    if (!/^\d{10}$/.test(studentId)) {
      Alert.alert('Invalid Student ID', 'Enter exactly 10 digits.');
      return;
    }

    if (topic.trim().length < 5) {
      Alert.alert('Invalid Topic', 'Topic must be at least 5 characters.');
      return;
    }

    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      Alert.alert('Login Required', 'Please log in again.');
      return;
    }

    const { error } = await supabase
      .from('bookings')
      .insert({
        session_id: session.id,
        student_id: studentId,
        topic: topic.trim(),
      });

    setLoading(false);

    if (error) {
      Alert.alert('Booking Failed', error.message);
      return;
    }

    await queryClient.invalidateQueries({
      queryKey: ['myBookings'],
    });

    Alert.alert('Success', 'Your tutoring session is booked!');
    onBooked();
  };

  return (
    <View style={{ padding: 15 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold' }}>
        Book Session
      </Text>

      <Text style={{ fontSize: 18, fontWeight: 'bold', marginTop: 15 }}>
        {session?.subject}
      </Text>

      <Text>Tutor: {session?.tutor}</Text>
      <Text>Schedule: {session?.day}</Text>
      <Text>
        Time: {session?.start_time} - {session?.end_time}
      </Text>
      <Text>Room: {session?.room}</Text>

      <Text style={{ marginTop: 20, fontWeight: 'bold' }}>
        Student ID (10 digits)
      </Text>

      <TextInput
        value={studentId}
        onChangeText={setStudentId}
        placeholder="Enter your Student ID"
        keyboardType="numeric"
        maxLength={10}
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 8,
          padding: 12,
          marginTop: 8,
        }}
      />

      <Text style={{ marginTop: 15, fontWeight: 'bold' }}>
        What topic do you need help with?
      </Text>

      <TextInput
        value={topic}
        onChangeText={setTopic}
        placeholder="Enter your topic"
        multiline
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 8,
          padding: 12,
          marginTop: 8,
          minHeight: 80,
          textAlignVertical: 'top',
        }}
      />

      <TouchableOpacity
        onPress={handleBooking}
        disabled={loading}
        style={{
          backgroundColor: '#2563EB',
          padding: 15,
          borderRadius: 10,
          marginTop: 20,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          {loading ? 'Booking...' : 'CONFIRM BOOKING'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onBack}
        style={{ padding: 15, marginTop: 5 }}
      >
        <Text style={{ textAlign: 'center' }}>CANCEL</Text>
      </TouchableOpacity>
    </View>
  );
}
