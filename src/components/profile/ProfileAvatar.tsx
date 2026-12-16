import { useState } from "react";
import { initials } from "@/lib/history";

type Props = { name: string; avatarUrl: string | null };

// The Google photo, or the initials when there is none or it fails to load
export function ProfileAvatar({ name, avatarUrl }: Props) {
  const [failed, setFailed] = useState(false);

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="size-24 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-24 items-center justify-center rounded-full bg-secondary text-3xl font-semibold text-accent"
    >
      {initials(name)}
    </span>
  );
}
