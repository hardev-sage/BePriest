import type { ReactNode } from "react";
import { InkDivider } from "./InkDivider";

interface Props {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

export function PageHeader({ title, subtitle, children }: Props) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-semibold tracking-wide">{title}</h1>
      <div className="mt-3"><InkDivider /></div>
      {subtitle && <p className="mt-3 text-sumi/70">{subtitle}</p>}
      {children}
    </header>
  );
}
