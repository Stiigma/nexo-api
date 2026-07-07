import { hash, compare } from "bcrypt";
import { Injectable } from "@nestjs/common";
import { PasswordHasher } from "../../application/ports/password-hasher";

const BCRYPT_ROUNDS = 12;

@Injectable()
export class BcryptPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    return hash(password, BCRYPT_ROUNDS);
  }

  async verify(password: string, passwordHash: string): Promise<boolean> {
    return compare(password, passwordHash);
  }
}
