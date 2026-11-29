"use client";

import { useCallback, useState } from "react";
import { errorMessage } from "@/lib/errors";

/** Runs one mutation at a time, tracking which key is busy and the last error. */
export function useAction(onSuccess?: () => void) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (key: string, fn: () => Promise<unknown>) => {
      setBusyKey(key);
      setError(null);
      try {
        await fn();
        onSuccess?.();
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setBusyKey(null);
      }
    },
    [onSuccess],
  );

  return { busyKey, error, run };
}
