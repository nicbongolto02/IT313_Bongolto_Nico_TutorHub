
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
    if (saving) return;

    // Check all required fields
    const fields = [
      { name: 'Subject', value: subject },
      { name: 'Category', value: category },
      { name: 'Description', value: description },
      { name: 'Day', value: day },
      { name: 'Start Time', value: startTime },
      { name: 'End Time', value: endTime },
      { name: 'Room', value: room },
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

    // Validate subject
    if (subject.trim().length < 2 || subject.trim().length > 100) {
      Alert.alert(
        'Invalid Subject',
        'Subject must be between 2 and 100 characters.'
      );
      return;
    }

    // Validate category
    if (category.trim().length > 50) {
      Alert.alert(
        'Invalid Category',
        'Category must not exceed 50 characters.'
      );
      return;
    }

    // Validate description
    if (description.trim().length > 500) {
      Alert.alert(
        'Invalid Description',
        'Description must not exceed 500 characters.'
      );
      return;
    }

    // Validate room
    if (room.trim().length > 50) {
      Alert.alert(
        'Invalid Room',
        'Room must not exceed 50 characters.'
      );
      return;
    }

    // Validate day
    if (!validDays.includes(day.trim().toLowerCase())) {
      Alert.alert(
        'Invalid Day',
        'Enter a valid day, such as Monday, Tuesday, or Friday.'
      );
      return;
    }

    // Validate time format
    const startMinutes = parseTime(startTime);
    const endMinutes = parseTime(endTime);

    if (startMinutes === null || endMinutes === null) {
      Alert.alert(
        'Invalid Time',
        'Use a valid time format, such as 9:00 AM or 14:00.'
      );
      return;
    }

    // Validate schedule
    if (endMinutes <= startMinutes) {
      Alert.alert(
        'Invalid Schedule',
        'End time must be later than start time.'
      );
      return;
    }

    // Validate seats
    const cleanSeats = seats.trim();
    const seatCount = Number(cleanSeats);

    if (
      !/^\d+$/.test(cleanSeats) ||
      !Number.isSafeInteger(seatCount) ||
      seatCount < 1
    ) {
      Alert.alert(
        'Invalid Seats',
        'Enter a valid whole number of at least 1 seat.'
      );
      return;
    }

    setSaving(true);

    try {
      // Check authenticated user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error('Please log in again.');
      }

      // Verify tutor role
      const { data: profile, error: profileError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      if (profile.role !== 'Tutor') {
        throw new Error('Only tutors can create sessions.');
      }

      // Create tutoring session
      const { error } = await supabase
        .from('sessions')
        .insert({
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

      Alert.alert(
        'Success',
        'Your tutoring session was created successfully!'
      );

      onCreated();
    } catch (error: any) {
      Alert.alert(
        'Create Session Failed',
        error?.message || 'Unable to create your session. Please try again.'
      );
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
        editable={!saving}
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 10,
          padding: 12,
          backgroundColor: '#FFFFFF',
        }}
      />
    </View>
  );

  return (
    <ScrollView keyboardShouldPersistTaps="handled">
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 20,
        }}
      >
        Create Tutoring Session
      </Text>

      {field('Subject', subject, setSubject, 'e.g. Programming')}

      {field('Category', category, setCategory, 'e.g. IT')}

      {field(
        'Description',
        description,
        setDescription,
        'Session details'
      )}

      {field('Day', day, setDay, 'e.g. Monday')}

      {field(
        'Start Time',
        startTime,
        setStartTime,
        'e.g. 9:00 AM'
      )}

      {field(
        'End Time',
        endTime,
        setEndTime,
        'e.g. 10:00 AM'
      )}

      {field('Room', room, setRoom, 'e.g. Room 301')}

      <View style={{ marginBottom: 14 }}>
        <Text style={{ fontWeight: '600', marginBottom: 6 }}>
          Available Seats
        </Text>

        <TextInput
          value={seats}
          onChangeText={(value) =>
            setSeats(value.replace(/\D/g, ''))
          }
          placeholder="e.g. 10"
          keyboardType="number-pad"
          editable={!saving}
          style={{
            borderWidth: 1,
            borderColor: '#CBD5E1',
            borderRadius: 10,
            padding: 12,
            backgroundColor: '#FFFFFF',
          }}
        />
      </View>

      <TouchableOpacity
        onPress={handleCreate}
        disabled={saving}
        style={{
          backgroundColor: '#2563EB',
          padding: 15,
          borderRadius: 10,
          marginTop: 8,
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
          {saving ? 'CREATING...' : 'CREATE SESSION'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onBack}
        disabled={saving}
        style={{ padding: 15, marginTop: 8 }}
      >
        <Text style={{ color: '#2563EB', textAlign: 'center' }}>
          BACK
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
