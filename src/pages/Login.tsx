import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/zods/login";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

const Login = () => {
  const navigate = useNavigate();
  const login = useSnippetStore((s) => s.login);
  const authLoading = useSnippetStore((s) => s.authLoading);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fe: typeof errors = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as "email" | "password";
        if (!fe[k]) fe[k] = i.message;
      });
      setErrors(fe);
      return;
    }

    if (!isSupabaseConfigured()) {
      setErrors({
        form: "Supabase not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local — see README.",
      });
      return;
    }

    try {
      await login(parsed.data.email, parsed.data.password);
      navigate({ to: "/" });
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "Sign in failed",
      });
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-background text-foreground">
      {/* LEFT: form */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary/15 grid place-items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="h-4 w-4 text-primary"
              >
                <path d="m8 6-6 6 6 6M16 6l6 6-6 6" />
              </svg>
            </div>
            <span className="text-sm font-semibold tracking-tight">
              Snippets
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Access your developer knowledge base
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@dev.com"
                disabled={authLoading}
              />
              {errors.email && (
                <p className="text-[11px] text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={authLoading}
              />
              {errors.password && (
                <p className="text-[11px] text-destructive">
                  {errors.password}
                </p>
              )}
            </div>

            {errors.form && (
              <div className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2">
                {errors.form}
              </div>
            )}

            <Button type="submit" disabled={authLoading} className="w-full">
              {authLoading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="text-[11px] text-muted-foreground font-mono">
            Service layer only — wire your own Supabase project to enable auth.
          </p>
        </div>
      </div>

      {/* RIGHT: emerald gradient panel */}
      <div className="md:flex-1 relative overflow-hidden bg-[oklch(0.18_0.02_162)] hidden md:flex items-center justify-center p-10">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, oklch(0.55 0.2 162 / 0.6), transparent 50%), radial-gradient(circle at 80% 80%, oklch(0.45 0.18 180 / 0.5), transparent 50%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            color: "oklch(0.85 0.15 162 / 0.4)",
          }}
        />
        <div className="relative max-w-sm space-y-3 text-white">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            v1.0
          </div>
          <h2 className="text-3xl font-semibold leading-tight">
            Your personal developer knowledge system
          </h2>
          <p className="text-sm text-emerald-100/80">
            Capture, tag, and recall every snippet that matters. Built for speed
            — keyboard first, zero friction.
          </p>
          <div className="grid grid-cols-2 gap-2 pt-4 text-[11px] font-mono text-emerald-200/70">
            <div>⌘K · Search</div>
            <div>⌘N · New</div>
            <div>⌘F · Favorites</div>
            <div>⌘⏎ · Copy</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
