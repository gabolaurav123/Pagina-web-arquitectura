import { SubscriptionStatus } from "@prisma/client";
import { updateSubscriptionStatusAction } from "@/lib/actions/admin";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/data-table";
import { formatDate } from "@/lib/utils";

export default async function MembershipsPage() {
  const subscriptions = await prisma.subscription.findMany({
    include: { company: true, plan: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Membresías</CardTitle>
          <CardDescription>Cambia estados, extiende manualmente y revisa vencimientos.</CardDescription>
        </div>
        <Badge tone="cyan">{subscriptions.length} membresías</Badge>
      </CardHeader>
      <div className="overflow-x-auto">
        <Table>
          <thead>
            <tr>
              <Th>Empresa</Th>
              <Th>Plan</Th>
              <Th>Estado</Th>
              <Th>Inicio</Th>
              <Th>Fin</Th>
              <Th>Actualizar</Th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((subscription) => (
              <tr key={subscription.id}>
                <Td>{subscription.company.name}</Td>
                <Td>{subscription.plan.name}</Td>
                <Td><Badge tone={subscription.status === "ACTIVE" ? "green" : subscription.status === "SUSPENDED" ? "red" : "amber"}>{subscription.status}</Badge></Td>
                <Td>{formatDate(subscription.startsAt)}</Td>
                <Td>{formatDate(subscription.endsAt)}</Td>
                <Td>
                  <form action={updateSubscriptionStatusAction} className="flex gap-2">
                    <input type="hidden" name="subscriptionId" value={subscription.id} />
                    <Select name="status" defaultValue={subscription.status} className="h-8">
                      {Object.values(SubscriptionStatus).map((status) => <option key={status} value={status}>{status}</option>)}
                    </Select>
                    <Button className="h-8 px-3" variant="secondary">Guardar</Button>
                  </form>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}
