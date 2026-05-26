import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  FileText,
  Layers3,
  LayoutDashboard,
  PackageCheck,
  Settings,
  Table2,
  Users,
  WalletCards,
} from "lucide-react";
import { Role } from "@prisma/client";
import { AppShell, type NavItem } from "@/components/app/app-shell";
import { requireUser } from "@/lib/auth/session";

const nav: NavItem[] = [
  { href: "/empresa", label: "Dashboard", icon: LayoutDashboard },
  { href: "/empresa/licitaciones", label: "Licitaciones", icon: FileText },
  { href: "/empresa/presupuestos", label: "Presupuestos", icon: Table2 },
  { href: "/empresa/apus", label: "APUs", icon: Layers3 },
  { href: "/empresa/materiales", label: "Materiales", icon: PackageCheck },
  { href: "/empresa/proveedores", label: "Proveedores", icon: BriefcaseBusiness },
  { href: "/empresa/cotizaciones", label: "Cotizaciones", icon: WalletCards },
  { href: "/empresa/documentos", label: "Documentos", icon: ClipboardCheck },
  { href: "/empresa/reportes", label: "Reportes", icon: BarChart3 },
  { href: "/empresa/usuarios", label: "Usuarios", icon: Users },
  { href: "/empresa/configuracion", label: "Configuración", icon: Settings },
  { href: "/empresa/perfil", label: "Perfil", icon: Building2 },
];

export default async function CompanyLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  if (user.role === Role.SUPER_ADMIN) redirect("/admin");
  return (
    <AppShell user={user} nav={nav} title="Panel de empresa" subtitle="Operación de licitaciones y costos">
      {children}
    </AppShell>
  );
}
