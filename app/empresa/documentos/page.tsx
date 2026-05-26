import { createDocumentAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { FormField, FormTextarea } from "@/components/app/form-field";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate } from "@/lib/utils";

export default async function DocumentsPage() {
  const user = await requireUser();
  const documents = await prisma.document.findMany({ where: { companyId: user.companyId!, deletedAt: null }, include: { tender: true, project: true }, orderBy: { createdAt: "desc" } });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader><div><CardTitle>Registrar documento</CardTitle><CardDescription>Metadatos documentales; los pliegos se suben desde licitaciones.</CardDescription></div></CardHeader>
        <form action={createDocumentAction} className="grid gap-4">
          <FormField label="Nombre" name="name" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Tipo" name="type" />
            <FormField label="Categoría" name="category" required />
            <FormField label="Fecha vencimiento" name="expiresAt" type="date" />
          </div>
          <FormTextarea label="Observaciones" name="observations" />
          <Button>Guardar documento</Button>
        </form>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Gestor documental</CardTitle><CardDescription>Búsqueda y vinculación por proyecto/licitación.</CardDescription></div><Badge tone="green">{documents.length}</Badge></CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Documento</Th><Th>Categoría</Th><Th>Estado</Th><Th>Vence</Th><Th>Vínculo</Th></tr></thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <Td>{doc.name}</Td>
                  <Td>{doc.category}</Td>
                  <Td><Badge tone={doc.status === "VIGENTE" ? "green" : "amber"}>{doc.status}</Badge></Td>
                  <Td>{formatDate(doc.expiresAt)}</Td>
                  <Td>{doc.tender?.name ?? doc.project?.name ?? "-"}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
