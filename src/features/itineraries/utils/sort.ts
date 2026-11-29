import type { Itinerary } from '@/features/itineraries/types/itinerary';
import { parseLocalDate } from './date';

function toTime(dateString: string | undefined): number | null {
  if (!dateString) return null;
  const time = parseLocalDate(dateString).getTime();
  return Number.isNaN(time) ? null : time;
}

function startOfToday(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

/**
 * Orders itineraries for display:
 * 1. Upcoming and in-progress trips (end date today or later), soonest start first.
 * 2. Past trips (ended before today), most recent first.
 * 3. Trips with no valid start date last.
 * Ties fall back to end date, then creation time. Returns a new array.
 */
export function sortItinerariesByDate(
  itineraries: Itinerary[],
  today: number = startOfToday(),
): Itinerary[] {
  return [...itineraries].sort((a, b) => {
    const aStart = toTime(a.startDate);
    const bStart = toTime(b.startDate);

    if (aStart === null || bStart === null) {
      if (aStart === null && bStart === null) {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return aStart === null ? 1 : -1;
    }

    const aEnd = toTime(a.endDate) ?? aStart;
    const bEnd = toTime(b.endDate) ?? bStart;
    const aPast = aEnd < today;
    const bPast = bEnd < today;

    if (aPast !== bPast) return aPast ? 1 : -1;

    // Upcoming: ascending. Past: descending.
    const direction = aPast ? -1 : 1;
    if (aStart !== bStart) return (aStart - bStart) * direction;
    if (aEnd !== bEnd) return (aEnd - bEnd) * direction;
    return b.createdAt.localeCompare(a.createdAt);
  });
}
