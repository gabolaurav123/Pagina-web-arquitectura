import { Grid3X3 } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CategoriesPage() {
  const categories = await prisma.systemSetting.findMany({
    where: { key: { startsWith: "category:" } },
    orderBy: { key: "asc" },
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Categorías de obra</CardTitle>
          <CardDescription>Catálogo inicial administrable para capítulos, materiales y APUs.</CardDescription>
        </div>
        <Grid3X3 className="h-5 w-5 text-cyan-200" />
      </CardHeader>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const value = category.value as { name?: string; active?: boolean };
          return (
            <div key={category.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <p className="font-medium text-white">{value.name ?? category.key.replace("category:", "")}</p>
              <p className="mt-1 text-sm text-zinc-500">{value.active ? "Activa" : "Inactiva"}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
