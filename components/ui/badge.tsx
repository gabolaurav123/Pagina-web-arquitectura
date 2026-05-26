import * as React from "react";
import { cn } from "@/lib/utils";

const tones = {
  cyan: "border-cyan-300/25 bg-cyan-300/10 text-cyan-100",
  green: "border-emerald-300/25 bg-emerald-300/10 text-emerald-100",
  amber: "border-amber-300/25 bg-amber-300/10 text-amber-100",
  red: "border-red-300/25 bg-red-300/10 text-red-100",
  zinc: "border-white/10 bg-white/5 text-zinc-200",
};

export function Badge({
  className,
  tone = "zinc",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
