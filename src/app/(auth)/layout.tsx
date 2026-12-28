import { AuthStage } from "@/components/auth/AuthStage";

/** The ring and the glass stay in place while the forms on them change. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <AuthStage>{children}</AuthStage>;
}
