import { WifiOff, Wifi, X } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { cn } from "@/lib/utils";
import { useState } from "react";

export const OfflineIndicator = () => {
  const { isOnline, wasOffline } = useOnlineStatus();
  const [dismissed, setDismissed] = useState(false);

  // Reset dismissed state when going offline again
  if (!isOnline && dismissed) {
    setDismissed(false);
  }

  // Show nothing if always been online or dismissed
  if ((isOnline && !wasOffline) || (isOnline && dismissed)) return null;

  return (
    <div
      className={cn(
        "fixed bottom-20 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:bottom-4 z-50",
        "flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium shadow-lg",
        "transition-all duration-300 min-h-[48px]",
        isOnline
          ? "bg-primary text-primary-foreground"
          : "bg-destructive text-destructive-foreground"
      )}
    >
      <div className="flex items-center gap-2">
        {isOnline ? (
          <>
            <Wifi className="h-5 w-5 shrink-0" />
            <span>Back online — data synced</span>
          </>
        ) : (
          <>
            <WifiOff className="h-5 w-5 shrink-0" />
            <span>You're offline — using cached data</span>
          </>
        )}
      </div>
      {isOnline && (
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded-full hover:bg-primary-foreground/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
