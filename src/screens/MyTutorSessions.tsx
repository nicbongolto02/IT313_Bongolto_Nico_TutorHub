
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabase';

const validDays = [
  'monday', 'tuesday', 'wednesday', 'thursday',
  'friday', 'saturday', 'sunday',
  'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun',
];

const parseTime = (value: string): number | null => {
  const match = value.trim().toUpperCase().match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/
  );

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3];

  if (minutes > 59) return null;

  if (period) {
    if (hours < 1 || hours > 12) return null;

    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
  } else if (hours > 23) {
    return null;
  }

  return hours * 60 + minutes;
};

export default function MyTutorSessions() {
  const [sessions, setSessions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState('');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState<any>({});
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const queryClient = useQueryClient();

  const loadSessions = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setLoadError('');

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
      setLoadError(
        error?.message || 'Unable to load your tutoring sessions.'
      );
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadSessions();
  }, []);

  const startEditing = (item: any) => {
    setEditingId(String(item.id));

    setEditForm({
      subject: item.subject || '',
      category: item.category || '',
      description: item.description || '',
      day: item.day || '',
      start_time: item.start_time || '',
      end_time: item.end_time || '',
      room: item.room || '',
      seats: String(item.seats ?? ''),
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const updateField = (field: string, value: string) => {
    setEditForm((previous: any) => ({
      ...previous,
      [field]:
        field === 'seats'
          ? value.replace(/\D/g, '')
          : value,
    }));
  };

  const saveChanges = async (item: any) => {
    if (saving || deletingId !== null) return;

    const fields = [
      { name: 'Subject', value: editForm.subject || '' },
      { name: 'Category', value: editForm.category || '' },
      { name: 'Description', value: editForm.description || '' },
      { name: 'Day', value: editForm.day || '' },
      { name: 'Start Time', value: editForm.start_time || '' },
      { name: 'End Time', value: editForm.end_time || '' },
      { name: 'Room', value: editForm.room || '' },
      { name: 'Available Seats', value: editForm.seats || '' },
    ];

    const missingFields = fields
      .filter((field) => !field.value.trim())
      .map((field) => field.name);

    if (missingFields.length > 0) {
      Alert.alert(
        'Missing Information',
        'Please complete the following fields:\n\n' +
          missingFields.join('\n')
      );
      return;
    }

    const subject = editForm.subject.trim();
    const category = editForm.category.trim();
    const description = editForm.description.trim();
    const day = editForm.day.trim();
    const startTime = editForm.start_time.trim();
    const endTime = editForm.end_time.trim();
    const room = editForm.room.trim();
    const seats = Number(editForm.seats.trim());

    if (subject.length < 2 || subject.length > 100) {
      Alert.alert(
        'Invalid Subject',
        'Subject must be between 2 and 100 characters.'
      );
      return;
    }

    if (category.length > 50) {
      Alert.alert(
        'Invalid Category',
        'Category must not exceed 50 characters.'
      );
      return;
    }

    if (description.length > 500) {
      Alert.alert(
        'Invalid Description',
        'Description must not exceed 500 characters.'
      );
      return;
    }

    if (room.length > 50) {
      Alert.alert(
        'Invalid Room',
        'Room must not exceed 50 characters.'
      );
      return;
    }

    if (!validDays.includes(day.toLowerCase())) {
      Alert.alert(
        'Invalid Day',
        'Enter a valid day, such as Monday or Friday.'
      );
      return;
    }

    const startMinutes = parseTime(startTime);
    const endMinutes = parseTime(endTime);

    if (startMinutes === null || endMinutes === null) {
      Alert.alert(
        'Invalid Time',
        'Use a valid format, such as 9:00 AM or 14:00.'
      );
      return;
    }

    if (endMinutes <= startMinutes) {
      Alert.alert(
        'Invalid Schedule',
        'End time must be later than start time.'
      );
      return;
    }

    if (
      !/^\d+$/.test(editForm.seats.trim()) ||
      !Number.isSafeInteger(seats) ||
      seats < 1
    ) {
      Alert.alert(
        'Invalid Seats',
        'Enter a valid whole number of at least 1 seat.'
      );
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please log in again.');

      const { error } = await supabase
        .from('sessions')
        .update({
          subject,
          category,
          description,
          day,
          start_time: startTime,
          end_time: endTime,
          room,
          seats,
        })
        .eq('id', item.id)
        .eq('tutor_id', user.id);

      if (error) throw error;

      setEditingId(null);
      setEditForm({});

      await queryClient.invalidateQueries({
        queryKey: ['sessions'],
      });

      await loadSessions(false);

      Alert.alert('Success', 'Session updated successfully!');
    } catch (error: any) {
      Alert.alert(
        'Update Failed',
        error?.message || 'Unable to update your session.'
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteSession = (item: any) => {
    if (saving || deletingId !== null) return;

    Alert.alert(
      'Delete Session',
      `Are you sure you want to delete "${item.subject}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (deletingId !== null) return;

            setDeletingId(String(item.id));

            try {
              const {
                data: { user },
                error: userError,
              } = await supabase.auth.getUser();

              if (userError) throw userError;
              if (!user) throw new Error('Please log in again.');

              const { error } = await supabase
                .from('sessions')
                .delete()
                .eq('id', item.id)
                .eq('tutor_id', user.id);

              if (error) throw error;

              if (editingId === String(item.id)) {
                cancelEditing();
              }

              await queryClient.invalidateQueries({
                queryKey: ['sessions'],
              });

              await loadSessions(false);

              Alert.alert(
                'Success',
                'Session deleted successfully!'
              );
            } catch (error: any) {
              Alert.alert(
                'Delete Failed',
                error?.message || 'Unable to delete this session.'
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  const renderInput = (
    label: string,
    field: string,
    multiline = false
  ) => (
    <View style={{ marginBottom: 10 }}>
      <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>
        {label}
      </Text>

      <TextInput
        value={editForm[field] ?? ''}
        onChangeText={(value) => updateField(field, value)}
        placeholder={`Enter ${label.toLowerCase()}`}
        multiline={multiline}
        keyboardType={field === 'seats' ? 'number-pad' : 'default'}
        editable={!saving}
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#BFDBFE',
          borderRadius: 8,
          padding: 10,
          minHeight: multiline ? 70 : 45,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
          Loading your tutoring sessions...
        </Text>
      </View>
    );
  }

  if (loadError && sessions.length === 0) {
    return (
      <View
        style={{
          backgroundColor: '#FEF2F2',
          padding: 18,
          borderRadius: 10,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#DC2626', fontWeight: 'bold' }}>
          Unable to Load Sessions
        </Text>

        <Text
          style={{
            color: '#7F1D1D',
            textAlign: 'center',
            marginVertical: 10,
          }}
        >
          {loadError}
        </Text>

        <TouchableOpacity
          onPress={() => loadSessions()}
          style={{
            backgroundColor: '#2563EB',
            padding: 12,
            paddingHorizontal: 25,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
            TRY AGAIN
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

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
        My Tutoring Sessions
      </Text>

      <Text style={{ color: '#64748B', marginBottom: 15 }}>
        View, edit, and manage your created tutoring sessions.
      </Text>

      {loadError ? (
        <Text style={{ color: '#DC2626', marginBottom: 10 }}>
          {loadError}
        </Text>
      ) : null}

      <View
        style={{
          backgroundColor: '#DBEAFE',
          padding: 15,
          borderRadius: 10,
          marginBottom: 15,
        }}
      >
        <Text style={{ color: '#1E3A8A', fontWeight: 'bold' }}>
          Total Sessions Created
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
              fontWeight: 'bold',
              fontSize: 17,
              color: '#1E3A8A',
            }}
          >
            No Sessions Yet
          </Text>

          <Text
            style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            You haven't created any tutoring sessions yet.
            Create a session to manage it here.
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
            {editingId === String(item.id) ? (
              <>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: 'bold',
                    color: '#1E3A8A',
                    marginBottom: 12,
                  }}
                >
                  Edit Session
                </Text>

                {renderInput('Subject', 'subject')}
                {renderInput('Category', 'category')}
                {renderInput('Description', 'description', true)}
                {renderInput('Day', 'day')}
                {renderInput('Start Time', 'start_time')}
                {renderInput('End Time', 'end_time')}
                {renderInput('Room', 'room')}
                {renderInput('Available Seats', 'seats')}

                <TouchableOpacity
                  onPress={() => saveChanges(item)}
                  disabled={saving || deletingId !== null}
                  style={{
                    backgroundColor: '#2563EB',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 5,
                    opacity: saving ? 0.6 : 1,
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    {saving ? 'SAVING...' : 'SAVE CHANGES'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={cancelEditing}
                  disabled={saving}
                  style={{
                    backgroundColor: '#64748B',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 8,
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    CANCEL
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: 'bold',
                    color: '#1E3A8A',
                  }}
                >
                  {item.subject}
                </Text>

                <Text>Category: {item.category || 'N/A'}</Text>
                <Text>Description: {item.description || 'N/A'}</Text>
                <Text>Day: {item.day || 'N/A'}</Text>

                <Text>
                  Time: {item.start_time || 'N/A'} - {item.end_time || 'N/A'}
                </Text>

                <Text>Room: {item.room || 'N/A'}</Text>
                <Text>Available Seats: {item.seats ?? 'N/A'}</Text>

                <TouchableOpacity
                  onPress={() => startEditing(item)}
                  disabled={saving || deletingId !== null}
                  style={{
                    backgroundColor: '#2563EB',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 12,
                    opacity: saving || deletingId !== null ? 0.6 : 1,
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    EDIT SESSION
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => deleteSession(item)}
                  disabled={saving || deletingId !== null}
                  style={{
                    backgroundColor: '#DC2626',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 8,
                    opacity: deletingId !== null ? 0.6 : 1,
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      textAlign: 'center',
                      fontWeight: 'bold',
                    }}
                  >
                    {deletingId === String(item.id)
                      ? 'DELETING...'
                      : 'DELETE SESSION'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        ))
      )}

      <TouchableOpacity
        onPress={() => loadSessions()}
        disabled={loading || saving || deletingId !== null}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 10,
          marginBottom: 15,
          opacity: loading || saving || deletingId !== null ? 0.6 : 1,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          REFRESH SESSIONS
        </Text>
      </TouchableOpacity>
    </View>
  );
}
