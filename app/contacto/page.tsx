import Link from "next/link";
import { Building2, Mail, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";

export default function ContactPage() {
  return (
    <main className="blueprint-grid min-h-screen px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300 text-zinc-950">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="font-semibold text-white">LicitaPro Obras</span>
        </Link>
        <Card className="mt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">Contacto</p>
          <h1 className="mt-3 text-4xl font-semibold text-white">Solicita una demo operativa</h1>
          <p className="mt-4 max-w-2xl text-zinc-400">
            Para activar un entorno productivo, configura Neon PostgreSQL, ejecuta migraciones y crea usuarios desde el panel SUPER_ADMIN.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <Mail className="h-5 w-5 text-cyan-200" />
              <p className="mt-3 text-white">ventas@licitapro.local</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <Phone className="h-5 w-5 text-emerald-200" />
              <p className="mt-3 text-white">+591 00000000</p>
            </div>
          </div>
          <div className="mt-8">
            <LinkButton href="/registro">Solicitar acceso</LinkButton>
          </div>
        </Card>
      </div>
    </main>
  );
}
