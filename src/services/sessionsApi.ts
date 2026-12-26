import { supabase } from './supabase';

export type Session = {
  id: number;
  subject: string;
  tutor: string;
  category: string;
  description: string | null;
  day: string;
  start_time: string;
  end_time: string;
  room: string;
  lat: number | null;
  lng: number | null;
  seats: number;
  color: string | null;
};

export async function getSessions(): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}