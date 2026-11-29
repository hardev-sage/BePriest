import type { ReactNode } from "react";
import type { PersonSummary } from "@/types/profile";
import { Avatar } from "./Avatar";

export function PersonRow({ person, action }: { person: PersonSummary; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-3">
        <Avatar name={person.displayName} url={person.avatarUrl} size={32} />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{person.displayName}</p>
          <p className="text-xs text-sumi/60">@{person.username}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
