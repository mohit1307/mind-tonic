import { useEffect, useRef, useState } from 'react';
import { supabase } from '../services/supabaseClient';

const MONITORED_TABLES = [
  'profiles',
  'user_roles',
  'tasks',
  'schedules',
  'habits',
  'habit_logs',
  'study_sessions',
  'activity_logs',
  'feature_events',
  'system_settings',
];

/**
 * Subscribe cleanly to Supabase Realtime PostgreSQL change streams for authorized admins.
 * Handles deduplication, throttled refreshes, unmount cleanup, and fallback polling on channel error.
 */
export function useAdminRealtime(enabled, onChangeCallback) {
  const [status, setStatus] = useState('connecting'); // connecting | connected | error | disconnected
  const [lastEventAt, setLastEventAt] = useState(null);
  const callbackRef = useRef(onChangeCallback);
  const debounceTimerRef = useRef(null);

  useEffect(() => {
    callbackRef.current = onChangeCallback;
  }, [onChangeCallback]);

  useEffect(() => {
    if (!enabled) {
      setStatus('disconnected');
      return undefined;
    }

    setStatus('connecting');

    const channelName = 'mind-tonic-admin-realtime';
    // Remove any existing duplicate channel instance before subscribing
    const existing = supabase.getChannels().find((c) => c.topic === `realtime:${channelName}`);
    if (existing) {
      supabase.removeChannel(existing);
    }

    const triggerRefresh = () => {
      setLastEventAt(new Date().toISOString());
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        if (callbackRef.current) {
          callbackRef.current();
        }
      }, 500);
    };

    const channel = supabase.channel(channelName);

    MONITORED_TABLES.forEach((table) => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        triggerRefresh
      );
    });

    channel.subscribe((subStatus) => {
      if (subStatus === 'SUBSCRIBED') {
        setStatus('connected');
      } else if (subStatus === 'CHANNEL_ERROR' || subStatus === 'TIMED_OUT') {
        setStatus('error');
      } else if (subStatus === 'CLOSED') {
        setStatus('disconnected');
      }
    });

    // Reasonable fallback refresh every 30s if Realtime socket is degraded
    const fallbackInterval = setInterval(() => {
      if (callbackRef.current) {
        callbackRef.current();
      }
    }, 30000);

    return () => {
      clearInterval(fallbackInterval);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      supabase.removeChannel(channel);
    };
  }, [enabled]);

  return { realtimeStatus: status, lastEventAt };
}

export default useAdminRealtime;
