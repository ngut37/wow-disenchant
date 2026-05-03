"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Heading } from "@/components/atoms/Heading";

type CollapsibleSectionProps = {
  /** Fragment id for in-page links (e.g. `#herbs-classic`). */
  id: string;
  title: string;
  defaultOpen: boolean;
  children: ReactNode;
};

export const CollapsibleSection = ({ id, title, defaultOpen, children }: CollapsibleSectionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const headerId = useId();

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === `#${id}`) {
        setOpen(true);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [id]);

  return (
    <section
      id={id}
      className="scroll-mt-4 overflow-hidden rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] shadow-sm"
    >
      <button
        type="button"
        id={headerId}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left hover:bg-[var(--md-sys-color-surface-container-low)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
      >
        <Heading as="h2" className="text-xl">
          {title}
        </Heading>
        <span className="shrink-0 text-[10px] text-[var(--md-sys-color-on-surface-variant)]" aria-hidden>
          {open ? "▼" : "▶"}
        </span>
      </button>
      {open ? (
        <div
          id={`${id}-panel`}
          role="region"
          aria-labelledby={headerId}
          className="border-t border-[var(--md-sys-color-outline-variant)] px-4 pb-4 pt-4"
        >
          {children}
        </div>
      ) : null}
    </section>
  );
};
