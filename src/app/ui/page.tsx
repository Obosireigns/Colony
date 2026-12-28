import type { Metadata } from "next";
import { Controls } from "./controls";
import { Disclosure } from "./disclosure";
import { Foundations } from "./foundations";
import { Surfaces } from "./surfaces";

export const metadata: Metadata = {
  title: "UI pieces | Colony",
  robots: { index: false },
};

export default function UiPreviewPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <header className="flex flex-col gap-2 pb-12">
        <h1 className="type-3xl">UI pieces</h1>
        <p className="type-base text-text-secondary">
          Every building block used in Colony, in every state.
        </p>
      </header>
      <Foundations />
      <Controls />
      <Surfaces />
      <Disclosure />
    </main>
  );
}
