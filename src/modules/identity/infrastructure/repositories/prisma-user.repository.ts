import { User } from "../../domain/user";
import { UserRole } from "../../domain/user-role";
import { UserRepository } from "../../application/ports/user-repository";

type PrismaUserRole = "ADMIN" | "OPERATOR";

interface PrismaUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: PrismaUserRole;
  isActive: boolean;
}

interface PrismaIdentityClient {
  user: {
    findUnique(args: {
      where: { id: string } | { email: string };
    }): Promise<PrismaUserRecord | null>;
    findMany(args?: {
      where?: { isActive?: boolean };
    }): Promise<PrismaUserRecord[]>;
  };
}

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaIdentityClient) {}

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    return user ? this.toDomain(user) : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id }
    });

    return user ? this.toDomain(user) : null;
  }

  async dump(): Promise<User[]> {
    const users = await this.prisma.user.findMany();
    return users.map((u) => this.toDomain(u));
  }

  private toDomain(user: PrismaUserRecord): User {
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role === "ADMIN" ? UserRole.Admin : UserRole.Operator,
      active: user.isActive
    };
  }
}
