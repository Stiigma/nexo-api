import { Request } from "express";
import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-jwt";
import { AuthenticatedUser } from "../../../application/ports/identity-provider";

const COOKIE_NAME = "nexo_refresh_token";

interface RefreshJwtPayload {
  sub: string;
  type: string;
  jti: string;
}

function refreshCookieExtractor(req: Request): string | null {
  if (req.cookies?.[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME] as string;
  }

  const auth = req.headers.authorization;
  const headerValue = Array.isArray(auth) ? auth[0] : auth;
  if (headerValue?.startsWith("Bearer ")) {
    return headerValue.slice("Bearer ".length);
  }

  return null;
}

function resolveSecret(): string {
  return process.env.JWT_SECRET ?? process.env.AUTH_SESSION_SECRET ?? "dev-placeholder-change-me";
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, "jwt-refresh") {
  constructor() {
    super({
      jwtFromRequest: refreshCookieExtractor,
      ignoreExpiration: false,
      secretOrKeyProvider: (_request: Request, _rawJwtToken: string, done: (err: Error | null, secret: string) => void) => {
        done(null, resolveSecret());
      }
    });
  }

  validate(payload: RefreshJwtPayload): AuthenticatedUser | null {
    if (payload.type !== "refresh") return null;
    if (!payload.sub || !payload.jti) return null;

    return {
      userId: payload.sub,
      email: "",
      role: "Operator" as any
    };
  }
}
