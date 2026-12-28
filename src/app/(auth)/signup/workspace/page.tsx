import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { WorkspaceForm } from "@/components/auth/WorkspaceForm";

export const metadata: Metadata = { title: "Create your workspace | Colony" };

export default function CreateWorkspacePage() {
  return (
    <AuthCard
      title="Create your workspace"
      text="One place for your projects, your team and your clients."
      footer={{
        question: "Already have a workspace?",
        link: "Sign in",
        href: "/signin",
      }}
    >
      <WorkspaceForm />
    </AuthCard>
  );
}
