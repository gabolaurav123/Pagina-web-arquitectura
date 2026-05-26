import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { assertCompanyAccess } from "@/lib/permissions";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const budget = await prisma.budget.findUnique({
    where: { id },
    include: { company: true, chapters: { include: { items: true }, orderBy: { order: "asc" } } },
  });
  assertCompanyAccess(user, budget?.companyId);
  if (!budget) return NextResponse.json({ error: "Presupuesto no encontrado." }, { status: 404 });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "LicitaPro Obras";
  const sheet = workbook.addWorksheet("Presupuesto");
  sheet.columns = [
    { header: "Capítulo", key: "chapter", width: 28 },
    { header: "Código", key: "code", width: 14 },
    { header: "Descripción", key: "description", width: 42 },
    { header: "Unidad", key: "unit", width: 12 },
    { header: "Cantidad", key: "quantity", width: 14 },
    { header: "Precio unitario", key: "unitPrice", width: 16 },
    { header: "Total", key: "total", width: 16 },
  ];
  sheet.spliceRows(1, 0, [`${budget.company.name} - ${budget.name}`]);
  sheet.mergeCells("A1:G1");
  sheet.getCell("A1").font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } };
  sheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B1511" } };

  let rowIndex = 3;
  for (const chapter of budget.chapters) {
    sheet.addRow({ chapter: chapter.name });
    sheet.getRow(rowIndex).font = { bold: true };
    rowIndex += 1;
    for (const item of chapter.items) {
      sheet.addRow({
        chapter: "",
        code: item.code,
        description: item.description,
        unit: item.unit,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.total),
      });
      rowIndex += 1;
    }
  }

  sheet.addRow([]);
  sheet.addRow(["Costo directo", "", "", "", "", "", Number(budget.directCostTotal)]);
  sheet.addRow(["Gastos generales", "", "", "", "", "", Number(budget.overheadTotal)]);
  sheet.addRow(["Utilidad", "", "", "", "", "", Number(budget.profitTotal)]);
  sheet.addRow(["Impuestos", "", "", "", "", "", Number(budget.taxTotal)]);
  sheet.addRow(["Total final", "", "", "", "", "", Number(budget.finalTotal)]);
  sheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = { bottom: { style: "thin", color: { argb: "FFE5E7EB" } } };
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return new Response(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${budget.code ?? "presupuesto"}.xlsx"`,
    },
  });
}
