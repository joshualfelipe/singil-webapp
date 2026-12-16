import type { ReactNode } from "react";

type Props = { label: string; htmlFor: string; error?: string; children: ReactNode };

// Label above the field (13px, 600), error text under it in the danger color
export function Field({ label, htmlFor, error, children }: Props) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-[13px] font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export const FIELD_CLASS = "h-12 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-danger";

// A native select with its arrow inset from the right edge (.select-chevron is in index.css)
export const SELECT_CLASS = `${FIELD_CLASS} select-chevron`;
