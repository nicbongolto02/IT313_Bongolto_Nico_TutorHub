
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useSessions } from '../hooks/useSessions';

export default function SessionsList({
  onSelectSession,
}: {
  onSelectSession: (session: any) => void;
}) {
  const {
    data: sessions,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useSessions();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        (sessions ?? [])
          .map((session) => session.category)
          .filter(
            (category): category is string => Boolean(category)
          )
      )
    );

    return ['All', ...uniqueCategories];
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return (sessions ?? []).filter((session) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        session.subject?.toLowerCase().includes(searchText) ||
        session.tutor?.toLowerCase().includes(searchText);

      const matchesCategory =
        selectedCategory === 'All' ||
        session.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sessions, search, selectedCategory]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
          Loading tutoring sessions...
        </Text>
        <Text style={{ color: '#64748B', marginTop: 5 }}>
          Please wait.
        </Text>
      </View>
    );
  }

  // Error state with retry button
  if (error) {
    return (
      <View
        style={{
          backgroundColor: '#FEF2F2',
          padding: 18,
          borderRadius: 12,
          marginVertical: 15,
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
          Unable to Load Sessions
        </Text>

        <Text
          style={{
            color: '#7F1D1D',
            textAlign: 'center',
            marginTop: 8,
            marginBottom: 15,
          }}
        >
          Something went wrong while loading tutoring sessions.
          Please check your connection and try again.
        </Text>

        <TouchableOpacity
          onPress={() => refetch()}
          disabled={isFetching}
          style={{
            backgroundColor: '#2563EB',
            paddingVertical: 11,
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

  return (
    <View style={{ marginBottom: 15 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
        Available Tutoring Sessions
      </Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search subject or tutor..."
        placeholderTextColor="#64748B"
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 10,
          padding: 12,
          marginTop: 12,
          color: '#1E293B',
        }}
      />

      <Text style={{ fontWeight: 'bold', marginTop: 15, marginBottom: 8 }}>
        Filter by Category
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            onPress={() => setSelectedCategory(category)}
            style={{
              backgroundColor:
                selectedCategory === category ? '#2563EB' : '#E2E8F0',
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 20,
              marginRight: 8,
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                color:
                  selectedCategory === category ? '#FFFFFF' : '#1E293B',
                fontWeight: '600',
              }}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {(search.length > 0 || selectedCategory !== 'All') && (
        <TouchableOpacity
          onPress={clearFilters}
          style={{ marginTop: 5, marginBottom: 5 }}
        >
          <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
            Clear Search and Filters
          </Text>
        </TouchableOpacity>
      )}

      <Text style={{ color: '#64748B', marginTop: 5 }}>
        {filteredSessions.length} session(s) found
      </Text>

      {/* Empty state: no sessions in the database */}
      {(sessions ?? []).length === 0 ? (
        <View
          style={{
            backgroundColor: '#F1F5F9',
            padding: 18,
            borderRadius: 12,
            marginTop: 15,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontWeight: 'bold', color: '#1E293B' }}>
            No Sessions Available
          </Text>

          <Text
            style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 5,
            }}
          >
            There are currently no tutoring sessions available.
            Please check again later.
          </Text>
        </View>
      ) : filteredSessions.length === 0 ? (
        // Empty state: search or category has no matching results
        <View
          style={{
            backgroundColor: '#F1F5F9',
            padding: 18,
            borderRadius: 12,
            marginTop: 15,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontWeight: 'bold', color: '#1E293B' }}>
            No Matching Sessions
          </Text>

          <Text
            style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 5,
            }}
          >
            No tutoring sessions match your search or selected category.
          </Text>
        </View>
      ) : (
        filteredSessions.map((session) => (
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

            <Text style={{ color: '#2563EB', marginTop: 5 }}>
              {session.category}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}
