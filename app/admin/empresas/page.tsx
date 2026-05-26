import { Building2, Plus } from "lucide-react";
import { createCompanyAction, setCompanySuspendedAction, softDeleteCompanyAction } from "@/lib/actions/admin";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/data-table";

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    where: { deletedAt: null },
    include: { subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 }, _count: { select: { users: true, budgets: true, tenders: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Crear empresa</CardTitle>
            <CardDescription>Alta manual con membresía trial en plan Básico.</CardDescription>
          </div>
          <Building2 className="h-5 w-5 text-cyan-200" />
        </CardHeader>
        <form action={createCompanyAction} className="grid gap-4">
          <Field label="Nombre" name="name" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="NIT" name="nit" />
            <Field label="Email" name="email" type="email" />
            <Field label="Teléfono" name="phone" />
            <Field label="Ciudad" name="city" />
            <Field label="Departamento" name="department" />
            <Field label="Dirección" name="address" />
          </div>
          <Button type="submit">
            <Plus className="h-4 w-4" />
            Crear empresa
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Empresas</CardTitle>
            <CardDescription>Suspensión, activación y soft delete.</CardDescription>
          </div>
          <Badge tone="green">{companies.length} registros</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead>
              <tr>
                <Th>Empresa</Th>
                <Th>Membresía</Th>
                <Th>Uso</Th>
                <Th>Estado</Th>
                <Th>Acciones</Th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company.id}>
                  <Td>
                    <p className="font-medium text-white">{company.name}</p>
                    <p className="text-xs text-zinc-500">{company.city ?? "Sin ciudad"}</p>
                  </Td>
                  <Td>{company.subscriptions[0]?.plan.name ?? "Sin plan"}</Td>
                  <Td>{company._count.users} usuarios · {company._count.budgets} presup. · {company._count.tenders} licit.</Td>
                  <Td><Badge tone={company.isSuspended ? "red" : "green"}>{company.isSuspended ? "Suspendida" : "Activa"}</Badge></Td>
                  <Td>
                    <div className="flex gap-2">
                      <form action={setCompanySuspendedAction}>
                        <input type="hidden" name="companyId" value={company.id} />
                        <input type="hidden" name="isSuspended" value={String(!company.isSuspended)} />
                        <Button variant="secondary" className="h-8 px-3" type="submit">{company.isSuspended ? "Activar" : "Suspender"}</Button>
                      </form>
                      <form action={softDeleteCompanyAction}>
                        <input type="hidden" name="companyId" value={company.id} />
                        <Button variant="danger" className="h-8 px-3" type="submit">Eliminar</Button>
                      </form>
                    </div>
                  </Td>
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
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} />
    </div>
  );
}
