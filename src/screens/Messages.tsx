
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  getMyMessages,
  getRegisteredTutors,
} from '../services/messagesApi';

export default function Messages({
  onBack,
  onSelectTutor,
}: {
  onBack: () => void;
  onSelectTutor: (tutor: {
    user_id: string;
    full_name: string;
  }) => void;
}) {
  const [search, setSearch] = React.useState('');

  const {
    data: tutors,
    isLoading: tutorsLoading,
    error: tutorsError,
  } = useQuery({
    queryKey: ['registeredTutors'],
    queryFn: getRegisteredTutors,
  });

  const {
    data: messages,
    isLoading: messagesLoading,
    error: messagesError,
  } = useQuery({
    queryKey: ['messages'],
    queryFn: getMyMessages,
  });

  const filteredTutors = (tutors ?? []).filter((tutor) =>
    tutor.full_name
      ?.toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const loading = tutorsLoading || messagesLoading;
  const hasError = tutorsError || messagesError;

  return (
    <View style={{ padding: 15, flex: 1 }}>
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 8,
        }}
      >
        Messages
      </Text>

      <Text style={{ color: '#64748B', marginBottom: 15 }}>
        Connect and communicate with registered tutors.
      </Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search registered tutors..."
        placeholderTextColor="#94A3B8"
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 10,
          padding: 13,
          marginBottom: 15,
          color: '#1E293B',
        }}
      />

      {loading ? (
        <Text style={{ color: '#2563EB' }}>
          Loading registered tutors...
        </Text>
      ) : hasError ? (
        <View
          style={{
            backgroundColor: '#FEF2F2',
            padding: 15,
            borderRadius: 10,
          }}
        >
          <Text style={{ color: '#DC2626', fontWeight: 'bold' }}>
            Unable to Load Tutors
          </Text>
          <Text style={{ color: '#7F1D1D', marginTop: 5 }}>
            Please check your connection and try again later.
          </Text>
        </View>
      ) : (tutors ?? []).length === 0 ? (
        <View
          style={{
            backgroundColor: '#EFF6FF',
            padding: 20,
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#1E3A8A', fontWeight: 'bold' }}>
            No Registered Tutors Yet
          </Text>
          <Text
            style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            Registered tutor accounts will appear here.
          </Text>
        </View>
      ) : filteredTutors.length === 0 ? (
        <View
          style={{
            backgroundColor: '#EFF6FF',
            padding: 18,
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#1E3A8A', fontWeight: 'bold' }}>
            No Matching Tutors
          </Text>
          <Text style={{ color: '#64748B', marginTop: 6 }}>
            Try another tutor name.
          </Text>
          <TouchableOpacity
            onPress={() => setSearch('')}
            style={{ marginTop: 10 }}
          >
            <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
              CLEAR SEARCH
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        filteredTutors.map((tutor) => {
          const tutorMessages = (messages ?? []).filter(
            (item: any) => item.tutor_id === tutor.user_id
          );

          const latestMessage = tutorMessages.reduce(
            (latest: any, current: any) => {
              if (!latest) return current;

              return new Date(current.created_at) >
                new Date(latest.created_at)
                ? current
                : latest;
            },
            null
          );

          return (
            <TouchableOpacity
              key={tutor.user_id}
              onPress={() => onSelectTutor(tutor)}
              style={{
                backgroundColor: '#EFF6FF',
                padding: 15,
                borderRadius: 10,
                marginBottom: 10,
                borderLeftWidth: 4,
                borderLeftColor: '#2563EB',
              }}
            >
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: 'bold',
                  color: '#1E3A8A',
                }}
              >
                {tutor.full_name}
              </Text>

              <Text style={{ color: '#64748B', marginTop: 5 }}>
                {tutorMessages.length > 0
                  ? `${tutorMessages.length} message(s)`
                  : 'Start a new conversation'}
              </Text>

              {latestMessage && (
                <Text
                  numberOfLines={2}
                  style={{ color: '#334155', marginTop: 8 }}
                >
                  {latestMessage.sender === 'student'
                    ? 'You: '
                    : 'Tutor: '}
                  {latestMessage.message}
                </Text>
              )}

              <Text
                style={{
                  color: '#2563EB',
                  fontWeight: '600',
                  marginTop: 8,
                }}
              >
                Tap to open conversation →
              </Text>
            </TouchableOpacity>
          );
        })
      )}

      <TouchableOpacity
        onPress={onBack}
        style={{
          backgroundColor: '#2563EB',
          padding: 14,
          borderRadius: 10,
          marginTop: 10,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          BACK TO DASHBOARD
        </Text>
      </TouchableOpacity>
    </View>
  );
}
