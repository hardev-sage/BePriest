import type { Profile } from "@/types/profile";
import { Avatar } from "./Avatar";

export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <section className="panel flex gap-4">
      <Avatar name={profile.displayName} url={profile.avatarUrl} size={64} />
      <div>
        <h2 className="text-xl font-semibold">{profile.displayName}</h2>
        <p className="text-sm text-sumi/60">@{profile.username}</p>
        {profile.bio && <p className="mt-2 text-sm">{profile.bio}</p>}
        {profile.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {profile.tags.map((t) => <li key={t.id} className="chip">{t.name}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
