import { useId, type ComponentProps } from "react";
import { Field, fieldAria, fieldClasses, type FieldText } from "./Field";

type InputProps = ComponentProps<"input"> & FieldText;

export function Input({
  label,
  labelSize,
  labelEnd,
  hint,
  error,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const text = { label, labelSize, labelEnd, hint, error };

  return (
    <Field id={inputId} className={className} {...text}>
      <input
        {...fieldAria(inputId, text)}
        className={fieldClasses(error, "h-[54px] px-5")}
        {...props}
      />
    </Field>
  );
}
