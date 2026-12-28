import { useId, type ComponentProps } from "react";
import { Field, fieldAria, fieldClasses, type FieldText } from "./Field";

type TextareaProps = ComponentProps<"textarea"> & FieldText;

/** A text box for more than one line. It grows with the text, up to a point. */
export function Textarea({
  label,
  labelSize,
  labelEnd,
  hint,
  error,
  id,
  className,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const text = { label, labelSize, labelEnd, hint, error };

  return (
    <Field id={textareaId} className={className} {...text}>
      <textarea
        {...fieldAria(textareaId, text)}
        className={fieldClasses(
          error,
          "field-sizing-content max-h-80 min-h-25 resize-none px-5 py-3.5",
        )}
        {...props}
      />
    </Field>
  );
}
