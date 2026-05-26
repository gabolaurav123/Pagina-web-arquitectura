import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

const variants = {
  primary:
    "bg-cyan-300 text-zinc-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] hover:bg-cyan-200",
  secondary:
    "border border-white/12 bg-white/[0.06] text-white hover:border-cyan-300/40 hover:bg-white/[0.1]",
  ghost: "text-zinc-300 hover:bg-white/[0.07] hover:text-white",
  danger: "border border-red-400/30 bg-red-500/12 text-red-100 hover:bg-red-500/20",
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition duration-200 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

export function LinkButton({
  className,
  variant = "primary",
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonProps["variant"] }) {
  return (
    <a
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition duration-200",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
