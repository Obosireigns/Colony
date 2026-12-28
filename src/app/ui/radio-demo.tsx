"use client";

import { useState } from "react";
import { RadioOption } from "@/components/ui/RadioOption";

const options = ["Thorough", "Quick"];

export function RadioDemo() {
  const [chosen, setChosen] = useState(options[0]);

  return (
    <fieldset>
      <legend className="type-sm mb-1.5">Radio option</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((option) => (
          <RadioOption
            key={option}
            name="radio-demo"
            checked={chosen === option}
            onSelect={() => setChosen(option)}
            className="type-base rounded-md px-5 py-3.5"
          >
            {option}
          </RadioOption>
        ))}
      </div>
    </fieldset>
  );
}
