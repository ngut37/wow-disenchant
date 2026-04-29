import type { ReactNode } from "react";

type HeadingProps = {
  children: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
};

export const Heading = ({ children, as = "h2", className = "" }: HeadingProps) => {
  const Tag = as;
  return (
    <Tag className={`font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] ${className}`}>
      {children}
    </Tag>
  );
};
