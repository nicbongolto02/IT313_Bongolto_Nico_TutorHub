import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useSessions } from '../hooks/useSessions';

export default function SessionsList({
  onSelectSession,
}: {
  onSelectSession: (session: any) => void;
}) {
  const { data: sessions, isLoading, error } = useSessions();

  if (isLoading) {
    return <Text>Loading sessions...</Text>;
  }

  if (error) {
  return (
    <Text style={{ color: 'red', marginVertical: 10 }}>
      Error: {error.message}
    </Text>
  );
}

  return (
    <View style={{ marginBottom: 15 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
        Available Tutoring Sessions
      </Text>

      {sessions?.map((session) => (
        <TouchableOpacity
          key={session.id}
          onPress={() => onSelectSession(session)}
          style={{
            backgroundColor: '#F1F5F9',
            padding: 15,
            borderRadius: 12,
            marginTop: 10,
          }}
        >
          <Text style={{ fontWeight: 'bold', fontSize: 16 }}>
            {session.subject}
          </Text>

          <Text>{session.tutor}</Text>
          <Text>
            {session.day} | {session.start_time} - {session.end_time}
          </Text>
          <Text>{session.room}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}