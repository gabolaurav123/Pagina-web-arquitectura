"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MaterialStatus, Role, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/session";
import { companySchema, materialSchema, planSchema, userSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

function emptyToNull(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text.length ? text : null;
}

async function audit(userId: string, companyId: string | null, action: string, entity: string, entityId?: string) {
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

export async function createCompanyAction(formData: FormData) {
  const user = await requireUser([Role.SUPER_ADMIN]);
  const parsed = companySchema.parse({
    name: formData.get("name"),
    nit: formData.get("nit"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    department: formData.get("department"),
    address: formData.get("address"),
  });

  const baseSlug = slugify(parsed.name);
  let slug = baseSlug;
  let index = 1;
  while (await prisma.company.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${index}`;
    index += 1;
  }

  const plan = await prisma.membershipPlan.findFirst({ where: { name: "Básico" } });
  const company = await prisma.company.create({
    data: {
      name: parsed.name,
      slug,
      nit: parsed.nit || null,
      email: parsed.email || null,
      phone: parsed.phone || null,
      city: parsed.city || null,
      department: parsed.department || null,
      address: parsed.address || null,
      createdById: user.id,
      subscriptions: plan
        ? {
            create: {
              planId: plan.id,
              status: SubscriptionStatus.TRIAL,
              trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            },
          }
        : undefined,
    },
  });

  await audit(user.id, company.id, "CREATE_COMPANY", "Company", company.id);
  revalidatePath("/admin/empresas");
  redirect("/admin/empresas");
}

export async function setCompanySuspendedAction(formData: FormData) {
  const user = await requireUser([Role.SUPER_ADMIN]);
  const companyId = String(formData.get("companyId") ?? "");
  const isSuspended = formData.get("isSuspended") === "true";
  await prisma.company.update({ where: { id: companyId }, data: { isSuspended } });
  await audit(user.id, companyId, isSuspended ? "SUSPEND_COMPANY" : "ACTIVATE_COMPANY", "Company", companyId);
  revalidatePath("/admin/empresas");
}

export async function softDeleteCompanyAction(formData: FormData) {
  const user = await requireUser([Role.SUPER_ADMIN]);
  const companyId = String(formData.get("companyId") ?? "");
  await prisma.company.update({ where: { id: companyId }, data: { deletedAt: new Date(), isSuspended: true } });
  await audit(user.id, companyId, "SOFT_DELETE_COMPANY", "Company", companyId);
  revalidatePath("/admin/empresas");
}

export async function createAdminUserAction(formData: FormData) {
  const actor = await requireUser([Role.SUPER_ADMIN]);
  const parsed = userSchema.parse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    companyId: emptyToNull(formData.get("companyId")) ?? undefined,
  });

  const passwordHash = await hashPassword(parsed.password);
  const user = await prisma.user.create({
    data: {
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      role: parsed.role,
      companyId: parsed.role === Role.SUPER_ADMIN ? null : parsed.companyId || null,
    },
  });

  await audit(actor.id, user.companyId ?? null, "CREATE_USER", "User", user.id);
  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios");
}

export async function deactivateUserAction(formData: FormData) {
  const actor = await requireUser([Role.SUPER_ADMIN]);
  const userId = String(formData.get("userId") ?? "");
  const target = await prisma.user.update({ where: { id: userId }, data: { status: "INACTIVE" } });
  await audit(actor.id, target.companyId ?? null, "DEACTIVATE_USER", "User", target.id);
  revalidatePath("/admin/usuarios");
}

export async function createPlanAction(formData: FormData) {
  const actor = await requireUser([Role.SUPER_ADMIN]);
  const parsed = planSchema.parse({
    name: formData.get("name"),
    description: formData.get("description"),
    priceMonthly: formData.get("priceMonthly"),
    maxUsers: formData.get("maxUsers") || undefined,
    maxBudgets: formData.get("maxBudgets") || undefined,
    maxTenders: formData.get("maxTenders") || undefined,
  });

  const plan = await prisma.membershipPlan.create({
    data: {
      name: parsed.name,
      description: parsed.description || null,
      priceMonthly: parsed.priceMonthly,
      maxUsers: parsed.maxUsers || null,
      maxBudgets: parsed.maxBudgets || null,
      maxTenders: parsed.maxTenders || null,
      modules: {
        apus: formData.get("apus") === "on",
        suppliers: formData.get("suppliers") === "on",
        reports: formData.get("reports") === "on",
        pdfExport: formData.get("pdfExport") === "on",
        excelExport: true,
      },
    },
  });

  await audit(actor.id, null, "CREATE_PLAN", "MembershipPlan", plan.id);
  revalidatePath("/admin/planes");
  redirect("/admin/planes");
}

export async function updateSubscriptionStatusAction(formData: FormData) {
  const actor = await requireUser([Role.SUPER_ADMIN]);
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  const status = String(formData.get("status") ?? "ACTIVE") as SubscriptionStatus;
  const subscription = await prisma.subscription.update({
    where: { id: subscriptionId },
    data: {
      status,
      endsAt: status === SubscriptionStatus.ACTIVE ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : undefined,
    },
  });
  await audit(actor.id, subscription.companyId, "UPDATE_SUBSCRIPTION", "Subscription", subscription.id);
  revalidatePath("/admin/membresias");
}

export async function createGlobalMaterialAction(formData: FormData) {
  const actor = await requireUser([Role.SUPER_ADMIN]);
  const parsed = materialSchema.parse({
    name: formData.get("name"),
    category: formData.get("category"),
    unit: formData.get("unit"),
    city: formData.get("city"),
    department: formData.get("department"),
    referencePrice: formData.get("referencePrice") || 0,
    source: formData.get("source"),
  });

  const material = await prisma.material.create({
    data: {
      name: parsed.name,
      category: parsed.category,
      unit: parsed.unit,
      city: parsed.city || null,
      department: parsed.department || null,
      referencePrice: parsed.referencePrice || 0,
      currency: "BOB",
      source: parsed.source || "Administrador",
      status: MaterialStatus.REFERENCIAL,
      confidence: 75,
      histories: {
        create: {
          price: parsed.referencePrice || 0,
          currency: "BOB",
          source: parsed.source || "Administrador",
          city: parsed.city || null,
          confidence: 75,
        },
      },
    },
  });

  await audit(actor.id, null, "CREATE_GLOBAL_MATERIAL", "Material", material.id);
  revalidatePath("/admin/precios-globales");
  redirect("/admin/precios-globales");
}

export async function saveAiSettingsAction(formData: FormData) {
  const actor = await requireUser([Role.SUPER_ADMIN]);
  await prisma.systemSetting.upsert({
    where: { key: "ai:settings" },
    update: {
      value: {
        enabled: formData.get("enabled") === "on",
        monthlyLimit: Number(formData.get("monthlyLimit") ?? 0),
        tenderPrompt: String(formData.get("tenderPrompt") ?? ""),
        budgetPrompt: String(formData.get("budgetPrompt") ?? ""),
      },
    },
    create: {
      key: "ai:settings",
      value: {
        enabled: formData.get("enabled") === "on",
        monthlyLimit: Number(formData.get("monthlyLimit") ?? 0),
        tenderPrompt: String(formData.get("tenderPrompt") ?? ""),
        budgetPrompt: String(formData.get("budgetPrompt") ?? ""),
      },
    },
  });
  await audit(actor.id, null, "UPDATE_AI_SETTINGS", "SystemSetting", "ai:settings");
  revalidatePath("/admin/configuracion-ia");
}
