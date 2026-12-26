
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getMyMessages,
  sendMessage,
} from '../services/messagesApi';

export default function ChatScreen({
  tutor,
  onBack,
}: {
  tutor: string;
  onBack: () => void;
}) {
  const [message, setMessage] = React.useState('');
  const queryClient = useQueryClient();

  const { data: messages, isLoading, error } = useQuery({
    queryKey: ['messages'],
    queryFn: getMyMessages,
  });

  const conversation = messages?.filter(
    (item: any) => item.tutor === tutor
  ) ?? [];

  const handleSend = async () => {
    if (!message.trim()) {
      return;
    }

    try {
      await sendMessage(tutor, message.trim());
      setMessage('');

      await queryClient.invalidateQueries({
        queryKey: ['messages'],
      });
    } catch (error: any) {
      Alert.alert('Message Failed', error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={{ padding: 15 }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold' }}>
          Chat with {tutor}
        </Text>

        {isLoading && <Text>Loading messages...</Text>}
        {error && <Text>Error: {error.message}</Text>}

        <View style={{ marginVertical: 15 }}>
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
                maxWidth: '80%',
              }}
            >
              <Text>{item.message}</Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Type a message..."
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 10,
              padding: 12,
              marginRight: 8,
            }}
          />

          <TouchableOpacity
            onPress={handleSend}
            style={{
              backgroundColor: '#2563EB',
              padding: 13,
              borderRadius: 10,
            }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              SEND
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
