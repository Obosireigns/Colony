import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { WorkspacePicker } from "@/components/auth/WorkspacePicker";
import { myWorkspaces } from "@/data/dashboard";

export const metadata: Metadata = { title: "Pick a workspace | Colony" };

export default function PickWorkspacePage() {
  return (
    <AuthCard
      title="Pick a workspace"
      text={`You belong to ${myWorkspaces.length} workspaces.`}
      footer={{ link: "Create new workspace", href: "/signup/workspace", isNew: true }}
    >
      <WorkspacePicker />
    </AuthCard>
  );
}
