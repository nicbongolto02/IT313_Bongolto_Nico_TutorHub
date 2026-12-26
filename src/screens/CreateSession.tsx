
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { supabase } from '../services/supabase';

export default function CreateSession({
  onBack,
  onCreated,
}: {
  onBack: () => void;
  onCreated: () => void;
}) {
  const [subject, setSubject] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [day, setDay] = React.useState('');
  const [startTime, setStartTime] = React.useState('');
  const [endTime, setEndTime] = React.useState('');
  const [room, setRoom] = React.useState('');
  const [seats, setSeats] = React.useState('10');
  const [saving, setSaving] = React.useState(false);

  const handleCreate = async () => {
    if (
      !subject.trim() ||
      !category.trim() ||
      !description.trim() ||
      !day.trim() ||
      !startTime.trim() ||
      !endTime.trim() ||
      !room.trim()
    ) {
      Alert.alert('Missing Information', 'Please fill in all fields.');
      return;
    }

    const seatCount = Number(seats);

    if (!Number.isInteger(seatCount) || seatCount < 1) {
      Alert.alert('Invalid Seats', 'Enter at least 1 available seat.');
      return;
    }

    setSaving(true);

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please log in again.');

      const { data: profile, error: profileError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      if (profile.role !== 'Tutor') {
        throw new Error('Only tutors can create sessions.');
      }

      const { error } = await supabase.from('sessions').insert({
        subject: subject.trim(),
        tutor: user.user_metadata?.full_name || user.email || 'Tutor',
        tutor_id: user.id,
        category: category.trim(),
        description: description.trim(),
        day: day.trim(),
        start_time: startTime.trim(),
        end_time: endTime.trim(),
        room: room.trim(),
        seats: seatCount,
        lat: 0,
        lng: 0,
        color: '#2563EB',
      });

      if (error) throw error;

      Alert.alert('Success', 'Your tutoring session was created!');
      onCreated();
    } catch (error: any) {
      Alert.alert('Create Session Failed', error.message);
    } finally {
      setSaving(false);
    }
  };

  const field = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string
  ) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontWeight: '600', marginBottom: 6 }}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 10,
          padding: 12,
          backgroundColor: 'white',
        }}
      />
    </View>
  );

  return (
    <ScrollView>
      <Text style={{
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1E3A8A',
        marginBottom: 20,
      }}>
        Create Tutoring Session
      </Text>

      {field('Subject', subject, setSubject, 'e.g. Programming')}
      {field('Category', category, setCategory, 'e.g. IT')}
      {field('Description', description, setDescription, 'Session details')}
      {field('Day', day, setDay, 'e.g. Monday')}
      {field('Start Time', startTime, setStartTime, 'e.g. 9:00 AM')}
      {field('End Time', endTime, setEndTime, 'e.g. 10:00 AM')}
      {field('Room', room, setRoom, 'e.g. Room 301')}
      {field('Available Seats', seats, setSeats, 'e.g. 10')}

      <TouchableOpacity
        onPress={handleCreate}
        disabled={saving}
        style={{
          backgroundColor: '#2563EB',
          padding: 15,
          borderRadius: 10,
          marginTop: 8,
        }}
      >
        <Text style={{
          color: 'white',
          textAlign: 'center',
          fontWeight: 'bold',
        }}>
          {saving ? 'CREATING...' : 'CREATE SESSION'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onBack}
        style={{ padding: 15, marginTop: 8 }}
      >
        <Text style={{ color: '#2563EB', textAlign: 'center' }}>
          BACK
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
