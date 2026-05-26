import { Role } from "@prisma/client";
import { UserPlus } from "lucide-react";
import { createAdminUserAction, deactivateUserAction } from "@/lib/actions/admin";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/data-table";

export default async function UsersPage() {
  const [users, companies] = await Promise.all([
    prisma.user.findMany({ where: { deletedAt: null }, include: { company: true }, orderBy: { createdAt: "desc" } }),
    prisma.company.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Crear usuario</CardTitle>
            <CardDescription>Asignación de rol y empresa desde SUPER_ADMIN.</CardDescription>
          </div>
          <UserPlus className="h-5 w-5 text-cyan-200" />
        </CardHeader>
        <form action={createAdminUserAction} className="grid gap-4">
          <Field label="Nombre" name="name" required />
          <Field label="Email" name="email" type="email" required />
          <Field label="Contraseña" name="password" type="password" required />
          <div className="space-y-2">
            <Label>Rol</Label>
            <Select name="role" defaultValue={Role.VIEWER}>
              {Object.values(Role).map((role) => <option key={role} value={role}>{role}</option>)}
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Empresa</Label>
            <Select name="companyId">
              <option value="">Sin empresa / SUPER_ADMIN</option>
              {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
            </Select>
          </div>
          <Button type="submit">Crear usuario</Button>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Usuarios</CardTitle>
            <CardDescription>Búsqueda y filtros se pueden ampliar sobre esta tabla.</CardDescription>
          </div>
          <Badge tone="green">{users.length} usuarios</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead>
              <tr>
                <Th>Usuario</Th>
                <Th>Rol</Th>
                <Th>Empresa</Th>
                <Th>Estado</Th>
                <Th>Acción</Th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <Td>
                    <p className="font-medium text-white">{user.name}</p>
                    <p className="text-xs text-zinc-500">{user.email ?? user.username}</p>
                  </Td>
                  <Td>{user.role}</Td>
                  <Td>{user.company?.name ?? "Global"}</Td>
                  <Td><Badge tone={user.status === "ACTIVE" ? "green" : "amber"}>{user.status}</Badge></Td>
                  <Td>
                    {user.status === "ACTIVE" ? (
                      <form action={deactivateUserAction}>
                        <input type="hidden" name="userId" value={user.id} />
                        <Button variant="secondary" className="h-8 px-3">Desactivar</Button>
                      </form>
                    ) : null}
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
      <Label>{label}</Label>
      <Input name={name} type={type} required={required} />
    </div>
  );
}
