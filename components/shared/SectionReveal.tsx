"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left" | "right" | "none";
  once?: boolean;
}

export function SectionReveal({
  children,
  className,
  delay = 0,
  direction = "up",
  once = true,
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, margin: "-80px" });

  const getInitial = () => {
    switch (direction) {
      case "up": return { opacity: 0, y: 32 };
      case "left": return { opacity: 0, x: -32 };
      case "right": return { opacity: 0, x: 32 };
      case "none": return { opacity: 0 };
    }
  };

  const getAnimate = () => {
    switch (direction) {
      case "up": return { opacity: isInView ? 1 : 0, y: isInView ? 0 : 32 };
      case "left": return { opacity: isInView ? 1 : 0, x: isInView ? 0 : -32 };
      case "right": return { opacity: isInView ? 1 : 0, x: isInView ? 0 : 32 };
      case "none": return { opacity: isInView ? 1 : 0 };
    }
  };

  return (
    <motion.div
      ref={ref}
      initial={getInitial()}
      animate={getAnimate()}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.19, 1, 0.22, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
