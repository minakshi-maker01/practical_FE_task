import { useEffect, useState } from "react";
import { getExtractionStatus } from "../api/mockApi";
import type { ExtractionStatus } from "../types";
import { getBackoffDelayMs } from "../utils/backoff";

interface UseExtractionStatusResult {
  readonly status: ExtractionStatus | null;
  readonly isPolling: boolean;
  readonly transientError: string | null;
}

export function useExtractionStatus(sourceId: string | null): UseExtractionStatusResult {
  const [status, setStatus] = useState<ExtractionStatus | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [transientError, setTransientError] = useState<string | null>(null);

  useEffect(() => {
    if (!sourceId) {
      setStatus(null);
      setIsPolling(false);
      return;
    }

    const activeSourceId = sourceId;
    let cancelled = false;
    let timeoutId: number | undefined;
    let failures = 0;

    async function poll(): Promise<void> {
      setIsPolling(true);
      try {
        const nextStatus = await getExtractionStatus(activeSourceId);
        if (cancelled) {
          return;
        }
        failures = 0;
        setStatus(nextStatus);
        setTransientError(null);
        timeoutId = window.setTimeout(poll, 3500);
      } catch (error) {
        if (cancelled) {
          return;
        }
        failures += 1;
        setTransientError(error instanceof Error ? error.message : "Unable to refresh status.");
        timeoutId = window.setTimeout(poll, getBackoffDelayMs(failures));
      }
    }

    void poll();

    return () => {
      cancelled = true;
      setIsPolling(false);
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [sourceId]);

  return { status, isPolling, transientError };
}
