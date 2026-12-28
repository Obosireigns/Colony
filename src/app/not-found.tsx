import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Page not found | Colony" };

/** For every address that doesn't exist. The app has its own, with its menus. */
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-1 flex-col items-center justify-center px-4 py-6 text-center">
      <Link href="/" aria-label="Colony home" className="rounded-sm">
        <Logo />
      </Link>
      <h1 className="type-2xl mt-10">Page not found</h1>
      <p className="type-base mt-2 text-text-secondary">
        There is nothing at this address.
      </p>
      <ButtonLink href="/" className="mt-8">
        Go to the website
      </ButtonLink>
    </main>
  );
}
