import { saveAiSettingsAction } from "@/lib/actions/admin";
import { prisma } from "@/lib/db/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/data-table";

export default async function AiSettingsPage() {
  const [setting, logs] = await Promise.all([
    prisma.systemSetting.findUnique({ where: { key: "ai:settings" } }),
    prisma.aiUsageLog.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { user: true } }),
  ]);
  const value = (setting?.value ?? {}) as { enabled?: boolean; monthlyLimit?: number; tenderPrompt?: string; budgetPrompt?: string };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Configuración IA</CardTitle>
            <CardDescription>Prompts base y límites preparados por plan.</CardDescription>
          </div>
        </CardHeader>
        <form action={saveAiSettingsAction} className="space-y-4">
          <label className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-zinc-200">
            <input name="enabled" type="checkbox" defaultChecked={value.enabled !== false} className="accent-cyan-300" />
            Activar IA
          </label>
          <div className="space-y-2">
            <Label>Límite mensual</Label>
            <Input name="monthlyLimit" type="number" defaultValue={value.monthlyLimit ?? 1000} />
          </div>
          <div className="space-y-2">
            <Label>Prompt base para pliegos</Label>
            <Textarea name="tenderPrompt" defaultValue={value.tenderPrompt ?? ""} />
          </div>
          <div className="space-y-2">
            <Label>Prompt base para presupuestos</Label>
            <Textarea name="budgetPrompt" defaultValue={value.budgetPrompt ?? ""} />
          </div>
          <Button>Guardar IA</Button>
        </form>
      </Card>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Consumo y errores IA</CardTitle>
            <CardDescription>Registros de análisis real o fallback demo.</CardDescription>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Feature</Th><Th>Estado</Th><Th>Usuario</Th><Th>Tokens</Th><Th>Error</Th></tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <Td>{log.feature}</Td>
                  <Td>{log.status}</Td>
                  <Td>{log.user?.name ?? "Sistema"}</Td>
                  <Td>{log.tokens}</Td>
                  <Td>{log.error ?? "-"}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
