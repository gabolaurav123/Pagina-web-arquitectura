import Link from "next/link";
import { Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function RecoverPage() {
  return (
    <main className="blueprint-grid flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <Mail className="h-8 w-8 text-cyan-200" />
        <h1 className="mt-5 text-2xl font-semibold text-white">Recuperar contraseña</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          La recuperación por email queda preparada para una versión con proveedor SMTP configurado.
        </p>
        <form className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" placeholder="tu@empresa.com" />
          </div>
          <Button type="button" className="w-full">Preparar recuperación</Button>
        </form>
        <Link href="/login" className="mt-6 inline-block text-sm text-cyan-200">Volver al login</Link>
      </Card>
    </main>
  );
}
