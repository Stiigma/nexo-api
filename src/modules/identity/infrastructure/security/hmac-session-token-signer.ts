import { createHmac, timingSafeEqual } from "node:crypto";
import { AuthenticatedUser } from "../../application/ports/identity-provider";
import { SessionTokenSigner, SignedSession, RefreshTokenPayload } from "../../application/ports/session-token-signer";
import { isUserRole } from "../../domain/user-role";

interface SessionPayload {
  sub: string;
  email: string;
  role: string;
  exp: number;
}

export class HmacSessionTokenSigner implements SessionTokenSigner {
  constructor(
    private readonly secret: string,
    private readonly ttlSeconds: number
  ) {}

  async signAccessToken(user: AuthenticatedUser): Promise<SignedSession> {
    const expiresAtMs = Date.now() + this.ttlSeconds * 1000;
    const payload: SessionPayload = {
      sub: user.userId,
      email: user.email,
      role: user.role,
      exp: Math.floor(expiresAtMs / 1000)
    };
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = this.signBody(body);

    return {
      accessToken: `${body}.${signature}`,
      expiresAt: new Date(expiresAtMs).toISOString()
    };
  }

  async signRefreshToken(userId: string): Promise<string> {
    const expiresAtMs = Date.now() + this.ttlSeconds * 1000;
    const payload = {
      sub: userId,
      type: "refresh",
      jti: crypto.randomUUID()
    };
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = this.signBody(body);
    return `${body}.${signature}`;
  }

  async verifyAccessToken(accessToken: string): Promise<AuthenticatedUser | null> {
    const [body, signature] = accessToken.split(".");

    if (!body || !signature || !this.signatureMatches(body, signature)) {
      return null;
    }

    const payload = this.parsePayload(body);

    if (!payload || payload.exp <= Math.floor(Date.now() / 1000) || !isUserRole(payload.role)) {
      return null;
    }

    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role
    };
  }

  async verifyRefreshToken(refreshToken: string): Promise<RefreshTokenPayload | null> {
    const [body, signature] = refreshToken.split(".");

    if (!body || !signature || !this.signatureMatches(body, signature)) {
      return null;
    }

    try {
      const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Record<string, unknown>;
      if (typeof parsed.sub !== "string" || parsed.type !== "refresh") return null;
      return { sub: parsed.sub };
    } catch {
      return null;
    }
  }

  private parsePayload(body: string): SessionPayload | null {
    try {
      const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<SessionPayload>;

      if (
        typeof parsed.sub !== "string" ||
        typeof parsed.email !== "string" ||
        typeof parsed.role !== "string" ||
        typeof parsed.exp !== "number"
      ) {
        return null;
      }

      return parsed as SessionPayload;
    } catch {
      return null;
    }
  }

  private signatureMatches(body: string, signature: string): boolean {
    const expected = Buffer.from(this.signBody(body), "base64url");
    const actual = Buffer.from(signature, "base64url");

    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }

  private signBody(body: string): string {
    return createHmac("sha256", this.secret).update(body).digest("base64url");
  }
}

export function createSessionTokenSignerFromEnvironment(): HmacSessionTokenSigner {
  const secret = process.env.AUTH_SESSION_SECRET;

  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SESSION_SECRET is required in production");
  }

  return new HmacSessionTokenSigner(
    secret ?? "dev-placeholder-change-me",
    Number(process.env.AUTH_SESSION_TTL_SECONDS ?? "28800")
  );
}
