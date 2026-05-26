"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    const data = (await response.json()) as { redirectTo?: string };
    router.push(data.redirectTo ?? "/");
    router.refresh();
  }

  return (
    <Button type="button" variant="ghost" onClick={logout} className="w-full justify-start">
      <LogOut className="h-4 w-4" />
      Salir
    </Button>
  );
}
