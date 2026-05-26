import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { homeForRole, setSessionCookie, verifyPassword } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.parse(body);
    const identifier = parsed.identifier.trim();

    const user = await prisma.user.findFirst({
      where: {
        deletedAt: null,
        status: "ACTIVE",
        OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
      },
      include: { company: true },
    });

    if (!user || !(await verifyPassword(parsed.password, user.passwordHash))) {
      return NextResponse.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
    }

    if (user.company?.isSuspended && user.role !== Role.SUPER_ADMIN) {
      return NextResponse.json({ error: "La empresa está suspendida. Contacta al administrador." }, { status: 403 });
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        companyId: user.companyId,
        action: "LOGIN",
        entity: "User",
        entityId: user.id,
        metadata: {},
      },
    });

    await setSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      companyId: user.companyId,
    });

    return NextResponse.json({ ok: true, redirectTo: homeForRole(user.role) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo iniciar sesión." },
      { status: 400 },
    );
  }
}
