import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/useIsMobile";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  // Primary action; sticky at the bottom on mobile
  footer?: ReactNode;
  // Desktop max width in px (spec: 880 expense, 520 members, 480 settle, 440 new group)
  maxWidth?: number;
  // Unsaved changes: a click on the backdrop does not close the dialog
  dirty?: boolean;
};

function MobileView({ title, children, footer }: Pick<Props, "title" | "children" | "footer">) {
  return (
    <DialogContent
      showCloseButton={false}
      aria-describedby={undefined}
      className="top-0 left-0 h-dvh w-screen max-w-none translate-x-0 translate-y-0 grid-rows-[auto_1fr_auto] gap-0 rounded-none p-0 sm:max-w-none"
    >
      <header className="flex items-center gap-2 border-b border-line p-2">
        <DialogClose asChild>
          <Button variant="ghost" className="size-11" aria-label="Back">
            <ArrowLeft className="size-6" />
          </Button>
        </DialogClose>
        <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
      </header>
      <div className="overflow-y-auto p-4">{children}</div>
      {footer && <div className="border-t border-line bg-card p-4">{footer}</div>}
    </DialogContent>
  );
}

function CenteredDialog({
  title,
  children,
  footer,
  maxWidth,
  dirty,
}: Pick<Props, "title" | "children" | "footer" | "maxWidth" | "dirty">) {
  return (
    <DialogContent
      aria-describedby={undefined}
      style={{ maxWidth }}
      onInteractOutside={(event) => dirty && event.preventDefault()}
    >
      <DialogHeader>
        <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
      </DialogHeader>
      {children}
      {footer && <DialogFooter>{footer}</DialogFooter>}
    </DialogContent>
  );
}

export function ResponsiveDialog({ open, onClose, maxWidth = 480, dirty = false, ...content }: Props) {
  const isMobile = useIsMobile();

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      {isMobile ? (
        <MobileView {...content} />
      ) : (
        <CenteredDialog {...content} maxWidth={maxWidth} dirty={dirty} />
      )}
    </Dialog>
  );
}
