import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/data-table";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate, formatMoney, tenderStatusLabels } from "@/lib/utils";

export default async function TendersPage() {
  const user = await requireUser();
  const tenders = await prisma.tender.findMany({
    where: { companyId: user.companyId!, deletedAt: null },
    include: { analysis: true, _count: { select: { files: true, requirements: true, checklistItems: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Licitaciones</CardTitle>
          <CardDescription>Crea, adjunta pliegos y genera checklist/matriz con IA o demo.</CardDescription>
        </div>
        <LinkButton href="/empresa/licitaciones/nueva">
          <Plus className="h-4 w-4" />
          Nueva licitación
        </LinkButton>
      </CardHeader>
      <div className="overflow-x-auto">
        <Table>
          <thead><tr><Th>Licitación</Th><Th>Entidad</Th><Th>Monto</Th><Th>Estado</Th><Th>Vence</Th><Th>IA</Th><Th>Acción</Th></tr></thead>
          <tbody>
            {tenders.map((tender) => (
              <tr key={tender.id}>
                <Td>
                  <p className="font-medium text-white">{tender.name}</p>
                  <p className="text-xs text-zinc-500">{tender.code ?? "Sin código"} · {tender._count.files} archivos</p>
                </Td>
                <Td>{tender.entity ?? "-"}</Td>
                <Td>{formatMoney(Number(tender.referenceAmount ?? 0))}</Td>
                <Td><Badge tone={tender.status === "GANADA" ? "green" : tender.status === "PERDIDA" ? "red" : "cyan"}>{tenderStatusLabels[tender.status]}</Badge></Td>
                <Td>{formatDate(tender.submissionDeadline)}</Td>
                <Td>{tender.analysis ? <Badge tone="green">Analizada</Badge> : <Badge tone="amber">Pendiente</Badge>}</Td>
                <Td>
                  <Link href={`/empresa/licitaciones/${tender.id}`} className="inline-flex items-center gap-2 text-sm text-cyan-200 hover:text-cyan-100">
                    <FileText className="h-4 w-4" />
                    Ver detalle
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}
