
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { supabase } from '../services/supabase';

export default function Profile({
  onLogout,
  onNameUpdated,
}: {
  onLogout: () => void;
  onNameUpdated: (updatedName: string) => void;
}) {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [editing, setEditing] = React.useState(false);
  const [newName, setNewName] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const loadProfile = async () => {
    setLoading(true);
    setLoadError('');

    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) throw error;
      if (!user) throw new Error('Please log in again.');

      const fullName = user.user_metadata?.full_name || '';

      setName(fullName);
      setNewName(fullName);
      setEmail(user.email || '');
    } catch (error: any) {
      setLoadError(
        error?.message || 'Unable to load your profile.'
      );
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveName = async () => {
    if (saving) return;

    const trimmedName = newName.trim();

    if (!trimmedName) {
      Alert.alert('Invalid Name', 'Please enter your full name.');
      return;
    }

    if (trimmedName.length < 2) {
      Alert.alert(
        'Invalid Name',
        'Your name must contain at least 2 characters.'
      );
      return;
    }

    if (trimmedName.length > 60) {
      Alert.alert(
        'Invalid Name',
        'Your name must not exceed 60 characters.'
      );
      return;
    }

    if (trimmedName === name) {
      setEditing(false);
      return;
    }

    setSaving(true);

    try {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          full_name: trimmedName,
        },
      });

      if (error) throw error;

      const updatedName =
        data.user?.user_metadata?.full_name || trimmedName;

      setName(updatedName);
      setNewName(updatedName);
      onNameUpdated(updatedName);
      setEditing(false);

      Alert.alert(
        'Success',
        'Your profile name has been updated successfully!'
      );
    } catch (error: any) {
      Alert.alert(
        'Update Failed',
        error?.message || 'Unable to update your name. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setNewName(name);
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to log out of your TutorHub account?',
      [
        {
          text: 'CANCEL',
          style: 'cancel',
        },
        {
          text: 'LOG OUT',
          style: 'destructive',
          onPress: async () => {
            if (loggingOut) return;

            setLoggingOut(true);

            try {
              const { error } = await supabase.auth.signOut();

              if (error) throw error;

              onLogout();
            } catch (error: any) {
              Alert.alert(
                'Logout Failed',
                error?.message || 'Unable to log out. Please try again.'
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
          Loading your profile...
        </Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View
        style={{
          backgroundColor: '#FEF2F2',
          padding: 18,
          borderRadius: 12,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#DC2626', fontWeight: 'bold' }}>
          Unable to Load Profile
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
          onPress={loadProfile}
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
    <View style={{ padding: 15 }}>
      <Text
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1E3A8A',
          marginBottom: 20,
        }}
      >
        My Profile
      </Text>

      <View
        style={{
          backgroundColor: '#EFF6FF',
          padding: 20,
          borderRadius: 12,
        }}
      >
        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
          Full Name
        </Text>

        {editing ? (
          <>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Enter your full name"
              placeholderTextColor="#94A3B8"
              maxLength={60}
              editable={!saving}
              style={{
                backgroundColor: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#2563EB',
                borderRadius: 8,
                padding: 12,
                fontSize: 16,
                marginBottom: 5,
              }}
            />

            <Text
              style={{
                color: '#64748B',
                fontSize: 12,
                textAlign: 'right',
              }}
            >
              {newName.length}/60 characters
            </Text>
          </>
        ) : (
          <Text style={{ fontSize: 18, marginBottom: 15 }}>
            {name || 'No name provided'}
          </Text>
        )}

        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
          Email Address
        </Text>

        <Text style={{ fontSize: 18 }}>
          {email || 'No email available'}
        </Text>

        {editing ? (
          <View style={{ flexDirection: 'row', marginTop: 20 }}>
            <TouchableOpacity
              onPress={handleSaveName}
              disabled={saving}
              style={{
                backgroundColor: '#2563EB',
                padding: 12,
                borderRadius: 8,
                flex: 1,
                marginRight: 8,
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
              onPress={handleCancelEdit}
              disabled={saving}
              style={{
                backgroundColor: '#9CA3AF',
                padding: 12,
                borderRadius: 8,
                flex: 1,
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
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => {
              setNewName(name);
              setEditing(true);
            }}
            style={{
              backgroundColor: '#2563EB',
              padding: 12,
              borderRadius: 8,
              marginTop: 20,
            }}
          >
            <Text
              style={{
                color: '#FFFFFF',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              EDIT NAME
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        disabled={loggingOut || saving}
        style={{
          backgroundColor: '#DC2626',
          padding: 15,
          borderRadius: 10,
          marginTop: 20,
          opacity: loggingOut || saving ? 0.6 : 1,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          {loggingOut ? 'LOGGING OUT...' : 'LOG OUT'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
