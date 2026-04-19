import { ProtectedRoute } from "@/components/shared/auth/protected-route";
import Index from "@/pages/Index";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: () => (
    <ProtectedRoute>
      <Index />
    </ProtectedRoute>
  ),
});
