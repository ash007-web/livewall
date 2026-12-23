import { useCallback, useEffect, useState } from 'react';
import type { OfficialSchedule } from '../types/schedule';
import { FALLBACK_SCHEDULE } from '../data/fallbackSchedule';
import { isValidOfficialSchedule } from '../lib/scheduleEngine';

const STORAGE_KEY = 'livewall_last_known_good_schedule';
const SYNC_INTERVAL_MS = 60_000;

function loadCachedSchedule(): OfficialSchedule {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidOfficialSchedule(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return FALLBACK_SCHEDULE;
}

export interface UseScheduleResult {
  schedule: OfficialSchedule;
  isOnline: boolean;
  lastSyncedAt: Date | null;
}

/**
 * Fetches /schedule.json on mount and every 60 seconds.
 * Validates runtime JSON, caches last-known-good in localStorage,
 * and falls back to bundled schedule on network/validation failure.
 */
export function useSchedule(): UseScheduleResult {
  const [schedule, setSchedule] = useState<OfficialSchedule>(() =>
    loadCachedSchedule()
  );
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const fetchSchedule = useCallback(async () => {
    try {
      const response = await fetch(`/schedule.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data: unknown = await response.json();
      if (!isValidOfficialSchedule(data)) {
        throw new Error('Invalid schedule schema');
      }
      setSchedule(data);
      setIsOnline(true);
      setLastSyncedAt(new Date());
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      setIsOnline(false);
    }
  }, []);

  useEffect(() => {
    void fetchSchedule();
    const id = window.setInterval(() => {
      void fetchSchedule();
    }, SYNC_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [fetchSchedule]);

  return { schedule, isOnline, lastSyncedAt };
}
