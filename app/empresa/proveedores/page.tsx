import { createSupplierAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { FormField, FormTextarea } from "@/components/app/form-field";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export default async function SuppliersPage() {
  const user = await requireUser();
  const suppliers = await prisma.supplier.findMany({
    where: { companyId: user.companyId!, deletedAt: null },
    include: { _count: { select: { quotes: true, materials: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader><div><CardTitle>Nuevo proveedor</CardTitle><CardDescription>Datos comerciales, contacto y condiciones.</CardDescription></div></CardHeader>
        <form action={createSupplierAction} className="grid gap-4">
          <FormField label="Nombre" name="name" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Categoría" name="category" />
            <FormField label="Ciudad" name="city" />
            <FormField label="Contacto" name="contact" />
            <FormField label="Teléfono" name="phone" />
            <FormField label="Email" name="email" type="email" />
            <FormField label="NIT" name="nit" />
            <FormField label="Tiempo de entrega" name="deliveryTime" />
            <FormField label="Condiciones de pago" name="paymentTerms" />
            <FormField label="Calificación" name="rating" type="number" defaultValue={3} />
          </div>
          <FormTextarea label="Dirección" name="address" />
          <FormTextarea label="Observaciones" name="observations" />
          <Button>Guardar proveedor</Button>
        </form>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Proveedores</CardTitle><CardDescription>Base para cotizaciones y actualización de precios.</CardDescription></div><Badge tone="green">{suppliers.length}</Badge></CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Proveedor</Th><Th>Categoría</Th><Th>Contacto</Th><Th>Rating</Th><Th>Uso</Th></tr></thead>
            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <Td><p className="font-medium text-white">{supplier.name}</p><p className="text-xs text-zinc-500">{supplier.city}</p></Td>
                  <Td>{supplier.category ?? "-"}</Td>
                  <Td>{supplier.contact ?? "-"} · {supplier.phone ?? "-"}</Td>
                  <Td>{supplier.rating}/5</Td>
                  <Td>{supplier._count.quotes} cotiz. · {supplier._count.materials} materiales</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
