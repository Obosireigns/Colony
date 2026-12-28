"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { workload } from "@/data/demo";
import { cn } from "@/lib/cn";
import { DemoPanel, ScreenBar } from "./DemoPanel";

const { capacity, people, moves } = workload;

/** Someone's hours once the suggested moves are made. */
function hoursAfterMoves(name: string, hours: number) {
  return moves.reduce((total, move) => {
    if (move.from === name) return total - move.hours;
    if (move.to === name) return total + move.hours;
    return total;
  }, hours);
}

/** Moves work from someone overloaded to people with time to spare. */
export function TeamDemo() {
  const [isBalanced, setIsBalanced] = useState(false);

  return (
    <DemoPanel
      title="See who has too much on."
      text="Colony spots when someone is overloaded and suggests who has time to take the work."
      status={
        isBalanced
          ? "Two tasks moved. Everyone is now under capacity."
          : "Arjun is overloaded."
      }
      action={
        <Button onClick={() => setIsBalanced(!isBalanced)}>
          {isBalanced ? "Start again" : "Suggest reassignment"}
        </Button>
      }
    >
      <ScreenBar title="This week">
        <p className="type-sm text-text-secondary">{capacity}h each</p>
      </ScreenBar>
      <ul className="flex flex-1 flex-col divide-y divide-border-default">
        {people.map(({ name, role, hours: before }) => {
          const hours = isBalanced ? hoursAfterMoves(name, before) : before;
          const isOver = hours > capacity;
          return (
            <li
              key={name}
              className="flex min-h-16 flex-1 items-center gap-3 px-4 py-2"
            >
              <Avatar name={name} decorative />
              <div className="w-24">
                <p className="type-sm-semibold">{name}</p>
                <p className="type-xs text-text-secondary">{role}</p>
              </div>
              <div className="relative min-w-0 flex-1">
                <ProgressBar
                  value={hours}
                  /* Leaves room to show how far over capacity someone is. */
                  max={capacity * 1.2}
                  tone={isOver ? "danger" : "progress"}
                />
                {/* Marks where a full week ends. */}
                <span
                  aria-hidden
                  className="absolute -inset-y-1 w-0.5 bg-text-secondary"
                  style={{ left: `${100 / 1.2}%` }}
                />
              </div>
              <span className="type-sm w-9 text-right">{hours}h</span>
              <span className="hidden w-28 text-right md:block">
                <Badge tone={isOver ? "danger" : "success"}>
                  {isOver ? "Overloaded" : "On track"}
                </Badge>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="grid shrink-0 gap-2 border-t border-border-default bg-surface-1 p-3 md:grid-cols-2">
        {moves.map(({ task, hours, from, to }) => (
          <div
            key={task}
            className="flex items-center justify-between gap-3 rounded-md border border-border-default bg-background px-3 py-2"
          >
            <div>
              <p className="type-sm-semibold">{task}</p>
              <p className="type-xs text-text-secondary">{hours} hours</p>
            </div>
            <p className="type-sm flex items-center gap-1.5 text-text-secondary">
              <span className={cn(isBalanced && "line-through")}>{from}</span>
              {isBalanced && (
                <span className="flex items-center gap-1.5 text-success-400 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0">
                  <ArrowRightIcon className="size-4" />
                  {to}
                </span>
              )}
            </p>
          </div>
        ))}
      </div>
    </DemoPanel>
  );
}
