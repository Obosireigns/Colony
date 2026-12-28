import { PreviewSection } from "./preview-section";

/* Tailwind only builds classes it can read in full, so each one is written out. */
const colours = [
  { name: "Background", className: "bg-background" },
  { name: "Surface 1", className: "bg-surface-1" },
  { name: "Surface 2", className: "bg-surface-2" },
  { name: "Surface 3", className: "bg-surface-3" },
  { name: "Primary", className: "bg-primary-400" },
  { name: "Secondary", className: "bg-secondary-400" },
  { name: "Lavender", className: "bg-lavender-400" },
  { name: "Success", className: "bg-success-400" },
  { name: "Warning", className: "bg-warning-400" },
  { name: "Danger", className: "bg-danger-400" },
];

const textStyles = [
  { name: "3xl", className: "type-3xl" },
  { name: "2xl", className: "type-2xl" },
  { name: "xl", className: "type-xl" },
  { name: "lg", className: "type-lg" },
  { name: "base-semibold", className: "type-base-semibold" },
  { name: "base", className: "type-base" },
  { name: "sm-semibold", className: "type-sm-semibold" },
  { name: "sm", className: "type-sm" },
  { name: "xs-semibold", className: "type-xs-semibold" },
  { name: "xs", className: "type-xs" },
  { name: "xs-caps", className: "type-xs-caps" },
];

const radii = [
  { name: "6", className: "rounded-sm" },
  { name: "10", className: "rounded-md" },
  { name: "12", className: "rounded-lg" },
  { name: "16", className: "rounded-xl" },
];

export function Foundations() {
  return (
    <>
      <PreviewSection title="Colours" note="The main step of each colour.">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {colours.map(({ name, className }) => (
            <li key={name} className="flex flex-col gap-2">
              <span
                className={`h-16 rounded-lg border border-border-default ${className}`}
              />
              <span className="type-sm text-text-secondary">{name}</span>
            </li>
          ))}
        </ul>
      </PreviewSection>

      <PreviewSection title="Text styles" note="Manrope, as set in Figma.">
        <ul className="flex flex-col gap-3">
          {textStyles.map(({ name, className }) => (
            <li
              key={name}
              className="grid items-baseline gap-x-6 sm:grid-cols-[8rem_1fr]"
            >
              <span className="type-sm text-text-secondary">{name}</span>
              <span className={className}>Plan the week in seconds</span>
            </li>
          ))}
        </ul>
      </PreviewSection>

      <PreviewSection title="Corner radii" note="In pixels.">
        <ul className="flex flex-wrap gap-4">
          {radii.map(({ name, className }) => (
            <li
              key={name}
              className={`type-sm flex size-20 items-center justify-center border border-border-strong bg-surface-1 ${className}`}
            >
              {name}
            </li>
          ))}
        </ul>
      </PreviewSection>
    </>
  );
}
