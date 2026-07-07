import { Request } from "express";
import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { AuthenticatedUser } from "../../../application/ports/identity-provider";
import { isUserRole } from "../../../domain/user-role";

const COOKIE_NAME = "nexo_access_token";

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  type: string;
}

function cookieExtractor(req: Request): string | null {
  if (req.cookies?.[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME] as string;
  }

  const auth = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
  if (auth) return auth;

  return null;
}

function resolveSecret(): string {
  return process.env.JWT_SECRET ?? process.env.AUTH_SESSION_SECRET ?? "dev-placeholder-change-me";
}

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, "jwt") {
  constructor() {
    super({
      jwtFromRequest: cookieExtractor,
      ignoreExpiration: false,
      secretOrKeyProvider: (_request: Request, _rawJwtToken: string, done: (err: Error | null, secret: string) => void) => {
        done(null, resolveSecret());
      }
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser | null {
    if (payload.type !== "access") return null;
    if (!payload.sub || !payload.email || !payload.role || !isUserRole(payload.role)) return null;

    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role
    };
  }
}
