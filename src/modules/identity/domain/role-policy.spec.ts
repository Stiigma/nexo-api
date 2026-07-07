import { describe, expect, it } from "vitest";
import { Permission } from "./permission";
import { roleCan, roleCanAll } from "./role-policy";
import { UserRole } from "./user-role";

describe("role policy", () => {
  it("allows Admin to access admin and operator workspaces", () => {
    expect(roleCan(UserRole.Admin, Permission.AdminWorkspace)).toBe(true);
    expect(roleCan(UserRole.Admin, Permission.OperatorWorkspace)).toBe(true);
    expect(roleCanAll(UserRole.Admin, [
      Permission.AdminWorkspace,
      Permission.OperatorWorkspace
    ])).toBe(true);
  });

  it("allows Operator to access operator workspace", () => {
    expect(roleCan(UserRole.Operator, Permission.OperatorWorkspace)).toBe(true);
  });

  it("denies Operator from admin workspace", () => {
    expect(roleCan(UserRole.Operator, Permission.AdminWorkspace)).toBe(false);
    expect(roleCanAll(UserRole.Operator, [
      Permission.OperatorWorkspace,
      Permission.AdminWorkspace
    ])).toBe(false);
  });
});
