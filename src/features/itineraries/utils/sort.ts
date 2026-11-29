import type { Itinerary } from '@/features/itineraries/types/itinerary';
import { parseLocalDate } from './date';

function toTime(dateString: string | undefined): number | null {
  if (!dateString) return null;
  const time = parseLocalDate(dateString).getTime();
  return Number.isNaN(time) ? null : time;
}

/**
 * Orders itineraries by trip date, latest start date first, so the trip
 * farthest in the future is at the top and the oldest trip is at the bottom.
 * Trips with no valid start date go last. Ties fall back to end date, then
 * creation time. Returns a new array.
 */
export function sortItinerariesByDate(itineraries: Itinerary[]): Itinerary[] {
  return [...itineraries].sort((a, b) => {
    const aStart = toTime(a.startDate);
    const bStart = toTime(b.startDate);

    if (aStart === null || bStart === null) {
      if (aStart === null && bStart === null) {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return aStart === null ? 1 : -1;
    }

    if (aStart !== bStart) return bStart - aStart;

    const aEnd = toTime(a.endDate) ?? aStart;
    const bEnd = toTime(b.endDate) ?? bStart;
    if (aEnd !== bEnd) return bEnd - aEnd;

    return b.createdAt.localeCompare(a.createdAt);
  });
}
