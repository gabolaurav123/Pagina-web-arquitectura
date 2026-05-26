import { notFound } from "next/navigation";
import { Download, Plus } from "lucide-react";
import { addBudgetItemAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/app/form-field";
import { Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/data-table";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { budgetStatusLabels, formatMoney } from "@/lib/utils";

export default async function BudgetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const budget = await prisma.budget.findFirst({
    where: { id, companyId: user.companyId!, deletedAt: null },
    include: {
      chapters: { include: { items: { include: { apu: true } } }, orderBy: { order: "asc" } },
      responsible: true,
    },
  });
  if (!budget) notFound();
  const apus = await prisma.unitPriceAnalysis.findMany({ where: { companyId: user.companyId!, deletedAt: null }, orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">{budget.code ?? "Presupuesto"}</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">{budget.name}</h1>
            <p className="mt-2 text-sm text-zinc-400">{budget.client ?? "Sin cliente"} · Responsable: {budget.responsible?.name ?? "Sin responsable"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="cyan">{budgetStatusLabels[budget.status]}</Badge>
            <Badge tone="green">{formatMoney(Number(budget.finalTotal), budget.currency)}</Badge>
            <a href={`/api/budgets/${budget.id}/export/excel`} className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-cyan-200"><Download className="h-4 w-4" /> Excel</a>
            <a href={`/api/budgets/${budget.id}/export/pdf`} className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-emerald-200"><Download className="h-4 w-4" /> PDF</a>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Summary label="Costo directo" value={formatMoney(Number(budget.directCostTotal), budget.currency)} />
        <Summary label="Gastos generales" value={formatMoney(Number(budget.overheadTotal), budget.currency)} />
        <Summary label="Utilidad" value={formatMoney(Number(budget.profitTotal), budget.currency)} />
        <Summary label="Impuestos" value={formatMoney(Number(budget.taxTotal), budget.currency)} />
        <Summary label="Total final" value={formatMoney(Number(budget.finalTotal), budget.currency)} strong />
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Agregar ítem</CardTitle>
            <CardDescription>Los totales se recalculan al guardar.</CardDescription>
          </div>
          <Plus className="h-5 w-5 text-cyan-200" />
        </CardHeader>
        <form action={addBudgetItemAction} className="grid gap-4 lg:grid-cols-6">
          <input type="hidden" name="budgetId" value={budget.id} />
          <div className="space-y-2 lg:col-span-2">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">Capítulo</label>
            <Select name="chapterId">{budget.chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.name}</option>)}</Select>
          </div>
          <FormField label="Código" name="code" />
          <FormField label="Descripción" name="description" required />
          <FormField label="Unidad" name="unit" defaultValue="m2" />
          <FormField label="Cantidad" name="quantity" type="number" required />
          <FormField label="Precio unitario" name="unitPrice" type="number" required />
          <div className="space-y-2 lg:col-span-2">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">APU asociado</label>
            <Select name="apuId">
              <option value="">Sin APU</option>
              {apus.map((apu) => <option key={apu.id} value={apu.id}>{apu.name}</option>)}
            </Select>
          </div>
          <div className="flex items-end">
            <Button>Guardar ítem</Button>
          </div>
        </form>
      </Card>

      {budget.chapters.map((chapter) => (
        <Card key={chapter.id}>
          <CardHeader>
            <div>
              <CardTitle>{chapter.order}. {chapter.name}</CardTitle>
              <CardDescription>{chapter.items.length} ítems</CardDescription>
            </div>
            <Badge tone="green">
              {formatMoney(chapter.items.reduce((sum, item) => sum + Number(item.total), 0), budget.currency)}
            </Badge>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <thead><tr><Th>Código</Th><Th>Descripción</Th><Th>Unidad</Th><Th>Cantidad</Th><Th>P. Unitario</Th><Th>Total</Th><Th>APU</Th></tr></thead>
              <tbody>
                {chapter.items.map((item) => (
                  <tr key={item.id}>
                    <Td>{item.code ?? "-"}</Td>
                    <Td>{item.description}</Td>
                    <Td>{item.unit}</Td>
                    <Td>{Number(item.quantity).toLocaleString("es-BO")}</Td>
                    <Td>{formatMoney(Number(item.unitPrice), budget.currency)}</Td>
                    <Td>{formatMoney(Number(item.total), budget.currency)}</Td>
                    <Td>{item.apu?.name ?? "-"}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Summary({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <Card className={strong ? "border-emerald-300/30" : ""}>
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
    </Card>
  );
}
