import { Link, useParams } from "react-router";
import GroupPage from "@/pages/GroupPage";
import { ViewAsProvider } from "@/components/admin/ViewAsProvider";

// The group exactly as one member sees it, with an admin banner on top
export default function AdminViewAsPage({ tab }: { tab: "expenses" | "activity" | "settled" }) {
  const { groupId = "", memberId = "" } = useParams();

  return (
    <ViewAsProvider memberId={memberId}>
      <div className="flex items-center justify-between gap-3 bg-secondary px-4 py-2 text-sm">
        <span className="font-semibold text-accent">Admin: viewing as a member</span>
        <Link to={`/admin/groups/${groupId}`} className="font-semibold underline">
          Back to ledger
        </Link>
      </div>
      <GroupPage tab={tab} />
    </ViewAsProvider>
  );
}
