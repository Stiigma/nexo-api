import { AuthenticationError } from "./authentication-error";
import { IdentityProvider, LoginCredentials, AuthSession } from "./ports/identity-provider";
import { PasswordHasher } from "./ports/password-hasher";
import { SessionTokenSigner } from "./ports/session-token-signer";
import { UserRepository } from "./ports/user-repository";

export class LocalIdentityProvider implements IdentityProvider {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly sessionTokenSigner: SessionTokenSigner
  ) {}

  async authenticate(credentials: LoginCredentials): Promise<AuthSession> {
    const user = await this.users.findByEmail(credentials.email.trim().toLowerCase());

    if (!user || !user.active) {
      throw new AuthenticationError();
    }

    const passwordMatches = await this.passwordHasher.verify(
      credentials.password,
      user.passwordHash
    );

    if (!passwordMatches) {
      throw new AuthenticationError();
    }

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
