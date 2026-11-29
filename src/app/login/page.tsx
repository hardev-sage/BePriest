"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Brand } from "@/components/Brand";
import { SITE } from "@/config/site";
import { errorMessage } from "@/lib/errors";
import { isMockMode } from "@/lib/supabase";
import { useAuth } from "@/providers/AuthProvider";

export default function LoginPage() {
  const { user, loading, signInWithEmail, signInDemo } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/feed");
  }, [loading, user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("sending");
    try {
      await signInWithEmail(email.trim());
      setStatus("sent");
    } catch (err) {
      setError(errorMessage(err));
      setStatus("idle");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <Brand light={false} />
        <p className="mt-6 text-sumi/70">{SITE.tagline}</p>
        <div className="panel mt-8">
          {isMockMode ? (
            <div className="space-y-3">
              <p className="text-sm text-sumi/70">
                Supabase is not configured, so the app is running on mock data.
              </p>
              <button type="button" className="btn btn-primary w-full" onClick={signInDemo}>
                Enter as demo user
              </button>
            </div>
          ) : status === "sent" ? (
            <p role="status">A sign-in link is on its way to {email}. Open it on this device.</p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="label">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {error && <p role="alert" className="text-sm text-vermillion">{error}</p>}
              <button type="submit" className="btn btn-primary w-full" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send sign-in link"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
