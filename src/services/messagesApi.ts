
import { supabase } from './supabase';

export type RegisteredTutor = {
  user_id: string;
  full_name: string;
};

export async function getRegisteredTutors(): Promise<RegisteredTutor[]> {
  const { data, error } = await supabase.rpc(
    'get_registered_tutors'
  );

  if (error) throw error;

  return (data ?? []) as RegisteredTutor[];
}

export async function getMyMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;

  return data ?? [];
}

export async function sendMessage(
  tutor: RegisteredTutor,
  message: string
) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('You must be logged in.');

  const { error } = await supabase
    .from('messages')
    .insert({
      student_id: user.id,
      tutor_id: tutor.user_id,
      tutor: tutor.full_name,
      message: message.trim(),
      sender: 'student',
    });

  if (error) throw error;
}
