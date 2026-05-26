import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function ReportsPage() {
  const user = await requireUser();
  const [budgets, tenders, quotes] = await Promise.all([
    prisma.budget.findMany({ where: { companyId: user.companyId!, deletedAt: null }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.tender.findMany({ where: { companyId: user.companyId!, deletedAt: null }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.supplierQuote.findMany({ where: { companyId: user.companyId!, deletedAt: null }, include: { supplier: true, items: true }, take: 10 }),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Reporte de presupuesto", "Excel y PDF por presupuesto", FileSpreadsheet],
          ["Matriz de cumplimiento", "Disponible en detalle de licitación", FileText],
          ["Comparación proveedores", "Totales por cotización", Download],
        ].map(([title, copy, Icon]) => (
          <Card key={title as string}>
            <Icon className="h-5 w-5 text-cyan-200" />
            <h2 className="mt-4 font-semibold text-white">{title as string}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">{copy as string}</p>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Presupuestos exportables</CardTitle>
            <CardDescription>PDF elegante y Excel editable.</CardDescription>
          </div>
          <Badge tone="green">{budgets.length}</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Presupuesto</Th><Th>Total</Th><Th>Fecha</Th><Th>Excel</Th><Th>PDF</Th></tr></thead>
            <tbody>
              {budgets.map((budget) => (
                <tr key={budget.id}>
                  <Td>{budget.name}</Td>
                  <Td>{formatMoney(Number(budget.finalTotal), budget.currency)}</Td>
                  <Td>{formatDate(budget.date)}</Td>
                  <Td><a className="text-cyan-200" href={`/api/budgets/${budget.id}/export/excel`}>Descargar</a></Td>
                  <Td><a className="text-emerald-200" href={`/api/budgets/${budget.id}/export/pdf`}>Descargar</a></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><div><CardTitle>Licitaciones</CardTitle><CardDescription>Resumen ejecutivo y estado.</CardDescription></div></CardHeader>
          <Table><thead><tr><Th>Licitación</Th><Th>Estado</Th><Th>Vence</Th></tr></thead><tbody>{tenders.map((tender) => <tr key={tender.id}><Td>{tender.name}</Td><Td>{tender.status}</Td><Td>{formatDate(tender.submissionDeadline)}</Td></tr>)}</tbody></Table>
        </Card>
        <Card>
          <CardHeader><div><CardTitle>Comparación de proveedores</CardTitle><CardDescription>Cálculo de proveedor más barato por cotización.</CardDescription></div></CardHeader>
          <Table>
            <thead><tr><Th>Cotización</Th><Th>Proveedor</Th><Th>Total</Th></tr></thead>
            <tbody>{quotes.map((quote) => <tr key={quote.id}><Td>{quote.title}</Td><Td>{quote.supplier.name}</Td><Td>{formatMoney(quote.items.reduce((sum, item) => sum + Number(item.subtotal), 0), quote.currency)}</Td></tr>)}</tbody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
