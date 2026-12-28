"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { useAuthStage } from "./AuthStage";

interface AuthCardProps {
  title: string;
  text: string;
  /** The line under the form that leads to another one. */
  footer: { question: string; link: string; href: string };
  children: ReactNode;
}

/** What is written on the glass: the logo, a title, a form and a way out. */
export function AuthCard({
  title,
  text,
  footer,
  children,
}: AuthCardProps) {
  const { flip, hasFlipped } = useAuthStage();
  const titleRef = useRef<HTMLHeadingElement>(null);

  /* The button that was pressed is gone, so the keyboard and screen readers
     carry on from the new title. */
  useEffect(() => {
    if (hasFlipped()) titleRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on arrival
  }, []);

  return (
    <div className="px-5 py-7 ease-out motion-safe:transition-[opacity,translate] motion-safe:duration-500 md:px-9 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0">
      <div className="text-center">
        <Link
          href="/"
          aria-label="Colony home"
          className="inline-block rounded-sm"
        >
          <Logo />
        </Link>
        <h1 ref={titleRef} tabIndex={-1} className="type-2xl mt-6 outline-none">
          {title}
        </h1>
        <p className="type-sm mt-1 text-balance text-text-secondary">{text}</p>
      </div>
      {children}
      <p className="type-sm mt-5 text-center text-text-secondary">
        {footer.question}{" "}
        <Link
          href={footer.href}
          onClick={flip}
          className="rounded-sm text-primary-400 underline transition-colors duration-200 ease-out hover:text-primary-300"
        >
          {footer.link}
        </Link>
      </p>
    </div>
  );
}
