
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { supabase } from '../services/supabase';

export default function TutorMessages() {
  const [messages, setMessages] = React.useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = React.useState('');
  const [reply, setReply] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [sending, setSending] = React.useState(false);

  const loadMessages = async () => {
    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please log in again.');

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('tutor_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadMessages();
  }, []);

  const students = Array.from(
    new Set(messages.map((item) => item.student_id))
  );

  const conversation = messages.filter(
    (item) => item.student_id === selectedStudent
  );

  const sendReply = async () => {
    if (!reply.trim() || !selectedStudent) return;

    setSending(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please log in again.');

      const { error } = await supabase
        .from('messages')
        .insert({
          student_id: selectedStudent,
          tutor_id: user.id,
          tutor: user.user_metadata?.full_name || user.email || 'Tutor',
          message: reply.trim(),
          sender: 'tutor',
        });

      if (error) throw error;

      setReply('');
      await loadMessages();

      Alert.alert('Success', 'Your reply was sent!');
    } catch (error: any) {
      Alert.alert('Send Failed', error.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <Text>Loading messages...</Text>;
  }

  return (
    <View style={{ flex: 1 }}>
      <Text style={{
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1E3A8A',
        marginBottom: 15,
      }}>
        Tutor Messages
      </Text>

      {!selectedStudent ? (
        <>
          {students.length === 0 ? (
            <Text>No student messages yet.</Text>
          ) : (
            students.map((studentId) => (
              <TouchableOpacity
                key={studentId}
                onPress={() => setSelectedStudent(studentId)}
                style={{
                  backgroundColor: '#EFF6FF',
                  padding: 15,
                  borderRadius: 10,
                  marginBottom: 10,
                }}
              >
                <Text style={{
                  fontWeight: 'bold',
                  color: '#1E3A8A',
                }}>
                  Student Conversation
                </Text>
                <Text>
                  {messages.filter(
                    (item) => item.student_id === studentId
                  ).length} messages
                </Text>
              </TouchableOpacity>
            ))
          )}
        </>
      ) : (
        <>
          <TouchableOpacity
            onPress={() => setSelectedStudent('')}
            style={{ marginBottom: 15 }}
          >
            <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
              ← BACK TO INBOX
            </Text>
          </TouchableOpacity>

          <Text style={{ fontWeight: 'bold', marginBottom: 10 }}>
            Student ID: {selectedStudent}
          </Text>

          {conversation.map((item) => (
            <View
              key={String(item.id)}
              style={{
                backgroundColor:
                  item.sender === 'tutor' ? '#DBEAFE' : '#F1F5F9',
                padding: 12,
                borderRadius: 10,
                marginBottom: 10,
                alignSelf:
                  item.sender === 'tutor' ? 'flex-end' : 'flex-start',
                maxWidth: '90%',
              }}
            >
              <Text style={{ fontWeight: 'bold' }}>
                {item.sender === 'tutor' ? 'You' : 'Student'}
              </Text>
              <Text>{item.message}</Text>
            </View>
          ))}

          <TextInput
            value={reply}
            onChangeText={setReply}
            placeholder="Write your reply..."
            multiline
            style={{
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 10,
              padding: 12,
              backgroundColor: 'white',
              marginTop: 10,
            }}
          />

          <TouchableOpacity
            onPress={sendReply}
            disabled={sending || !reply.trim()}
            style={{
              backgroundColor: '#2563EB',
              padding: 14,
              borderRadius: 10,
              marginTop: 10,
              opacity: sending || !reply.trim() ? 0.5 : 1,
            }}
          >
            <Text style={{
              color: 'white',
              textAlign: 'center',
              fontWeight: 'bold',
            }}>
              {sending ? 'SENDING...' : 'SEND REPLY'}
            </Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity
        onPress={loadMessages}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 15,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          REFRESH
        </Text>
      </TouchableOpacity>
    </View>
  );
}
