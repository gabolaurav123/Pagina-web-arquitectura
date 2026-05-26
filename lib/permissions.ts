import { Role } from "@prisma/client";
import type { SessionUser } from "@/lib/auth/session";

export const companyRoles = [
  Role.COMPANY_OWNER,
  Role.COMPANY_ADMIN,
  Role.ESTIMATOR,
  Role.ACCOUNTING,
  Role.VIEWER,
] as const;

export function isSuperAdmin(user: SessionUser) {
  return user.role === Role.SUPER_ADMIN;
}

export function canManageCompanyUsers(role: Role) {
  return new Set<Role>([Role.SUPER_ADMIN, Role.COMPANY_OWNER, Role.COMPANY_ADMIN]).has(role);
}

export function canEditFinancials(role: Role) {
  return new Set<Role>([Role.SUPER_ADMIN, Role.COMPANY_OWNER, Role.COMPANY_ADMIN, Role.ESTIMATOR, Role.ACCOUNTING]).has(role);
}

export function canWriteCompanyData(role: Role) {
  return new Set<Role>([Role.COMPANY_OWNER, Role.COMPANY_ADMIN, Role.ESTIMATOR]).has(role);
}

export function scopedCompanyId(user: SessionUser, requestedCompanyId?: string | null) {
  if (user.role === Role.SUPER_ADMIN) return requestedCompanyId ?? undefined;
  return user.companyId ?? undefined;
}

export function assertCompanyAccess(user: SessionUser, companyId?: string | null) {
  if (user.role === Role.SUPER_ADMIN) return;
  if (!user.companyId || user.companyId !== companyId) {
    throw new Error("No tienes permisos para acceder a esta empresa.");
  }
}
