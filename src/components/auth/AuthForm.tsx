"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { PasswordInput } from "./PasswordInput";
import { SubmitButton } from "./SubmitButton";
import { useSubmit } from "./use-submit";

const passwordRules = [
  { label: "8 characters", test: (value: string) => value.length >= 8 },
  { label: "Uppercase", test: (value: string) => /[A-Z]/.test(value) },
  { label: "Lowercase", test: (value: string) => /[a-z]/.test(value) },
  { label: "Number", test: (value: string) => /\d/.test(value) },
  { label: "Symbol", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

/**
 * A picture of signing up or in: any input continues. The fields have no
 * names, so nothing typed can ever be sent anywhere.
 */
export function AuthForm({ mode }: { mode: "signup" | "signin" }) {
  const isSignUp = mode === "signup";
  const [password, setPassword] = useState("");
  const { isBusy, handleSubmit } = useSubmit(
    isSignUp ? "/signup/workspace" : "/signin/workspace",
    () => setPassword(""),
  );

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-4 flex flex-col gap-4"
    >
      {isSignUp && (
        <Input label="Your name" placeholder="Jane Smith" autoComplete="off" />
      )}
      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="off"
      />
      <div>
        <PasswordInput
          label="Password"
          placeholder={isSignUp ? "Create a strong password" : "Your password"}
          autoComplete="off"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {isSignUp && <PasswordRules password={password} />}
      </div>
      <SubmitButton
        isBusy={isBusy}
        label={isSignUp ? "Create account" : "Sign in"}
        busyLabel={isSignUp ? "Creating your account" : "Signing you in"}
      />
    </form>
  );
}

function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {passwordRules.map(({ label, test }) => {
        const isMet = test(password);
        return (
          <li
            key={label}
            className={cn(
              "type-xs flex items-center gap-1.5 rounded-sm bg-surface-2 px-2 py-1 transition-colors duration-200 ease-out",
              isMet ? "text-success-400" : "text-text-secondary",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-2.5 rounded-full border",
                isMet
                  ? "border-success-400 bg-success-400"
                  : "border-text-secondary",
              )}
            />
            {label}
            {isMet && <span className="sr-only">, done</span>}
          </li>
        );
      })}
    </ul>
  );
}
