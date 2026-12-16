import { toast } from "sonner";
import { saveErrorMessage } from "@/api/errors";

// Error toasts stay until dismissed and always offer a way out: Retry, or Reload (spec 9)
export function toastError(error: unknown, retry?: () => void) {
  const action = retry
    ? { label: "Retry", onClick: retry }
    : { label: "Reload", onClick: () => window.location.reload() };
  toast.error(saveErrorMessage(error), { duration: Infinity, action });
}
