
import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useMyBookings } from '../hooks/useMyBookings';
import { supabase } from '../services/supabase';
import { useQueryClient } from '@tanstack/react-query';

export default function MyBookingsList() {
  const { data: bookings, isLoading, error } = useMyBookings();
  const queryClient = useQueryClient();

 
    const handleCheckIn = async (booking: any, session: any) => {
      const { error } = await supabase
        .from('bookings')
        .update({
          checked_in: true,
          status: 'Attended',
        })
        .eq('id', booking.id);

      if (error) {
        Alert.alert('Check-in Failed', error.message);
        return;
      }

      await queryClient.invalidateQueries({
        queryKey: ['myBookings'],
      });

      Alert.alert('Success', 'You have successfully checked in!');
    };


  const handleCancelBooking = (bookingId: number) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this session?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase
              .from('bookings')
              .delete()
              .eq('id', bookingId);

            if (error) {
              Alert.alert('Error', error.message);
              return;
            }

            await queryClient.invalidateQueries({
              queryKey: ['myBookings'],
            });

            Alert.alert('Success', 'Booking cancelled successfully.');
          },
        },
      ]
    );
  };

  if (isLoading) {
    return <Text>Loading your sessions...</Text>;
  }

  if (error) {
    return <Text>Error: {error.message}</Text>;
  }

  if (!bookings || bookings.length === 0) {
    return <Text>No booked sessions yet.</Text>;
  }

  return (
    <View>
      {bookings.map((booking: any) => {
        const session = Array.isArray(booking.sessions)
          ? booking.sessions[0]
          : booking.sessions;

        return (
          <View
            key={booking.id}
            style={{
              backgroundColor: '#F1F5F9',
              padding: 15,
              borderRadius: 12,
              marginTop: 10,
            }}
          >
            <Text style={{ fontWeight: 'bold', fontSize: 16 }}>
              {session?.subject ?? 'Tutoring Session'}
            </Text>

            <Text>Tutor: {session?.tutor}</Text>
            <Text>Day: {session?.day}</Text>
            <Text>
              Time: {session?.start_time} - {session?.end_time}
            </Text>
            <Text>Room: {session?.room}</Text>
            <Text>Topic: {booking.topic}</Text>

            <Text style={{ marginTop: 8, fontWeight: 'bold' }}>
              Status: {booking.status}
            </Text>

            {booking.checked_in ? (
              <Text style={{ color: 'green', marginTop: 12, fontWeight: 'bold' }}>
                CHECKED IN
              </Text>
            ) : (
              <TouchableOpacity
                onPress={() => handleCheckIn(booking, session)}
                style={{
                  backgroundColor: '#2563EB',
                  padding: 12,
                  borderRadius: 8,
                  marginTop: 12,
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                  CHECK IN
                </Text>
              </TouchableOpacity>
            )}

            {!booking.checked_in && (
              <TouchableOpacity
                onPress={() => handleCancelBooking(booking.id)}
                style={{
                  backgroundColor: '#DC2626',
                  padding: 12,
                  borderRadius: 8,
                  marginTop: 12,
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                  CANCEL BOOKING
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </View>
  );
}
