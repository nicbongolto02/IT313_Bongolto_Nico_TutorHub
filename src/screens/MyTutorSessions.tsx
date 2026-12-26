import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { supabase } from '../services/supabase';

export default function MyTutorSessions() {
  const [sessions, setSessions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState<any>({});

  const loadSessions = async () => {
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

  const updateField = (field: string, value: string) => {
    setEditForm((previous: any) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveChanges = async (item: any) => {
    try {
      if (
        !editForm.subject.trim() ||
        !editForm.category.trim() ||
        !editForm.day.trim() ||
        !editForm.start_time.trim() ||
        !editForm.end_time.trim() ||
        !editForm.room.trim() ||
        !editForm.seats.trim()
      ) {
        Alert.alert('Missing Information', 'Please complete all required fields.');
        return;
      }

      const seats = Number(editForm.seats);

      if (!Number.isInteger(seats) || seats < 1) {
        Alert.alert('Invalid Seats', 'Please enter a valid number of seats.');
        return;
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please log in again.');

      const { error } = await supabase
        .from('sessions')
        .update({
          subject: editForm.subject.trim(),
          category: editForm.category.trim(),
          description: editForm.description.trim(),
          day: editForm.day.trim(),
          start_time: editForm.start_time.trim(),
          end_time: editForm.end_time.trim(),
          room: editForm.room.trim(),
          seats: seats,
        })
        .eq('id', item.id)
        .eq('tutor_id', user.id);

      if (error) throw error;

      Alert.alert('Success', 'Session updated successfully!');
      setEditingId(null);
      setEditForm({});
      await loadSessions();
    } catch (error: any) {
      Alert.alert('Update Failed', error.message);
    }
  };

  const deleteSession = async (item: any) => {
    Alert.alert(
      'Delete Session',
      `Are you sure you want to delete "${item.subject}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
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

              Alert.alert('Success', 'Session deleted successfully!');
              await loadSessions();
            } catch (error: any) {
              Alert.alert('Delete Failed', error.message);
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
        value={editForm[field]}
        onChangeText={(value) => updateField(field, value)}
        multiline={multiline}
        keyboardType={field === 'seats' ? 'numeric' : 'default'}
        style={{
          backgroundColor: 'white',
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
        My Tutoring Sessions
      </Text>

      {loading ? (
        <Text>Loading your sessions...</Text>
      ) : sessions.length === 0 ? (
        <Text>You haven't created any sessions yet.</Text>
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
            {editingId === String(item.id) ? (
              <>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1E3A8A', marginBottom: 12 }}>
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
                  style={{
                    backgroundColor: '#2563EB',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 5,
                  }}
                >
                  <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                    SAVE CHANGES
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setEditingId(null);
                    setEditForm({});
                  }}
                  style={{
                    backgroundColor: '#64748B',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 8,
                  }}
                >
                  <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                    CANCEL
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                  {item.subject}
                </Text>

                <Text>Category: {item.category}</Text>
                <Text>Description: {item.description}</Text>
                <Text>Day: {item.day}</Text>
                <Text>Time: {item.start_time} - {item.end_time}</Text>
                <Text>Room: {item.room}</Text>
                <Text>Available Seats: {item.seats}</Text>

                <TouchableOpacity
                  onPress={() => startEditing(item)}
                  style={{
                    backgroundColor: '#2563EB',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 12,
                  }}
                >
                  <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                    EDIT SESSION
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => deleteSession(item)}
                  style={{
                    backgroundColor: '#DC2626',
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 8,
                  }}
                >
                  <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                    DELETE SESSION
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        ))
      )}

      <TouchableOpacity
        onPress={loadSessions}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 10,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          REFRESH
        </Text>
      </TouchableOpacity>
    </View>
  );
}