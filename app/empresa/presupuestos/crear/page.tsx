import { createBudgetAction } from "@/lib/actions/company";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormTextarea } from "@/components/app/form-field";

export default function CreateBudgetPage() {
  return (
    <Card className="mx-auto max-w-4xl">
      <CardHeader>
        <div>
          <CardTitle>Crear presupuesto</CardTitle>
          <CardDescription>Se generan capítulos base para empezar a cargar ítems.</CardDescription>
        </div>
      </CardHeader>
      <form action={createBudgetAction} className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Nombre" name="name" required />
          <FormField label="Código" name="code" />
          <FormField label="Cliente" name="client" />
          <FormField label="Ciudad" name="city" />
          <FormField label="Departamento" name="department" />
          <FormField label="Gastos generales %" name="overheadPct" type="number" defaultValue={10} />
          <FormField label="Utilidad %" name="profitPct" type="number" defaultValue={12} />
          <FormField label="Impuestos %" name="taxPct" type="number" defaultValue={13} />
        </div>
        <FormTextarea label="Descripción" name="description" />
        <FormTextarea label="Observaciones" name="observations" />
        <Button>Crear presupuesto</Button>
      </form>
    </Card>
  );
}
