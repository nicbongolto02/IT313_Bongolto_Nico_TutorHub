
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { supabase } from '../services/supabase';

export default function MySchedule() {
  const [sessions, setSessions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const loadSchedule = async () => {
    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please log in again.');

      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('tutor_id', user.id)
        .order('id', { ascending: false });

      if (error) throw error;

      setSessions(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadSchedule();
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
        My Schedule
      </Text>

      {loading ? (
        <Text>Loading your schedule...</Text>
      ) : sessions.length === 0 ? (
        <Text>No tutoring schedules available yet.</Text>
      ) : (
        sessions.map((item) => (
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
              {item.subject}
            </Text>

            <Text>Day: {item.day}</Text>
            <Text>
              Time: {item.start_time} - {item.end_time}
            </Text>
            <Text>Room: {item.room}</Text>
            <Text>Available Seats: {item.seats}</Text>
          </View>
        ))
      )}

      <TouchableOpacity
        onPress={loadSchedule}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 10,
        }}
      >
        <Text
          style={{
            color: 'white',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          REFRESH
        </Text>
      </TouchableOpacity>
    </View>
  );
}
