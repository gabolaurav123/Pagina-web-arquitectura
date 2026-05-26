import { UserCircle2 } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <div>
          <CardTitle>Perfil</CardTitle>
          <CardDescription>Datos de sesión y permisos efectivos.</CardDescription>
        </div>
        <UserCircle2 className="h-5 w-5 text-cyan-200" />
      </CardHeader>
      <div className="grid gap-3 text-sm text-zinc-300">
        <p><span className="text-zinc-500">Nombre:</span> {user.name}</p>
        <p><span className="text-zinc-500">Email:</span> {user.email ?? "-"}</p>
        <p><span className="text-zinc-500">Usuario:</span> {user.username ?? "-"}</p>
        <p><span className="text-zinc-500">Rol:</span> {user.role}</p>
      </div>
    </Card>
  );
}
