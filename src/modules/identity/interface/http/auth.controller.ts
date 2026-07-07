import { Body, Controller, Get, Inject, Post, Req, Res, UnauthorizedException, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Request, Response } from "express";
import { AuthenticationError } from "../../application/authentication-error";
import { IDENTITY_PROVIDER } from "../../application/tokens";
import { AuthenticatedUser, IdentityProvider } from "../../application/ports/identity-provider";
import { Permission } from "../../domain/permission";
import { CurrentUser } from "./decorators/current-user.decorator";
import { RequirePermissions } from "./decorators/require-permissions.decorator";
import { LoginDto } from "./dto/login.dto";
import { PermissionGuard } from "./guards/permission.guard";
import { RefreshAuthGuard } from "./guards/refresh-auth.guard";
import { SessionAuthGuard } from "./guards/session-auth.guard";

const ACCESS_COOKIE = "nexo_access_token";
const REFRESH_COOKIE = "nexo_refresh_token";

const ACCESS_TTL_MS = Number(process.env.ACCESS_TOKEN_TTL_SECONDS ?? "900") * 1000;
const REFRESH_TTL_MS = Number(process.env.REFRESH_TOKEN_TTL_SECONDS ?? "604800") * 1000;

function cookieOptions(maxAgeMs: number) {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    path: "/"
  };
}

function setAuthCookies(response: Response, accessToken: string, refreshToken: string): void {
  response.cookie(ACCESS_COOKIE, accessToken, {
    ...cookieOptions(ACCESS_TTL_MS),
    maxAge: ACCESS_TTL_MS
  });
  response.cookie(REFRESH_COOKIE, refreshToken, {
    ...cookieOptions(REFRESH_TTL_MS),
    maxAge: REFRESH_TTL_MS
  });
}

function clearAuthCookies(response: Response): void {
  response.cookie(ACCESS_COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
  response.cookie(REFRESH_COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
}

function readRefreshToken(req: Request): string | null {
  if (req.cookies?.[REFRESH_COOKIE]) {
    return req.cookies[REFRESH_COOKIE] as string;
  }
  const auth = req.headers.authorization;
  const headerValue = Array.isArray(auth) ? auth[0] : auth;
  if (headerValue?.startsWith("Bearer ")) {
    return headerValue.slice("Bearer ".length);
  }
  return null;
}

@ApiTags("identity")
@Controller("auth")
export class AuthController {
  constructor(
    @Inject(IDENTITY_PROVIDER)
    private readonly identityProvider: IdentityProvider
  ) {}

  @Post("login")
  @ApiOperation({ summary: "Authenticate and set access + refresh httpOnly cookies." })
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response
  ) {
    try {
      const session = await this.identityProvider.authenticate(body);
      setAuthCookies(response, session.accessToken, session.refreshToken);
      return { user: session.user };
    } catch (error) {
      if (error instanceof AuthenticationError) {
        throw new UnauthorizedException("Invalid credentials");
      }
      throw error;
    }
  }

  @Post("refresh")
  @UseGuards(RefreshAuthGuard)
  @ApiOperation({ summary: "Validate refresh token and issue a new access token." })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response
  ) {
    const refreshToken = readRefreshToken(request);

    if (!refreshToken) {
      throw new UnauthorizedException("Missing refresh token");
    }

    const session = await this.identityProvider.refreshAccessToken(refreshToken);

    if (!session) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    setAuthCookies(response, session.accessToken, session.refreshToken);
    return { user: session.user };
  }

  @Post("logout")
  @ApiOperation({ summary: "Clear access and refresh httpOnly cookies." })
  logout(@Res({ passthrough: true }) response: Response) {
    clearAuthCookies(response);
    return { message: "Logged out" };
  }

  @Get("me")
  @ApiBearerAuth()
  @UseGuards(SessionAuthGuard)
  @ApiOperation({ summary: "Read the current authenticated user." })
  me(@CurrentUser() user: AuthenticatedUser) {
    return { user };
  }

  @Get("operator-workspace")
  @ApiBearerAuth()
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  @ApiOperation({ summary: "Protected operator workflow probe." })
  operatorWorkspace(@CurrentUser() user: AuthenticatedUser) {
    return { area: "operator", user };
  }

  @Get("admin-workspace")
  @ApiBearerAuth()
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  @ApiOperation({ summary: "Protected admin workflow probe." })
  adminWorkspace(@CurrentUser() user: AuthenticatedUser) {
    return { area: "admin", user };
  }
}
