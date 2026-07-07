import { User } from "../../domain/user";
import { UserRepository } from "../../application/ports/user-repository";

export class InMemoryUserRepository implements UserRepository {
  private readonly usersById = new Map<string, User>();
  private readonly usersByEmail = new Map<string, User>();

  constructor(users: readonly User[] = []) {
    for (const user of users) {
      this.save(user);
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersByEmail.get(email.trim().toLowerCase()) ?? null;
  }

  async findById(id: string): Promise<User | null> {
    return this.usersById.get(id) ?? null;
  }

  save(user: User): void {
    this.usersById.set(user.id, user);
    this.usersByEmail.set(user.email.trim().toLowerCase(), user);
  }
}
