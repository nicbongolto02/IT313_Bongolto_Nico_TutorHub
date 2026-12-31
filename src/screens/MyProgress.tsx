
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useMyBookings } from '../hooks/useMyBookings';

export default function MyProgress() {
  const {
    data: bookings,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useMyBookings();

  if (isLoading) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
          Loading your progress...
        </Text>
        <Text style={{ color: '#64748B', marginTop: 5 }}>
          Please wait.
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          backgroundColor: '#FEF2F2',
          padding: 20,
          borderRadius: 12,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#DC2626',
            fontSize: 17,
            fontWeight: 'bold',
          }}
        >
          Unable to Load Progress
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
            {isFetching ? 'RETRYING...' : 'TRY AGAIN'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const total = bookings?.length ?? 0;

  const attended =
    bookings?.filter(
      (booking: any) =>
        Boolean(booking.checked_in) ||
        booking.status === 'Attended'
    ).length ?? 0;

  const upcoming = total - attended;

  const attendanceRate =
    total > 0 ? Math.round((attended / total) * 100) : 0;

  return (
    <View style={{ padding: 15 }}>
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 8,
        }}
      >
        My Progress
      </Text>

      <Text style={{ color: '#64748B', marginBottom: 20 }}>
        Track your tutoring attendance and learning activities.
      </Text>

      {total === 0 ? (
        <View
          style={{
            backgroundColor: '#EFF6FF',
            padding: 22,
            borderRadius: 12,
            alignItems: 'center',
            marginBottom: 15,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: '#1E3A8A',
            }}
          >
            No Progress Yet
          </Text>

          <Text
            style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 8,
              lineHeight: 20,
            }}
          >
            You haven't booked any tutoring sessions yet.
            Book a session to start tracking your progress.
          </Text>
        </View>
      ) : (
        <>
          {/* Total Bookings */}
          <View
            style={{
              backgroundColor: '#EFF6FF',
              padding: 20,
              borderRadius: 12,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: '#1E3A8A', fontWeight: '600' }}>
              Total Bookings
            </Text>

            <Text
              style={{
                fontSize: 32,
                fontWeight: 'bold',
                color: '#2563EB',
                marginTop: 5,
              }}
            >
              {total}
            </Text>
          </View>

          {/* Attended Sessions */}
          <View
            style={{
              backgroundColor: '#DCFCE7',
              padding: 20,
              borderRadius: 12,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: '#166534', fontWeight: '600' }}>
              Attended Sessions
            </Text>

            <Text
              style={{
                fontSize: 32,
                fontWeight: 'bold',
                color: '#16A34A',
                marginTop: 5,
              }}
            >
              {attended}
            </Text>
          </View>

          {/* Upcoming Sessions */}
          <View
            style={{
              backgroundColor: '#FEF3C7',
              padding: 20,
              borderRadius: 12,
              marginBottom: 15,
            }}
          >
            <Text style={{ color: '#92400E', fontWeight: '600' }}>
              Upcoming Sessions
            </Text>

            <Text
              style={{
                fontSize: 32,
                fontWeight: 'bold',
                color: '#D97706',
                marginTop: 5,
              }}
            >
              {upcoming}
            </Text>
          </View>

          {/* Attendance Percentage */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              padding: 20,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#DBEAFE',
              marginBottom: 15,
            }}
          >
            <Text
              style={{
                fontSize: 17,
                fontWeight: 'bold',
                color: '#1E3A8A',
              }}
            >
              Attendance Progress
            </Text>

            <Text
              style={{
                fontSize: 30,
                fontWeight: 'bold',
                color: '#2563EB',
                marginTop: 10,
              }}
            >
              {attendanceRate}%
            </Text>

            <View
              style={{
                height: 12,
                backgroundColor: '#E2E8F0',
                borderRadius: 10,
                marginTop: 12,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  width: `${attendanceRate}%`,
                  backgroundColor: '#2563EB',
                  borderRadius: 10,
                }}
              />
            </View>

            <Text
              style={{
                color: '#64748B',
                marginTop: 10,
                fontSize: 13,
              }}
            >
              You have attended {attended} out of {total} booked sessions.
            </Text>
          </View>
        </>
      )}

      <TouchableOpacity
        onPress={() => refetch()}
        disabled={isFetching}
        style={{
          backgroundColor: '#2563EB',
          padding: 14,
          borderRadius: 10,
          marginTop: 5,
          opacity: isFetching ? 0.6 : 1,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          {isFetching ? 'REFRESHING...' : 'REFRESH PROGRESS'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
