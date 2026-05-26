import PDFDocument from "pdfkit";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { assertCompanyAccess } from "@/lib/permissions";
import { formatMoney } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const budget = await prisma.budget.findUnique({
    where: { id },
    include: { company: true, chapters: { include: { items: true }, orderBy: { order: "asc" } } },
  });
  assertCompanyAccess(user, budget?.companyId);
  if (!budget) return NextResponse.json({ error: "Presupuesto no encontrado." }, { status: 404 });

  const doc = new PDFDocument({ margin: 42, size: "A4" });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const end = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  doc.rect(0, 0, doc.page.width, 96).fill("#0b1511");
  doc.fillColor("#ffffff").fontSize(20).text(budget.company.name, 42, 32);
  doc.fillColor("#9ba79a").fontSize(10).text("Reporte de presupuesto generado por LicitaPro Obras", 42, 58);
  doc.moveDown(3);
  doc.fillColor("#111827").fontSize(18).text(budget.name);
  doc.fillColor("#4b5563").fontSize(10).text(`Código: ${budget.code ?? "-"} · Cliente: ${budget.client ?? "-"} · Fecha: ${budget.date.toLocaleDateString("es-BO")}`);
  doc.moveDown();

  for (const chapter of budget.chapters) {
    doc.fillColor("#0b1511").fontSize(13).text(chapter.name);
    doc.moveDown(0.3);
    for (const item of chapter.items) {
      const line = `${item.code ?? "-"}  ${item.description}  ${Number(item.quantity)} ${item.unit} x ${formatMoney(Number(item.unitPrice), budget.currency)} = ${formatMoney(Number(item.total), budget.currency)}`;
      doc.fillColor("#374151").fontSize(9).text(line, { width: 510 });
      if (doc.y > 740) doc.addPage();
    }
    doc.moveDown(0.6);
  }

  doc.moveDown();
  doc.fillColor("#0b1511").fontSize(12).text("Resumen económico", { underline: true });
  doc.moveDown(0.4);
  [
    ["Costo directo", budget.directCostTotal],
    ["Gastos generales", budget.overheadTotal],
    ["Utilidad", budget.profitTotal],
    ["Impuestos", budget.taxTotal],
    ["Total final", budget.finalTotal],
  ].forEach(([label, value]) => {
    doc.fillColor("#111827").fontSize(10).text(`${label}: ${formatMoney(Number(value), budget.currency)}`);
  });
  doc.moveDown();
  doc.fillColor("#92400e").fontSize(9).text("Los precios son referenciales y deben validarse con proveedores antes de presentar una propuesta final.");
  doc.moveDown(2);
  doc.fillColor("#6b7280").fontSize(9).text("Firma y sello: ______________________________");
  doc.end();

  const buffer = await end;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${budget.code ?? "presupuesto"}.pdf"`,
    },
  });
}
