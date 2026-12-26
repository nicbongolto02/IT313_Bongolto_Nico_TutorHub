
import { useQuery } from '@tanstack/react-query';
import { getMyBookings } from '../services/bookingsApi';

export function useMyBookings() {
  return useQuery({
    queryKey: ['myBookings'],
    queryFn: getMyBookings,
  });
}
