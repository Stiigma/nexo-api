import { AuthenticatedUser } from "./identity-provider";

export interface SignedSession {
  accessToken: string;
  expiresAt: string;
}

export interface RefreshTokenPayload {
  sub: string;
}

export interface SessionTokenSigner {
  signAccessToken(user: AuthenticatedUser): Promise<SignedSession>;
  signRefreshToken(userId: string): Promise<string>;
  verifyAccessToken(accessToken: string): Promise<AuthenticatedUser | null>;
  verifyRefreshToken(refreshToken: string): Promise<RefreshTokenPayload | null>;
}
