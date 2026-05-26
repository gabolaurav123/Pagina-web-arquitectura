import { createTenderAction } from "@/lib/actions/company";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormTextarea } from "@/components/app/form-field";

export default function NewTenderPage() {
  return (
    <Card className="mx-auto max-w-4xl">
      <CardHeader>
        <div>
          <CardTitle>Nueva licitación</CardTitle>
          <CardDescription>Registra datos mínimos y luego adjunta el pliego para analizarlo.</CardDescription>
        </div>
      </CardHeader>
      <form action={createTenderAction} className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Nombre" name="name" required />
          <FormField label="Código o referencia" name="code" />
          <FormField label="Entidad convocante" name="entity" />
          <FormField label="Departamento" name="department" />
          <FormField label="Ciudad" name="city" />
          <FormField label="Monto referencial" name="referenceAmount" type="number" />
          <FormField label="Fecha límite" name="submissionDeadline" type="date" />
          <FormField label="Probabilidad (%)" name="participationProbability" type="number" defaultValue={50} />
        </div>
        <FormTextarea label="Observaciones" name="observations" />
        <Button>Crear licitación</Button>
      </form>
    </Card>
  );
}
