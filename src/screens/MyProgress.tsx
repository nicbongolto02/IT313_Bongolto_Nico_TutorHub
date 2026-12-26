
import React from 'react';
import { View, Text } from 'react-native';
import { useMyBookings } from '../hooks/useMyBookings';

export default function MyProgress() {
  const { data: bookings, isLoading, error } = useMyBookings();

  if (isLoading) {
    return <Text>Loading your progress...</Text>;
  }

  if (error) {
    return <Text>Error: {error.message}</Text>;
  }

  const total = bookings?.length ?? 0;

  const attended =
    bookings?.filter((booking: any) => booking.checked_in).length ?? 0;

  const upcoming = total - attended;

  return (
    <View style={{ padding: 15 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        My Progress
      </Text>

      <View style={{
        backgroundColor: '#EFF6FF',
        padding: 20,
        borderRadius: 12,
        marginBottom: 12,
      }}>
        <Text>Total Bookings</Text>
        <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#2563EB' }}>
          {total}
        </Text>
      </View>

      <View style={{
        backgroundColor: '#DCFCE7',
        padding: 20,
        borderRadius: 12,
        marginBottom: 12,
      }}>
        <Text>Attended Sessions</Text>
        <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#16A34A' }}>
          {attended}
        </Text>
      </View>

      <View style={{
        backgroundColor: '#FEF3C7',
        padding: 20,
        borderRadius: 12,
      }}>
        <Text>Upcoming Sessions</Text>
        <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#D97706' }}>
          {upcoming}
        </Text>
      </View>
    </View>
  );
}
