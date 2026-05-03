"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const linkClass =
  "text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] rounded-sm px-1 py-0.5";

export const TabNav = () => {
  const pathname = usePathname();
  const disenchantActive = pathname === "/" || pathname === "";
  const herbsActive = pathname === "/herbs";

  return (
    <nav className="flex flex-wrap items-center gap-4" aria-label="Main sections">
      <Link
        href="/"
        className={`${linkClass} ${
          disenchantActive
            ? "text-[var(--md-sys-color-on-surface)] underline decoration-2 underline-offset-4"
            : "text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]"
        }`}
      >
        Disenchanting
      </Link>
      <Link
        href="/herbs"
        className={`${linkClass} ${
          herbsActive
            ? "text-[var(--md-sys-color-on-surface)] underline decoration-2 underline-offset-4"
            : "text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]"
        }`}
      >
        Herbs
      </Link>
    </nav>
  );
};
