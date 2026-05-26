import { notFound } from "next/navigation";
import { ChecklistState, RequirementState } from "@prisma/client";
import { Bot, FileUp, ShieldAlert } from "lucide-react";
import { updateChecklistItemAction, updateRequirementAction } from "@/lib/actions/company";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/data-table";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDate, formatMoney, tenderStatusLabels } from "@/lib/utils";

export default async function TenderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const tender = await prisma.tender.findFirst({
    where: { id, companyId: user.companyId!, deletedAt: null },
    include: {
      files: true,
      analysis: true,
      requirements: { orderBy: { createdAt: "asc" } },
      checklistItems: { orderBy: { createdAt: "asc" } },
      budgets: true,
    },
  });

  if (!tender) notFound();

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">{tender.code ?? "Licitación"}</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">{tender.name}</h1>
            <p className="mt-2 text-sm text-zinc-400">{tender.entity ?? "Entidad no registrada"} · {tender.city ?? "Ciudad no registrada"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="cyan">{tenderStatusLabels[tender.status]}</Badge>
            <Badge tone="amber">{formatMoney(Number(tender.referenceAmount ?? 0))}</Badge>
            <Badge tone="green">Vence {formatDate(tender.submissionDeadline)}</Badge>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Pliegos y análisis IA</CardTitle>
              <CardDescription>PDF/DOCX se guarda localmente para desarrollo.</CardDescription>
            </div>
            <FileUp className="h-5 w-5 text-cyan-200" />
          </CardHeader>
          <form action={`/api/tenders/${tender.id}/upload`} method="post" encType="multipart/form-data" className="space-y-4">
            <input name="file" type="file" accept=".pdf,.doc,.docx,.txt" className="block w-full rounded-lg border border-white/10 bg-black/30 p-3 text-sm text-zinc-300" required />
            <Button type="submit" variant="secondary">Subir archivo</Button>
          </form>
          <form action={`/api/tenders/${tender.id}/analyze`} method="post" className="mt-4">
            <Button type="submit">
              <Bot className="h-4 w-4" />
              Analizar licitación
            </Button>
          </form>
          <div className="mt-6 space-y-2">
            {tender.files.map((file) => (
              <div key={file.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-zinc-300">
                {file.originalName} · {(file.size / 1024).toFixed(1)} KB
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Resumen ejecutivo</CardTitle>
              <CardDescription>La IA no afirma cumplimiento sin documentos vinculados.</CardDescription>
            </div>
            <Badge tone={tender.analysis?.status === "SUCCESS" ? "green" : "amber"}>{tender.analysis?.status ?? "Sin análisis"}</Badge>
          </CardHeader>
          {tender.analysis ? (
            <div className="space-y-4">
              <p className="text-sm leading-7 text-zinc-300">{tender.analysis.summary}</p>
              <div className="grid gap-3 md:grid-cols-2">
                <Info title="Objeto" value={tender.analysis.object ?? tender.object ?? "-"} />
                <Info title="Entidad" value={tender.analysis.entity ?? tender.entity ?? "-"} />
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-300/20 bg-amber-300/10 p-4 text-sm text-amber-100">
              Sube un pliego y ejecuta el análisis para generar requisitos, checklist y matriz.
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Matriz de cumplimiento</CardTitle>
            <CardDescription>Requisitos legales, administrativos, técnicos y económicos.</CardDescription>
          </div>
          <ShieldAlert className="h-5 w-5 text-amber-200" />
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Requisito</Th><Th>Tipo</Th><Th>Documento</Th><Th>Riesgo</Th><Th>Estado</Th><Th>Observación</Th></tr></thead>
            <tbody>
              {tender.requirements.map((requirement) => (
                <tr key={requirement.id}>
                  <Td>{requirement.requirement}</Td>
                  <Td>{requirement.type}</Td>
                  <Td>{requirement.requiredDocument ?? "-"}</Td>
                  <Td><Badge tone={requirement.risk === "CRITICO" ? "red" : requirement.risk === "ALTO" ? "amber" : "green"}>{requirement.risk}</Badge></Td>
                  <Td>
                    <form action={updateRequirementAction} className="flex min-w-72 gap-2">
                      <input type="hidden" name="requirementId" value={requirement.id} />
                      <Select name="state" defaultValue={requirement.state} className="h-8">
                        {Object.values(RequirementState).map((state) => <option key={state} value={state}>{state}</option>)}
                      </Select>
                      <Button variant="secondary" className="h-8 px-3">Guardar</Button>
                    </form>
                  </Td>
                  <Td>
                    <form action={updateRequirementAction} className="min-w-72 space-y-2">
                      <input type="hidden" name="requirementId" value={requirement.id} />
                      <input type="hidden" name="state" value={requirement.state} />
                      <Textarea name="observation" defaultValue={requirement.observation ?? ""} className="min-h-16" />
                      <Button variant="ghost" className="h-8 px-3">Actualizar</Button>
                    </form>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Checklist documental</CardTitle>
            <CardDescription>Editable por categoría y estado.</CardDescription>
          </div>
        </CardHeader>
        <div className="grid gap-3 md:grid-cols-2">
          {tender.checklistItems.map((item) => (
            <form key={item.id} action={updateChecklistItemAction} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <input type="hidden" name="itemId" value={item.id} />
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">{item.category}</p>
              <h3 className="mt-2 font-semibold text-white">{item.title}</h3>
              <p className="mt-1 text-sm text-zinc-400">{item.description}</p>
              <div className="mt-4 flex gap-2">
                <Select name="status" defaultValue={item.status}>
                  {Object.values(ChecklistState).map((status) => <option key={status} value={status}>{status}</option>)}
                </Select>
                <Button variant="secondary">Guardar</Button>
              </div>
            </form>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Info({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">{title}</p>
      <p className="mt-2 text-sm leading-6 text-zinc-200">{value}</p>
    </div>
  );
}
