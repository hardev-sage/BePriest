"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";

const STORAGE_KEY = "sumi.feed-session";
const TICK_SECONDS = 5;

interface StoredSession {
  day: string;
  seconds: number;
  nextReminderAt: number;
}

const todayKey = () => new Date().toLocaleDateString("en-CA");
const fresh = (): StoredSession => ({
  day: todayKey(),
  seconds: 0,
  nextReminderAt: SITE.breakReminderMinutes * 60,
});

function read(): StoredSession {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as StoredSession) : null;
    return parsed && parsed.day === todayKey() ? parsed : fresh();
  } catch {
    return fresh();
  }
}

function write(session: StoredSession) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable: tracking is best-effort */
  }
}

/**
 * Counts visible-tab time on feed screens, per day. Stored in localStorage for now;
 * the backend can persist feed sessions later.
 */
export function useFeedSession() {
  const session = useRef<StoredSession>(fresh());
  const [seconds, setSeconds] = useState(0);
  const [reminderDue, setReminderDue] = useState(false);

  useEffect(() => {
    session.current = read();
    setSeconds(session.current.seconds);
    setReminderDue(session.current.seconds >= session.current.nextReminderAt);

    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      session.current.seconds += TICK_SECONDS;
      write(session.current);
      setSeconds(session.current.seconds);
      setReminderDue(session.current.seconds >= session.current.nextReminderAt);
    }, TICK_SECONDS * 1000);
    return () => window.clearInterval(id);
  }, []);

  /** Gentle: hides the reminder and asks again after the snooze period. */
  const dismiss = useCallback(() => {
    session.current.nextReminderAt = session.current.seconds + SITE.breakSnoozeMinutes * 60;
    write(session.current);
    setReminderDue(false);
  }, []);

  return { seconds, reminderDue, dismiss };
}
