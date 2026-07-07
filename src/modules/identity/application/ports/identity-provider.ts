import { UserRole } from "../../domain/user-role";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: AuthenticatedUser;
}

export interface IdentityProvider {
  authenticate(credentials: LoginCredentials): Promise<AuthSession>;
  verifyAccessToken(accessToken: string): Promise<AuthenticatedUser | null>;
  refreshAccessToken(refreshToken: string): Promise<AuthSession | null>;
}
