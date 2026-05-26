import {
  Bot,
  Building2,
  ClipboardList,
  FileText,
  Layers3,
  PackageCheck,
  Users,
  WalletCards,
} from "lucide-react";
import { MetricCard } from "@/components/app/metric-card";
import { ActivityBarChart, TrendChart } from "@/components/app/charts";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { prisma } from "@/lib/db/prisma";
import { formatMoney } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const [
    totalCompanies,
    activeCompanies,
    suspendedCompanies,
    totalUsers,
    totalBudgets,
    totalTenders,
    totalDocuments,
    totalMaterials,
    totalSuppliers,
    aiUsage,
    plans,
    latestLogs,
  ] = await Promise.all([
    prisma.company.count({ where: { deletedAt: null } }),
    prisma.company.count({ where: { deletedAt: null, isSuspended: false } }),
    prisma.company.count({ where: { deletedAt: null, isSuspended: true } }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.budget.count({ where: { deletedAt: null } }),
    prisma.tender.count({ where: { deletedAt: null } }),
    prisma.document.count({ where: { deletedAt: null } }),
    prisma.material.count({ where: { deletedAt: null } }),
    prisma.supplier.count({ where: { deletedAt: null } }),
    prisma.aiUsageLog.count(),
    prisma.membershipPlan.findMany({ include: { _count: { select: { subscriptions: true } } }, orderBy: { priceMonthly: "asc" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: true, company: true } }),
  ]);

  const monthlyRevenue = plans.reduce((sum, plan) => sum + Number(plan.priceMonthly) * plan._count.subscriptions, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Empresas registradas" value={totalCompanies} icon={Building2} hint={`${activeCompanies} activas`} />
        <MetricCard label="Empresas suspendidas" value={suspendedCompanies} icon={ClipboardList} tone="amber" />
        <MetricCard label="Usuarios totales" value={totalUsers} icon={Users} tone="green" />
        <MetricCard label="Ingresos mensuales" value={formatMoney(monthlyRevenue)} icon={WalletCards} tone="green" />
        <MetricCard label="Presupuestos" value={totalBudgets} icon={Layers3} />
        <MetricCard label="Licitaciones analizadas" value={totalTenders} icon={FileText} tone="amber" />
        <MetricCard label="Documentos procesados" value={totalDocuments} icon={PackageCheck} />
        <MetricCard label="Uso de IA" value={aiUsage} icon={Bot} tone="green" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Actividad por módulo</CardTitle>
              <CardDescription>Volumen total creado en la plataforma.</CardDescription>
            </div>
          </CardHeader>
          <ActivityBarChart
            data={[
              { name: "Empresas", value: totalCompanies },
              { name: "Usuarios", value: totalUsers },
              { name: "Presup.", value: totalBudgets },
              { name: "Licit.", value: totalTenders },
              { name: "Materiales", value: totalMaterials },
              { name: "Proveedores", value: totalSuppliers },
            ]}
          />
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Planes más vendidos</CardTitle>
              <CardDescription>Membresías activas o trial por plan.</CardDescription>
            </div>
          </CardHeader>
          <TrendChart data={plans.map((plan) => ({ name: plan.name, value: plan._count.subscriptions }))} />
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Auditoría reciente</CardTitle>
            <CardDescription>Acciones sensibles registradas por usuario y entidad.</CardDescription>
          </div>
          <Badge tone="cyan">AuditLog</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead>
              <tr>
                <Th>Acción</Th>
                <Th>Usuario</Th>
                <Th>Empresa</Th>
                <Th>Entidad</Th>
                <Th>Fecha</Th>
              </tr>
            </thead>
            <tbody>
              {latestLogs.map((log) => (
                <tr key={log.id}>
                  <Td>{log.action}</Td>
                  <Td>{log.user?.name ?? "Sistema"}</Td>
                  <Td>{log.company?.name ?? "Global"}</Td>
                  <Td>{log.entity}</Td>
                  <Td>{log.createdAt.toLocaleString("es-BO")}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
