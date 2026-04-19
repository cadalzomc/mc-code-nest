import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { Navigate } from "@tanstack/react-router";

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useSnippetStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" />;
  return <>{children}</>;
};
