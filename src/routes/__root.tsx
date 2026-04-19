import { initAppSession } from "@/lib/utils/init-app-session";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import "../styles.css";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void initAppSession().finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="h-screen w-full grid place-items-center bg-background text-muted-foreground text-xs font-mono">
        loading…
      </div>
    );
  }

  return <Outlet />;
}
