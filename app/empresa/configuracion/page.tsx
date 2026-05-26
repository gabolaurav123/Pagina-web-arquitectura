import { Building2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export default async function CompanySettingsPage() {
  const user = await requireUser();
  const company = await prisma.company.findUnique({ where: { id: user.companyId! }, include: { subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 } } });

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader><div><CardTitle>Datos de empresa</CardTitle><CardDescription>Base para reportes, PDFs y control documental.</CardDescription></div><Building2 className="h-5 w-5 text-cyan-200" /></CardHeader>
        <div className="grid gap-3 text-sm text-zinc-300">
          <Info label="Nombre" value={company?.name} />
          <Info label="NIT" value={company?.nit} />
          <Info label="Ciudad" value={company?.city} />
          <Info label="Email" value={company?.email} />
          <Info label="Teléfono" value={company?.phone} />
        </div>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Membresía</CardTitle><CardDescription>Límites y módulos activos por plan.</CardDescription></div><ShieldCheck className="h-5 w-5 text-emerald-200" /></CardHeader>
        <Badge tone="green">{company?.subscriptions[0]?.status ?? "Sin estado"}</Badge>
        <h2 className="mt-4 text-3xl font-semibold text-white">{company?.subscriptions[0]?.plan.name ?? "Sin plan"}</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-400">{company?.subscriptions[0]?.plan.description}</p>
      </Card>
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3"><span className="text-zinc-500">{label}: </span>{value ?? "-"}</div>;
}
