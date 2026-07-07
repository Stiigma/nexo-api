export enum UserRole {
  Admin = "Admin",
  Operator = "Operator"
}

export function isUserRole(value: unknown): value is UserRole {
  return value === UserRole.Admin || value === UserRole.Operator;
}
