"use client";

import { useState, type ComponentProps } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";

/** A password field with an eye that shows what was typed. */
export function PasswordInput(
  props: Omit<ComponentProps<typeof Input>, "type" | "className">,
) {
  const [isShown, setIsShown] = useState(false);

  return (
    <div className="relative">
      {/* Edge adds an eye of its own, which would sit next to this one. */}
      <Input
        {...props}
        type={isShown ? "text" : "password"}
        className="[&_input]:pr-14 [&_input::-ms-reveal]:hidden"
      />
      <button
        type="button"
        aria-label={isShown ? "Hide the password" : "Show the password"}
        onClick={() => setIsShown(!isShown)}
        className="absolute right-1.5 bottom-[5px] flex size-11 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
      >
        {isShown ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
