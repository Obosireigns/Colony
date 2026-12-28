import { Button } from "@/components/ui/Button";
import { SpinnerIcon } from "@/components/ui/icons";

/** Says what it is doing once it has been pressed. */
export function SubmitButton({
  isBusy,
  label,
  busyLabel,
}: {
  isBusy: boolean;
  label: string;
  busyLabel: string;
}) {
  return (
    /* Not "disabled", because that would drop the keyboard's place. */
    <Button type="submit" aria-disabled={isBusy} className="mt-3 w-full">
      {isBusy && <SpinnerIcon />}
      {isBusy ? busyLabel : label}
    </Button>
  );
}
