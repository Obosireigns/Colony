import { useId, type ComponentProps } from "react";
import { Field, fieldAria, fieldClasses, type FieldText } from "./Field";
import { ChevronDownIcon } from "./icons";

type SelectProps = Omit<ComponentProps<"select">, "children"> &
  FieldText & { options: readonly string[] };

/** The browser's own list, so it works with a keyboard and on phones. */
export function Select({
  label,
  labelSize,
  labelEnd,
  hint,
  error,
  id,
  className,
  options,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const text = { label, labelSize, labelEnd, hint, error };

  return (
    <Field id={selectId} className={className} {...text}>
      <span className="relative">
        <select
          {...fieldAria(selectId, text)}
          className={fieldClasses(
            error,
            "h-[54px] cursor-pointer appearance-none truncate pr-13 pl-5 scheme-dark",
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-5 size-6 -translate-y-1/2" />
      </span>
    </Field>
  );
}
