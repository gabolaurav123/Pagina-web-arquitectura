import Link from "next/link";
import { Suspense } from "react";
import { Building2 } from "lucide-react";
import { LoginForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="blueprint-grid flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300 text-zinc-950">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-white">LicitaPro Obras</p>
            <p className="text-xs text-zinc-500">Acceso seguro</p>
          </div>
        </Link>
        <h1 className="text-2xl font-semibold text-white">Entrar al panel</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Usa tu usuario, email y contraseña para continuar.</p>
        <div className="mt-6">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
        <div className="mt-6 flex items-center justify-between text-sm text-zinc-400">
          <Link href="/recuperar" className="hover:text-white">Recuperar contraseña</Link>
          <Link href="/registro" className="text-cyan-200 hover:text-cyan-100">Crear cuenta</Link>
        </div>
      </Card>
    </main>
  );
}
