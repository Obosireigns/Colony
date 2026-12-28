import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Field, fieldAria, fieldClasses, type FieldText } from "./Field";
import { CalendarIcon } from "./icons";

type DateInputProps = Omit<ComponentProps<"input">, "type"> & FieldText;

/** The browser's own date field. Its value is always "yyyy-mm-dd" or "". */
export function DateInput({
  label,
  labelSize,
  labelEnd,
  hint,
  error,
  id,
  className,
  ...props
}: DateInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const text = { label, labelSize, labelEnd, hint, error };

  return (
    <Field id={inputId} className={className} {...text}>
      <span className="relative">
        {/* Its parts are styled in globals.css (.date-input). The field also
            shows its ring while the calendar button inside it has focus. */}
        <input
          type="date"
          max="9999-12-31"
          {...fieldAria(inputId, text)}
          data-empty={!props.value || undefined}
          className={fieldClasses(
            error,
            cn(
              "date-input h-[54px] min-w-0 appearance-none pr-5 pl-13 text-left scheme-dark focus-within:outline-1",
              error
                ? "focus-within:outline-danger-400"
                : "focus-within:border-primary-400 focus-within:outline-primary-400",
            ),
          )}
          {...props}
        />
        <CalendarIcon className="pointer-events-none absolute top-1/2 left-5 size-6 -translate-y-1/2" />
      </span>
    </Field>
  );
}
