import { NextResponse } from "next/server";
import { AiStatus, Prisma, RequirementState, TenderStatus } from "@prisma/client";
import { analyzeTenderWithAi, extractFileText } from "@/lib/ai/tender-analysis";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertCompanyAccess } from "@/lib/permissions";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const tender = await prisma.tender.findUnique({
    where: { id },
    include: { files: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  assertCompanyAccess(user, tender?.companyId);
  if (!tender) return NextResponse.json({ error: "Licitación no encontrada." }, { status: 404 });

  const latestFile = tender.files[0];
  const text = latestFile ? await extractFileText(latestFile.path, latestFile.mimeType) : "";
  const setting = await prisma.systemSetting.findUnique({ where: { key: "ai:settings" } });
  const settingValue = (setting?.value ?? {}) as { tenderPrompt?: string };
  const result = await analyzeTenderWithAi({
    tenderName: tender.name,
    entity: tender.entity,
    text,
    basePrompt: settingValue.tenderPrompt,
  });
  const rawJson = result.rawJson as Prisma.InputJsonValue;

  await prisma.$transaction(async (tx) => {
    await tx.tenderAnalysis.upsert({
      where: { tenderId: tender.id },
      update: {
        provider: result.provider,
        status: result.status,
        summary: result.summary,
        object: result.object,
        entity: result.entity,
        keyDates: result.keyDates,
        legalRequirements: result.legalRequirements,
        administrativeRequirements: result.administrativeRequirements,
        technicalRequirements: result.technicalRequirements,
        economicRequirements: result.economicRequirements,
        evaluationCriteria: result.evaluationCriteria,
        risks: result.risks,
        recommendations: result.recommendations,
        rawJson,
      },
      create: {
        tenderId: tender.id,
        provider: result.provider,
        status: result.status,
        summary: result.summary,
        object: result.object,
        entity: result.entity,
        keyDates: result.keyDates,
        legalRequirements: result.legalRequirements,
        administrativeRequirements: result.administrativeRequirements,
        technicalRequirements: result.technicalRequirements,
        economicRequirements: result.economicRequirements,
        evaluationCriteria: result.evaluationCriteria,
        risks: result.risks,
        recommendations: result.recommendations,
        rawJson,
      },
    });

    await tx.complianceRequirement.deleteMany({ where: { tenderId: tender.id } });
    await tx.checklistItem.deleteMany({ where: { tenderId: tender.id } });

    await tx.complianceRequirement.createMany({
      data: result.requirements.map((req) => ({
        tenderId: tender.id,
        requirement: req.requirement,
        type: req.type,
        requiredDocument: req.requiredDocument,
        responsible: "Equipo de propuesta",
        state: RequirementState.PENDIENTE,
        risk: req.risk,
        observation: req.observation ?? "Generado por análisis IA/demo.",
      })),
    });

    await tx.checklistItem.createMany({
      data: result.checklist.map((item) => ({
        tenderId: tender.id,
        category: item.category,
        title: item.title,
        description: item.description ?? "Ítem generado automáticamente.",
      })),
    });

    await tx.tender.update({ where: { id: tender.id }, data: { status: TenderStatus.EN_PREPARACION } });
    await tx.aiUsageLog.create({
      data: {
        userId: user.id,
        companyId: tender.companyId,
        tenderId: tender.id,
        feature: "tender-analysis",
        provider: result.provider,
        status: result.status,
        tokens: 0,
        error: result.status === AiStatus.ERROR ? result.error : null,
      },
    });
    await tx.auditLog.create({
      data: {
        userId: user.id,
        companyId: tender.companyId,
        action: "ANALYZE_TENDER",
        entity: "Tender",
        entityId: tender.id,
        metadata: { provider: result.provider, status: result.status, fileId: latestFile?.id },
      },
    });
  });

  return NextResponse.redirect(new URL(`/empresa/licitaciones/${id}`, request.url));
}
