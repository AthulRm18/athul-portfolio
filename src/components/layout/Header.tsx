"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { NatureControls } from "@/components/nature/NatureControls";
import MetallicPaint from "@/components/ui/MetallicPaint";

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
        style={{
          opacity: bgOpacity,
          ...(nature
            ? {
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 100%)",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 100%)",
              }
            : {}),
        }}
        className={
          nature
            ? "absolute inset-x-0 top-0 -bottom-5 bg-[var(--sky-header)] backdrop-blur-md pointer-events-none will-change-[opacity] transition-colors duration-500"
            : "absolute inset-0 bg-bg/80 backdrop-blur-md border-b border-border pointer-events-none will-change-[opacity]"
        }
      />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 md:px-8 pt-4 sm:pt-6 pb-4 sm:pb-5">
        <div className="flex items-center justify-between gap-2 sm:gap-6">
          <Link
            href="/"
            aria-label="Athul R Mohan — Home"
            className="flex items-center shrink-0 hover:opacity-85 transition-opacity"
          >
            {nature ? (
              <div className="w-[62px] h-[52px] sm:w-[76px] sm:h-[62px] -ml-1.5 sm:-ml-2 -my-3 drop-shadow-[0_8px_16px_rgba(15,23,42,0.22)]">
                <MetallicPaint
                  imageSrc="/brand-am.svg"
                  backgroundColor="transparent"
                  color="#f8fafc"
                  density={2.8}
                  edgeBend={0.88}
                  dispersion={0.38}
                  speed={0.55}
                  scale={0.9}
                  softness={0.05}
                  distortion={0.06}
                  mouseTilt={0.6}
                  intro
                  lightMode={false}
                />
              </div>
            ) : (
              <span className="text-sm font-medium tracking-tight text-fg hover:text-accent transition-colors shrink-0">
                Athul R Mohan
              </span>
            )}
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
