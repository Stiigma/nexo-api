import { UserRole } from "./user-role";

export type UserId = string;
export type UserEmail = string;

export interface User {
  id: UserId;
  email: UserEmail;
  passwordHash: string;
  role: UserRole;
  active: boolean;
}
