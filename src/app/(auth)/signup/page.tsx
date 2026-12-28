import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Start a workspace | Colony" };

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create your account"
      text="Next, you’ll name your workspace."
      footer={{
        question: "Already have an account?",
        link: "Sign in",
        href: "/signin",
      }}
    >
      <AuthForm mode="signup" />
    </AuthCard>
  );
}
