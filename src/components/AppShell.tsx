"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { Brand } from "./Brand";
import { Navigation } from "./Navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const { signOut } = useAuth();
  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between bg-indigo-deep px-6 py-8 md:flex">
        <div className="space-y-12">
          <Brand />
          <Navigation orientation="rail" />
        </div>
        <button type="button" onClick={() => void signOut()} className="text-left text-sm text-paper/50 hover:text-paper">
          Sign out
        </button>
      </aside>
      <div className="flex-1">
        <div aria-hidden="true" className="waves h-5 border-b border-gold/30 bg-paper-dark/40" />
        <main className="mx-auto max-w-3xl px-5 pt-8 pb-28 md:pt-12 md:pb-16">{children}</main>
      </div>
      <Navigation orientation="bar" />
    </div>
  );
}
