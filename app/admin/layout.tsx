import {
  Bot,
  Building2,
  CreditCard,
  Database,
  FileClock,
  Grid3X3,
  LayoutDashboard,
  Settings,
  Tags,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/app/app-shell";
import { requireUser } from "@/lib/auth/session";
import { Role } from "@prisma/client";

const nav: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/empresas", label: "Empresas", icon: Building2 },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
  { href: "/admin/planes", label: "Planes", icon: Tags },
  { href: "/admin/membresias", label: "Membresías", icon: CreditCard },
  { href: "/admin/precios-globales", label: "Precios globales", icon: Database },
  { href: "/admin/categorias", label: "Categorías", icon: Grid3X3 },
  { href: "/admin/configuracion-ia", label: "Configuración IA", icon: Bot },
  { href: "/admin/auditoria", label: "Auditoría", icon: FileClock },
  { href: "/admin/configuracion-general", label: "Configuración", icon: Settings },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser([Role.SUPER_ADMIN]);
  return (
    <AppShell user={user} nav={nav} title="SUPER_ADMIN" subtitle="Administración global">
      {children}
    </AppShell>
  );
}
