import { Settings } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function GeneralSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Configuración general</CardTitle>
          <CardDescription>Preparado para marca, storage, email, impuestos y parámetros globales.</CardDescription>
        </div>
        <Settings className="h-5 w-5 text-cyan-200" />
      </CardHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {[
          ["Storage", "Local en desarrollo, preparado para S3 o Cloudflare R2."],
          ["Email", "Alertas por email disponibles cuando se configure SMTP/transaccional."],
          ["Seguridad", "JWT httpOnly, bcrypt y auditoría de acciones importantes."],
          ["Deploy", "Listo para Vercel, Railway o Render con DATABASE_URL de Neon."],
        ].map(([title, copy]) => (
          <div key={title} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <h3 className="font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">{copy}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
