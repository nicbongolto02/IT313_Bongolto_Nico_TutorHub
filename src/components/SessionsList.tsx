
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
  const { data: sessions, isLoading, error } = useSessions();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        (sessions ?? [])
          .map((session) => session.category)
          .filter(Boolean)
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
          onPress={() => {
            setSearch('');
            setSelectedCategory('All');
          }}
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

      {filteredSessions.length === 0 ? (
        <Text style={{ color: '#64748B', marginTop: 15 }}>
          No tutoring sessions found. Try another search or category.
        </Text>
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
