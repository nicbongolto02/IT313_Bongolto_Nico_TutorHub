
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
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    async function loadProfile() {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error) {
        Alert.alert('Error', error.message);
        return;
      }

      if (user) {
        const fullName = user.user_metadata?.full_name || 'Student';
        setName(fullName);
        setNewName(fullName);
        setEmail(user.email || '');
      }
    }

    loadProfile();
  }, []);

  const handleSaveName = async () => {
    const trimmedName = newName.trim();

    if (!trimmedName) {
      Alert.alert('Invalid Name', 'Please enter your name.');
      return;
    }

    setSaving(true);

    const { error } = await supabase.auth.updateUser({
      data: { full_name: trimmedName },
    });

    setSaving(false);

    if (error) {
      Alert.alert('Update Failed', error.message);
      return;
    }

    setName(trimmedName);
    onNameUpdated(trimmedName);
    setEditing(false);

    Alert.alert('Success', 'Your name has been updated!');
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    onLogout();
  };

  return (
    <View style={{ padding: 15 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        My Profile
      </Text>

      <View style={{
        backgroundColor: '#EFF6FF',
        padding: 20,
        borderRadius: 12,
      }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
          Full Name
        </Text>

        {editing ? (
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Enter your full name"
            style={{
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: '#2563EB',
              borderRadius: 8,
              padding: 12,
              fontSize: 16,
              marginBottom: 12,
            }}
          />
        ) : (
          <Text style={{ fontSize: 18, marginBottom: 15 }}>
            {name}
          </Text>
        )}

        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
          Email Address
        </Text>
        <Text style={{ fontSize: 18 }}>{email}</Text>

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
              }}
            >
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                {saving ? 'SAVING...' : 'SAVE CHANGES'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setNewName(name);
                setEditing(false);
              }}
              style={{
                backgroundColor: '#9CA3AF',
                padding: 12,
                borderRadius: 8,
                flex: 1,
              }}
            >
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                CANCEL
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => setEditing(true)}
            style={{
              backgroundColor: '#2563EB',
              padding: 12,
              borderRadius: 8,
              marginTop: 20,
            }}
          >
            <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
              EDIT NAME
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        style={{
          backgroundColor: '#DC2626',
          padding: 15,
          borderRadius: 10,
          marginTop: 20,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          LOG OUT
        </Text>
      </TouchableOpacity>
    </View>
  );
}
