import { Role } from "@prisma/client";
import { createCompanyUserAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { FormField } from "@/components/app/form-field";
import { Select } from "@/components/ui/input";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { canManageCompanyUsers } from "@/lib/permissions";

export default async function CompanyUsersPage() {
  const user = await requireUser();
  const users = await prisma.user.findMany({ where: { companyId: user.companyId!, deletedAt: null }, orderBy: { createdAt: "desc" } });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader><div><CardTitle>Crear usuario empresa</CardTitle><CardDescription>Roles operativos por empresa.</CardDescription></div></CardHeader>
        {canManageCompanyUsers(user.role) ? (
          <form action={createCompanyUserAction} className="grid gap-4">
            <FormField label="Nombre" name="name" required />
            <FormField label="Email" name="email" type="email" required />
            <FormField label="Contraseña" name="password" type="password" required />
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">Rol</label>
              <Select name="role" defaultValue={Role.VIEWER}>
                {[Role.COMPANY_ADMIN, Role.ESTIMATOR, Role.ACCOUNTING, Role.VIEWER].map((role) => <option key={role} value={role}>{role}</option>)}
              </Select>
            </div>
            <Button>Crear usuario</Button>
          </form>
        ) : (
          <p className="text-sm text-zinc-400">Tu rol no permite administrar usuarios.</p>
        )}
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Usuarios de la empresa</CardTitle><CardDescription>Control multiusuario por membresía.</CardDescription></div><Badge tone="green">{users.length}</Badge></CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Usuario</Th><Th>Rol</Th><Th>Estado</Th><Th>Último acceso</Th></tr></thead>
            <tbody>{users.map((item) => <tr key={item.id}><Td><p className="font-medium text-white">{item.name}</p><p className="text-xs text-zinc-500">{item.email}</p></Td><Td>{item.role}</Td><Td><Badge tone={item.status === "ACTIVE" ? "green" : "amber"}>{item.status}</Badge></Td><Td>{item.lastLoginAt?.toLocaleString("es-BO") ?? "-"}</Td></tr>)}</tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
