import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const FORBIDDEN_DOMAIN_IMPORTS = [
  "@nestjs/",
  "@prisma/",
  "express",
  "http",
  "rabbit",
  "amqp",
  "s3",
  "aws-sdk"
];

describe("architecture imports", () => {
  it("keeps identity domain free of framework and infrastructure imports", () => {
    const domainRoot = join(process.cwd(), "src/modules/identity/domain");
    const files = collectTypescriptFiles(domainRoot).filter((file) => !file.endsWith(".spec.ts"));

    for (const file of files) {
      const source = readFileSync(file, "utf8").toLowerCase();

      for (const forbiddenImport of FORBIDDEN_DOMAIN_IMPORTS) {
        expect(source).not.toContain(forbiddenImport);
      }
    }
  });
});

function collectTypescriptFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    const stat = statSync(path);

    if (stat.isDirectory()) {
      return collectTypescriptFiles(path);
    }

    return path.endsWith(".ts") ? [path] : [];
  });
}
