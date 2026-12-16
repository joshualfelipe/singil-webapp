import { useState } from "react";
import { initials } from "@/lib/history";

type Props = { name: string; avatarUrl: string | null; small?: boolean };

// The Google photo, or the initials when there is none or it fails to load
export function ProfileAvatar({ name, avatarUrl, small = false }: Props) {
  const [failed, setFailed] = useState(false);
  const size = small ? "size-9 text-sm" : "size-24 text-3xl";

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${size} rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex ${size} items-center justify-center rounded-full bg-secondary font-semibold text-accent`}
    >
      {initials(name)}
    </span>
  );
}
