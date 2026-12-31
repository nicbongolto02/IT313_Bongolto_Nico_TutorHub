
import TutorMessages from './src/screens/TutorMessages';
import MySchedule from './src/screens/MySchedule';
import MyStudents from './src/screens/MyStudents';
import MyTutorSessions from './src/screens/MyTutorSessions';
import Profile from './src/screens/Profile';
import CreateSession from './src/screens/CreateSession';
import Messages from './src/screens/Messages';
import ChatScreen from './src/screens/ChatScreen';
import MyProgress from './src/screens/MyProgress';
import BookSession from './src/screens/BookSession';
import MyBookingsList from './src/components/MyBookingsList';
import { supabase } from './src/services/supabase';
import SessionsList from './src/components/SessionsList';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  Home,
  BookOpen,
  Users,
  MessageCircle,
} from 'lucide-react-native';
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

type Role = 'Student' | 'Tutor';

type Screen =
  | 'login'
  | 'signup'
  | 'forgot'
  | 'dashboard'
  | 'profile'
  | 'createSession'
  | 'myLearningSessions'
  | 'myProgress'
  | 'sessionDetails'
  | 'messages'
  | 'bookSession'
  | 'availableSessions'
  | 'chat'
  | 'myTutorSessions'
  | 'myStudents'
  | 'mySchedule'
  | 'tutorMessages';

const queryClient = new QueryClient();

type FieldProps = {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secure?: boolean;
};

function Field({
  placeholder,
  value,
  onChangeText,
  secure,
}: FieldProps) {
  return (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secure}
      autoCapitalize="none"
    />
  );
}

