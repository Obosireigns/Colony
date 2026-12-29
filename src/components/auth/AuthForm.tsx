"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Input } from "@/components/ui/Input";
import {
  EMAIL_LENGTH,
  getAccount,
  PERSON_LENGTH,
  signIn,
  signInAsDefault,
  signUp,
} from "@/lib/account-store";
import { cn } from "@/lib/cn";
import { useAuthStage } from "./AuthStage";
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

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

type FieldName = "name" | "email" | "password";
type Errors = Partial<Record<FieldName, string>>;

/**
 * Makes an account, or signs in to one. Accounts live in this browser only. The
 * fields have no names, so nothing typed can ever be sent anywhere.
 */
export function AuthForm({ mode }: { mode: "signup" | "signin" }) {
  const isSignUp = mode === "signup";
  const router = useRouter();
  const { flip } = useAuthStage();
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  /** The form as a whole: a way to the other form, or a problem. */
  const [notice, setNotice] = useState<ReactNode>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const { isBusy, handleSubmit } = useSubmit(() => {
    setPassword("");
    setErrors({});
    setNotice(null);
  });

  /* Somebody who is signed in already only has to pick a workspace. */
  useEffect(() => {
    if (!isSignUp && getAccount()) router.replace("/signin/workspace");
  }, [isSignUp, router]);

  function clear(field: FieldName) {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice(null);
  }

  /** Shows what is wrong and goes to the first field that needs work. */
  function stop(found: Errors, more: ReactNode = null) {
    setErrors(found);
    setNotice(more);
    if (found.name) nameRef.current?.focus();
    else if (found.email) emailRef.current?.focus();
    else if (found.password) passwordRef.current?.focus();
    return null;
  }

  async function work() {
    /* Read here, so what was typed before the page was ready counts too. */
    const name = nameRef.current?.value.trim() ?? "";
    const email = emailRef.current?.value.trim() ?? "";
    const typed = passwordRef.current?.value ?? "";
    setPassword(typed);

    /* Nothing typed at all: a ready account to look around in. */
    if (!name && !email && !typed) {
      signInAsDefault();
      return "/signin/workspace";
    }

    const found: Errors = {};
    if (isSignUp && !name) found.name = "Tell us your name.";
    if (!email) found.email = "Type your email.";
    else if (!isEmail(email)) found.email = "That doesn’t look like an email yet.";
    if (!typed) found.password = isSignUp ? "Choose a password." : "Type your password.";
    else if (isSignUp && !passwordRules.every(({ test }) => test(typed))) {
      found.password = "Your password still needs what isn’t ticked below.";
    }
    if (Object.keys(found).length > 0) return stop(found);

    const other = (href: string, label: string) => (
      <Link
        href={href}
        onClick={flip}
        className="rounded-sm text-primary-400 underline transition-colors duration-200 ease-out hover:text-primary-300"
      >
        {label}
      </Link>
    );
    try {
      if (isSignUp) {
        return (await signUp(name, email, typed))
          ? "/signup/workspace"
          : stop(
              { email: "This email already has an account." },
              <>Is it yours? {other("/signin", "Sign in instead")}</>,
            );
      }
      const result = await signIn(email, typed);
      if (result === "no-account") {
        return stop(
          { email: "We can’t find an account with this email." },
          <>
            Accounts stay in the browser they were made in.{" "}
            {other("/signup", "Create an account")}
          </>,
        );
      }
      if (result === "wrong-password") {
        return stop({ password: "That password isn’t right. Try again." });
      }
      return getAccount()?.workspaces.length
        ? "/signin/workspace"
        : "/signup/workspace";
    } catch {
      return stop({}, "That didn’t work in this browser. Try another one.");
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event: FormEvent) => handleSubmit(event, work)}
      className="mt-4 flex flex-col gap-4"
    >
      {isSignUp && (
        <Input
          ref={nameRef}
          label="Your name"
          placeholder="Jane Smith"
          autoComplete="name"
          maxLength={PERSON_LENGTH}
          error={errors.name}
          onChange={() => clear("name")}
        />
      )}
      <Input
        ref={emailRef}
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        maxLength={EMAIL_LENGTH}
        error={errors.email}
        onChange={() => clear("email")}
      />
      <div>
        <PasswordInput
          ref={passwordRef}
          label="Password"
          placeholder={isSignUp ? "Create a strong password" : "Your password"}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          value={password}
          error={errors.password}
          onChange={(event) => {
            setPassword(event.target.value);
            clear("password");
          }}
        />
        {isSignUp && <PasswordRules password={password} />}
      </div>
      <p
        role="status"
        className="type-sm text-center text-balance text-text-secondary empty:hidden"
      >
        {notice}
      </p>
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
