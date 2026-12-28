import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Sign in | Colony" };

export default function SignInPage() {
  return (
    <AuthCard
      title="Welcome back"
      text="Sign in to your Colony account."
      footer={{
        question: "New to Colony?",
        link: "Create your workspace",
        href: "/signup",
      }}
    >
      <AuthForm mode="signin" />
    </AuthCard>
  );
}
