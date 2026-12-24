"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
} from "lucide-react";
import {
  resetPasswordAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
} from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/types";

function DemoNotice({
  demoMode,
  missingVars = [],
}: {
  demoMode: boolean;
  missingVars?: string[];
}) {
  if (!demoMode) return null;
  return (
    <div
      role="status"
      className="rounded-xl border border-[#54E5FF]/25 bg-[#54E5FF]/[0.07] p-3.5 text-xs leading-relaxed text-[#CFF6FF] space-y-2"
    >
      <div className="flex items-start gap-2.5">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-[#54E5FF]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[#F5F7FF]">
            Supabase credentials required:
          </strong>{" "}
          Real authentication is disabled until your project keys are added to{" "}
          <code className="rounded bg-white/[0.1] px-1 py-0.5 font-mono">
            C:\veyra\.env.local
          </code>
          .
        </p>
      </div>
      {missingVars.length > 0 && (
        <ul className="ml-6 list-disc space-y-0.5 font-mono text-[11px] text-[#9FEFFF]">
          {missingVars.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FormAlert({
  state,
  bannerError,
}: {
  state: ActionResult | null;
  bannerError?: string | null;
}) {
  if (state?.success && state.message) {
    return (
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs leading-relaxed text-emerald-200"
      >
        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{state.message}</span>
      </div>
    );
  }
  const errorText = state?.error ?? bannerError;
  if (errorText) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200"
      >
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{errorText}</span>
      </div>
    );
  }
  return null;
}

function PasswordInput({
  id,
  name,
  autoComplete,
  placeholder,
  minLength,
}: {
  id: string;
  name: string;
  autoComplete: string;
  placeholder: string;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 pl-3.5 pr-11 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-[#A5AEC5] transition-colors hover:bg-white/[0.08] hover:text-[#F5F7FF] cursor-pointer"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export function LoginForm({
  demoMode,
  missingVars = [],
  nextPath = "/dashboard",
  bannerError = null,
}: {
  demoMode: boolean;
  missingVars?: string[];
  nextPath?: string;
  bannerError?: string | null;
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    signInAction,
    null
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <DemoNotice demoMode={demoMode} missingVars={missingVars} />
      <FormAlert state={state} bannerError={bannerError} />

      <div className="space-y-1.5">
        <label htmlFor="login-email" className="block text-xs font-medium text-[#CBD5E1]">
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
        />
        {state?.fieldErrors?.email && (
          <p className="text-xs text-rose-300">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="block text-xs font-medium text-[#CBD5E1]">
            Password
          </label>
          <Link
            href="/reset-password"
            className="text-xs text-[#54E5FF] hover:text-[#9FEFFF] transition-colors"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="login-password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
        />
        {state?.fieldErrors?.password && (
          <p className="text-xs text-rose-300">{state.fieldErrors.password[0]}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={pending || demoMode}
        className="w-full"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? "Logging In..." : "Log In"}
      </Button>

      <p className="text-center text-xs text-[#A5AEC5]">
        New to VEYRA?{" "}
        <Link href="/signup" className="font-semibold text-[#54E5FF] hover:underline">
          Create Account
        </Link>
      </p>
    </form>
  );
}

export function SignupForm({
  demoMode,
  missingVars = [],
}: {
  demoMode: boolean;
  missingVars?: string[];
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    signUpAction,
    null
  );

  return (
    <form action={action} className="space-y-4">
      <DemoNotice demoMode={demoMode} missingVars={missingVars} />
      <FormAlert state={state} />

      <div className="space-y-1.5">
        <label htmlFor="signup-name" className="block text-xs font-medium text-[#CBD5E1]">
          Full name
        </label>
        <input
          id="signup-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          placeholder="Alex Rivera"
          className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
        />
        {state?.fieldErrors?.fullName && (
          <p className="text-xs text-rose-300">{state.fieldErrors.fullName[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="signup-email" className="block text-xs font-medium text-[#CBD5E1]">
          Email address
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
        />
        {state?.fieldErrors?.email && (
          <p className="text-xs text-rose-300">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="signup-password" className="block text-xs font-medium text-[#CBD5E1]">
          Password
        </label>
        <PasswordInput
          id="signup-password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          minLength={8}
        />
        <p className="text-[11px] text-[#77839E]">
          Use at least 8 characters. A verification email will be sent if email
          confirmation is enabled in Supabase.
        </p>
        {state?.fieldErrors?.password && (
          <p className="text-xs text-rose-300">{state.fieldErrors.password[0]}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={pending || demoMode}
        className="w-full"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? "Creating Account..." : "Create Account"}
      </Button>

      <p className="text-center text-xs text-[#A5AEC5]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#54E5FF] hover:underline">
          Log In
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({
  demoMode,
  missingVars = [],
}: {
  demoMode: boolean;
  missingVars?: string[];
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    resetPasswordAction,
    null
  );

  return (
    <form action={action} className="space-y-4">
      <DemoNotice demoMode={demoMode} missingVars={missingVars} />
      <FormAlert state={state} />

      <div className="space-y-1.5">
        <label htmlFor="reset-email" className="block text-xs font-medium text-[#CBD5E1]">
          Email address
        </label>
        <input
          id="reset-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
        />
        {state?.fieldErrors?.email && (
          <p className="text-xs text-rose-300">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={pending || demoMode}
        className="w-full"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? "Sending Link..." : "Send Reset Link"}
      </Button>

      <p className="text-center text-xs text-[#A5AEC5]">
        Remember your password?{" "}
        <Link href="/login" className="font-semibold text-[#54E5FF] hover:underline">
          Return to Log In
        </Link>
      </p>
    </form>
  );
}

export function UpdatePasswordForm({
  demoMode,
  missingVars = [],
}: {
  demoMode: boolean;
  missingVars?: string[];
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    updatePasswordAction,
    null
  );

  return (
    <form action={action} className="space-y-4">
      <DemoNotice demoMode={demoMode} missingVars={missingVars} />
      <FormAlert state={state} />

      <div className="space-y-1.5">
        <label htmlFor="new-password" className="block text-xs font-medium text-[#CBD5E1]">
          New password
        </label>
        <PasswordInput
          id="new-password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          minLength={8}
        />
        {state?.fieldErrors?.password && (
          <p className="text-xs text-rose-300">{state.fieldErrors.password[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="confirm-password" className="block text-xs font-medium text-[#CBD5E1]">
          Confirm new password
        </label>
        <PasswordInput
          id="confirm-password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repeat your new password"
          minLength={8}
        />
        {state?.fieldErrors?.confirmPassword && (
          <p className="text-xs text-rose-300">{state.fieldErrors.confirmPassword[0]}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={pending || demoMode}
        className="w-full"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? "Updating..." : "Update Password"}
      </Button>

      {state?.success && (
        <p className="text-center text-xs">
          <Link href="/dashboard" className="font-semibold text-[#54E5FF] hover:underline">
            Go to Dashboard
          </Link>
        </p>
      )}
    </form>
  );
}
