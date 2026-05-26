import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "cyan",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: "cyan" | "green" | "amber";
}) {
  const tones = {
    cyan: "text-cyan-200 bg-cyan-300/10 border-cyan-300/20",
    green: "text-emerald-200 bg-emerald-300/10 border-emerald-300/20",
    amber: "text-amber-200 bg-amber-300/10 border-amber-300/20",
  };

  return (
    <Card className="min-h-[128px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
        </div>
        <div className={cn("rounded-lg border p-2", tones[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {hint ? <p className="mt-4 text-xs text-zinc-500">{hint}</p> : null}
    </Card>
  );
}
