import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DateInput } from "@/components/ui/DateInput";
import { Field, fieldClasses } from "@/components/ui/Field";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { PreviewSection } from "./preview-section";
import { RadioDemo } from "./radio-demo";

const variants = [
  { variant: "solid", label: "Create account" },
  { variant: "outline", label: "Back to projects" },
  { variant: "text", label: "Add deliverable" },
] as const;

export function Controls() {
  return (
    <>
      <PreviewSection title="Logo" note="In the nav, and enlarged to show the orbs.">
        <div className="flex flex-wrap items-center gap-10">
          <Logo />
          <LogoMark className="size-32" />
        </div>
      </PreviewSection>

      <PreviewSection
        title="Button"
        note="Default, small and disabled. Hover, press, or use Tab to see the other states."
      >
        {variants.map(({ variant, label }) => (
          <div key={variant} className="flex flex-wrap items-center gap-4">
            <Button variant={variant}>{label}</Button>
            <Button variant={variant} size="sm">
              {label}
            </Button>
            <Button variant={variant} disabled>
              {label}
            </Button>
          </div>
        ))}
        <div>
          <ButtonLink href="/signup">
            Link button
            <ArrowRightIcon />
          </ButtonLink>
        </div>
      </PreviewSection>

      <PreviewSection
        title="Input"
        note="Empty, filled, error and disabled. Click one to see its focus state."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Input label="Your name" placeholder="e.g., Jane Smith" />
          <Input
            label="Workspace name"
            defaultValue="Lantern House"
            hint="You can change this later."
          />
          <Input
            label="Email"
            type="email"
            defaultValue="you@example"
            error="Enter a full email address, like you@example.com."
          />
          <Input label="Plan" placeholder="Starter" disabled />
        </div>
      </PreviewSection>

      <PreviewSection
        title="Form fields"
        note="Field adds the label, hint and error. The other controls are built on it."
      >
        <div className="grid items-start gap-6 sm:grid-cols-2">
          <Field
            id="field-demo"
            label="Field"
            hint="A label and a hint around any control."
          >
            <input
              id="field-demo"
              aria-describedby="field-demo-message"
              className={fieldClasses(undefined, "h-[54px] px-5")}
            />
          </Field>
          <Select label="Select" options={["USD", "EUR", "GBP"]} />
          <DateInput label="Date input" />
          <DateInput label="Date input" error="Choose an end date." />
          <Textarea
            label="Textarea"
            placeholder="Any budget, tech, or brand limits?"
            hint="It grows with the text."
            className="sm:col-span-2"
          />
        </div>
        <RadioDemo />
      </PreviewSection>

      <PreviewSection title="Badge" note="Priority and status labels.">
        <div className="flex flex-wrap gap-3">
          <Badge tone="danger">High</Badge>
          <Badge tone="danger">Blocked</Badge>
          <Badge tone="warning">Medium</Badge>
          <Badge tone="success">Low</Badge>
          <Badge tone="progress">In progress</Badge>
          <Badge tone="success">Done</Badge>
          <Badge tone="success">Active</Badge>
        </div>
      </PreviewSection>
    </>
  );
}
