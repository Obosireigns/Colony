import type { Metadata } from "next";
import { WorkspacePicker } from "@/components/auth/WorkspacePicker";

export const metadata: Metadata = { title: "Pick a workspace | Colony" };

export default function PickWorkspacePage() {
  return <WorkspacePicker />;
}
