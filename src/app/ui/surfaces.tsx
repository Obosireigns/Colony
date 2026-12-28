import { Avatar, AvatarChip } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PreviewSection } from "./preview-section";
import { ToggleDemo } from "./toggle-demo";

export function Surfaces() {
  return (
    <>
      <PreviewSection
        title="Card"
        note="Small for tasks and numbers, large for panels that hold a form or a list."
      >
        <div className="grid items-start gap-6 sm:grid-cols-2">
          <Card className="flex flex-col gap-6">
            <div className="flex items-start justify-between gap-4">
              <h3 className="type-base">Deep target audience research</h3>
              <Badge tone="danger">High</Badge>
            </div>
            <p className="type-sm text-text-secondary">
              Define the demographics, pain points and online behaviour of the
              ideal customer.
            </p>
          </Card>
          <Card size="lg" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="type-lg">Starter</h3>
              <p className="type-sm text-text-secondary">
                For small teams running projects and client work in one place.
              </p>
            </div>
            <Button variant="outline">Choose Starter</Button>
          </Card>
        </div>
      </PreviewSection>

      <PreviewSection
        title="Avatar"
        note="Shows a picture when there is one, and initials when there isn't."
      >
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name="Marcus Ellingford" size="sm" />
          <Avatar name="Marcus Ellingford" />
          <Avatar name="Marcus Ellingford" size="lg" />
          <AvatarChip name="Marcus Ellingford" />
          <AvatarChip name="Owen" />
          <AvatarChip name="Lantern House" />
        </div>
      </PreviewSection>

      <PreviewSection title="Toggle" note="On, off and disabled. Click to switch.">
        <ToggleDemo />
      </PreviewSection>
    </>
  );
}
