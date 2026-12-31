
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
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
    if (loading) return;

    if (!session?.id) {
      Alert.alert(
        'No Session Selected',
        'Please select a tutoring session first.'
      );
      return;
    }

    const cleanStudentId = studentId.trim();

    if (!/^\d{10}$/.test(cleanStudentId)) {
      Alert.alert(
        'Invalid Student ID',
        'Student ID must contain exactly 10 digits.'
      );
      return;
    }

    const cleanTopic = topic.trim();

    if (cleanTopic.length === 0) {
      Alert.alert(
        'Required Field',
        'Please enter the topic you need help with.'
      );
      return;
    }

    if (cleanTopic.length < 5 || cleanTopic.length > 200) {
      Alert.alert(
        'Invalid Topic',
        'Topic must be between 5 and 200 characters.'
      );
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error('Please log in again.');
      }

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
          return;
        }

        throw error;
      }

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
        'Booking Failed',
        error?.message || 'Unable to complete your booking.'
      );
    } finally {
      setLoading(false);
    }
  };

  const detail = (label: string, value: string) => (
    <View style={{ marginBottom: 12 }}>
      <Text
        style={{
          color: '#64748B',
          fontSize: 12,
          fontWeight: 'bold',
        }}
      >
        {label}
      </Text>

      <Text
        style={{
          color: '#1E293B',
          fontSize: 15,
          fontWeight: '600',
          marginTop: 4,
        }}
      >
        {value}
      </Text>
    </View>
  );

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 15,
        }}
      >
        Book Session
      </Text>

      {/* SESSION INFORMATION */}
      <View
        style={{
          backgroundColor: '#EFF6FF',
          padding: 16,
          borderRadius: 12,
          marginBottom: 20,
          borderLeftWidth: 4,
          borderLeftColor: '#2563EB',
        }}
      >
        <Text
          style={{
            color: '#1E3A8A',
            fontSize: 20,
            fontWeight: 'bold',
            marginBottom: 15,
          }}
        >
          {session?.subject || 'Tutoring Session'}
        </Text>

        {detail('CATEGORY', session?.category || 'General')}

        {detail('TUTOR', session?.tutor || 'Not available')}

        {detail('DAY', session?.day || 'Not available')}

        {detail(
          'TIME',
          `${session?.start_time || 'N/A'} - ${session?.end_time || 'N/A'}`
        )}

        {detail('ROOM', session?.room || 'Not available')}

        {detail(
          'SEAT CAPACITY',
          `${session?.seats ?? 'Not specified'} seat(s)`
        )}

        {/* ABOUT THIS SESSION */}
        <View
          style={{
            backgroundColor: '#DBEAFE',
            padding: 13,
            borderRadius: 8,
            marginTop: 5,
          }}
        >
          <Text
            style={{
              color: '#1E3A8A',
              fontWeight: 'bold',
              fontSize: 14,
            }}
          >
            ABOUT THIS SESSION
          </Text>

          <Text
            style={{
              color: '#334155',
              fontSize: 14,
              lineHeight: 21,
              marginTop: 7,
            }}
          >
            {session?.description?.trim() ||
              'No additional session description provided.'}
          </Text>
        </View>
      </View>

      {/* BOOKING FORM */}
      <Text
        style={{
          fontSize: 18,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 15,
        }}
      >
        Booking Information
      </Text>

      <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>
        Student ID (10 digits)
      </Text>

      <TextInput
        value={studentId}
        onChangeText={(value) =>
          setStudentId(value.replace(/\D/g, '').slice(0, 10))
        }
        placeholder="Enter your Student ID"
        placeholderTextColor="#94A3B8"
        keyboardType="number-pad"
        maxLength={10}
        editable={!loading}
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 8,
          padding: 12,
          marginBottom: 5,
          backgroundColor: '#FFFFFF',
        }}
      />

      <Text
        style={{
          color: '#64748B',
          fontSize: 12,
          marginBottom: 15,
        }}
      >
        {studentId.length}/10 digits
      </Text>

      <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>
        What topic do you need help with?
      </Text>

      <TextInput
        value={topic}
        onChangeText={setTopic}
        placeholder="Enter your topic"
        placeholderTextColor="#94A3B8"
        multiline
        maxLength={200}
        editable={!loading}
        textAlignVertical="top"
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 8,
          padding: 12,
          minHeight: 85,
          backgroundColor: '#FFFFFF',
        }}
      />

      <Text
        style={{
          color: '#64748B',
          fontSize: 12,
          textAlign: 'right',
          marginTop: 5,
        }}
      >
        {topic.trim().length}/200 characters
      </Text>

      {/* CONFIRM BOOKING */}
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
            color: '#FFFFFF',
            textAlign: 'center',
            fontWeight: 'bold',
            fontSize: 15,
          }}
        >
          {loading ? 'BOOKING...' : 'CONFIRM BOOKING'}
        </Text>
      </TouchableOpacity>

      {/* CANCEL */}
      <TouchableOpacity
        onPress={onBack}
        disabled={loading}
        style={{ padding: 15, marginTop: 5, marginBottom: 15 }}
      >
        <Text
          style={{
            textAlign: 'center',
            color: '#2563EB',
            fontWeight: 'bold',
          }}
        >
          CANCEL
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
