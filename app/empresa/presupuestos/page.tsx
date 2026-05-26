import Link from "next/link";
import { Download, Plus, Table2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { budgetStatusLabels, formatDate, formatMoney } from "@/lib/utils";

export default async function BudgetsPage() {
  const user = await requireUser();
  const budgets = await prisma.budget.findMany({
    where: { companyId: user.companyId!, deletedAt: null },
    include: { _count: { select: { chapters: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Presupuestos</CardTitle>
          <CardDescription>Capítulos, ítems, totales, versiones y exportación.</CardDescription>
        </div>
        <LinkButton href="/empresa/presupuestos/crear">
          <Plus className="h-4 w-4" />
          Crear presupuesto
        </LinkButton>
      </CardHeader>
      <div className="overflow-x-auto">
        <Table>
          <thead><tr><Th>Presupuesto</Th><Th>Cliente</Th><Th>Estado</Th><Th>Total</Th><Th>Fecha</Th><Th>Exportar</Th><Th>Acción</Th></tr></thead>
          <tbody>
            {budgets.map((budget) => (
              <tr key={budget.id}>
                <Td>
                  <p className="font-medium text-white">{budget.name}</p>
                  <p className="text-xs text-zinc-500">{budget.code ?? "Sin código"} · {budget._count.chapters} capítulos</p>
                </Td>
                <Td>{budget.client ?? "-"}</Td>
                <Td><Badge tone={budget.status === "APROBADO" ? "green" : "cyan"}>{budgetStatusLabels[budget.status]}</Badge></Td>
                <Td>{formatMoney(Number(budget.finalTotal), budget.currency)}</Td>
                <Td>{formatDate(budget.date)}</Td>
                <Td>
                  <div className="flex gap-2">
                    <a href={`/api/budgets/${budget.id}/export/excel`} className="text-cyan-200 hover:text-cyan-100"><Download className="h-4 w-4" /></a>
                    <a href={`/api/budgets/${budget.id}/export/pdf`} className="text-emerald-200 hover:text-emerald-100"><Download className="h-4 w-4" /></a>
                  </div>
                </Td>
                <Td>
                  <Link href={`/empresa/presupuestos/${budget.id}`} className="inline-flex items-center gap-2 text-sm text-cyan-200 hover:text-cyan-100">
                    <Table2 className="h-4 w-4" />
                    Editar
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}
