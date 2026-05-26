import { prisma } from "@/lib/db/prisma";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";

export default async function AuditPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: true, company: true },
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Auditoría</CardTitle>
          <CardDescription>Quién creó, editó, eliminó o cambió entidades sensibles.</CardDescription>
        </div>
      </CardHeader>
      <div className="overflow-x-auto">
        <Table>
          <thead><tr><Th>Fecha</Th><Th>Usuario</Th><Th>Empresa</Th><Th>Acción</Th><Th>Entidad</Th><Th>ID</Th></tr></thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <Td>{log.createdAt.toLocaleString("es-BO")}</Td>
                <Td>{log.user?.name ?? "Sistema"}</Td>
                <Td>{log.company?.name ?? "Global"}</Td>
                <Td>{log.action}</Td>
                <Td>{log.entity}</Td>
                <Td className="font-mono text-xs text-zinc-500">{log.entityId ?? "-"}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}
