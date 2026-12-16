import { ArrowLeft } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { loadErrorMessage, saveErrorMessage } from "@/api/errors";
import { ErrorCard } from "@/components/ErrorCard";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMe } from "@/hooks/useMe";
import { useOnline } from "@/hooks/useOnline";
import { useUpdateProfile } from "@/hooks/useUpdateProfile";

const MAX_NAME_LENGTH = 60;

type FormProps = { name: string; email: string; avatarUrl: string | null };

function ProfileForm({ name: savedName, email, avatarUrl }: FormProps) {
  const [name, setName] = useState(savedName);
  const updateProfile = useUpdateProfile();
  const online = useOnline();
  const trimmed = name.trim();
  const canSave = trimmed !== "" && trimmed !== savedName && !updateProfile.isPending && online;

  function submit(event: FormEvent) {
    event.preventDefault();
    updateProfile.mutate(trimmed, {
      onSuccess: ({ item }) => {
        setName(item.name);
        toast.success("Profile updated");
      },
    });
  }

  return (
    <form onSubmit={submit} className="rounded-card border border-line bg-card p-5">
      <div className="mb-6 flex justify-center">
        <ProfileAvatar name={savedName} avatarUrl={avatarUrl} />
      </div>
      <label htmlFor="profile-name" className="mb-1 block text-[13px] font-semibold">
        Display name
      </label>
      <Input
        id="profile-name"
        value={name}
        maxLength={MAX_NAME_LENGTH}
        onChange={(event) => setName(event.target.value)}
        className="h-12 text-base"
      />
      {updateProfile.error && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {saveErrorMessage(updateProfile.error)}
        </p>
      )}
      <label htmlFor="profile-email" className="mt-4 mb-1 block text-[13px] font-semibold">
        Email
      </label>
      <Input id="profile-email" value={email} readOnly disabled className="h-12 text-base" />
      <p className="mt-1 text-sm text-muted-foreground">Your email comes from your Google account.</p>
      <Button type="submit" className="mt-6 h-12 w-full" disabled={!canSave} loading={updateProfile.isPending}>
        Save changes
      </Button>
    </form>
  );
}

export default function ProfilePage() {
  const me = useMe();

  return (
    <main className="mx-auto max-w-md p-4">
      <header className="mb-4 flex items-center gap-2">
        <Button asChild variant="ghost" className="size-11 shrink-0" aria-label="Back to groups">
          <Link to="/groups">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Profile</h1>
      </header>
      {me.isError && <ErrorCard onRetry={() => me.refetch()} message={loadErrorMessage(me.error)} />}
      {me.data && <ProfileForm name={me.data.name} email={me.data.email} avatarUrl={me.data.avatar_url} />}
    </main>
  );
}
