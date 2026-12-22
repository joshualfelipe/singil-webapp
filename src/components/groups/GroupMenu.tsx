import { Eye, EyeOff, MoreHorizontal, Trash2 } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useState } from "react";
import { toast } from "sonner";
import type { components } from "@/api/schema";
import { DeleteGroupDialog } from "@/components/group/DeleteGroupDialog";
import { useSession } from "@/hooks/useSession";
import { toastError } from "@/lib/notify";
import { useHideGroup } from "@/hooks/useHideGroup";

const ITEM_CLASS =
  "flex min-h-11 cursor-default items-center gap-3 rounded-lg px-3 text-sm outline-none select-none data-[highlighted]:bg-muted";

type Group = components["schemas"]["GroupSummary"];

// The "..." on a group card or sidebar entry: hide or unhide it for me, or delete it (creator only)
export function GroupMenu({ group }: { group: Group }) {
  const { session } = useSession();
  const [deleting, setDeleting] = useState(false);
  const hide = useHideGroup(group.id);
  const { hidden } = group;
  const canDelete = group.created_by === session?.user.id;

  function setHidden(next: boolean) {
    hide.mutate(next, {
      onSuccess: () =>
        next
          ? toast("Group hidden", { description: "Find it under Hidden groups.", action: { label: "Undo", onClick: () => setHidden(false) } })
          : toast.success("Group shown again"),
      onError: (error) => toastError(error, () => setHidden(next)),
    });
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Group options"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <MoreHorizontal className="size-5" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} className="z-50 w-48 rounded-card border border-line bg-card p-2 shadow-lg">
          <DropdownMenu.Item className={ITEM_CLASS} onSelect={() => setHidden(!hidden)}>
            {hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            {hidden ? "Unhide group" : "Hide group"}
          </DropdownMenu.Item>
          {canDelete && (
            <DropdownMenu.Item className={`${ITEM_CLASS} text-danger`} onSelect={() => setDeleting(true)}>
              <Trash2 className="size-4" />
              Delete group
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
      {deleting && <DeleteGroupDialog groupId={group.id} groupName={group.name} onClose={() => setDeleting(false)} />}
    </DropdownMenu.Root>
  );
}
