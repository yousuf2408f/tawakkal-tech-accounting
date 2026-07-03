"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Smartphone, Eye, EyeOff, Lock, Mail, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BRAND } from "@/lib/constants";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  Configuration:
    "Server auth is not configured for production. Set AUTH_SECRET and a cloud DATABASE_URL in Netlify environment variables, then redeploy.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The sign-in link is no longer valid.",
  Default: "Sign-in failed. Please try again.",
};

function resolveAuthErrorMessage(error?: string, code?: string): string | null {
  if (!error) return null;
  if (code === "database_unavailable") {
    return "Database is offline or misconfigured. Check DATABASE_URL in Netlify and visit /api/health/auth for details.";
  }
  return AUTH_ERROR_MESSAGES[error] ?? AUTH_ERROR_MESSAGES.Default;
}

interface LoginFormProps {
  authError?: string;
  authErrorCode?: string;
}

export function LoginForm({ authError, authErrorCode }: LoginFormProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    () => resolveAuthErrorMessage(authError, authErrorCode) ?? ""
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    });

    if (!result || result.error) {
      if (result?.code === "database_unavailable") {
        setError(
          "Database is offline. Start it with: npx prisma dev — then refresh and try again."
        );
      } else {
        setError("Invalid username or password.");
      }
      setLoading(false);
      return;
    }

    router.replace("/dashboard");
    router.refresh();
  };

  return (
    <div className="flex min-h-[100dvh] overflow-x-hidden">
      <div className="relative hidden min-w-0 flex-1 items-center justify-center overflow-hidden bg-zinc-950 lap:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 via-transparent to-emerald-500/10" />
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl desk:h-96 desk:w-96" />
        <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl desk:h-96 desk:w-96" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-md p-8 text-white desk:p-12"
        >
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-2xl shadow-emerald-500/30 desk:mb-8 desk:h-14 desk:w-14">
            <Smartphone className="h-6 w-6 desk:h-7 desk:w-7" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight desk:text-4xl">{BRAND.name}</h1>
          <p className="mt-2 text-base text-zinc-400 desk:text-lg">{BRAND.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-zinc-500 desk:mt-6 desk:text-base">
            Premium accounting and inventory management for your mobile phone business.
          </p>
        </motion.div>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center p-4 tab:p-6 desk:p-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md"
        >
          <div className="mb-6 lap:hidden">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25">
              <Smartphone className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tab:text-2xl">{BRAND.name}</h1>
            <p className="text-xs text-zinc-500 tab:text-sm">{BRAND.tagline}</p>
          </div>

          <h2 className="text-xl font-bold tracking-tight tab:text-2xl">Welcome back</h2>
          <p className="mt-1 text-xs text-zinc-500 tab:text-sm">Sign in to continue</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4 tab:mt-8">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Email / Username</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  type="text"
                  placeholder="admintawakkaltech@gmail.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:text-zinc-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
