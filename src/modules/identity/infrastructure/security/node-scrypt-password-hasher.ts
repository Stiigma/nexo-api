import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Injectable } from "@nestjs/common";
import { PasswordHasher } from "../../application/ports/password-hasher";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const PREFIX = "scrypt:v1";

@Injectable()
export class NodeScryptPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString("base64url");
    const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;

    return `${PREFIX}:${salt}:${derivedKey.toString("base64url")}`;
  }

  async verify(password: string, passwordHash: string): Promise<boolean> {
    const [scheme, version, salt, expectedKey] = passwordHash.split(":");

    if (`${scheme}:${version}` !== PREFIX || !salt || !expectedKey) {
      return false;
    }

    const actualKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
    const expected = Buffer.from(expectedKey, "base64url");

    if (actualKey.length !== expected.length) {
      return false;
    }

    return timingSafeEqual(actualKey, expected);
  }
}
