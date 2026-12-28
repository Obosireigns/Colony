"use client";

import { motion, MotionConfig } from "framer-motion";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Explore", href: "/#explore" },
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Pricing", href: "/#pricing" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Your workspace",
    links: [
      { label: "Start a workspace", href: "/signup" },
      { label: "Sign in", href: "/signin" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer data-swipe-stop className="overflow-clip px-4 pt-10 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div>
            <Logo />
            <p className="type-base mt-4 max-w-[24rem] text-text-secondary">
              Plan projects, manage tasks and organise client work in one
              connected workspace.
            </p>
          </div>
          <nav aria-label="Footer" className="flex gap-16 lg:gap-28">
            {columns.map(({ title, links }) => (
              <div key={title}>
                <h2 className="type-sm-semibold">{title}</h2>
                <ul className="mt-3 flex flex-col">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="type-sm inline-block rounded-sm py-1.5 text-text-secondary transition-colors duration-200 ease-out hover:text-text-primary"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="type-sm mt-12 border-t border-border-default pt-6 text-text-secondary">
          Designed and built by Rejoice Obosi.
        </p>
      </div>
      <MotionConfig reducedMotion="user">
        {/* The name at full width, cut off by the bottom of the page. */}
        <motion.p
          aria-hidden
          initial="low"
          whileInView="up"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ staggerChildren: 0.07 }}
          className="-mx-4 mt-10 h-[0.68em] overflow-clip text-center font-display text-[22.5vw] leading-[0.95] font-semibold whitespace-nowrap text-surface-3 lg:-mx-10"
        >
          {[..."COLONY"].map((letter, index) => (
            <motion.span
              key={index}
              variants={{ low: { y: "70%" }, up: { y: 0 } }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block"
            >
              {letter}
            </motion.span>
          ))}
        </motion.p>
      </MotionConfig>
    </footer>
  );
}
