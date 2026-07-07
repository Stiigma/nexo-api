import { SetMetadata } from "@nestjs/common";
import { Permission } from "../../../domain/permission";

export const REQUIRED_PERMISSIONS_KEY = "nexo:required-permissions";

export function RequirePermissions(...permissions: Permission[]) {
  return SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
}
