import { supabase } from '@/lib/supabase';
import { useCallback, useEffect, useRef, useState } from 'react';

export type DeviceLog = {
  id: string;
  user_id: string;
  locker_status: string;
  open_at: string | null;
};

export type UseDeviceLogsResult = {
  openLogs: DeviceLog[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (logId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refetch: () => Promise<void>;
};

export function useDeviceLogs(): UseDeviceLogsResult {
  const [openLogs, setOpenLogs] = useState<DeviceLog[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const subscriptionRef = useRef<any | null>(null);
  const isMountedRef = useRef(true);
  const processedLogIdsRef = useRef<Set<string>>(new Set());
  const authListenerRef = useRef<any | null>(null);

  // track if we've completed the initial fetch
  const initializedRef = useRef(false);

  // tracks if we've received any realtime event since subscribe()
  const receivedEventRef = useRef(false);
  // polling timer fallback if realtime doesn't deliver
  const pollTimerRef = useRef<number | null>(null);

  const clearState = useCallback(() => {
    processedLogIdsRef.current.clear();
    setOpenLogs([]);
    setUnreadCount(0);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  // fetchOpenLogs now accepts showLoading to avoid flipping loader during background polls
  const fetchOpenLogs = useCallback(
    async (showLoading = false) => {
      try {
        if (!isMountedRef.current) return;
        if (showLoading) {
          console.debug('[useDeviceLogs] fetchOpenLogs - SETTING LOADING = TRUE');
          setLoading(true);
        } else {
          console.debug('[useDeviceLogs] fetchOpenLogs - background fetch (no loading state change)');
        }
        setError(null);

        // get current user and then query device_logs directly (no joins)
        const { data: userData, error: authErr } = await supabase.auth.getUser();
        if (authErr) {
          console.warn('[useDeviceLogs] auth error:', authErr);
          throw authErr;
        }
        const userId = userData?.user?.id;
        if (!userId) {
          clearState();
          return;
        }

        // IMPORTANT: select only device_logs fields — NO relations / joins to profiles
        const { data, error: fetchErr } = await supabase
          .from<DeviceLog>('device_logs')
          .select('id, user_id, locker_status, open_at')
          .eq('user_id', userId)
          .order('open_at', { ascending: false })
          .limit(50);

        if (fetchErr) {
          console.error('[useDeviceLogs] fetch error:', fetchErr);
          setError(fetchErr.message ?? 'Failed to load locker logs');
          clearState();
          return;
        }

        const rows = Array.isArray(data) ? data : [];
        const open = rows.filter((r) => (r.locker_status ?? '').toLowerCase() === 'open');

        // persist processed ids so we don't duplicate notifications
        open.forEach((l) => processedLogIdsRef.current.add(l.id));

        if (isMountedRef.current) {
          setOpenLogs(open);
          setUnreadCount(open.length);
        }
        initializedRef.current = true;
      } catch (err: any) {
        console.error('[useDeviceLogs] unexpected fetch error:', err);
        if (isMountedRef.current) {
          setError(err?.message ?? 'Failed to fetch logs');
          clearState();
        }
      } finally {
        if (isMountedRef.current && showLoading) setLoading(false);
      }
    },
    [clearState]
  );

  const startPollingFallback = useCallback(() => {
    // Poll every 10s until we receive an event
    if (pollTimerRef.current !== null) return;
    // polling should not show loading; it refreshes background state only
    pollTimerRef.current = window.setInterval(() => {
      console.debug('[useDeviceLogs] polling fallback - fetching logs (background)');
      fetchOpenLogs(false).catch((e) => console.warn('[useDeviceLogs] polling fetch error', e));
    }, 10_000);
  }, [fetchOpenLogs]);

  const removeExistingChannel = useCallback(async () => {
    if (subscriptionRef.current) {
      try {
        await supabase.removeChannel(subscriptionRef.current);
      } catch (e) {
        console.warn('[useDeviceLogs] removeChannel failed', e);
      } finally {
        subscriptionRef.current = null;
      }
    }
    stopPolling();
    receivedEventRef.current = false;
  }, [stopPolling]);

  const subscribeToLogs = useCallback(async () => {
    try {
      const { data: userData, error: authErr } = await supabase.auth.getUser();
      if (authErr) {
        console.warn('[useDeviceLogs] auth error for subscribe:', authErr);
        setError(authErr.message ?? 'Auth error');
        return;
      }
      const userId = userData?.user?.id;
      if (!userId) return;

      // remove previous channel (if any)
      await removeExistingChannel();

      // build channel and handlers — handlers update state directly from payload.new (no fetch)
      const channel = supabase
        .channel(`device_logs_user_${userId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'device_logs', filter: `user_id=eq.${userId}` },
          (payload: any) => {
            console.debug('[useDeviceLogs] INSERT event received:', payload);
            if (!isMountedRef.current) {
              console.debug('[useDeviceLogs] INSERT ignored - component unmounted');
              return;
            }
            const newLog = payload.new as DeviceLog | undefined;
            if (!newLog) {
              console.debug('[useDeviceLogs] INSERT ignored - no payload.new');
              return;
            }
            if ((newLog.locker_status ?? '').toLowerCase() !== 'open') {
              console.debug('[useDeviceLogs] INSERT ignored - status not open:', newLog.locker_status);
              return;
            }

            receivedEventRef.current = true;
            stopPolling();

            if (processedLogIdsRef.current.has(newLog.id)) {
              console.debug('[useDeviceLogs] INSERT ignored - already processed:', newLog.id);
              return;
            }
            processedLogIdsRef.current.add(newLog.id);

            console.debug('[useDeviceLogs] INSERT processing - updating state directly (NO LOADING)');
            // update state directly — do not set loading
            setOpenLogs((prev) => {
              const exists = prev.some((p) => p.id === newLog.id);
              if (exists) {
                console.debug('[useDeviceLogs] INSERT - log already exists in state');
                return prev;
              }
              const updated = [newLog, ...prev];
              setUnreadCount(updated.length);
              console.debug('[useDeviceLogs] INSERT - state updated, new count:', updated.length);
              return updated;
            });
          }
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'device_logs', filter: `user_id=eq.${userId}` },
          (payload: any) => {
            console.debug('[useDeviceLogs] UPDATE event received:', payload);
            if (!isMountedRef.current) {
              console.debug('[useDeviceLogs] UPDATE ignored - component unmounted');
              return;
            }
            const updated = payload.new as DeviceLog | undefined;
            const old = payload.old as DeviceLog | undefined;
            if (!updated) {
              console.debug('[useDeviceLogs] UPDATE ignored - no payload.new');
              return;
            }

            receivedEventRef.current = true;
            stopPolling();

            const oldStatus = (old?.locker_status ?? '').toLowerCase();
            const newStatus = (updated.locker_status ?? '').toLowerCase();
            console.debug('[useDeviceLogs] UPDATE status change:', { oldStatus, newStatus, id: updated.id });

            if (oldStatus === 'open' && newStatus !== 'open') {
              console.debug('[useDeviceLogs] UPDATE - removing closed log from state (NO LOADING)');
              // was open, now closed — remove locally
              setOpenLogs((prev) => {
                const filtered = prev.filter((l) => l.id !== updated.id);
                setUnreadCount(filtered.length);
                console.debug('[useDeviceLogs] UPDATE - removed, new count:', filtered.length);
                return filtered;
              });
              return;
            }

            if (newStatus === 'open') {
              console.debug('[useDeviceLogs] UPDATE - updating open log in state (NO LOADING)');
              setOpenLogs((prev) => {
                const idx = prev.findIndex((l) => l.id === updated.id);
                if (idx >= 0) {
                  console.debug('[useDeviceLogs] UPDATE - log exists, updating in place');
                  const copy = [...prev];
                  copy[idx] = updated;
                  return copy;
                }
                console.debug('[useDeviceLogs] UPDATE - log not found, adding to state');
                processedLogIdsRef.current.add(updated.id);
                const updatedList = [updated, ...prev];
                setUnreadCount(updatedList.length);
                return updatedList;
              });
            }
          }
        );

      // await subscribe to ensure server-side subscription is active immediately
      const subResult = await channel.subscribe();
      console.debug('[useDeviceLogs] channel.subscribe result:', subResult);
      subscriptionRef.current = channel;

      // If we don't receive any realtime event within 8s, enable polling fallback
      window.setTimeout(() => {
        if (!receivedEventRef.current) {
          console.debug('[useDeviceLogs] no realtime events received — starting polling fallback');
          startPollingFallback();
        }
      }, 8_000);
    } catch (err: any) {
      console.error('[useDeviceLogs] subscribe error:', err);
      if (isMountedRef.current) setError(err?.message ?? 'Subscription failed');
      // start fallback polling so UI still updates
      startPollingFallback();
    }
  }, [removeExistingChannel, startPollingFallback, stopPolling]);

  const markAsRead = useCallback(async (logId: string) => {
    try {
      const { data: userData, error: authErr } = await supabase.auth.getUser();
      if (authErr) throw authErr;
      const userId = userData?.user?.id;
      if (!userId) throw new Error('Not authenticated');

      const { error: updateErr } = await supabase
        .from('device_logs')
        .update({ locker_status: 'closed' })
        .eq('id', logId)
        .eq('user_id', userId);

      if (updateErr) {
        console.error('[useDeviceLogs] markAsRead update error:', updateErr);
        throw updateErr;
      }

      // optimistic local update — realtime will keep state accurate
      setOpenLogs((prev) => prev.filter((l) => l.id !== logId));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err: any) {
      console.error('[useDeviceLogs] markAsRead error:', err);
      if (isMountedRef.current) setError(err?.message ?? 'Failed to mark as read');
      throw err;
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      const { data: userData, error: authErr } = await supabase.auth.getUser();
      if (authErr) throw authErr;
      const userId = userData?.user?.id;
      if (!userId) throw new Error('Not authenticated');

      const ids = openLogs.map((l) => l.id);
      if (ids.length === 0) return;

      const { error: updateErr } = await supabase
        .from('device_logs')
        .update({ locker_status: 'closed' })
        .in('id', ids)
        .eq('user_id', userId);

      if (updateErr) {
        console.error('[useDeviceLogs] markAllAsRead error:', updateErr);
        throw updateErr;
      }

      setOpenLogs([]);
      setUnreadCount(0);
    } catch (err: any) {
      console.error('[useDeviceLogs] markAllAsRead error:', err);
      if (isMountedRef.current) setError(err?.message ?? 'Failed to mark all as read');
      throw err;
    }
  }, [openLogs]);

  // refetch intended for manual retry: show loader
  const refetch = useCallback(async () => {
    await fetchOpenLogs(true);
    // ensure subscription is active (no loader)
    await subscribeToLogs();
  }, [fetchOpenLogs, subscribeToLogs]);

  useEffect(() => {
    isMountedRef.current = true;

    (async () => {
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user?.id) {
          // initial load: show loader
          await fetchOpenLogs(true);
          await subscribeToLogs();
        } else {
          // listen for auth changes and subscribe once user becomes available
          const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
            const uid = session?.user?.id;
            if (uid) {
              // on sign-in: initial fetch (show loader) and subscribe
              await fetchOpenLogs(true);
              await subscribeToLogs();
            } else {
              await removeExistingChannel();
              clearState();
            }
          });
          authListenerRef.current = listener?.subscription ?? listener;
        }
      } catch (err) {
        console.error('[useDeviceLogs] init error:', err);
        // start fallback polling in worst case (background)
        startPollingFallback();
      }
    })();

    return () => {
      isMountedRef.current = false;
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current).catch(() => {});
        subscriptionRef.current = null;
      }
      stopPolling();
      try {
        if (authListenerRef.current?.unsubscribe) {
          authListenerRef.current.unsubscribe();
        } else {
          authListenerRef.current = null;
        }
      } catch {
        authListenerRef.current = null;
      }
    };
    // stable deps
  }, [fetchOpenLogs, subscribeToLogs, removeExistingChannel, clearState, startPollingFallback, stopPolling]);

  return {
    openLogs,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refetch,
  };
}