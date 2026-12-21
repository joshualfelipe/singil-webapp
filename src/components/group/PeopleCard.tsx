import type { components } from "@/api/schema";
import { Avatar } from "@/components/group/Avatar";
import { Card, Row } from "@/components/group/Card";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/hooks/useMoney";
import { describePairwise } from "@/lib/money";
import { TONE_CLASS } from "@/lib/tone";

type Members = components["schemas"]["MemberResponse"][];
type Balances = components["schemas"]["PairwiseBalance"][];

type Props = { members: Members; balances: Balances; onAddPeople: () => void };

export function PeopleCard({ members, balances, onAddPeople }: Props) {
  const money = useMoney();
  const rows = balances.flatMap((balance) => {
    const member = members.find((m) => m.user_id === balance.user_id);
    return member ? [{ member, balance: describePairwise(balance.balance_centavos, money) }] : [];
  });

  return (
    <Card>
      <h2 className="text-[17px] font-semibold">With each person</h2>
      <p className="text-sm text-muted-foreground">Running balance, updated with every expense and payment</p>
      {rows.length === 0 && (
        <p className="mt-3 text-sm text-muted-foreground">No one else is in this group yet.</p>
      )}
      <Button variant="outline" className="mt-3 h-11 px-4 min-[900px]:hidden" onClick={onAddPeople}>
        Add people
      </Button>
      {rows.map(({ member, balance }) => (
        <Row key={member.user_id}>
          <span className="flex items-center gap-3">
            <Avatar name={member.name} />
            {member.name}
          </span>
          <span className={`text-sm font-semibold ${TONE_CLASS[balance.tone]}`}>{balance.label}</span>
        </Row>
      ))}
    </Card>
  );
}
