"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { NatureControls } from "@/components/nature/NatureControls";

const navItems = [
  { href: "/#about", label: "About" },
  { href: "/#work", label: "Projects" },
  { href: "/#contact", label: "Contact" },
];

export function Header({ nature = false }: { nature?: boolean }) {
  const { scrollY } = useScroll();
  const bgOpacity = useTransform(scrollY, [0, 40], [0, 1]);

  return (
    <motion.header className="fixed top-0 left-0 right-0 z-50">
      <motion.div
        style={{ opacity: bgOpacity }}
        className={
          nature
            ? "absolute inset-0 bg-[var(--sky-header)] backdrop-blur-md border-b border-[var(--sky-border)] pointer-events-none will-change-[opacity] transition-colors duration-500"
            : "absolute inset-0 bg-bg/80 backdrop-blur-md border-b border-border pointer-events-none will-change-[opacity]"
        }
      />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-4 sm:pt-6 pb-4 sm:pb-5">
        <div className="flex items-center justify-between gap-2 sm:gap-6">
          <Link
            href="/"
            className={
              nature
                ? "text-[13px] sm:text-sm font-medium tracking-tight text-[var(--sky-fg)] hover:opacity-75 transition-opacity truncate"
                : "text-sm font-medium tracking-tight text-fg hover:text-accent transition-colors shrink-0"
            }
          >
            Athul R Mohan
          </Link>

          <nav
            className={
              nature
                ? "hidden sm:flex items-center gap-8 text-[13px] text-[var(--sky-muted)]"
                : "hidden sm:flex items-center gap-8 text-[13px] text-muted"
            }
            aria-label="Primary"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  nature
                    ? "link-underline hover:text-[var(--sky-fg)] transition-colors duration-300"
                    : "link-underline hover:text-fg transition-colors duration-300"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {nature && <NatureControls />}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
