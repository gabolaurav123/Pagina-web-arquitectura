import { Plus, Tags } from "lucide-react";
import { createPlanAction } from "@/lib/actions/admin";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { formatMoney } from "@/lib/utils";

export default async function PlansPage() {
  const plans = await prisma.membershipPlan.findMany({ where: { deletedAt: null }, include: { _count: { select: { subscriptions: true } } }, orderBy: { priceMonthly: "asc" } });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Crear plan</CardTitle>
            <CardDescription>Define precio, límites y módulos activos.</CardDescription>
          </div>
          <Tags className="h-5 w-5 text-cyan-200" />
        </CardHeader>
        <form action={createPlanAction} className="grid gap-4">
          <Field label="Nombre" name="name" required />
          <Field label="Descripción" name="description" />
          <Field label="Precio mensual" name="priceMonthly" type="number" required />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Usuarios" name="maxUsers" type="number" />
            <Field label="Presupuestos" name="maxBudgets" type="number" />
            <Field label="Licitaciones" name="maxTenders" type="number" />
          </div>
          <div className="grid gap-3 text-sm text-zinc-300 sm:grid-cols-2">
            {["apus", "suppliers", "reports", "pdfExport"].map((name) => (
              <label key={name} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3">
                <input name={name} type="checkbox" className="accent-cyan-300" />
                {name}
              </label>
            ))}
          </div>
          <Button type="submit">
            <Plus className="h-4 w-4" />
            Crear plan
          </Button>
        </form>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-zinc-400">{plan.name}</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">{formatMoney(Number(plan.priceMonthly), plan.currency)}</h2>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{plan.description}</p>
              </div>
              <Badge tone={plan.isActive ? "green" : "amber"}>{plan.isActive ? "Activo" : "Inactivo"}</Badge>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-sm text-zinc-300">
              <span>Usuarios: {plan.maxUsers ?? "∞"}</span>
              <span>Presup.: {plan.maxBudgets ?? "∞"}</span>
              <span>Licit.: {plan.maxTenders ?? "∞"}</span>
            </div>
            <p className="mt-4 text-xs text-zinc-500">{plan._count.subscriptions} membresías vinculadas</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input name={name} type={type} required={required} />
    </div>
  );
}
