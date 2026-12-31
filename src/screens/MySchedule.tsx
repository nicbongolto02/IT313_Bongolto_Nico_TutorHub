
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { supabase } from '../services/supabase';

const dayOrder: Record<string, number> = {
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
  sun: 7,
};

const getDayOrder = (day: string) => {
  const key = day?.trim().toLowerCase().slice(0, 3);
  return dayOrder[key] ?? 8;
};

const getTimeInMinutes = (time: string) => {
  if (!time) return Number.MAX_SAFE_INTEGER;

  const match = time.trim().match(
    /^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*(AM|PM)?$/i
  );

  if (!match) return Number.MAX_SAFE_INTEGER;

  let hours = Number(match[1]);
  const minutes = Number(match[2] || 0);
  const period = match[3]?.toUpperCase();

  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

export default function MySchedule() {
  const [sessions, setSessions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState('');

  const loadSchedule = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error('Please log in again.');
      }

      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('tutor_id', user.id);

      if (error) throw error;

      // Sort sessions by weekday and start time
      const sortedSessions = [...(data || [])].sort(
        (a, b) => {
          const dayDifference =
            getDayOrder(a.day) - getDayOrder(b.day);

          if (dayDifference !== 0) return dayDifference;

          return (
            getTimeInMinutes(a.start_time) -
            getTimeInMinutes(b.start_time)
          );
        }
      );

      setSessions(sortedSessions);
    } catch (error: any) {
      setErrorMessage(
        error?.message || 'Unable to load your schedule.'
      );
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
          marginBottom: 8,
        }}
      >
        My Schedule
      </Text>

      <Text style={{ color: '#64748B', marginBottom: 15 }}>
        Manage and view your tutoring schedules.
      </Text>

      {loading ? (
        <View
          style={{
            backgroundColor: '#EFF6FF',
            padding: 20,
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
            Loading your schedule...
          </Text>
        </View>
      ) : errorMessage ? (
        <View
          style={{
            backgroundColor: '#FEF2F2',
            padding: 18,
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#DC2626', fontWeight: 'bold' }}>
            Unable to Load Schedule
          </Text>

          <Text
            style={{
              color: '#7F1D1D',
              textAlign: 'center',
              marginVertical: 10,
            }}
          >
            {errorMessage}
          </Text>

          <TouchableOpacity
            onPress={loadSchedule}
            style={{
              backgroundColor: '#2563EB',
              padding: 12,
              paddingHorizontal: 25,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              TRY AGAIN
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View
            style={{
              backgroundColor: '#DBEAFE',
              padding: 15,
              borderRadius: 10,
              marginBottom: 15,
            }}
          >
            <Text style={{ color: '#1E3A8A', fontWeight: 'bold' }}>
              Total Tutoring Sessions
            </Text>

            <Text
              style={{
                color: '#1D4ED8',
                fontSize: 28,
                fontWeight: 'bold',
                marginTop: 5,
              }}
            >
              {sessions.length}
            </Text>
          </View>

          {sessions.length === 0 ? (
            <View
              style={{
                backgroundColor: '#EFF6FF',
                padding: 20,
                borderRadius: 10,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#1E3A8A',
                  fontWeight: 'bold',
                  fontSize: 17,
                }}
              >
                No Schedules Yet
              </Text>

              <Text
                style={{
                  color: '#64748B',
                  textAlign: 'center',
                  marginTop: 8,
                }}
              >
                You haven't created any tutoring sessions yet.
                Create a session to see it here.
              </Text>
            </View>
          ) : (
            sessions.map((item) => (
              <View
                key={String(item.id)}
                style={{
                  backgroundColor: '#EFF6FF',
                  padding: 15,
                  borderRadius: 10,
                  marginBottom: 12,
                  borderLeftWidth: 4,
                  borderLeftColor: '#2563EB',
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: 'bold',
                    color: '#1E3A8A',
                  }}
                >
                  {item.subject || 'Untitled Session'}
                </Text>

                {item.category ? (
                  <Text style={{ color: '#2563EB', marginTop: 4 }}>
                    Category: {item.category}
                  </Text>
                ) : null}

                <View style={{ marginTop: 10 }}>
                  <Text>Day: {item.day || 'Not specified'}</Text>

                  <Text>
                    Time: {item.start_time || 'N/A'} -{' '}
                    {item.end_time || 'N/A'}
                  </Text>

                  <Text>Room: {item.room || 'Not specified'}</Text>

                  <Text>
                    Available Seats: {item.seats ?? 'Not specified'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </>
      )}

      <TouchableOpacity
        onPress={loadSchedule}
        disabled={loading}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 10,
          marginBottom: 15,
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
          {loading ? 'LOADING...' : 'REFRESH SCHEDULE'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
