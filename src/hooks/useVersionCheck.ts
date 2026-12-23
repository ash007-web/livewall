import { useEffect, useRef } from 'react';
import type { VersionInfo } from '../types/schedule';

const VERSION_CHECK_INTERVAL_MS = 120_000;

function isVersionInfo(data: unknown): data is VersionInfo {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  return typeof obj.version === 'string' && typeof obj.buildTime === 'string';
}

/**
 * Polls /version.json periodically.
 * If a new version is detected after initial load, safely reloads the page
 * without causing refresh loops.
 */
export function useVersionCheck(): void {
  const initialVersionRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const checkVersion = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data: unknown = await res.json();
        if (!isVersionInfo(data) || cancelled) return;

        if (initialVersionRef.current === null) {
          initialVersionRef.current = data.version;
        } else if (initialVersionRef.current !== data.version) {
          window.location.reload();
        }
      } catch {
        // Ignore transient network errors
      }
    };

    void checkVersion();
    const id = window.setInterval(() => {
      void checkVersion();
    }, VERSION_CHECK_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);
}
