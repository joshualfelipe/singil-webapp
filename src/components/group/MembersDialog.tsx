import { type FormEvent, useState } from "react";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { Avatar } from "@/components/group/Avatar";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAddMember } from "@/hooks/useAddMember";
import { useModalParam } from "@/hooks/useModalParam";
import { useOnline } from "@/hooks/useOnline";
import { describePairwise } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];
type Props = { groupId: string; members: Members; balances: Balances; meId: string };

const FORM_ID = "add-member-form";
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+$/;

function MemberRow({ member, balances, meId }: { member: Members[number]; balances: Balances; meId: string }) {
  const isMe = member.user_id === meId;
  const balance = balances.find((b) => b.user_id === member.user_id);
  const described = describePairwise(balance?.balance_centavos ?? 0);

  return (
    <li className="flex items-center justify-between gap-3 border-t border-line py-3">
      <span className="flex items-center gap-3">
        <Avatar name={member.name} />
        {isMe ? `${member.name} (you)` : member.name}
      </span>
      {!isMe && <span className={`text-sm font-semibold ${TONE_CLASS[described.tone]}`}>{described.label}</span>}
    </li>
  );
}

function OpenMembersDialog({ groupId, members, balances, meId, onClose }: Props & { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const addMember = useAddMember(groupId);
  const online = useOnline();
  const trimmed = email.trim();
  const canAdd = EMAIL_PATTERN.test(trimmed) && !addMember.isPending && online;

  function submit(event: FormEvent) {
    event.preventDefault();
    addMember.mutate(trimmed, { onSuccess: () => setEmail("") });
  }

  return (
    <ResponsiveDialog
      open
      onClose={onClose}
      title="Members"
      maxWidth={520}
      dirty={trimmed !== ""}
      footer={
        <Button type="submit" form={FORM_ID} className="h-12 w-full" disabled={!canAdd}>
          Add person
        </Button>
      }
    >
      <form id={FORM_ID} onSubmit={submit}>
        <label htmlFor="member-email" className="mb-1 block text-[13px] font-semibold">
          Add by email
        </label>
        <Input
          id="member-email"
          type="email"
          inputMode="email"
          autoComplete="off"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          className="h-12 text-base"
          autoFocus
        />
        <p className="mt-1 text-sm text-muted-foreground">They need to have signed in to Singil with Google once.</p>
        {addMember.error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {saveErrorMessage(addMember.error)}
          </p>
        )}
        {addMember.isSuccess && !addMember.error && (
          <p role="status" className="mt-2 text-sm text-accent">
            {addMember.data.item.message}
          </p>
        )}
      </form>
      <h3 className="mt-6 text-[15px] font-semibold">
        People in this group ({members.length})
      </h3>
      <ul>
        {members.map((member) => (
          <MemberRow key={member.user_id} member={member} balances={balances} meId={meId} />
        ))}
      </ul>
    </ResponsiveDialog>
  );
}

export function MembersDialog(props: Props) {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the field starts empty every time
  return modal === "members" ? <OpenMembersDialog {...props} onClose={close} /> : null;
}
