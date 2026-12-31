
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getMyMessages,
  sendMessage,
  RegisteredTutor,
} from '../services/messagesApi';

export default function ChatScreen({
  tutor,
  onBack,
}: {
  tutor: RegisteredTutor;
  onBack: () => void;
}) {
  const [message, setMessage] = React.useState('');
  const [sending, setSending] = React.useState(false);

  const queryClient = useQueryClient();

  const {
    data: messages,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['messages'],
    queryFn: getMyMessages,
  });

  const conversation = messages?.filter(
    (item: any) => item.tutor_id === tutor.user_id
  ) ?? [];

  const handleSend = async () => {
    const cleanMessage = message.trim();

    if (!cleanMessage || sending) return;

    setSending(true);

    try {
      await sendMessage(tutor, cleanMessage);
      setMessage('');

      await queryClient.invalidateQueries({
        queryKey: ['messages'],
      });
    } catch (error: any) {
      Alert.alert(
        'Message Failed',
        error?.message || 'Unable to send message.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={{ flex: 1, padding: 15 }}>
        <Text
          style={{
            fontSize: 22,
            fontWeight: 'bold',
            color: '#1E3A8A',
          }}
        >
          Chat with {tutor.full_name}
        </Text>

        <ScrollView
          style={{ flex: 1, marginVertical: 15 }}
          contentContainerStyle={{ paddingBottom: 10 }}
        >
          {isLoading && (
            <Text style={{ color: '#2563EB' }}>
              Loading messages...
            </Text>
          )}

          {error && (
            <Text style={{ color: '#DC2626' }}>
              Unable to load conversation.
            </Text>
          )}

          {!isLoading && !error && conversation.length === 0 && (
            <View
              style={{
                backgroundColor: '#EFF6FF',
                padding: 18,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: '#1E3A8A', fontWeight: 'bold' }}>
                Start a Conversation
              </Text>
              <Text style={{ color: '#64748B', marginTop: 5 }}>
                Send your first message to {tutor.full_name}.
              </Text>
            </View>
          )}

          {conversation.map((item: any) => (
            <View
              key={item.id}
              style={{
                alignSelf:
                  item.sender === 'student' ? 'flex-end' : 'flex-start',
                backgroundColor:
                  item.sender === 'student' ? '#DBEAFE' : '#E5E7EB',
                padding: 12,
                borderRadius: 10,
                marginBottom: 10,
                maxWidth: '85%',
              }}
            >
              <Text>{item.message}</Text>

              <Text
                style={{
                  fontSize: 10,
                  color: '#64748B',
                  marginTop: 5,
                }}
              >
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : ''}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Type a message..."
            editable={!sending}
            multiline
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 10,
              padding: 12,
              marginRight: 8,
              backgroundColor: '#FFFFFF',
              maxHeight: 100,
            }}
          />

          <TouchableOpacity
            onPress={handleSend}
            disabled={sending || !message.trim()}
            style={{
              backgroundColor: '#2563EB',
              padding: 13,
              borderRadius: 10,
              opacity: sending || !message.trim() ? 0.5 : 1,
            }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              {sending ? '...' : 'SEND'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={onBack} style={{ marginTop: 15 }}>
          <Text style={{ color: '#2563EB', textAlign: 'center' }}>
            BACK TO MESSAGES
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
