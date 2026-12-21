import { type FormEvent, useState } from "react";
import { saveErrorMessage } from "@/api/errors";
import type { components } from "@/api/schema";
import { Avatar } from "@/components/group/Avatar";
import { InviteLinkSection } from "@/components/group/InviteLinkSection";
import { LeaveGroupDialog } from "@/components/group/LeaveGroupDialog";
import { RemoveMemberDialog } from "@/components/group/RemoveMemberDialog";
import { TransferOwnershipDialog } from "@/components/group/TransferOwnershipDialog";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAddMember } from "@/hooks/useAddMember";
import { useModalParam } from "@/hooks/useModalParam";
import { useMoney } from "@/hooks/useMoney";
import { useOnline } from "@/hooks/useOnline";
import { describePairwise } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];
type Member = Members[number];
type Props = { groupId: string; groupName: string; createdBy: string; members: Members; balances: Balances; meId: string };

const FORM_ID = "add-member-form";
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+$/;

type RowProps = { member: Member; balances: Balances; meId: string; canRemove: boolean; onRemove: (member: Member) => void };

function MemberRow({ member, balances, meId, canRemove, onRemove }: RowProps) {
  const online = useOnline();
  const isMe = member.user_id === meId;
  const balance = balances.find((b) => b.user_id === member.user_id);
  const described = describePairwise(balance?.balance_centavos ?? 0, useMoney());

  return (
    <li className="flex items-center justify-between gap-3 border-t border-line py-3">
      <span className="flex items-center gap-3">
        <Avatar name={member.name} />
        {isMe ? `${member.name} (you)` : member.name}
      </span>
      <span className="flex items-center gap-2">
        {!isMe && <span className={`text-sm font-semibold ${TONE_CLASS[described.tone]}`}>{described.label}</span>}
        {canRemove && !isMe && (
          <Button
            variant="ghost"
            className="h-11 min-w-11 px-3 text-danger"
            aria-label={`Remove ${member.name}`}
            disabled={!online}
            onClick={() => onRemove(member)}
          >
            Remove
          </Button>
        )}
      </span>
    </li>
  );
}

function OpenMembersDialog({ groupId, groupName, createdBy, members, balances, meId, onClose }: Props & { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [removing, setRemoving] = useState<Member | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [transferring, setTransferring] = useState(false);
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
        <Button type="submit" form={FORM_ID} loading={addMember.isPending} className="h-12 w-full" disabled={!canAdd}>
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
      {meId === createdBy && <InviteLinkSection groupId={groupId} />}
      <h3 className="mt-6 text-[15px] font-semibold">
        People in this group ({members.length})
      </h3>
      <ul>
        {members.map((member) => (
          <MemberRow
            key={member.user_id}
            member={member}
            balances={balances}
            meId={meId}
            canRemove={meId === createdBy}
            onRemove={setRemoving}
          />
        ))}
      </ul>
      {meId !== createdBy && (
        <Button variant="outline" className="mt-4 h-11 w-full text-danger" disabled={!online} onClick={() => setLeaving(true)}>
          Leave group
        </Button>
      )}
      {meId === createdBy && members.length > 1 && (
        <Button variant="outline" className="mt-4 h-11 w-full" disabled={!online} onClick={() => setTransferring(true)}>
          Transfer ownership
        </Button>
      )}
      {transferring && (
        <TransferOwnershipDialog
          groupId={groupId}
          groupName={groupName}
          candidates={members.filter((member) => member.user_id !== meId)}
          onClose={() => setTransferring(false)}
        />
      )}
      {leaving && <LeaveGroupDialog groupId={groupId} groupName={groupName} onClose={() => setLeaving(false)} />}
      {removing && (
        <RemoveMemberDialog
          groupId={groupId}
          groupName={groupName}
          member={removing}
          balanceWithMe={balances.find((b) => b.user_id === removing.user_id)?.balance_centavos ?? 0}
          onClose={() => setRemoving(null)}
        />
      )}
    </ResponsiveDialog>
  );
}

export function MembersDialog(props: Props) {
  const { modal, close } = useModalParam();

  // Mounted only while open, so the field starts empty every time
  return modal === "members" ? <OpenMembersDialog {...props} onClose={close} /> : null;
}