function Button({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [role, setRole] = useState<Role>('Student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [selectedSession, setSelectedSession] = useState<any>(null);

  const [selectedTutor, setSelectedTutor] =
    useState<{ user_id: string; full_name: string } | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter your email and password.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      Alert.alert('Login Failed', error.message);
      return;
    }

    const accountRole = data.user.user_metadata?.role;

    if (accountRole !== role) {
      await supabase.auth.signOut();

      Alert.alert(
        'Account Type Mismatch',
        `This account is registered as ${accountRole || 'Student'}. Please select the correct account type.`
      );
      return;
    }

    setName(data.user.user_metadata?.full_name || '');
    setRole(accountRole === 'Tutor' ? 'Tutor' : 'Student');
    setScreen('dashboard');
  };

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }

    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          role,
        },
      },
    });

    if (error) {
      Alert.alert('Registration Failed', error.message);
      return;
    }

    Alert.alert(
      'Success',
      'Registration submitted! Please check your email if confirmation is required.'
    );

    setScreen('login');
  };

  const handleForgot = () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address.');
      return;
    }

    Alert.alert(
      'Password Recovery',
      'Password recovery will be connected to your backend later.'
    );
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setEmail('');
    setPassword('');
    setName('');
    setRole('Student');
    setSelectedTutor(null);
    setSelectedSession(null);
    setScreen('login');
  };

  const renderDashboardItem = (
    title: string,
    subtitle: string,
    letter: string,
    destination: Screen
  ) => (
    <TouchableOpacity
      key={title}
      style={styles.activityCard}
      onPress={() => setScreen(destination)}
    >
      <View style={styles.activityIcon}>
        <Text style={styles.activityIconText}>{letter}</Text>
      </View>

      <View style={styles.activityInfo}>
        <Text style={styles.activityTitle}>{title}</Text>
        <Text style={styles.activityDescription}>{subtitle}</Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  const renderBottomNav = () => (
    <View
      style={[
        styles.bottomNavigation,
        role === 'Student' && styles.studentBottomNavigation,
      ]}
    >
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => setScreen('dashboard')}
      >
        <Home size={23} color="#2563EB" />
        <Text style={styles.navActiveLabel}>Home</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navItem}
        onPress={() =>
          setScreen(
            role === 'Tutor' ? 'myTutorSessions' : 'availableSessions'
          )
        }
      >
        <BookOpen size={23} color="#64748B" />
        <Text style={styles.navLabel}>Sessions</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navItem}
        onPress={() =>
          setScreen(role === 'Tutor' ? 'myStudents' : 'myProgress')
        }
      >
        <Users size={23} color="#64748B" />
        <Text style={styles.navLabel}>
          {role === 'Tutor' ? 'Students' : 'Progress'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navItem}
        onPress={() =>
          setScreen(role === 'Tutor' ? 'tutorMessages' : 'messages')
        }
      >
        <MessageCircle size={23} color="#64748B" />
        <Text style={styles.navLabel}>Messages</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <QueryClientProvider client={queryClient}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StatusBar style="dark" />

        <ScrollView
          contentContainerStyle={[
            styles.content,
            screen === 'dashboard' && styles.dashboardContent,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {screen !== 'dashboard' && (
            <View style={styles.header}>
              <View style={styles.logo}>
                <Text style={styles.logoText}>T</Text>
              </View>

              <Text style={styles.appName}>TutorHub</Text>

              <Text style={styles.tagline}>
                Learn together, grow together at USTP Villanueva Campus.
              </Text>
            </View>
          )}

          {/* LOGIN */}
          {screen === 'login' && (
            <View style={styles.card}>
              <Text style={styles.heading}>Welcome Back!</Text>
              <Text style={styles.description}>
                Login to your account
              </Text>

              <Text style={styles.label}>Select Account Type</Text>

              <View style={styles.roles}>
                {(['Student', 'Tutor'] as Role[]).map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.roleButton,
                      role === item && styles.selectedRole,
                    ]}
                    onPress={() => setRole(item)}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        role === item && styles.selectedRoleText,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Field
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
              />

              <Field
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secure
              />

              <TouchableOpacity onPress={() => setScreen('forgot')}>
                <Text style={styles.linkRight}>Forgot Password?</Text>
              </TouchableOpacity>

              <Button title="LOGIN" onPress={handleLogin} />

              <TouchableOpacity onPress={() => setScreen('signup')}>
                <Text style={styles.footer}>
                  Don't have an account?{' '}
                  <Text style={styles.link}>Sign Up</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* SIGN UP */}
          {screen === 'signup' && (
            <View style={styles.card}>
              <Text style={styles.heading}>Create Account</Text>
              <Text style={styles.description}>
                Join the TutorHub community
              </Text>

              <Field
                placeholder="Full Name"
                value={name}
                onChangeText={setName}
              />

              <Field
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
              />

              <Field
                placeholder="Create Password"
                value={password}
                onChangeText={setPassword}
                secure
              />

              <Text style={styles.label}>Register as</Text>

              <View style={styles.roles}>
                {(['Student', 'Tutor'] as Role[]).map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.roleButton,
                      role === item && styles.selectedRole,
                    ]}
                    onPress={() => setRole(item)}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        role === item && styles.selectedRoleText,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Button title="CREATE ACCOUNT" onPress={handleSignup} />

              <TouchableOpacity onPress={() => setScreen('login')}>
                <Text style={styles.footer}>
                  Already have an account?{' '}
                  <Text style={styles.link}>Login</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* FORGOT PASSWORD */}
          {screen === 'forgot' && (
            <View style={styles.card}>
              <Text style={styles.heading}>Forgot Password?</Text>
              <Text style={styles.description}>
                Enter your email to recover your account.
              </Text>

              <Field
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
              />

              <Button title="RESET PASSWORD" onPress={handleForgot} />

              <TouchableOpacity onPress={() => setScreen('login')}>
                <Text style={styles.footer}>
                  Back to <Text style={styles.link}>Login</Text>
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* DASHBOARD */}
          {screen === 'dashboard' && (
            <View style={styles.tutorDashboard}>
              <View style={styles.dashboardHeader}>
                <View>
                  <Text style={styles.smallGreeting}>TUTORHUB</Text>

                  <Text style={styles.dashboardWelcome}>
                    Hello, {name.trim() || role}!
                  </Text>

                  <Text style={styles.dashboardSubtitle}>
                    {role === 'Tutor'
                      ? 'Ready to help students learn today?'
                      : 'Ready to continue your learning journey?'}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.profileCircle}
                  onPress={() => setScreen('profile')}
                >
                  <Text style={styles.profileInitial}>
                    {(name.trim() || role).charAt(0).toUpperCase()}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.overviewCard}>
                <Text style={styles.overviewTitle}>
                  {role === 'Tutor'
                    ? 'Your Tutor Dashboard'
                    : 'Find Your Next Learning Session'}
                </Text>

                <Text style={styles.overviewDescription}>
                  {role === 'Tutor'
                    ? 'Manage your sessions and connect with your students.'
                    : 'Explore available tutoring sessions, learn new skills, and get support from your campus tutors.'}
                </Text>

                <TouchableOpacity
                  style={[
                    styles.createButton,
                    role === 'Student' && styles.studentCreateButton,
                  ]}
                  onPress={() =>
                    setScreen(
                      role === 'Tutor' ? 'createSession' : 'availableSessions'
                    )
                  }
                >
                  <Text style={styles.createButtonText}>
                    {role === 'Tutor'
                      ? '+ Create New Session'
                      : 'Browse Available Sessions'}
                  </Text>
                </TouchableOpacity>
              </View>

              {role === 'Tutor' && (
                <View style={{ marginBottom: 20 }}>
                  <Text style={styles.sectionTitle}>Tutor Tools</Text>

                  {renderDashboardItem(
                    'My Schedule',
                    'View and manage your tutoring schedule.',
                    'S',
                    'mySchedule'
                  )}
                </View>
              )}

              {role === 'Student' && (
                <>
                  <View style={styles.studentSectionHeader}>
                    <Text style={styles.studentSectionTitle}>
                      Your Learning Space
                    </Text>

                    <Text style={styles.studentSectionSubtitle}>
                      Keep track of the sessions you have booked.
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.studentLearningCard}
                    onPress={() => setScreen('myLearningSessions')}
                  >
                    <View style={styles.studentLearningIcon}>
                      <BookOpen size={23} color="#2563EB" />
                    </View>

                    <View style={styles.studentLearningInfo}>
                      <Text style={styles.studentLearningTitle}>
                        My Learning Sessions
                      </Text>

                      <Text style={styles.studentLearningDescription}>
                        View your upcoming and completed sessions.
                      </Text>
                    </View>

                    <Text style={styles.studentArrow}>›</Text>
                  </TouchableOpacity>
                </>
              )}

              {renderBottomNav()}
            </View>
          )}

          {/* MY SCHEDULE */}
          {screen === 'mySchedule' && (
            <View style={styles.card}>
              <MySchedule />

              <Button
                title="BACK TO DASHBOARD"
                onPress={() => setScreen('dashboard')}
              />
            </View>
          )}

          {/* TUTOR MESSAGES */}
          {screen === 'tutorMessages' && (
            <View style={styles.card}>
              <TutorMessages
                onBackToDashboard={() => setScreen('dashboard')}
              />
            </View>
          )}

          {/* MY STUDENTS */}
          {screen === 'myStudents' && (
            <View style={styles.card}>
              <MyStudents />

              <Button
                title="BACK TO DASHBOARD"
                onPress={() => setScreen('dashboard')}
              />
            </View>
          )}

          {/* MY TUTOR SESSIONS */}
          {screen === 'myTutorSessions' && (
            <View style={styles.card}>
              <MyTutorSessions />

              <Button
                title="BACK TO DASHBOARD"
                onPress={() => setScreen('dashboard')}
              />
            </View>
          )}

          {/* CREATE SESSION */}
          {screen === 'createSession' && (
            <View style={styles.card}>
              <CreateSession
                onBack={() => setScreen('dashboard')}
                onCreated={async () => {
                  await queryClient.invalidateQueries({
                    queryKey: ['sessions'],
                  });

                  setScreen('dashboard');
                }}
              />
            </View>
          )}

          {/* AVAILABLE SESSIONS */}
          {screen === 'availableSessions' && (
            <View style={styles.card}>
              <SessionsList
                onSelectSession={(session) => {
                  setSelectedSession(session);
                  setScreen('sessionDetails');
                }}
              />

              <Button
                title="BACK TO DASHBOARD"
                onPress={() => setScreen('dashboard')}
              />
            </View>
          )}

          {/* IMPROVED SESSION DETAILS */}
          {screen === 'sessionDetails' && selectedSession && (
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => setScreen('availableSessions')}
                style={{ marginBottom: 18 }}
              >
                <Text
                  style={{
                    color: '#2563EB',
                    fontWeight: 'bold',
                  }}
                >
                  ← BACK TO AVAILABLE SESSIONS
                </Text>
              </TouchableOpacity>

              <Text
                style={{
                  color: '#64748B',
                  fontSize: 12,
                  fontWeight: 'bold',
                  letterSpacing: 1,
                  marginBottom: 8,
                }}
              >
                SESSION DETAILS
              </Text>

              <Text
                style={{
                  fontSize: 25,
                  fontWeight: 'bold',
                  color: '#1E3A8A',
                }}
              >
                {selectedSession.subject || 'Tutoring Session'}
              </Text>

              <View
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: '#DBEAFE',
                  paddingVertical: 7,
                  paddingHorizontal: 13,
                  borderRadius: 20,
                  marginTop: 12,
                  marginBottom: 20,
                }}
              >
                <Text
                  style={{
                    color: '#1D4ED8',
                    fontWeight: 'bold',
                  }}
                >
                  {selectedSession.category || 'General'}
                </Text>
              </View>

              {/* Tutor Information */}
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>TUTOR</Text>

                <Text style={styles.detailValue}>
                  {selectedSession.tutor || 'Not specified'}
                </Text>
              </View>

              {/* Schedule Information */}
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>SCHEDULE</Text>

                <Text style={styles.detailValue}>
                  {selectedSession.day || 'Not specified'}
                </Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>TIME</Text>

                <Text style={styles.detailValue}>
                  {selectedSession.start_time || 'N/A'} - {selectedSession.end_time || 'N/A'}
                </Text>
              </View>

              {/* Location */}
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>ROOM</Text>

                <Text style={styles.detailValue}>
                  {selectedSession.room || 'Not specified'}
                </Text>
              </View>

              {/* Seat Capacity */}
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>SEAT CAPACITY</Text>

                <Text style={styles.detailValue}>
                  {selectedSession.seats ?? 'Not specified'} seat(s)
                </Text>

                <Text style={styles.detailHint}>
                  This is the session's listed capacity.
                </Text>
              </View>

              {/* Description */}
              <View
                style={{
                  backgroundColor: '#EFF6FF',
                  padding: 16,
                  borderRadius: 12,
                  marginTop: 8,
                  marginBottom: 20,
                }}
              >
                <Text style={styles.detailLabel}>
                  ABOUT THIS SESSION
                </Text>

                <Text
                  style={{
                    color: '#334155',
                    lineHeight: 22,
                    marginTop: 8,
                    fontSize: 14,
                  }}
                >
                  {selectedSession.description?.trim() ||
                    'No additional session description provided.'}
                </Text>
              </View>

              {/* Booking Action */}
              <TouchableOpacity
                onPress={() => setScreen('bookSession')}
                activeOpacity={0.8}
                style={{
                  backgroundColor: '#2563EB',
                  padding: 16,
                  borderRadius: 10,
                  marginTop: 5,
                }}
              >
                <Text
                  style={{
                    color: '#FFFFFF',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    fontSize: 16,
                  }}
                >
                  BOOK THIS SESSION
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setScreen('availableSessions')}
                style={{
                  padding: 14,
                  marginTop: 5,
                }}
              >
                <Text
                  style={{
                    color: '#2563EB',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  BACK TO AVAILABLE SESSIONS
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* BOOK SESSION */}
          {screen === 'bookSession' && selectedSession && (
            <View style={styles.card}>
              <BookSession
                session={selectedSession}
                onBack={() => setScreen('sessionDetails')}
                onBooked={async () => {
                  await queryClient.invalidateQueries({
                    queryKey: ['myBookings'],
                  });

                  setScreen('myLearningSessions');
                }}
              />
            </View>
          )}

          {/* PROFILE */}
          {screen === 'profile' && (
            <View style={styles.card}>
              <Profile
                onLogout={logout}
                onNameUpdated={(updatedName) => setName(updatedName)}
              />
            </View>
          )}

          {/* MY LEARNING SESSIONS */}
          {screen === 'myLearningSessions' && (
            <View style={styles.card}>
              <Text style={styles.heading}>My Learning Sessions</Text>

              <Text style={styles.description}>
                Your booked tutoring sessions will appear here.
              </Text>

              <MyBookingsList />

              <Button
                title="BACK TO DASHBOARD"
                onPress={() => setScreen('dashboard')}
              />
            </View>
          )}

          {/* MY PROGRESS */}
          {screen === 'myProgress' && (
            <View style={styles.card}>
              <MyProgress />

              <Button
                title="BACK TO DASHBOARD"
                onPress={() => setScreen('dashboard')}
              />
            </View>
          )}

          {/* STUDENT MESSAGES */}
          {screen === 'messages' && (
            <View style={styles.card}>
              <Messages
                onBack={() => setScreen('dashboard')}
                onSelectTutor={(tutor) => {
                  setSelectedTutor(tutor);
                  setScreen('chat');
                }}
              />
            </View>
          )}

          {/* CHAT */}
          {screen === 'chat' && selectedTutor && (
            <View style={styles.card}>
              <ChatScreen
                tutor={selectedTutor}
                onBack={() => setScreen('messages')}
              />
            </View>
          )}

          {screen !== 'dashboard' && (
            <Text style={styles.bottomText}>TutorHub © 2026</Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  tutorDashboard: {
    width: '100%',
  },

  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
  },

  dashboardContent: {
    justifyContent: 'flex-start',
    paddingTop: 28,
    paddingBottom: 40,
    paddingHorizontal: 22,
  },

  header: {
    alignItems: 'center',
    marginBottom: 28,
  },

  logo: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: 'bold',
  },

  appName: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },

  tagline: {
    color: '#64748B',
    marginTop: 4,
    fontSize: 13,
  },

  card: {
    backgroundColor: '#f4dede',
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  heading: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },

  description: {
    color: '#64748B',
    marginTop: 6,
    marginBottom: 22,
    fontSize: 14,
  },

  label: {
    color: '#334155',
    fontWeight: '600',
    marginBottom: 9,
    fontSize: 14,
  },

  roles: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },

  roleButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  selectedRole: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },

  roleText: {
    color: '#475569',
    fontWeight: '600',
  },

  selectedRoleText: {
    color: '#FFFFFF',
  },

  input: {
    height: 49,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 13,
    marginBottom: 15,
    color: '#1E293B',
    backgroundColor: '#fafafa',
    fontSize: 14,
  },

  linkRight: {
    textAlign: 'right',
    color: '#2563EB',
    fontWeight: '600',
    marginBottom: 15,
    fontSize: 13,
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  footer: {
    textAlign: 'center',
    marginTop: 20,
    color: '#64748B',
    fontSize: 13,
  },

  link: {
    color: '#2563EB',
    fontWeight: 'bold',
  },

  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },

  smallGreeting: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  dashboardWelcome: {
    color: '#1E3A8A',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 7,
  },

  dashboardSubtitle: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 7,
  },

  profileCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileInitial: {
    color: '#1D4ED8',
    fontSize: 20,
    fontWeight: 'bold',
  },

  overviewCard: {
    backgroundColor: '#EFF6FF',
    padding: 24,
    borderRadius: 18,
    marginBottom: 38,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },

  overviewTitle: {
    color: '#1E3A8A',
    fontSize: 21,
    fontWeight: 'bold',
  },

  overviewDescription: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 9,
    marginBottom: 20,
    lineHeight: 21,
  },

  createButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 130,
    elevation: 3,
  },

  studentCreateButton: {
    marginTop: 0,
  },

  studentSectionHeader: {
    marginTop: 50,
    marginBottom: 25,
  },

  studentSectionTitle: {
    color: '#1E3A8A',
    fontSize: 18,
    fontWeight: 'bold',
  },

  studentSectionSubtitle: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 5,
  },

  studentLearningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 16,
    padding: 16,
    marginBottom: 120,
    elevation: 2,
  },

  studentLearningIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 25,
  },

  studentLearningInfo: {
    flex: 1,
  },

  studentLearningTitle: {
    color: '#1E3A8A',
    fontSize: 15,
    fontWeight: 'bold',
  },

  studentLearningDescription: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 5,
    lineHeight: 17,
  },

  studentArrow: {
    color: '#2563EB',
    fontSize: 27,
    marginLeft: 20,
  },

  createButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  sectionTitle: {
    color: '#1E293B',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 17,
    marginBottom: 15,
  },

  activityIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  activityIconText: {
    color: '#2563EB',
    fontSize: 19,
    fontWeight: 'bold',
  },

  activityInfo: {
    flex: 1,
  },

  activityTitle: {
    color: '#1E293B',
    fontSize: 15,
    fontWeight: 'bold',
  },

  activityDescription: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 5,
  },

  arrow: {
    color: '#94A3B8',
    fontSize: 25,
    marginLeft: 8,
  },

  bottomNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#e3eaf1',
    borderWidth: 1,
    borderColor: '#3487f4',
    paddingVertical: 17,
    marginTop: 100,
    marginBottom: 12,
    borderRadius: 18,
    elevation: 3,
  },

  studentBottomNavigation: {
    marginTop: 48,
  },

  logoutButton: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 25,
  },

  logoutText: {
    color: '#DC2626',
    fontWeight: 'bold',
    fontSize: 15,
  },

  navItem: {
    alignItems: 'center',
    flex: 2,
    paddingVertical: 5,
  },

  navIcon: {
    color: '#5786c8',
    fontSize: 21,
  },

  navActive: {
    color: '#2563EB',
    fontSize: 23,
  },

  navLabel: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 6,
  },

  navActiveLabel: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 6,
  },

  dashboardItem: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 15,
  },

  dashboardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },

  bottomText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 25,
    fontSize: 12,
  },

  detailSection: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },

  detailLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },

  detailValue: {
    color: '#1E293B',
    fontWeight: '600',
    fontSize: 16,
    marginTop: 6,
  },

  detailHint: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
});
