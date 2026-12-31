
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

  // Get unique categories
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        (sessions ?? [])
          .map((session: any) => session.category?.trim())
          .filter(Boolean)
      )
    ) as string[];

    return [
      'All',
      ...uniqueCategories.sort((a, b) => a.localeCompare(b)),
    ];
  }, [sessions]);

  // Filter sessions using search and category
  const filteredSessions = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return (sessions ?? []).filter((session: any) => {
      const searchableText = [
        session.subject,
        session.tutor,
        session.category,
        session.description,
        session.room,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        searchText.length === 0 ||
        searchableText.includes(searchText);

      const matchesCategory =
        selectedCategory === 'All' ||
        session.category?.trim() === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sessions, search, selectedCategory]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
  };

  const hasFilters =
    search.trim().length > 0 || selectedCategory !== 'All';

  // Loading state
  if (isLoading) {
    return (
      <View
        style={{
          backgroundColor: '#EFF6FF',
          padding: 20,
          borderRadius: 12,
          alignItems: 'center',
          marginVertical: 15,
        }}
      >
        <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
          Loading tutoring sessions...
        </Text>

        <Text style={{ color: '#64748B', marginTop: 5 }}>
          Please wait while we load available sessions.
        </Text>
      </View>
    );
  }

  // Error state
  if (error && (!sessions || sessions.length === 0)) {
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
          Please check your internet connection and try again.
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
      <Text
        style={{
          fontSize: 20,
          fontWeight: 'bold',
          color: '#1E3A8A',
        }}
      >
        Available Tutoring Sessions
      </Text>

      <Text style={{ color: '#64748B', marginTop: 5 }}>
        Find a tutor and choose a session that suits your schedule.
      </Text>

      {/* Search */}
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search subject, tutor, or category..."
        placeholderTextColor="#64748B"
        returnKeyType="search"
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 10,
          padding: 13,
          marginTop: 15,
          color: '#1E293B',
        }}
      />

      {/* Category Filter */}
      <Text
        style={{
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginTop: 18,
          marginBottom: 10,
        }}
      >
        Filter by Category
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            onPress={() => setSelectedCategory(category)}
            style={{
              backgroundColor:
                selectedCategory === category
                  ? '#2563EB'
                  : '#E2E8F0',
              paddingVertical: 9,
              paddingHorizontal: 14,
              borderRadius: 20,
              marginRight: 8,
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                color:
                  selectedCategory === category
                    ? '#FFFFFF'
                    : '#1E293B',
                fontWeight: '600',
              }}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Clear Filters */}
      {hasFilters && (
        <TouchableOpacity
          onPress={clearFilters}
          style={{ marginTop: 5, marginBottom: 8 }}
        >
          <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
            CLEAR SEARCH AND FILTERS
          </Text>
        </TouchableOpacity>
      )}

      {/* Session Count */}
      <View
        style={{
          backgroundColor: '#DBEAFE',
          padding: 12,
          borderRadius: 8,
          marginTop: 10,
          marginBottom: 5,
        }}
      >
        <Text style={{ color: '#1E3A8A', fontWeight: 'bold' }}>
          {filteredSessions.length} session(s) found
        </Text>
      </View>

      {error && (
        <Text style={{ color: '#DC2626', marginTop: 10 }}>
          Unable to refresh sessions. Showing previously loaded results.
        </Text>
      )}

      {/* No Sessions */}
      {(sessions ?? []).length === 0 ? (
        <View
          style={{
            backgroundColor: '#F1F5F9',
            padding: 20,
            borderRadius: 12,
            marginTop: 15,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontWeight: 'bold',
              color: '#1E3A8A',
              fontSize: 17,
            }}
          >
            No Sessions Available
          </Text>

          <Text
            style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            There are currently no tutoring sessions available.
            Please check again later.
          </Text>
        </View>
      ) : filteredSessions.length === 0 ? (
        // No Matching Results
        <View
          style={{
            backgroundColor: '#F1F5F9',
            padding: 20,
            borderRadius: 12,
            marginTop: 15,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontWeight: 'bold',
              color: '#1E3A8A',
              fontSize: 17,
            }}
          >
            No Matching Sessions
          </Text>

          <Text
            style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            No tutoring sessions match your search or selected category.
          </Text>

          <TouchableOpacity
            onPress={clearFilters}
            style={{ marginTop: 12 }}
          >
            <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
              CLEAR FILTERS
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        // Session Cards
        filteredSessions.map((session: any) => (
          <TouchableOpacity
            key={session.id}
            onPress={() => onSelectSession(session)}
            activeOpacity={0.8}
            style={{
              backgroundColor: '#F1F5F9',
              padding: 16,
              borderRadius: 12,
              marginTop: 12,
              borderLeftWidth: 4,
              borderLeftColor: '#2563EB',
            }}
          >
            <Text
              style={{
                fontWeight: 'bold',
                fontSize: 18,
                color: '#1E3A8A',
              }}
            >
              {session.subject || 'Untitled Session'}
            </Text>

            <Text style={{ marginTop: 8, color: '#334155' }}>
              Tutor: {session.tutor || 'Not specified'}
            </Text>

            <Text style={{ marginTop: 5, color: '#334155' }}>
              Day: {session.day || 'Not specified'}
            </Text>

            <Text style={{ marginTop: 5, color: '#334155' }}>
              Time: {session.start_time || 'N/A'} - {session.end_time || 'N/A'}
            </Text>

            <Text style={{ marginTop: 5, color: '#334155' }}>
              Room: {session.room || 'Not specified'}
            </Text>

            <Text style={{ marginTop: 5, color: '#334155' }}>
              Seat Capacity: {session.seats ?? 'Not specified'}
            </Text>

            <View
              style={{
                backgroundColor: '#DBEAFE',
                alignSelf: 'flex-start',
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 20,
                marginTop: 10,
              }}
            >
              <Text
                style={{
                  color: '#1D4ED8',
                  fontWeight: 'bold',
                }}
              >
                {session.category || 'General'}
              </Text>
            </View>

            {session.description ? (
              <Text
                numberOfLines={3}
                style={{
                  color: '#64748B',
                  marginTop: 10,
                }}
              >
                {session.description}
              </Text>
            ) : null}

            <Text
              style={{
                color: '#2563EB',
                fontWeight: 'bold',
                marginTop: 12,
              }}
            >
              VIEW SESSION DETAILS →
            </Text>
          </TouchableOpacity>
        ))
      )}

      {/* Refresh */}
      <TouchableOpacity
        onPress={() => refetch()}
        disabled={isFetching}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 18,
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
          {isFetching ? 'REFRESHING...' : 'REFRESH SESSIONS'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
