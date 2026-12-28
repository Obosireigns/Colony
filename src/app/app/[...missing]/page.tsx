import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Page not found | Colony" };

/* This page never shows anything itself, so there is nothing for Next to test
   for instant loading. */
export const instant = false;

/**
 * Catches every /app address that has no page of its own, so "Page not found"
 * appears inside the app's frame. Real pages always win over this one.
 */
export default function MissingPage() {
  notFound();
}
