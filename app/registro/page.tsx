import Link from "next/link";
import { Building2 } from "lucide-react";
import { RegisterForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <main className="blueprint-grid flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300 text-zinc-950">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-white">LicitaPro Obras</p>
            <p className="text-xs text-zinc-500">Registro de empresa</p>
          </div>
        </Link>
        <h1 className="text-2xl font-semibold text-white">Crear empresa</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">El registro crea una empresa con owner y membresía trial.</p>
        <div className="mt-6">
          <RegisterForm />
        </div>
      </Card>
    </main>
  );
}
