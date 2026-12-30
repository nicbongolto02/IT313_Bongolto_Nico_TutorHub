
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
    // Validate selected session
    if (!session?.id) {
      Alert.alert(
        'No Session Selected',
        'Please select a tutoring session first.'
      );
      return;
    }

    // Validate Student ID
    const cleanStudentId = studentId.trim();

    if (!/^\d{10}$/.test(cleanStudentId)) {
      Alert.alert(
        'Invalid Student ID',
        'Student ID must contain exactly 10 digits.'
      );
      return;
    }

    // Validate topic
    const cleanTopic = topic.trim();

    if (cleanTopic.length === 0) {
      Alert.alert(
        'Required Field',
        'Please enter the topic you need help with.'
      );
      return;
    }

    if (cleanTopic.length < 5) {
      Alert.alert(
        'Invalid Topic',
        'Topic must be at least 5 characters long.'
      );
      return;
    }

    if (cleanTopic.length > 200) {
      Alert.alert(
        'Topic Too Long',
        'Topic must not exceed 200 characters.'
      );
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      // Check logged-in user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw authError;
      }

      if (!user) {
        Alert.alert(
          'Login Required',
          'Please log in again before booking.'
        );
        return;
      }

      // Save booking to Supabase
      const { error } = await supabase
        .from('bookings')
        .insert({
          session_id: session.id,
          student_id: cleanStudentId,
          topic: cleanTopic,
        });

      if (error) {
        if (error.code === '23505') {
          Alert.alert(
            'Already Booked',
            'You have already booked this tutoring session.'
          );
        } else {
          Alert.alert(
            'Booking Failed',
            error.message || 'Unable to complete your booking.'
          );
        }
        return;
      }

      // Refresh My Learning Sessions
      await queryClient.invalidateQueries({
        queryKey: ['myBookings'],
      });

      Alert.alert(
        'Booking Successful',
        'Your tutoring session has been booked!'
      );

      onBooked();
    } catch (error: any) {
      Alert.alert(
        'Something Went Wrong',
        error?.message || 'Please try again later.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 15 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold' }}>
        Book Session
      </Text>

      <Text style={{ fontSize: 18, fontWeight: 'bold', marginTop: 15 }}>
        {session?.subject || 'No session selected'}
      </Text>

      <Text>Tutor: {session?.tutor || 'Not available'}</Text>
      <Text>Schedule: {session?.day || 'Not available'}</Text>

      <Text>
        Time: {session?.start_time || '--'} - {session?.end_time || '--'}
      </Text>

      <Text>Room: {session?.room || 'Not available'}</Text>

      <Text style={{ marginTop: 20, fontWeight: 'bold' }}>
        Student ID (10 digits)
      </Text>

      <TextInput
        value={studentId}
        onChangeText={(value) =>
          setStudentId(value.replace(/\D/g, '').slice(0, 10))
        }
        placeholder="Enter your Student ID"
        keyboardType="number-pad"
        maxLength={10}
        editable={!loading}
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 8,
          padding: 12,
          marginTop: 8,
        }}
      />

      <Text style={{ color: '#64748B', marginTop: 4 }}>
        {studentId.length}/10 digits
      </Text>

      <Text style={{ marginTop: 15, fontWeight: 'bold' }}>
        What topic do you need help with?
      </Text>

      <TextInput
        value={topic}
        onChangeText={setTopic}
        placeholder="Enter your topic"
        multiline
        maxLength={200}
        editable={!loading}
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

      <Text style={{ color: '#64748B', marginTop: 4 }}>
        {topic.trim().length}/200 characters
      </Text>

      <TouchableOpacity
        onPress={handleBooking}
        disabled={loading}
        style={{
          backgroundColor: '#2563EB',
          padding: 15,
          borderRadius: 10,
          marginTop: 20,
          opacity: loading ? 0.6 : 1,
        }}
      >
        <Text
          style={{
            color: 'white',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          {loading ? 'Booking...' : 'CONFIRM BOOKING'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onBack}
        disabled={loading}
        style={{ padding: 15, marginTop: 5 }}
      >
        <Text style={{ textAlign: 'center' }}>CANCEL</Text>
      </TouchableOpacity>
    </View>
  );
}
