
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import { supabase } from '../services/supabase';

const validDays = [
  'monday', 'tuesday', 'wednesday', 'thursday',
  'friday', 'saturday', 'sunday',
  'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun',
];

const colorOptions = [
  '#2563EB',
  '#7C3AED',
  '#0891B2',
  '#16A34A',
  '#EA580C',
  '#CA8A04',
  '#DB2777',
  '#DC2626',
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

  const [location, setLocation] = React.useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [locationLoading, setLocationLoading] = React.useState(true);
  const [locationError, setLocationError] = React.useState('');

  const [selectedColor, setSelectedColor] =
    React.useState('#2563EB');

  const [saving, setSaving] = React.useState(false);

  // Automatically capture the tutor's current GPS location.
  const captureLocation = async () => {
    setLocationLoading(true);
    setLocationError('');
    setLocation(null);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        throw new Error(
          'Location permission was denied. Please allow location access in your device settings.'
        );
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch (error: any) {
      setLocationError(
        error?.message || 'Unable to get your current location.'
      );
    } finally {
      setLocationLoading(false);
    }
  };

  // Get location automatically when the screen opens.
  React.useEffect(() => {
    captureLocation();
  }, []);

  const field = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string,
    keyboardType:
      | 'default'
      | 'number-pad'
      | 'numbers-and-punctuation' = 'default'
  ) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontWeight: '600', marginBottom: 6 }}>
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        keyboardType={keyboardType}
        editable={!saving}
        style={{
          borderWidth: 1,
          borderColor: '#CBD5E1',
          borderRadius: 10,
          padding: 12,
          backgroundColor: '#FFFFFF',
          color: '#1E293B',
        }}
      />
    </View>
  );

  const handleCreate = async () => {
    if (saving) return;

    if (locationLoading) {
      Alert.alert(
        'Please Wait',
        'Your current location is still being detected.'
      );
      return;
    }

    if (!location) {
      Alert.alert(
        'Location Required',
        'Your GPS location is unavailable. Please try getting your location again.'
      );
      return;
    }

    const fields = [
      { name: 'Subject', value: subject },
      { name: 'Category', value: category },
      { name: 'Description', value: description },
      { name: 'Day', value: day },
      { name: 'Start Time', value: startTime },
      { name: 'End Time', value: endTime },
      { name: 'Room', value: room },
      { name: 'Available Seats', value: seats },
    ];

    const missingFields = fields
      .filter((item) => !item.value.trim())
      .map((item) => item.name);

    if (missingFields.length > 0) {
      Alert.alert(
        'Missing Information',
        'Please complete the following fields:\n\n' +
          missingFields.join('\n')
      );
      return;
    }

    if (subject.trim().length < 2 || subject.trim().length > 100) {
      Alert.alert('Invalid Subject', 'Subject must be between 2 and 100 characters.');
      return;
    }

    if (category.trim().length > 50) {
      Alert.alert('Invalid Category', 'Category must not exceed 50 characters.');
      return;
    }

    if (description.trim().length > 500) {
      Alert.alert('Invalid Description', 'Description must not exceed 500 characters.');
      return;
    }

    if (room.trim().length > 50) {
      Alert.alert('Invalid Room', 'Room must not exceed 50 characters.');
      return;
    }

    if (!validDays.includes(day.trim().toLowerCase())) {
      Alert.alert('Invalid Day', 'Enter a valid day, such as Monday or Friday.');
      return;
    }

    const startMinutes = parseTime(startTime);
    const endMinutes = parseTime(endTime);

    if (startMinutes === null || endMinutes === null) {
      Alert.alert('Invalid Time', 'Use a valid format, such as 9:00 AM or 14:00.');
      return;
    }

    if (endMinutes <= startMinutes) {
      Alert.alert('Invalid Schedule', 'End time must be later than start time.');
      return;
    }

    const cleanSeats = seats.trim();
    const seatCount = Number(cleanSeats);

    if (
      !/^\d+$/.test(cleanSeats) ||
      !Number.isSafeInteger(seatCount) ||
      seatCount < 1
    ) {
      Alert.alert('Invalid Seats', 'Enter a valid whole number of at least 1 seat.');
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

      const { data: profile, error: profileError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      if (profile.role !== 'Tutor') {
        throw new Error('Only tutors can create sessions.');
      }

      const { error } = await supabase
        .from('sessions')
        .insert({
          subject: subject.trim(),
          tutor:
            user.user_metadata?.full_name ||
            user.email ||
            'Tutor',
          tutor_id: user.id,
          category: category.trim(),
          description: description.trim(),
          day: day.trim(),
          start_time: startTime.trim(),
          end_time: endTime.trim(),
          room: room.trim(),
          seats: seatCount,
          lat: location.latitude,
          lng: location.longitude,
          color: selectedColor,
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
        error?.message ||
          'Unable to create your session. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 8,
        }}
      >
        Create Tutoring Session
      </Text>

      <Text style={{ color: '#64748B', marginBottom: 20 }}>
        Fill in the details to create your tutoring session.
      </Text>

      {field('Subject', subject, setSubject, 'e.g. Programming')}
      {field('Category', category, setCategory, 'e.g. IT')}
      {field('Description', description, setDescription, 'Session details')}
      {field('Day', day, setDay, 'e.g. Monday')}
      {field('Start Time', startTime, setStartTime, 'e.g. 9:00 AM')}
      {field('End Time', endTime, setEndTime, 'e.g. 10:00 AM')}
      {field('Room', room, setRoom, 'e.g. Room 301')}
      {field('Available Seats', seats, setSeats, 'e.g. 10', 'number-pad')}

      {/* AUTOMATIC GPS LOCATION */}
      <View
        style={{
          backgroundColor: '#EFF6FF',
          padding: 15,
          borderRadius: 12,
          marginTop: 5,
          marginBottom: 15,
        }}
      >
        <Text
          style={{
            fontSize: 17,
            fontWeight: 'bold',
            color: '#1E3A8A',
            marginBottom: 8,
          }}
        >
          Tutoring Room Location
        </Text>

        <Text
          style={{
            color: '#64748B',
            fontSize: 12,
            lineHeight: 18,
            marginBottom: 12,
          }}
        >
          Your current GPS location will automatically be captured and
          saved as the tutoring room location. This will be used to
          verify student check-in within 200 meters.
        </Text>

        {locationLoading ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ActivityIndicator color="#2563EB" />
            <Text style={{ color: '#2563EB', marginLeft: 10 }}>
              Detecting your current location...
            </Text>
          </View>
        ) : location ? (
          <View>
            <Text style={{ color: '#15803D', fontWeight: 'bold' }}>
              GPS Location Captured
            </Text>
            <Text style={{ color: '#334155', marginTop: 5 }}>
              Latitude: {location.latitude.toFixed(6)}
            </Text>
            <Text style={{ color: '#334155' }}>
              Longitude: {location.longitude.toFixed(6)}
            </Text>
          </View>
        ) : (
          <Text style={{ color: '#DC2626', marginBottom: 10 }}>
            {locationError}
          </Text>
        )}

        <TouchableOpacity
          onPress={captureLocation}
          disabled={locationLoading || saving}
          style={{
            backgroundColor: '#2563EB',
            padding: 11,
            borderRadius: 8,
            marginTop: 12,
            opacity: locationLoading || saving ? 0.6 : 1,
          }}
        >
          <Text style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: 'bold' }}>
            {locationLoading ? 'GETTING LOCATION...' : 'REFRESH GPS LOCATION'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* SESSION COLOR */}
      <View style={{ marginBottom: 20 }}>
        <Text
          style={{
            fontWeight: 'bold',
            color: '#1E3A8A',
            marginBottom: 8,
          }}
        >
          Session Card Color
        </Text>

        <Text style={{ color: '#64748B', marginBottom: 12 }}>
          Choose a color for your session.
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {colorOptions.map((color) => (
            <TouchableOpacity
              key={color}
              onPress={() => setSelectedColor(color)}
              disabled={saving}
              accessibilityLabel={`Select color ${color}`}
              style={{
                width: 43,
                height: 43,
                borderRadius: 22,
                backgroundColor: color,
                borderWidth: selectedColor === color ? 4 : 1,
                borderColor: selectedColor === color ? '#1E293B' : '#CBD5E1',
              }}
            />
          ))}
        </View>

        <View
          style={{
            backgroundColor: selectedColor,
            padding: 14,
            borderRadius: 10,
            marginTop: 15,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
            Session Color Preview
          </Text>
          <Text style={{ color: '#FFFFFF', marginTop: 4 }}>
            {selectedColor}
          </Text>
        </View>
      </View>

      {/* CREATE SESSION */}
      <TouchableOpacity
        onPress={handleCreate}
        disabled={saving || locationLoading || !location}
        style={{
          backgroundColor: '#2563EB',
          padding: 15,
          borderRadius: 10,
          marginTop: 8,
          opacity: saving || locationLoading || !location ? 0.6 : 1,
        }}
      >
        <Text style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: 'bold' }}>
          {saving ? 'CREATING...' : 'CREATE SESSION'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onBack}
        disabled={saving}
        style={{ padding: 15, marginTop: 8, marginBottom: 20 }}
      >
        <Text style={{ color: '#2563EB', textAlign: 'center', fontWeight: 'bold' }}>
          BACK
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
