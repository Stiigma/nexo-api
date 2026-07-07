import { Permission } from "./permission";
import { UserRole } from "./user-role";

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  [UserRole.Admin]: [Permission.AdminWorkspace, Permission.OperatorWorkspace],
  [UserRole.Operator]: [Permission.OperatorWorkspace]
};

export function roleCan(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function roleCanAll(role: UserRole, permissions: readonly Permission[]): boolean {
  return permissions.every((permission) => roleCan(role, permission));
}
