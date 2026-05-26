"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  BudgetStatus,
  ChecklistState,
  DocumentStatus,
  MaterialStatus,
  QuoteStatus,
  RequirementState,
  Role,
  TenderStatus,
} from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { hashPassword, requireUser } from "@/lib/auth/session";
import { assertCompanyAccess, canManageCompanyUsers, canWriteCompanyData } from "@/lib/permissions";
import { budgetSchema, materialSchema, tenderSchema, userSchema } from "@/lib/validations";
import { formNumber, formString } from "@/lib/utils";

const defaultChapters = [
  "Obras preliminares",
  "Movimiento de tierras",
  "Fundaciones",
  "Estructura",
  "Mampostería",
  "Revoques",
  "Pisos",
  "Cubiertas",
  "Cielos falsos",
  "Carpintería",
  "Instalación sanitaria",
  "Instalación eléctrica",
  "Pintura",
  "Limpieza final",
];

async function requireCompanyWriter() {
  const user = await requireUser();
  const companyId = user.companyId;
  if (!companyId || !canWriteCompanyData(user.role)) {
    throw new Error("No tienes permisos para crear o editar información de empresa.");
  }
  return { ...user, companyId };
}

async function audit(userId: string, companyId: string, action: string, entity: string, entityId?: string) {
  await prisma.auditLog.create({
    data: {
      userId,
      companyId,
      action,
      entity,
      entityId,
      metadata: { source: "server-action" },
    },
  });
}

async function recalculateBudget(budgetId: string) {
  const budget = await prisma.budget.findUnique({
    where: { id: budgetId },
    include: { chapters: { include: { items: true } } },
  });
  if (!budget) return null;

  const direct = budget.chapters.reduce(
    (sum, chapter) => sum + chapter.items.reduce((itemSum, item) => itemSum + Number(item.total), 0),
    0,
  );
  const overhead = direct * (Number(budget.overheadPct) / 100);
  const profit = direct * (Number(budget.profitPct) / 100);
  const tax = (direct + overhead + profit) * (Number(budget.taxPct) / 100);
  const finalTotal = direct + overhead + profit + tax - Number(budget.discount);

  return prisma.budget.update({
    where: { id: budgetId },
    data: {
      directCostTotal: direct,
      overheadTotal: overhead,
      profitTotal: profit,
      taxTotal: tax,
      finalTotal,
    },
  });
}

export async function createCompanyUserAction(formData: FormData) {
  const actor = await requireUser();
  if (!actor.companyId || !canManageCompanyUsers(actor.role)) {
    throw new Error("No tienes permisos para administrar usuarios.");
  }

  const parsed = userSchema.parse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    companyId: actor.companyId,
  });

  const role = parsed.role === Role.SUPER_ADMIN ? Role.VIEWER : parsed.role;
  const newUser = await prisma.user.create({
    data: {
      name: parsed.name,
      email: parsed.email,
      passwordHash: await hashPassword(parsed.password),
      role,
      companyId: actor.companyId,
    },
  });

  await audit(actor.id, actor.companyId, "CREATE_COMPANY_USER", "User", newUser.id);
  revalidatePath("/empresa/usuarios");
  redirect("/empresa/usuarios");
}

export async function createTenderAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const parsed = tenderSchema.parse({
    name: formData.get("name"),
    code: formData.get("code"),
    entity: formData.get("entity"),
    city: formData.get("city"),
    department: formData.get("department"),
    referenceAmount: formData.get("referenceAmount") || 0,
    submissionDeadline: formData.get("submissionDeadline"),
  });

  const tender = await prisma.tender.create({
    data: {
      companyId: user.companyId,
      name: parsed.name,
      code: parsed.code || null,
      entity: parsed.entity || null,
      city: parsed.city || null,
      department: parsed.department || null,
      referenceAmount: parsed.referenceAmount || 0,
      submissionDeadline: parsed.submissionDeadline ? new Date(parsed.submissionDeadline) : null,
      openingDate: parsed.submissionDeadline ? new Date(new Date(parsed.submissionDeadline).getTime() + 24 * 60 * 60 * 1000) : null,
      status: TenderStatus.DETECTADA,
      responsibleId: user.id,
      interestLevel: Number(formData.get("interestLevel") ?? 3),
      riskLevel: Number(formData.get("riskLevel") ?? 2),
      participationProbability: Number(formData.get("participationProbability") ?? 50),
      observations: formString(formData.get("observations"), ""),
    },
  });

  await audit(user.id, user.companyId, "CREATE_TENDER", "Tender", tender.id);
  revalidatePath("/empresa/licitaciones");
  redirect(`/empresa/licitaciones/${tender.id}`);
}

