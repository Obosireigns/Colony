import { AppPage } from "@/components/app/shell/AppPage";
import { ButtonLink } from "@/components/ui/Button";

export default function AppNotFound() {
  return (
    <AppPage title="Page not found" subtitle="There is nothing at this address.">
      <ButtonLink href="/app/dashboard" className="self-start">
        Go to My Dashboard
      </ButtonLink>
    </AppPage>
  );
}
