import { NextResponse } from "next/server";
import { Role, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.parse(body);
    const existing = await prisma.user.findUnique({ where: { email: parsed.email.toLowerCase() } });

    if (existing) {
      return NextResponse.json({ error: "Ya existe un usuario con ese email." }, { status: 409 });
    }

    const baseSlug = slugify(parsed.companyName);
    let slug = baseSlug;
    let index = 1;
    while (await prisma.company.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${index}`;
      index += 1;
    }

    const plan = await prisma.membershipPlan.findFirst({ where: { name: "Básico" } });
    const company = await prisma.company.create({
      data: {
        name: parsed.companyName,
        slug,
        email: parsed.email.toLowerCase(),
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

    const user = await prisma.user.create({
      data: {
        name: parsed.name,
        email: parsed.email.toLowerCase(),
        passwordHash: await hashPassword(parsed.password),
        role: Role.COMPANY_OWNER,
        companyId: company.id,
      },
    });

    await prisma.company.update({ where: { id: company.id }, data: { createdById: user.id } });
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        companyId: company.id,
        action: "REGISTER_COMPANY",
        entity: "Company",
        entityId: company.id,
        metadata: {},
      },
    });

    await setSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    });

    return NextResponse.json({ ok: true, redirectTo: "/empresa" }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo completar el registro." },
      { status: 400 },
    );
  }
}
