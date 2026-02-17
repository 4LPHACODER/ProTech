/**
 * Format timestamp to readable loccker open time
 * @param isoString ISO 8601 timestamp string
 * @returns Formatted string like "8:30 AM, February 3, 2025"
 */
export function formatLockerOpenTime(isoString: string | null): string {
  if (!isoString) return 'Unknown';

  try {
    const date = new Date(isoString);
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const dateStr = date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    return `${timeStr}, ${dateStr}`;
  } catch {
    return 'Invalid date';
  }
}

/**
 * Get first letter of username for avatar
 * @param username Username string
 * @returns Uppercase first letter or fallback
 */
export function getAvatarLetter(username: string | undefined): string {
  if (!username || username.length === 0) return 'U';
  return username.charAt(0).toUpperCase();
}