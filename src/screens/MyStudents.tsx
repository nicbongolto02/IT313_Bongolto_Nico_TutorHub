
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { supabase } from '../services/supabase';

export default function MyStudents() {
  const [students, setStudents] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const loadStudents = async () => {
    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please log in again.');

      // Get bookings for all students
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          user_id,
          student_id,
          topic,
          status,
          checked_in,
          sessions!bookings_session_id_fkey (
            subject,
            day,
            start_time,
            end_time,
            room,
            tutor_id
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Keep only bookings for this tutor's sessions
      const myBookings = (data || []).filter(
        (booking: any) =>
          booking.sessions?.tutor_id === user.id
      );

      // Get unique student user IDs
      const studentUserIds = [
        ...new Set(
          myBookings
            .map((booking: any) => booking.user_id)
            .filter(Boolean)
        ),
      ];

      // Retrieve student names from profiles
      let profiles: any[] = [];

      if (studentUserIds.length > 0) {
        const { data: profileData, error: profileError } =
          await supabase
            .from('profiles')
            .select('user_id, full_name, email')
            .in('user_id', studentUserIds);

        if (profileError) throw profileError;

        profiles = profileData || [];
      }

      // Match each booking with the student's profile
      const myStudents = myBookings.map((booking: any) => {
        const profile = profiles.find(
          (item) => item.user_id === booking.user_id
        );

        return {
          ...booking,
          student_name:
            profile?.full_name ||
            profile?.email ||
            `Student ID: ${booking.student_id || 'N/A'}`,
        };
      });

      setStudents(myStudents);
    } catch (error: any) {
      Alert.alert(
        'Unable to Load Students',
        error.message || 'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadStudents();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 15,
        }}
      >
        My Students
      </Text>

      {loading ? (
        <Text>Loading students...</Text>
      ) : students.length === 0 ? (
        <Text>
          No students have booked your sessions yet.
        </Text>
      ) : (
        students.map((item) => (
          <View
            key={String(item.id)}
            style={{
              backgroundColor: '#EFF6FF',
              padding: 15,
              borderRadius: 10,
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: '#1E3A8A',
              }}
            >
              Student: {item.student_name}
            </Text>

            <Text>Student ID: {item.student_id}</Text>
            <Text>Subject: {item.sessions?.subject || 'N/A'}</Text>
            <Text>Topic: {item.topic || 'N/A'}</Text>
            <Text>Day: {item.sessions?.day || 'N/A'}</Text>

            <Text>
              Time: {item.sessions?.start_time || 'N/A'} -{' '}
              {item.sessions?.end_time || 'N/A'}
            </Text>

            <Text>Room: {item.sessions?.room || 'N/A'}</Text>
            <Text>Status: {item.status || 'Upcoming'}</Text>

            <Text>
              Check-in: {item.checked_in ? 'Attended' : 'Not yet attended'}
            </Text>
          </View>
        ))
      )}

      <TouchableOpacity
        onPress={loadStudents}
        disabled={loading}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 10,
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
          {loading ? 'LOADING...' : 'REFRESH'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
