import { Module } from "@nestjs/common";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthController } from "./interface/http/auth.controller";
import { LocalIdentityProvider } from "./application/local-identity.provider";
import {
  IDENTITY_PROVIDER,
  PASSWORD_HASHER,
  SESSION_TOKEN_SIGNER,
  USER_REPOSITORY,
  ACCESS_JWT_SERVICE,
  REFRESH_JWT_SERVICE
} from "./application/tokens";
import { PasswordHasher } from "./application/ports/password-hasher";
import { SessionTokenSigner } from "./application/ports/session-token-signer";
import { UserRepository } from "./application/ports/user-repository";
import { PrismaService } from "../../common/prisma/prisma.service";
import { PrismaUserRepository } from "./infrastructure/repositories/prisma-user.repository";
import { BcryptPasswordHasher } from "./infrastructure/security/bcrypt-password-hasher";
import { JwtSessionTokenSigner } from "./infrastructure/security/jwt-session-token-signer";
import { JwtAccessStrategy } from "./interface/http/guards/jwt-cookie.strategy";
import { JwtRefreshStrategy } from "./interface/http/guards/jwt-refresh.strategy";
import { PermissionGuard } from "./interface/http/guards/permission.guard";
import { RefreshAuthGuard } from "./interface/http/guards/refresh-auth.guard";
import { SessionAuthGuard } from "./interface/http/guards/session-auth.guard";

function resolveJwtSecret(): string {
  return process.env.JWT_SECRET ?? process.env.AUTH_SESSION_SECRET ?? "dev-placeholder-change-me";
}

function resolveAccessTokenTtlSeconds(): number {
  return Number(process.env.ACCESS_TOKEN_TTL_SECONDS ?? "900");
}

function resolveRefreshTokenTtlSeconds(): number {
  return Number(process.env.REFRESH_TOKEN_TTL_SECONDS ?? "604800");
}

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: resolveJwtSecret(),
        signOptions: { expiresIn: resolveAccessTokenTtlSeconds() }
      })
    })
  ],
  controllers: [AuthController],
  providers: [
    BcryptPasswordHasher,
    {
      provide: PASSWORD_HASHER,
      useExisting: BcryptPasswordHasher
    },
    {
      provide: USER_REPOSITORY,
      useFactory: (prisma: PrismaService) => new PrismaUserRepository(prisma as any),
      inject: [PrismaService]
    },
    {
      provide: REFRESH_JWT_SERVICE,
      useFactory: () =>
        new JwtService({
          secret: resolveJwtSecret(),
          signOptions: { expiresIn: resolveRefreshTokenTtlSeconds() }
        })
    },
    {
      provide: SESSION_TOKEN_SIGNER,
      useFactory: (accessJwt: JwtService, refreshJwt: JwtService) =>
        new JwtSessionTokenSigner(accessJwt, refreshJwt),
      inject: [JwtService, REFRESH_JWT_SERVICE]
    },
    {
      provide: IDENTITY_PROVIDER,
      useFactory: (
        users: UserRepository,
        passwordHasher: PasswordHasher,
        sessionTokenSigner: SessionTokenSigner
      ) => new LocalIdentityProvider(users, passwordHasher, sessionTokenSigner),
      inject: [USER_REPOSITORY, PASSWORD_HASHER, SESSION_TOKEN_SIGNER]
    },
    JwtAccessStrategy,
    JwtRefreshStrategy,
    SessionAuthGuard,
    RefreshAuthGuard,
    PermissionGuard
  ],
  exports: [IDENTITY_PROVIDER, SessionAuthGuard, RefreshAuthGuard, PermissionGuard]
})
export class IdentityModule {}
