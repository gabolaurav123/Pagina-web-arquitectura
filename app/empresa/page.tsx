import { AlertTriangle, ClipboardCheck, FileText, Layers3, PackageCheck, Table2, WalletCards } from "lucide-react";
import { ActivityBarChart, CostDistributionChart } from "@/components/app/charts";
import { MetricCard } from "@/components/app/metric-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate, formatMoney, tenderStatusLabels } from "@/lib/utils";

export default async function CompanyDashboardPage() {
  const user = await requireUser();
  const companyId = user.companyId!;
  const [company, tenders, budgets, docs, quotes, materials, notifications, recentLogs] = await Promise.all([
    prisma.company.findUnique({ where: { id: companyId }, include: { subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 } } }),
    prisma.tender.findMany({ where: { companyId, deletedAt: null }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.budget.findMany({ where: { companyId, deletedAt: null }, orderBy: { createdAt: "desc" }, take: 5, include: { chapters: { include: { items: true } } } }),
    prisma.document.findMany({ where: { companyId, deletedAt: null }, orderBy: { expiresAt: "asc" }, take: 5 }),
    prisma.supplierQuote.findMany({ where: { companyId, deletedAt: null }, include: { supplier: true }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.material.findMany({ where: { companyId, deletedAt: null }, orderBy: { updatedAt: "asc" }, take: 5 }),
    prisma.notification.findMany({ where: { companyId, readAt: null }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auditLog.findMany({ where: { companyId }, include: { user: true }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const totalBudgeted = budgets.reduce((sum, budget) => sum + Number(budget.finalTotal), 0);
  const costByChapter = budgets[0]?.chapters.map((chapter) => ({
    name: chapter.name.slice(0, 14),
    value: chapter.items.reduce((sum, item) => sum + Number(item.total), 0),
  })) ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">{company?.name}</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Dashboard operativo</h1>
            <p className="mt-2 text-sm text-zinc-400">Plan: {company?.subscriptions[0]?.plan.name ?? "Sin plan"} · Estado: {company?.subscriptions[0]?.status ?? "N/A"}</p>
          </div>
          <Badge tone="amber">Precios referenciales: validar con proveedores</Badge>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Licitaciones activas" value={tenders.length} icon={FileText} />
        <MetricCard label="Presupuestos recientes" value={budgets.length} icon={Table2} tone="green" />
        <MetricCard label="Documentos pendientes" value={docs.filter((doc) => doc.status !== "VIGENTE").length} icon={ClipboardCheck} tone="amber" />
        <MetricCard label="Monto presupuestado" value={formatMoney(totalBudgeted)} icon={WalletCards} tone="green" />
        <MetricCard label="Cotizaciones" value={quotes.length} icon={WalletCards} />
        <MetricCard label="Materiales desactualizados" value={materials.filter((mat) => mat.status === "DESACTUALIZADO").length} icon={PackageCheck} tone="amber" />
        <MetricCard label="Alertas" value={notifications.length} icon={AlertTriangle} tone="amber" />
        <MetricCard label="Margen promedio" value="12%" icon={Layers3} tone="green" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Distribución por capítulos</CardTitle>
              <CardDescription>Primer presupuesto reciente.</CardDescription>
            </div>
          </CardHeader>
          <CostDistributionChart data={costByChapter.length ? costByChapter : [{ name: "Sin datos", value: 1 }]} />
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Flujo operativo</CardTitle>
              <CardDescription>Estado de módulos conectados.</CardDescription>
            </div>
          </CardHeader>
          <ActivityBarChart
            data={[
              { name: "Licit.", value: tenders.length },
              { name: "Presup.", value: budgets.length },
              { name: "Docs", value: docs.length },
              { name: "Cotiz.", value: quotes.length },
              { name: "Mat.", value: materials.length },
            ]}
          />
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Licitaciones recientes</CardTitle>
              <CardDescription>Fechas, estados y responsables.</CardDescription>
            </div>
          </CardHeader>
          <Table>
            <thead><tr><Th>Licitación</Th><Th>Estado</Th><Th>Vence</Th></tr></thead>
            <tbody>{tenders.map((tender) => <tr key={tender.id}><Td>{tender.name}</Td><Td>{tenderStatusLabels[tender.status]}</Td><Td>{formatDate(tender.submissionDeadline)}</Td></tr>)}</tbody>
          </Table>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Actividad reciente</CardTitle>
              <CardDescription>Últimos cambios auditados.</CardDescription>
            </div>
          </CardHeader>
          <Table>
            <thead><tr><Th>Acción</Th><Th>Usuario</Th><Th>Fecha</Th></tr></thead>
            <tbody>{recentLogs.map((log) => <tr key={log.id}><Td>{log.action}</Td><Td>{log.user?.name ?? "Sistema"}</Td><Td>{formatDate(log.createdAt)}</Td></tr>)}</tbody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
