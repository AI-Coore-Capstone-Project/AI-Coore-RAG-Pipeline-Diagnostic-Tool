"use client";
/**
 * Provides a React hook for loading API data, refreshing results,
 * and optionally polling while a condition remains true.
 *
 * @module
 */
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

/**
 * Configures polling for API requests.
 *
 * @typeParam T - Expected API response type.
 */
type PollOptions<T> = {
  /** Delay between polling attempts in milliseconds; zero disables polling. */
  pollIntervalMs?: number;

  /** Returns true when polling should continue after a successful response. */
  pollWhile?: (data: T) => boolean;
};
/**
 * Loads API data and tracks its loading and error states.
 *
 * Cancels pending requests and clears polling timers when the
 * dependencies change or the component unmounts. Failed requests
 * retain previous data for the same path and may retry when
 * polling is enabled.
 *
 * @typeParam T - Expected API response type.
 * @param path - API path to request, or null to disable requests.
 * @param options - Optional polling settings.
 * @param options.pollIntervalMs - Delay between polling attempts.
 * @param options.pollWhile - Determines whether successful responses
 * should trigger another polling attempt.
 * @returns An object containing data, an error message, a loading
 * indicator, and a refresh function that starts a new request.
 */
export function useApi<T>(path: string | null, { pollIntervalMs = 0, pollWhile }: PollOptions<T> = {}) {
  const [result, setResult] = useState<{ path: string; version: number; data?: T; error?: string }>();
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((value) => value + 1), []);

  useEffect(() => {
    if (path === null) return;
    const requestPath = path;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      let again = true;
      try {
        const data = await api<T>(requestPath, controller.signal);
        if (controller.signal.aborted) return;
        setResult({ path: requestPath, version, data });
        again = pollWhile ? pollWhile(data) : false;
      } catch (error) {
        if (controller.signal.aborted) return;
        setResult((previous) => ({
          path: requestPath, version,
          data: previous?.path === requestPath ? previous.data : undefined,
          error: error instanceof Error ? error.message : "Request failed.",
        }));
      }
      if (!controller.signal.aborted && pollIntervalMs > 0 && again) {
        timer = setTimeout(load, pollIntervalMs);
      }
    }

    void load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [path, version, pollIntervalMs, pollWhile]);

  const current = result?.path === path && result.version === version ? result : undefined;
  return { data: current?.data, error: current?.error, loading: path !== null && !current, refresh };
}
