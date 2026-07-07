import { BcryptPasswordHasher } from "./bcrypt-password-hasher";

async function main() {
  const password = process.argv[2];

  if (!password) {
    throw new Error('Usage: npm run auth:hash-password -- "replace-with-local-password"');
  }

  const hasher = new BcryptPasswordHasher();
  process.stdout.write(`${await hasher.hash(password)}\n`);
}

void main();
