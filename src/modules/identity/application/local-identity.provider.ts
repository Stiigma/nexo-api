import { AuthenticationError } from "./authentication-error";
import { IdentityProvider, LoginCredentials, AuthSession } from "./ports/identity-provider";
import { PasswordHasher } from "./ports/password-hasher";
import { SessionTokenSigner } from "./ports/session-token-signer";
import { UserRepository } from "./ports/user-repository";
import { User } from "../domain/user";

const LOG_PREFIX = "[Auth]";

export class LocalIdentityProvider implements IdentityProvider {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly sessionTokenSigner: SessionTokenSigner
  ) {}

  async authenticate(credentials: LoginCredentials): Promise<AuthSession> {
    const normalizedEmail = credentials.email.trim().toLowerCase();
    const ts = new Date().toISOString();

    console.log(`${LOG_PREFIX} ${ts} Intento login: email="${maskEmail(normalizedEmail)}"`);

    const user = await this.users.findByEmail(normalizedEmail);

    if (!user) {
      console.warn(`${LOG_PREFIX} ${ts} FALLO: usuario no encontrado para "${maskEmail(normalizedEmail)}"`);
      this.dumpAllUsers();
      throw new AuthenticationError();
    }

    if (!user.active) {
      console.warn(`${LOG_PREFIX} ${ts} FALLO: usuario inactivo id="${user.id}" email="${maskEmail(user.email)}"`);
      throw new AuthenticationError();
    }

    console.log(`${LOG_PREFIX} ${ts} Usuario encontrado: id="${user.id}" role="${user.role}" active=${user.active}`);

    const passwordMatches = await this.passwordHasher.verify(
      credentials.password,
      user.passwordHash
    );

    if (!passwordMatches) {
      console.warn(`${LOG_PREFIX} ${ts} FALLO: contraseña incorrecta para "${maskEmail(normalizedEmail)}" (id="${user.id}")`);
      throw new AuthenticationError();
    }

    console.log(`${LOG_PREFIX} ${ts} LOGIN OK: id="${user.id}" email="${maskEmail(user.email)}" role="${user.role}"`);

    const authenticatedUser = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const signedSession = await this.sessionTokenSigner.signAccessToken(authenticatedUser);
    const refreshToken = await this.sessionTokenSigner.signRefreshToken(user.id);

    return {
      ...signedSession,
      refreshToken,
      user: authenticatedUser
    };
  }

  private async dumpAllUsers(): Promise<void> {
    console.log(`${LOG_PREFIX} --- Volcado de usuarios en repositorio ---`);
    const repo = this.users as any;
    if (typeof repo.dump === "function") {
      const all: User[] = await repo.dump();
      if (all.length === 0) {
        console.log(`${LOG_PREFIX} Repositorio VACÍO: 0 usuarios.`);
      }
      for (const u of all) {
        console.log(`${LOG_PREFIX}   id="${u.id}" email="${maskEmail(u.email)}" role="${u.role}" active=${u.active}`);
      }
    } else {
      console.log(`${LOG_PREFIX} Repositorio no soporta dump(). Tipo: ${typeof repo}`);
      if (repo?.constructor?.name) {
        console.log(`${LOG_PREFIX} Repositorio es: ${repo.constructor.name}`);
      }
    }
    console.log(`${LOG_PREFIX} -----------------------------------------`);
  }

  async verifyAccessToken(accessToken: string) {
    const user = await this.sessionTokenSigner.verifyAccessToken(accessToken);

    if (!user) {
      return null;
    }

    const persistedUser = await this.users.findById(user.userId);

    if (!persistedUser || !persistedUser.active || persistedUser.role !== user.role) {
      return null;
    }

    return user;
  }

  async refreshAccessToken(refreshToken: string): Promise<AuthSession | null> {
    const payload = await this.sessionTokenSigner.verifyRefreshToken(refreshToken);

    if (!payload) {
      return null;
    }

    const persistedUser = await this.users.findById(payload.sub);

    if (!persistedUser || !persistedUser.active) {
      return null;
    }

    const authenticatedUser = {
      userId: persistedUser.id,
      email: persistedUser.email,
      role: persistedUser.role
    };

    const signedSession = await this.sessionTokenSigner.signAccessToken(authenticatedUser);

    return {
      ...signedSession,
      refreshToken,
      user: authenticatedUser
    };
  }
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  return `${local.slice(0, 2)}***@${domain}`;
}