export async function createBudgetAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const parsed = budgetSchema.parse({
    name: formData.get("name"),
    code: formData.get("code"),
    client: formData.get("client"),
    city: formData.get("city"),
    department: formData.get("department"),
    overheadPct: formData.get("overheadPct") || 10,
    profitPct: formData.get("profitPct") || 12,
    taxPct: formData.get("taxPct") || 13,
  });

  const budget = await prisma.budget.create({
    data: {
      companyId: user.companyId,
      name: parsed.name,
      code: parsed.code || null,
      client: parsed.client || null,
      city: parsed.city || null,
      department: parsed.department || null,
      responsibleId: user.id,
      status: BudgetStatus.BORRADOR,
      overheadPct: parsed.overheadPct,
      profitPct: parsed.profitPct,
      taxPct: parsed.taxPct,
      description: formString(formData.get("description"), ""),
      observations: formString(formData.get("observations"), ""),
      chapters: {
        create: defaultChapters.map((name, index) => ({ name, order: index + 1 })),
      },
    },
  });

  await audit(user.id, user.companyId, "CREATE_BUDGET", "Budget", budget.id);
  revalidatePath("/empresa/presupuestos");
  redirect(`/empresa/presupuestos/${budget.id}`);
}

export async function addBudgetItemAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const budgetId = String(formData.get("budgetId") ?? "");
  const budget = await prisma.budget.findUnique({ where: { id: budgetId } });
  assertCompanyAccess(user, budget?.companyId);
  if (!budget) throw new Error("Presupuesto no encontrado.");

  const chapterId = String(formData.get("chapterId") ?? "");
  const quantity = formNumber(formData.get("quantity"), 0);
  const unitPrice = formNumber(formData.get("unitPrice"), 0);
  const item = await prisma.budgetItem.create({
    data: {
      chapterId,
      code: formString(formData.get("code"), ""),
      description: formString(formData.get("description"), "Ítem sin descripción"),
      unit: formString(formData.get("unit"), "glb"),
      quantity,
      unitPrice,
      total: quantity * unitPrice,
      observations: formString(formData.get("observations"), ""),
      apuId: formString(formData.get("apuId"), "") || null,
    },
  });

  await recalculateBudget(budgetId);
  await audit(user.id, user.companyId, "CREATE_BUDGET_ITEM", "BudgetItem", item.id);
  revalidatePath(`/empresa/presupuestos/${budgetId}`);
}

export async function createMaterialAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const parsed = materialSchema.parse({
    name: formData.get("name"),
    category: formData.get("category"),
    unit: formData.get("unit"),
    city: formData.get("city"),
    department: formData.get("department"),
    referencePrice: formData.get("referencePrice") || 0,
    companyPrice: formData.get("companyPrice") || 0,
    source: formData.get("source"),
  });

  const material = await prisma.material.create({
    data: {
      companyId: user.companyId,
      name: parsed.name,
      category: parsed.category,
      unit: parsed.unit,
      city: parsed.city || null,
      department: parsed.department || null,
      referencePrice: parsed.referencePrice || 0,
      companyPrice: parsed.companyPrice || parsed.referencePrice || 0,
      currency: "BOB",
      source: parsed.source || "Empresa",
      status: MaterialStatus.REFERENCIAL,
      confidence: Number(formData.get("confidence") ?? 70),
      observations: formString(formData.get("observations"), ""),
      histories: {
        create: {
          price: parsed.companyPrice || parsed.referencePrice || 0,
          currency: "BOB",
          source: parsed.source || "Empresa",
          city: parsed.city || null,
          confidence: Number(formData.get("confidence") ?? 70),
        },
      },
    },
  });

  await audit(user.id, user.companyId, "CREATE_MATERIAL", "Material", material.id);
  revalidatePath("/empresa/materiales");
  redirect("/empresa/materiales");
}

export async function createApuAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const directCost = formNumber(formData.get("directCost"), 0);
  const overheadPct = formNumber(formData.get("overheadPct"), 10);
  const profitPct = formNumber(formData.get("profitPct"), 12);
  const finalUnitPrice = directCost * (1 + overheadPct / 100) * (1 + profitPct / 100);

  const apu = await prisma.unitPriceAnalysis.create({
    data: {
      companyId: user.companyId,
      name: formString(formData.get("name"), "APU sin nombre"),
      code: formString(formData.get("code"), ""),
      unit: formString(formData.get("unit"), "und"),
      category: formString(formData.get("category"), ""),
      city: formString(formData.get("city"), ""),
      performance: formNumber(formData.get("performance"), 1),
      description: formString(formData.get("description"), ""),
      directCost,
      overheadPct,
      profitPct,
      finalUnitPrice,
      source: "Empresa",
      observations: formString(formData.get("observations"), ""),
    },
  });

  await audit(user.id, user.companyId, "CREATE_APU", "UnitPriceAnalysis", apu.id);
  revalidatePath("/empresa/apus");
  redirect("/empresa/apus");
}

