import { Toaster } from "sonner";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useTheme } from "@/hooks/useTheme";

// Bottom-right on desktop, bottom-center on mobile (spec section 9)
export function AppToaster() {
  const isMobile = useIsMobile();
  const { theme } = useTheme();
  return <Toaster position={isMobile ? "bottom-center" : "bottom-right"} theme={theme} />;
}
