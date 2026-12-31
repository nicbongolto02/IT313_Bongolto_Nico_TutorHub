
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useMyBookings } from '../hooks/useMyBookings';
import { supabase } from '../services/supabase';
import { useQueryClient } from '@tanstack/react-query';

export default function MyBookingsList() {
  const {
    data: bookings,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useMyBookings();

  const queryClient = useQueryClient();

  const [checkingInId, setCheckingInId] = useState<string | number | null>(null);
  const [cancellingId, setCancellingId] = useState<string | number | null>(null);

  const handleCheckIn = async (booking: any) => {
    if (checkingInId !== null) return;

    setCheckingInId(booking.id);

    try {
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

      Alert.alert(
        'Check-in Successful',
        'You have successfully checked in!'
      );
    } catch (err: any) {
      Alert.alert(
        'Error',
        err?.message || 'Unable to check in. Please try again.'
      );
    } finally {
      setCheckingInId(null);
    }
  };

  const handleCancelBooking = (bookingId: string | number) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this session?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            if (cancellingId !== null) return;

            setCancellingId(bookingId);

            try {
              const { error } = await supabase
                .from('bookings')
                .delete()
                .eq('id', bookingId);

              if (error) {
                Alert.alert('Cancellation Failed', error.message);
                return;
              }

              await queryClient.invalidateQueries({
                queryKey: ['myBookings'],
              });

              Alert.alert(
                'Success',
                'Booking cancelled successfully.'
              );
            } catch (err: any) {
              Alert.alert(
                'Error',
                err?.message || 'Unable to cancel booking.'
              );
            } finally {
              setCancellingId(null);
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
          Loading your learning sessions...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          backgroundColor: '#FEF2F2',
          padding: 18,
          borderRadius: 12,
          marginTop: 10,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#DC2626', fontWeight: 'bold' }}>
          Unable to Load Your Sessions
        </Text>

        <Text
          style={{
            color: '#7F1D1D',
            textAlign: 'center',
            marginVertical: 10,
          }}
        >
          Please check your internet connection and try again.
        </Text>

        <TouchableOpacity
          onPress={() => refetch()}
          disabled={isFetching}
          style={{
            backgroundColor: '#2563EB',
            padding: 12,
            paddingHorizontal: 25,
            borderRadius: 8,
            opacity: isFetching ? 0.6 : 1,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
            {isFetching ? 'TRYING AGAIN...' : 'TRY AGAIN'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <View
        style={{
          backgroundColor: '#F1F5F9',
          padding: 20,
          borderRadius: 12,
          marginTop: 10,
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 17, fontWeight: 'bold' }}>
          No Learning Sessions Yet
        </Text>

        <Text
          style={{
            color: '#64748B',
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          You haven't booked any tutoring sessions.
          Browse available sessions to get started.
        </Text>
      </View>
    );
  }

  return (
    <View>
      {bookings.map((booking: any) => {
        const session = Array.isArray(booking.sessions)
          ? booking.sessions[0]
          : booking.sessions;

        const isAttended =
          Boolean(booking.checked_in) ||
          booking.status === 'Attended';

        const bookingStatus =
          booking.status || (isAttended ? 'Attended' : 'Upcoming');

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
            <Text style={{ fontWeight: 'bold', fontSize: 17 }}>
              {session?.subject ?? 'Tutoring Session'}
            </Text>

            <Text style={{ marginTop: 5 }}>
              Tutor: {session?.tutor || 'Not available'}
            </Text>

            <Text>
              Day: {session?.day || 'Not available'}
            </Text>

            <Text>
              Time: {session?.start_time || '--'} - {session?.end_time || '--'}
            </Text>

            <Text>
              Room: {session?.room || 'Not available'}
            </Text>

            <Text>
              Topic: {booking.topic || 'Not specified'}
            </Text>

            <View
              style={{
                backgroundColor: '#DBEAFE',
                padding: 10,
                borderRadius: 8,
                marginTop: 12,
              }}
            >
              <Text style={{ color: '#1D4ED8', fontWeight: 'bold' }}>
                Booking Status: {bookingStatus}
              </Text>
            </View>

            <View
              style={{
                backgroundColor: isAttended ? '#DCFCE7' : '#F1F5F9',
                padding: 10,
                borderRadius: 8,
                marginTop: 8,
              }}
            >
              <Text
                style={{
                  color: isAttended ? '#15803D' : '#64748B',
                  fontWeight: 'bold',
                }}
              >
                Attendance: {isAttended ? 'CHECKED IN' : 'NOT CHECKED IN'}
              </Text>
            </View>

            {!isAttended && (
              <>
                <TouchableOpacity
                  onPress={() => handleCheckIn(booking)}
                  disabled={checkingInId !== null}
                  style={{
                    backgroundColor: '#2563EB',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 12,
                    opacity: checkingInId !== null ? 0.6 : 1,
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    {checkingInId === booking.id ? 'CHECKING IN...' : 'CHECK IN'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleCancelBooking(booking.id)}
                  disabled={cancellingId !== null}
                  style={{
                    backgroundColor: '#DC2626',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 10,
                    opacity: cancellingId !== null ? 0.6 : 1,
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    {cancellingId === booking.id
                      ? 'CANCELLING...'
                      : 'CANCEL BOOKING'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}
