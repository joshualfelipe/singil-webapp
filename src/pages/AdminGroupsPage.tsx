import { useDeferredValue, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { loadErrorMessage } from "@/api/errors";
import { ErrorCard } from "@/components/ErrorCard";
import { Card, Row } from "@/components/group/Card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminGroups } from "@/hooks/useAdmin";
import { groupIdFromLink } from "@/lib/groupLink";
import { moneyIn } from "@/lib/money";

// Admin home: open a group from a pasted link, or pick one from the list of every group
export default function AdminGroupsPage() {
  const [search, setSearch] = useState("");
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState(false);
  const groups = useAdminGroups(useDeferredValue(search));
  const navigate = useNavigate();

  function openLink(event: FormEvent) {
    event.preventDefault();
    const id = groupIdFromLink(link);
    if (id) navigate(`/admin/groups/${id}`);
    else setLinkError(true);
  }

  return (
    <main className="mx-auto grid max-w-3xl gap-4 p-4 min-[900px]:p-8">
      <h1 className="text-xl font-semibold min-[900px]:text-[28px]">Admin</h1>
      <Card>
        <h2 className="text-[17px] font-semibold">Open a group by link</h2>
        <form onSubmit={openLink} className="mt-3 flex gap-2">
          <Input
            aria-label="Group link"
            placeholder="Paste a group link"
            value={link}
            onChange={(event) => {
              setLink(event.target.value);
              setLinkError(false);
            }}
            className="h-11"
          />
          <Button type="submit" className="h-11 px-4">
            Open
          </Button>
        </form>
        {linkError && <p role="alert" className="mt-2 text-sm text-destructive">That doesn’t look like a group link.</p>}
      </Card>
      <Card>
        <h2 className="text-[17px] font-semibold">All groups</h2>
        <Input aria-label="Search groups" placeholder="Search by name" value={search} onChange={(event) => setSearch(event.target.value)} className="mt-3 h-11" />
        {groups.isError && <ErrorCard onRetry={() => groups.refetch()} message={loadErrorMessage(groups.error)} />}
        {groups.data?.items.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No groups found.</p>}
        {groups.data?.items.map((group) => (
          <Link key={group.id} to={`/admin/groups/${group.id}`} className="block">
            <Row striped>
              <div className="min-w-0">
                <p className="truncate font-semibold">{group.name}</p>
                <p className="text-sm text-muted-foreground">
                  {group.member_count} {group.member_count === 1 ? "member" : "members"} · owner {group.owner_name}
                </p>
              </div>
              <span className="shrink-0 text-sm font-semibold">{moneyIn(group.currency)(group.total_spent_centavos)}</span>
            </Row>
          </Link>
        ))}
      </Card>
    </main>
  );
}
