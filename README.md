# Real-time Locker Dashboard

## Architecture Overview

### Components
- **LockerDashboard** (`app/(tabs)/locker.tsx`): Main screen orchestrator
- **AvatarSection**: User profile display with notification badge
- **NotificationCard**: Glass-morphism alert for locker open events
- **NotificationBadge**: Unread count indicator

### Business Logic
- **useDeviceLogs** (`hooks/useDeviceLogs.ts`): Real-time subscription hook
  - Fetches latest device log on mount
  - Subscribes to Postgres realtime changes
  - Handles proper cleanup to prevent memory leaks
  - Tracks unread notifications based on locker status

### Utilities
- **formatLockerOpenTime**: Formats timestamps to readable format
- **getAvatarLetter**: Extracts first letter of username

## Real-time Flow

1. User navigates to Locker tab
2. `useDeviceLogs` fetches latest log for authenticated user
3. Real-time subscription established via Supabase Realtime
4. When device logs are updated, UI updates instantly
5. Unread count badge shows open status
6. User confirms with "Confirm" button → `markAsRead()` called
7. Log status changed to "closed" → UI reflects change

## Database Schema

```sql
device_logs (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  locker_status TEXT ('open' | 'closed'),
  open_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
```

RLS policies ensure users only see their own logs.

## Styling & Animations

- **Background**: Deep teal gradient (`#0d3b66` to `#1a5f7a`)
- **Avatar**: 120px white circle with first letter + lock badge overlay
- **Notification Card**: Glass-morphism with `rgba(255, 255, 255, 0.12)` + blur
- **Animations**: Smooth scale & fade transitions on card entry/exit
- **Badge**: Red circular badge with auto-hide when count = 0

## Testing

### Insert Test Data
```bash
curl -X POST http://localhost:54321/functions/v1/insert-test-device-log \
  -H "Authorization: Bearer <SERVICE_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"user_id":"<USER_UUID>"}'
```

### Manual Testing Steps
1. Login with valid credentials
2. Navigate to Locker tab
3. Insert test device log (see above)
4. Verify notification appears instantly
5. Click "Confirm" button
6. Verify badge count decreases

## Error Handling

- Network errors displayed in error container
- Loading state shown while fetching
- Graceful fallback when no logs exist
- Proper cleanup on unmount (no memory leaks)
- Console warnings for debugging

## Performance Considerations

- Single subscription per component (no duplicates)
- Mounted ref prevents state updates after unmount
- Debouncing on confirm action
- Efficient re-renders via Reanimated
- Index on `device_logs(user_id)` for fast queries

## Future Enhancements

- [ ] Swipe to dismiss notification
- [ ] Sound/haptic feedback on new alerts
- [ ] Historical log view with timeline
- [ ] Export logs as CSV
- [ ] Advanced filtering/search
- [ ] Multi-device support