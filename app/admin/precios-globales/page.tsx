import { createGlobalMaterialAction } from "@/lib/actions/admin";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/data-table";
import { formatMoney } from "@/lib/utils";

export default async function GlobalPricesPage() {
  const materials = await prisma.material.findMany({
    where: { companyId: null, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Material global</CardTitle>
            <CardDescription>Precio referencial administrado por plataforma.</CardDescription>
          </div>
        </CardHeader>
        <form action={createGlobalMaterialAction} className="grid gap-4">
          <Field label="Nombre" name="name" required />
          <Field label="Categoría" name="category" required />
          <Field label="Unidad" name="unit" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ciudad" name="city" />
            <Field label="Departamento" name="department" />
            <Field label="Precio referencial" name="referencePrice" type="number" required />
            <Field label="Fuente" name="source" />
          </div>
          <Button>Guardar precio</Button>
        </form>
      </Card>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Base referencial</CardTitle>
            <CardDescription>Filtrable por ciudad y categoría en futuras iteraciones.</CardDescription>
          </div>
          <Badge tone="amber">Validar con proveedores</Badge>
        </CardHeader>
        <p className="mb-4 rounded-lg border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-100">
          Los precios son referenciales y deben validarse con proveedores antes de presentar una propuesta final.
        </p>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Material</Th><Th>Categoría</Th><Th>Ciudad</Th><Th>Precio</Th><Th>Confianza</Th></tr></thead>
            <tbody>
              {materials.map((material) => (
                <tr key={material.id}>
                  <Td>{material.name}</Td>
                  <Td>{material.category}</Td>
                  <Td>{material.city ?? "Global"}</Td>
                  <Td>{formatMoney(Number(material.referencePrice ?? 0), material.currency)}</Td>
                  <Td>{material.confidence}%</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return <div className="space-y-2"><Label>{label}</Label><Input name={name} type={type} required={required} /></div>;
}
