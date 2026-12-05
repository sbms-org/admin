/**
 * The API stores notification preferences as one row per user with boolean
 * columns. The UI works with a label/description list so the shape can grow
 * without changing every screen.
 */

export const PREFERENCE_FIELDS = [
  { key: 'push_enabled', label: 'Push notifications', description: 'Alerts on your phone and browser' },
  { key: 'sms_enabled', label: 'SMS', description: 'Time-sensitive booking updates by text message' },
  { key: 'email_enabled', label: 'Email', description: 'Receipts, summaries and account messages' },
  { key: 'booking_updates', label: 'Booking updates', description: 'Offers, confirmations, reminders and check-ins' },
  { key: 'marketing', label: 'Product news', description: 'Occasional tips and announcements' },
];

export function toPreferenceList(raw) {
  const source = raw?.preferences || raw || {};
  return PREFERENCE_FIELDS.map((field) => ({
    ...field,
    enabled: Boolean(Number(source[field.key] ?? 0) || source[field.key] === true),
  }));
}

export function fromPreferenceList(list) {
  const map = {};
  for (const item of list) {
    if (item.key) map[item.key] = Boolean(item.enabled);
  }
  return {
    push_enabled: map.push_enabled ?? true,
    sms_enabled: map.sms_enabled ?? true,
    email_enabled: map.email_enabled ?? true,
    booking_updates: map.booking_updates ?? true,
    marketing: map.marketing ?? false,
  };
}