export async function createSupplierAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const supplier = await prisma.supplier.create({
    data: {
      companyId: user.companyId,
      name: formString(formData.get("name"), "Proveedor"),
      category: formString(formData.get("category"), ""),
      city: formString(formData.get("city"), ""),
      contact: formString(formData.get("contact"), ""),
      phone: formString(formData.get("phone"), ""),
      email: formString(formData.get("email"), ""),
      address: formString(formData.get("address"), ""),
      nit: formString(formData.get("nit"), ""),
      rating: formNumber(formData.get("rating"), 3),
      deliveryTime: formString(formData.get("deliveryTime"), ""),
      paymentTerms: formString(formData.get("paymentTerms"), ""),
      observations: formString(formData.get("observations"), ""),
    },
  });

  await audit(user.id, user.companyId, "CREATE_SUPPLIER", "Supplier", supplier.id);
  revalidatePath("/empresa/proveedores");
  redirect("/empresa/proveedores");
}

export async function createQuoteAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const supplierId = String(formData.get("supplierId") ?? "");
  const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
  assertCompanyAccess(user, supplier?.companyId);
  if (!supplier) throw new Error("Proveedor no encontrado.");

  const quantity = formNumber(formData.get("quantity"), 0);
  const unitPrice = formNumber(formData.get("unitPrice"), 0);
  const quote = await prisma.supplierQuote.create({
    data: {
      companyId: user.companyId,
      supplierId,
      title: formString(formData.get("title"), "Cotización"),
      validityDate: formString(formData.get("validityDate"), "") ? new Date(String(formData.get("validityDate"))) : null,
      status: QuoteStatus.RECIBIDA,
      observations: formString(formData.get("observations"), ""),
      items: {
        create: {
          name: formString(formData.get("itemName"), "Material cotizado"),
          unit: formString(formData.get("unit"), "und"),
          quantity,
          unitPrice,
          subtotal: quantity * unitPrice,
          deliveryTime: formString(formData.get("deliveryTime"), ""),
        },
      },
    },
  });

  await audit(user.id, user.companyId, "CREATE_QUOTE", "SupplierQuote", quote.id);
  revalidatePath("/empresa/cotizaciones");
  redirect("/empresa/cotizaciones");
}

export async function createDocumentAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const document = await prisma.document.create({
    data: {
      companyId: user.companyId,
      name: formString(formData.get("name"), "Documento"),
      type: formString(formData.get("type"), ""),
      category: formString(formData.get("category"), "Administrativo"),
      expiresAt: formString(formData.get("expiresAt"), "") ? new Date(String(formData.get("expiresAt"))) : null,
      responsibleId: user.id,
      status: DocumentStatus.VIGENTE,
      observations: formString(formData.get("observations"), ""),
    },
  });

  await audit(user.id, user.companyId, "CREATE_DOCUMENT", "Document", document.id);
  revalidatePath("/empresa/documentos");
  redirect("/empresa/documentos");
}

export async function updateChecklistItemAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const itemId = String(formData.get("itemId") ?? "");
  const status = String(formData.get("status") ?? "PENDIENTE") as ChecklistState;
  const item = await prisma.checklistItem.findUnique({ where: { id: itemId }, include: { tender: true } });
  assertCompanyAccess(user, item?.tender.companyId);
  if (!item) throw new Error("Checklist no encontrado.");
  await prisma.checklistItem.update({ where: { id: itemId }, data: { status } });
  await audit(user.id, user.companyId, "UPDATE_CHECKLIST_ITEM", "ChecklistItem", itemId);
  revalidatePath(`/empresa/licitaciones/${item.tenderId}`);
}

export async function updateRequirementAction(formData: FormData) {
  const user = await requireCompanyWriter();
  const requirementId = String(formData.get("requirementId") ?? "");
  const state = String(formData.get("state") ?? "PENDIENTE") as RequirementState;
  const req = await prisma.complianceRequirement.findUnique({ where: { id: requirementId }, include: { tender: true } });
  assertCompanyAccess(user, req?.tender.companyId);
  if (!req) throw new Error("Requisito no encontrado.");
  await prisma.complianceRequirement.update({
    where: { id: requirementId },
    data: { state, observation: formString(formData.get("observation"), req.observation ?? "") },
  });
  await audit(user.id, user.companyId, "UPDATE_REQUIREMENT", "ComplianceRequirement", requirementId);
  revalidatePath(`/empresa/licitaciones/${req.tenderId}`);
}
