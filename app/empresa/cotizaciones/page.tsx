import { createQuoteAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { FormField, FormTextarea } from "@/components/app/form-field";
import { Select } from "@/components/ui/input";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function QuotesPage() {
  const user = await requireUser();
  const [quotes, suppliers] = await Promise.all([
    prisma.supplierQuote.findMany({ where: { companyId: user.companyId!, deletedAt: null }, include: { supplier: true, items: true }, orderBy: { createdAt: "desc" } }),
    prisma.supplier.findMany({ where: { companyId: user.companyId!, deletedAt: null }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader><div><CardTitle>Nueva cotización</CardTitle><CardDescription>Registra ítem principal y proveedor para comparar.</CardDescription></div></CardHeader>
        <form action={createQuoteAction} className="grid gap-4">
          <FormField label="Título" name="title" required />
          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">Proveedor</label>
            <Select name="supplierId" required>{suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Validez" name="validityDate" type="date" />
            <FormField label="Ítem" name="itemName" required />
            <FormField label="Unidad" name="unit" defaultValue="und" />
            <FormField label="Cantidad" name="quantity" type="number" required />
            <FormField label="Precio unitario" name="unitPrice" type="number" required />
            <FormField label="Tiempo de entrega" name="deliveryTime" />
          </div>
          <FormTextarea label="Observaciones" name="observations" />
          <Button>Guardar cotización</Button>
        </form>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Cotizaciones</CardTitle><CardDescription>Comparación por total, entrega y estado.</CardDescription></div><Badge tone="cyan">{quotes.length}</Badge></CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Cotización</Th><Th>Proveedor</Th><Th>Estado</Th><Th>Total</Th><Th>Validez</Th><Th>Recomendación</Th></tr></thead>
            <tbody>
              {quotes.map((quote) => {
                const total = quote.items.reduce((sum, item) => sum + Number(item.subtotal), 0);
                const cheapest = total === Math.min(...quotes.map((q) => q.items.reduce((s, i) => s + Number(i.subtotal), 0)));
                return (
                  <tr key={quote.id}>
                    <Td>{quote.title}</Td>
                    <Td>{quote.supplier.name}</Td>
                    <Td><Badge tone={quote.status === "RECIBIDA" ? "green" : "amber"}>{quote.status}</Badge></Td>
                    <Td>{formatMoney(total, quote.currency)}</Td>
                    <Td>{formatDate(quote.validityDate)}</Td>
                    <Td>{cheapest ? <Badge tone="green">Más barata</Badge> : <Badge>Comparar</Badge>}</Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
