
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getMyMessages } from '../services/messagesApi';
import { useSessions } from '../hooks/useSessions';

export default function Messages({
  onBack,
  onSelectTutor,
}: {
  onBack: () => void;
  onSelectTutor: (tutor: string) => void;
}) {
  const {
    data: messages,
    isLoading: messagesLoading,
    error: messagesError,
  } = useQuery({
    queryKey: ['messages'],
    queryFn: getMyMessages,
  });

  const {
    data: sessions,
    isLoading: sessionsLoading,
    error: sessionsError,
  } = useSessions();

  const tutors = Array.from(
    new Set([
      ...(sessions?.map((session: any) => session.tutor) ?? []),
      ...(messages?.map((message: any) => message.tutor) ?? []),
    ])
  ).filter(Boolean);

  return (
    <View style={{ padding: 15, flex: 1 }}>
      <Text style={{
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
      }}>
        Messages
      </Text>

      {(messagesLoading || sessionsLoading) && (
        <Text>Loading tutors...</Text>
      )}

      {(messagesError || sessionsError) && (
        <Text>Error loading tutors.</Text>
      )}

      {!messagesLoading && !sessionsLoading && tutors.length === 0 && (
        <Text>No tutors available yet.</Text>
      )}

      {tutors.map((item: string) => (
        <TouchableOpacity
          key={item}
          onPress={() => onSelectTutor(item)}
          style={{
            backgroundColor: '#EFF6FF',
            padding: 15,
            borderRadius: 10,
            marginBottom: 10,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: 'bold' }}>
            {item}
          </Text>
          <Text>Tap to start a conversation</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        onPress={onBack}
        style={{
          backgroundColor: '#2563EB',
          padding: 14,
          borderRadius: 10,
          marginTop: 10,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          BACK
        </Text>
      </TouchableOpacity>
    </View>
  );
}
