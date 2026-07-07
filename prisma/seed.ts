import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const BCRYPT_ROUNDS = 12;

interface SeedUserConfig {
  email: string | undefined;
  password: string | undefined;
  role: "ADMIN" | "OPERATOR";
}

function buildConfig(): SeedUserConfig[] {
  return [
    {
      email: process.env.NEXO_SEED_ADMIN_EMAIL,
      password: process.env.NEXO_SEED_ADMIN_PASSWORD,
      role: "ADMIN"
    },
    {
      email: process.env.NEXO_SEED_OPERATOR_EMAIL,
      password: process.env.NEXO_SEED_OPERATOR_PASSWORD,
      role: "OPERATOR"
    }
  ];
}

async function seed() {
  const prisma = new PrismaClient();
  const configs = buildConfig();

  for (const config of configs) {
    if (!config.email || !config.password) {
      console.log(
        `[seed] Saltando usuario ${config.role}: falta email o contraseña en variables de entorno.`
      );
      continue;
    }

    if (config.password.startsWith("replace-with-")) {
      console.log(
        `[seed] Saltando usuario ${config.role}: contraseña placeholder detectada.`
      );
      continue;
    }

    const passwordHash = await bcrypt.hash(config.password, BCRYPT_ROUNDS);

    const user = await prisma.user.upsert({
      where: { email: config.email.trim().toLowerCase() },
      update: { passwordHash, role: config.role },
      create: {
        email: config.email.trim().toLowerCase(),
        passwordHash,
        role: config.role
      }
    });

    console.log(
      `[seed] Usuario ${config.role} creado/actualizado: ${user.email} (id: ${user.id})`
    );
  }

  // ── Usuarios de test (para e2e) ──────────────────────────
  const testUsers = [
    { email: "admin@nexo.test", password: "admin-password", role: "ADMIN" as const },
    { email: "operator@nexo.test", password: "operator-password", role: "OPERATOR" as const },
  ];

  for (const tu of testUsers) {
    const ph = await bcrypt.hash(tu.password, BCRYPT_ROUNDS);
    await prisma.user.upsert({
      where: { email: tu.email },
      update: { passwordHash: ph, role: tu.role },
      create: { email: tu.email, passwordHash: ph, role: tu.role },
    });
    console.log(`[seed] Usuario de test ${tu.role}: ${tu.email}`);
  }

  await prisma.$disconnect();
  console.log("[seed] Completado.");
}

seed().catch((error) => {
  console.error("[seed] Error:", error);
  process.exit(1);
});
