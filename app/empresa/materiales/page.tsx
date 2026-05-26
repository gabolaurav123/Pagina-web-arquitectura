import { createMaterialAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { FormField, FormTextarea } from "@/components/app/form-field";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function MaterialsPage() {
  const user = await requireUser();
  const materials = await prisma.material.findMany({
    where: { companyId: user.companyId!, deletedAt: null },
    include: { supplier: true },
    orderBy: { updatedPriceAt: "desc" },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Nuevo material</CardTitle>
            <CardDescription>Precio propio, referencial y fuente.</CardDescription>
          </div>
        </CardHeader>
        <form action={createMaterialAction} className="grid gap-4">
          <FormField label="Nombre" name="name" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Categoría" name="category" required />
            <FormField label="Unidad" name="unit" required />
            <FormField label="Ciudad" name="city" />
            <FormField label="Departamento" name="department" />
            <FormField label="Precio referencial" name="referencePrice" type="number" />
            <FormField label="Precio propio" name="companyPrice" type="number" />
            <FormField label="Fuente" name="source" />
            <FormField label="Confianza %" name="confidence" type="number" defaultValue={70} />
          </div>
          <FormTextarea label="Observaciones" name="observations" />
          <Button>Guardar material</Button>
        </form>
      </Card>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Base de precios propia</CardTitle>
            <CardDescription>Comparación referencial vs propio/proveedor.</CardDescription>
          </div>
          <Badge tone="amber">Validar antes de ofertar</Badge>
        </CardHeader>
        <p className="mb-4 rounded-lg border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-100">
          Los precios son referenciales y deben validarse con proveedores antes de presentar una propuesta final.
        </p>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Material</Th><Th>Categoría</Th><Th>Ciudad</Th><Th>Referencial</Th><Th>Propio</Th><Th>Actualizado</Th></tr></thead>
            <tbody>
              {materials.map((material) => (
                <tr key={material.id}>
                  <Td>{material.name}</Td>
                  <Td>{material.category}</Td>
                  <Td>{material.city ?? "-"}</Td>
                  <Td>{formatMoney(Number(material.referencePrice ?? 0), material.currency)}</Td>
                  <Td>{formatMoney(Number(material.companyPrice ?? material.supplierPrice ?? 0), material.currency)}</Td>
                  <Td>{formatDate(material.updatedPriceAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
