import { createApuAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { FormField, FormTextarea } from "@/components/app/form-field";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function ApusPage() {
  const user = await requireUser();
  const apus = await prisma.unitPriceAnalysis.findMany({
    where: { companyId: user.companyId!, deletedAt: null },
    include: { materials: true, labor: true, equipment: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Crear APU</CardTitle>
            <CardDescription>Versión rápida; luego puede ampliarse por materiales, mano de obra y equipos.</CardDescription>
          </div>
        </CardHeader>
        <form action={createApuAction} className="grid gap-4">
          <FormField label="Nombre del ítem" name="name" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Código" name="code" />
            <FormField label="Unidad" name="unit" required />
            <FormField label="Categoría" name="category" />
            <FormField label="Ciudad" name="city" />
            <FormField label="Rendimiento" name="performance" type="number" defaultValue={1} />
            <FormField label="Costo directo" name="directCost" type="number" required />
            <FormField label="Gastos generales %" name="overheadPct" type="number" defaultValue={10} />
            <FormField label="Utilidad %" name="profitPct" type="number" defaultValue={12} />
          </div>
          <FormTextarea label="Descripción" name="description" />
          <FormTextarea label="Observaciones" name="observations" />
          <Button>Guardar APU</Button>
        </form>
      </Card>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>APUs registrados</CardTitle>
            <CardDescription>Plantillas aplicables a ítems de presupuesto.</CardDescription>
          </div>
          <Badge tone="cyan">{apus.length} APUs</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>APU</Th><Th>Categoría</Th><Th>Unidad</Th><Th>Costo directo</Th><Th>P. final</Th><Th>Actualizado</Th></tr></thead>
            <tbody>
              {apus.map((apu) => (
                <tr key={apu.id}>
                  <Td>{apu.name}</Td>
                  <Td>{apu.category ?? "-"}</Td>
                  <Td>{apu.unit}</Td>
                  <Td>{formatMoney(Number(apu.directCost))}</Td>
                  <Td>{formatMoney(Number(apu.finalUnitPrice))}</Td>
                  <Td>{formatDate(apu.updatedAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
