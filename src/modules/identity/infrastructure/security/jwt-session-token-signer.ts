import { randomUUID } from "node:crypto";
import { JwtService } from "@nestjs/jwt";
import { AuthenticatedUser } from "../../application/ports/identity-provider";
import { SessionTokenSigner, SignedSession, RefreshTokenPayload } from "../../application/ports/session-token-signer";
import { isUserRole } from "../../domain/user-role";

interface AccessTokenJwtPayload {
  sub: string;
  email: string;
  role: string;
  type: "access";
}

interface RefreshTokenJwtPayload {
  sub: string;
  type: "refresh";
  jti: string;
}

export class JwtSessionTokenSigner implements SessionTokenSigner {
  constructor(
    private readonly accessJwtService: JwtService,
    private readonly refreshJwtService: JwtService
  ) {}

  async signAccessToken(user: AuthenticatedUser): Promise<SignedSession> {
    const payload: AccessTokenJwtPayload = {
      sub: user.userId,
      email: user.email,
      role: user.role,
      type: "access"
    };

    const accessToken = await this.accessJwtService.signAsync(payload);
    const decoded = this.accessJwtService.decode(accessToken) as { exp: number } | null;
    const expiresAt = decoded?.exp
      ? new Date(decoded.exp * 1000).toISOString()
      : "";

    return { accessToken, expiresAt };
  }

  async signRefreshToken(userId: string): Promise<string> {
    const payload: RefreshTokenJwtPayload = {
      sub: userId,
      type: "refresh",
      jti: randomUUID()
    };

    return this.refreshJwtService.signAsync(payload);
  }

  async verifyAccessToken(accessToken: string): Promise<AuthenticatedUser | null> {
    try {
      const payload = await this.accessJwtService.verifyAsync<AccessTokenJwtPayload>(accessToken);

      if (payload.type !== "access") return null;
      if (!payload.sub || !payload.email || !payload.role || !isUserRole(payload.role)) return null;

      return {
        userId: payload.sub,
        email: payload.email,
        role: payload.role
      };
    } catch {
      return null;
    }
  }

  async verifyRefreshToken(refreshToken: string): Promise<RefreshTokenPayload | null> {
    try {
      const payload = await this.refreshJwtService.verifyAsync<RefreshTokenJwtPayload>(refreshToken);

      if (payload.type !== "refresh") return null;
      if (!payload.sub || !payload.jti) return null;

      return { sub: payload.sub };
    } catch {
      return null;
    }
  }
}
