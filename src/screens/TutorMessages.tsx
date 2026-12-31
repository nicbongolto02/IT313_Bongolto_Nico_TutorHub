
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { supabase } from '../services/supabase';

type Props = {
  onBackToDashboard: () => void;
};

export default function TutorMessages({
  onBackToDashboard,
}: Props) {
  const [messages, setMessages] = React.useState<any[]>([]);
  const [studentProfiles, setStudentProfiles] = React.useState<
    Record<string, any>
  >({});
  const [selectedStudent, setSelectedStudent] = React.useState('');
  const [reply, setReply] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState('');
  const [sending, setSending] = React.useState(false);

  const loadMessages = async () => {
    setLoading(true);
    setLoadError('');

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

      const messageData = data || [];
      setMessages(messageData);

      const studentIds = Array.from(
        new Set(
          messageData
            .map((item: any) => item.student_id)
            .filter(Boolean)
        )
      ) as string[];

      const profileMap: Record<string, any> = {};

      if (studentIds.length > 0) {
        const { data: profiles, error: profileError } =
          await supabase
            .from('profiles')
            .select('user_id, full_name, email')
            .in('user_id', studentIds);

        if (!profileError && profiles) {
          profiles.forEach((profile: any) => {
            profileMap[profile.user_id] = profile;
          });
        }
      }

      setStudentProfiles(profileMap);
    } catch (error: any) {
      setLoadError(
        error?.message || 'Unable to load messages.'
      );
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadMessages();
  }, []);

  const students = Array.from(
    new Set(
      messages
        .map((item) => item.student_id)
        .filter(Boolean)
    )
  ).sort((a, b) => {
    const latestA = [...messages]
      .reverse()
      .find((item) => item.student_id === a)?.created_at;

    const latestB = [...messages]
      .reverse()
      .find((item) => item.student_id === b)?.created_at;

    return (
      new Date(latestB || 0).getTime() -
      new Date(latestA || 0).getTime()
    );
  });

  const conversation = messages.filter(
    (item) => item.student_id === selectedStudent
  );

  const getStudentName = (studentId: string) => {
    const profile = studentProfiles[studentId];

    return (
      profile?.full_name ||
      profile?.email ||
      `Student ${studentId.slice(0, 8)}`
    );
  };

  const sendReply = async () => {
    const cleanReply = reply.trim();

    if (!cleanReply || !selectedStudent || sending) return;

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
          tutor:
            user.user_metadata?.full_name ||
            user.email ||
            'Tutor',
          message: cleanReply,
          sender: 'tutor',
        });

      if (error) throw error;

      setReply('');
      await loadMessages();
    } catch (error: any) {
      setLoadError(
        error?.message || 'Unable to send your reply.'
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
          Loading messages...
        </Text>
      </View>
    );
  }

  if (loadError && messages.length === 0) {
    return (
      <View style={{ padding: 15, alignItems: 'center' }}>
        <Text style={{ color: '#DC2626', fontWeight: 'bold' }}>
          Unable to Load Messages
        </Text>

        <Text style={{ color: '#64748B', marginVertical: 12 }}>
          {loadError}
        </Text>

        <TouchableOpacity
          onPress={loadMessages}
          style={{
            backgroundColor: '#2563EB',
            padding: 12,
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
          marginBottom: 15,
        }}
      >
        Tutor Messages
      </Text>

      {loadError ? (
        <Text style={{ color: '#DC2626', marginBottom: 10 }}>
          {loadError}
        </Text>
      ) : null}

      {!selectedStudent ? (
        <>
          <Text style={{ color: '#64748B', marginBottom: 12 }}>
            Your student conversations will appear here.
          </Text>

          {students.length === 0 ? (
            <View
              style={{
                backgroundColor: '#EFF6FF',
                padding: 20,
                borderRadius: 10,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#1E3A8A', fontWeight: 'bold' }}>
                No Messages Yet
              </Text>

              <Text
                style={{
                  color: '#64748B',
                  textAlign: 'center',
                  marginTop: 8,
                }}
              >
                You don't have any student conversations yet.
              </Text>
            </View>
          ) : (
            students.map((studentId) => {
              const studentMessages = messages.filter(
                (item) => item.student_id === studentId
              );

              const latestMessage =
                studentMessages[studentMessages.length - 1];

              return (
                <TouchableOpacity
                  key={studentId}
                  onPress={() => setSelectedStudent(studentId)}
                  style={{
                    backgroundColor: '#EFF6FF',
                    padding: 15,
                    borderRadius: 10,
                    marginBottom: 10,
                    borderLeftWidth: 4,
                    borderLeftColor: '#2563EB',
                  }}
                >
                  <Text
                    style={{
                      fontWeight: 'bold',
                      color: '#1E3A8A',
                      fontSize: 16,
                    }}
                  >
                    {getStudentName(studentId)}
                  </Text>

                  <Text style={{ color: '#64748B', marginTop: 5 }}>
                    {studentMessages.length} message(s)
                  </Text>

                  <Text
                    numberOfLines={2}
                    style={{ color: '#334155', marginTop: 8 }}
                  >
                    {latestMessage?.sender === 'tutor'
                      ? 'You: '
                      : 'Student: '}
                    {latestMessage?.message}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}

          {/* Only visible in the inbox */}
          <TouchableOpacity
            onPress={onBackToDashboard}
            style={{
              backgroundColor: '#2563EB',
              padding: 13,
              borderRadius: 10,
              marginTop: 15,
            }}
          >
            <Text
              style={{
                color: '#FFFFFF',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              BACK TO DASHBOARD
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          {/* Conversation back button */}
          <TouchableOpacity
            onPress={() => {
              setSelectedStudent('');
              setReply('');
            }}
            style={{ marginBottom: 15 }}
          >
            <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
              ← BACK TO INBOX
            </Text>
          </TouchableOpacity>

          <Text
            style={{
              fontWeight: 'bold',
              fontSize: 17,
              color: '#1E3A8A',
              marginBottom: 12,
            }}
          >
            {getStudentName(selectedStudent)}
          </Text>

          {conversation.length === 0 ? (
            <Text style={{ color: '#64748B', marginVertical: 15 }}>
              No messages in this conversation yet.
            </Text>
          ) : (
            conversation.map((item) => (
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
                <Text style={{ fontWeight: 'bold', color: '#1E3A8A' }}>
                  {item.sender === 'tutor' ? 'You' : 'Student'}
                </Text>

                <Text style={{ color: '#1E293B', marginTop: 4 }}>
                  {item.message}
                </Text>
              </View>
            ))
          )}

          <TextInput
            value={reply}
            onChangeText={setReply}
            placeholder="Write your reply..."
            placeholderTextColor="#94A3B8"
            multiline
            maxLength={1000}
            editable={!sending}
            style={{
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 10,
              padding: 12,
              backgroundColor: '#FFFFFF',
              marginTop: 10,
              minHeight: 75,
              textAlignVertical: 'top',
            }}
          />

          <Text
            style={{
              color: '#64748B',
              textAlign: 'right',
              marginTop: 4,
              fontSize: 11,
            }}
          >
            {reply.length}/1000
          </Text>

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
            <Text
              style={{
                color: '#FFFFFF',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              {sending ? 'SENDING...' : 'SEND REPLY'}
            </Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity
        onPress={loadMessages}
        disabled={loading || sending}
        style={{
          backgroundColor: '#2563EB',
          padding: 13,
          borderRadius: 10,
          marginTop: 15,
          marginBottom: 10,
          opacity: loading || sending ? 0.6 : 1,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          REFRESH MESSAGES
        </Text>
      </TouchableOpacity>
    </View>
  );
}
