import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { assertCompanyAccess } from "@/lib/permissions";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const tender = await prisma.tender.findUnique({ where: { id } });
  assertCompanyAccess(user, tender?.companyId);
  if (!tender) return NextResponse.json({ error: "Licitación no encontrada." }, { status: 404 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Archivo requerido." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const dir = path.join(process.cwd(), "uploads", "tenders", id);
  await mkdir(dir, { recursive: true });
  const fileName = `${Date.now()}-${safeName}`;
  const filePath = path.join(dir, fileName);
  await writeFile(filePath, bytes);

  const tenderFile = await prisma.tenderFile.create({
    data: {
      tenderId: id,
      fileName,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      size: bytes.length,
      path: filePath,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      companyId: tender.companyId,
      action: "UPLOAD_TENDER_FILE",
      entity: "TenderFile",
      entityId: tenderFile.id,
      metadata: { originalName: file.name, size: bytes.length },
    },
  });

  return NextResponse.redirect(new URL(`/empresa/licitaciones/${id}`, request.url));
}
