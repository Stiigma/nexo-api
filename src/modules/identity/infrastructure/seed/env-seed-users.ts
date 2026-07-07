import { User } from "../../domain/user";
import { UserRole } from "../../domain/user-role";

export function createSeedUsersFromEnvironment(): User[] {
  const users: User[] = [];
  const admin = createSeedUser({
    id: "seed-admin",
    email: process.env.NEXO_SEED_ADMIN_EMAIL,
    passwordHash: process.env.NEXO_SEED_ADMIN_PASSWORD_HASH,
    role: UserRole.Admin
  });
  const operator = createSeedUser({
    id: "seed-operator",
    email: process.env.NEXO_SEED_OPERATOR_EMAIL,
    passwordHash: process.env.NEXO_SEED_OPERATOR_PASSWORD_HASH,
    role: UserRole.Operator
  });

  if (admin) {
    users.push(admin);
  }

  if (operator) {
    users.push(operator);
  }

  return users;
}

function createSeedUser(input: {
  id: string;
  email?: string;
  passwordHash?: string;
  role: UserRole;
}): User | null {
  if (!input.email || !input.passwordHash || input.passwordHash.startsWith("replace-with-")) {
    return null;
  }

  return {
    id: input.id,
    email: input.email.trim().toLowerCase(),
    passwordHash: input.passwordHash,
    role: input.role,
    active: true
  };
}
