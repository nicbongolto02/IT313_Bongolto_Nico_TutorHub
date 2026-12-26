
import { supabase } from './supabase';

export async function getMyBookings() {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      id,
      student_id,
      topic,
      checked_in,
      status,
      created_at,
      session_id,
      sessions (
        id,
        subject,
        tutor,
        day,
        start_time,
        end_time,
        room,
        lat,
        lng
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
