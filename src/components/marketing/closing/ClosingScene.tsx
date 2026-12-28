"use client";

import { motion, MotionConfig } from "framer-motion";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { SectionHeading } from "../SectionHeading";
import scene from "./workspace-scene.webp";

/** The last invitation, in front of an illustrated workspace. */
export function ClosingScene() {
  return (
    <section data-swipe-stop className="px-4 pt-16 pb-10 lg:px-10">
      <MotionConfig reducedMotion="user">
        <motion.div
          initial="far"
          whileInView="near"
          viewport={{ once: true, amount: 0.3 }}
          className="relative mx-auto flex min-h-[32rem] max-w-[1280px] flex-col items-center justify-center gap-8 overflow-hidden rounded-xl border border-border-default bg-surface-1 px-6 py-20"
        >
          <motion.div
            variants={{ far: { scale: 1.12 }, near: { scale: 1 } }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={scene}
              alt=""
              fill
              sizes="(min-width: 1280px) 1280px, (min-width: 768px) 100vw, 250vw"
              className="object-cover"
            />
          </motion.div>
          <div className="relative">
            <SectionHeading
              entrance="letters"
              strong="a real workspace."
              text="Set one up, describe your project, and watch the plan take shape."
            >
              Your work deserves
            </SectionHeading>
          </div>
          <ButtonLink href="/signup" className="relative">
            Start a workspace
            <ArrowRightIcon />
          </ButtonLink>
        </motion.div>
      </MotionConfig>
    </section>
  );
}
