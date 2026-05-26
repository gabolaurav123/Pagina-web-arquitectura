import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Bell, Building2, ChevronRight } from "lucide-react";
import { LogoutButton } from "@/components/app/logout-button";
import type { SessionUser } from "@/lib/auth/session";
import { initials } from "@/lib/utils";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function AppShell({
  children,
  user,
  nav,
  title,
  subtitle,
}: {
  children: ReactNode;
  user: SessionUser;
  nav: NavItem[];
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="blueprint-grid min-h-screen">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-black/35 p-4 backdrop-blur-xl lg:block">
          <Link href={user.role === "SUPER_ADMIN" ? "/admin" : "/empresa"} className="flex items-center gap-3 rounded-lg px-2 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300 text-zinc-950">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-white">LicitaPro Obras</p>
              <p className="text-xs text-zinc-500">ConstructorIA Bolivia</p>
            </div>
          </Link>

          <nav className="mt-8 space-y-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                <ChevronRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </Link>
            ))}
          </nav>

          <div className="mt-8 border-t border-white/10 pt-4">
            <LogoutButton />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070907]/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200">{title}</p>
                {subtitle ? <h1 className="mt-1 text-xl font-semibold text-white">{subtitle}</h1> : null}
              </div>
              <div className="flex items-center gap-3">
                <button className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300">
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-300" />
                </button>
                <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-300/15 text-sm font-semibold text-emerald-100">
                    {initials(user.name)}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-white">{user.name}</p>
                    <p className="text-xs text-zinc-500">{user.role.replaceAll("_", " ")}</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="w-full px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
