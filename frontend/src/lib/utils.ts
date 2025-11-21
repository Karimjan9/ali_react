/**
 * Utility functions
 */
import { type ClassValue, clsx } from 'clsx';
import { format, formatDistance, formatRelative } from 'date-fns';

/**
 * Merge Tailwind CSS classes
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Format date to readable string
 */
export function formatDate(date: string | Date, formatStr: string = 'PPP') {
  return format(new Date(date), formatStr);
}

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date) {
  return formatDistance(new Date(date), new Date(), { addSuffix: true });
}

/**
 * Format currency (skill credits)
 */
export function formatCredits(amount: number) {
  return `${amount.toFixed(2)} credits`;
}

/**
 * Get skill level color
 */
export function getSkillLevelColor(level: string) {
  const colors = {
    beginner: 'bg-blue-100 text-blue-800',
    intermediate: 'bg-green-100 text-green-800',
    advanced: 'bg-purple-100 text-purple-800',
    expert: 'bg-yellow-100 text-yellow-800',
  };
  return colors[level as keyof typeof colors] || colors.beginner;
}

/**
 * Get swap status color
 */
export function getSwapStatusColor(status: string) {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-blue-100 text-blue-800',
    declined: 'bg-red-100 text-red-800',
    scheduled: 'bg-purple-100 text-purple-800',
    in_progress: 'bg-indigo-100 text-indigo-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-800',
    expired: 'bg-gray-100 text-gray-800',
  };
  return colors[status as keyof typeof colors] || colors.pending;
}

/**
 * Get star rating component
 */
export function renderStars(rating: number) {
  return '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
}

/**
 * Truncate text
 */
export function truncate(text: string, length: number = 100) {
  return text.length > length ? text.substring(0, length) + '...' : text;
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Check if user is available now based on availability schedule
 */
export function isAvailableNow(availability: any[]) {
  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const currentTime = now.getHours() * 60 + now.getMinutes();

  return availability.some((slot) => {
    if (slot.day_of_week !== currentDay || !slot.is_active) return false;

    const [startHour, startMin] = slot.start_time.split(':').map(Number);
    const [endHour, endMin] = slot.end_time.split(':').map(Number);

    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;

    return currentTime >= startTime && currentTime <= endTime;
  });
}


