import { type Control, type UseFormRegister, useWatch } from "react-hook-form";
import type { components } from "@/api/schema";
import { Avatar } from "@/components/group/Avatar";
import type { ExpenseFormValues } from "@/components/expense/expenseSchema";
import { parsePesoToCentavos, splitStatus } from "@/lib/split";

type Member = components["schemas"]["MemberResponse"];

type Props = {
  members: Member[];
  control: Control<ExpenseFormValues>;
  register: UseFormRegister<ExpenseFormValues>;
};

export function SplitRows({ members, control, register }: Props) {
  const [type, amount, rows] = useWatch({ control, name: ["split_type", "amount", "rows"] });
  const status = splitStatus(type, parsePesoToCentavos(amount) ?? 0, rows);

  return (
    <div>
      <ul>
        {members.map((member, index) => (
          <li key={member.user_id} className="flex min-h-11 items-center gap-3 border-t border-line py-1">
            <label className="flex flex-1 items-center gap-3">
              <input
                type="checkbox"
                className="size-5 accent-accent"
                aria-label={member.name}
                {...register(`rows.${index}.included`)}
              />
              <Avatar name={member.name} />
              <span>{member.name}</span>
            </label>
          </li>
        ))}
      </ul>
      <p role="status" className={`mt-3 text-sm font-semibold ${status.valid ? "text-accent" : "text-danger"}`}>
        {status.message}
      </p>
    </div>
  );
}
