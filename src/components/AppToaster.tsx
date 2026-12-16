import { Toaster } from "sonner";
import { useIsMobile } from "@/hooks/useIsMobile";

// Bottom-right on desktop, bottom-center on mobile (spec section 9)
export function AppToaster() {
  const isMobile = useIsMobile();
  return <Toaster position={isMobile ? "bottom-center" : "bottom-right"} />;
}
