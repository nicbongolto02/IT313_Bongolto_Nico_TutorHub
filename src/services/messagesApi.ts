
import { supabase } from './supabase';

export async function getMyMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;

  return data ?? [];
}

export async function sendMessage(
  tutor: string,
  message: string
) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('You must be logged in.');

  // Find the tutor's account using their session.
  const { data: session, error: sessionError } = await supabase
    .from('sessions')
    .select('tutor_id')
    .eq('tutor', tutor)
    .not('tutor_id', 'is', null)
    .limit(1)
    .maybeSingle();

  if (sessionError) throw sessionError;

  if (!session?.tutor_id) {
    throw new Error(
      'This tutor has not connected a tutor account yet.'
    );
  }

  const { error } = await supabase
    .from('messages')
    .insert({
      student_id: user.id,
      tutor_id: session.tutor_id,
      tutor: tutor,
      message: message,
      sender: 'student',
    });

  if (error) throw error;
}
