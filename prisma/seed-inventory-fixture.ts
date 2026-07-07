import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, basename } from "node:path";
import { AzureBlobStorageAdapter } from "../src/modules/media/infrastructure/adapters/azure-blob-storage.adapter";
import { LocalStorageAdapter } from "../src/modules/media/infrastructure/adapters/local-storage.adapter";
import type { FileStoragePort, UploadFile } from "../src/modules/media/application/ports/file-storage.port";

// ── Constants ────────────────────────────────────────────────────────
const FIXTURE_DIR = join(process.cwd(), "..", "harness/fixtures/inventory/manual-stock-2026-07-06");

// ── Mappings: fixture names → seeded DB names ────────────────────────
const CATEGORY_MAP: Record<string, string> = {
  pants: "Pantalón",
  jacket: "Chamarra",
  hoodie: "Suéter",       // Sudadera → Suéter (closest match in seed)
  bottle: "Accesorios",
  leggings: "Pantalón",
  jersey: "Camisa",
  sweater: "Suéter",
  sneakers: "Zapatos",    // Tenis → Zapatos (closest match in seed)
};

const CONDITION_MAP: Record<string, string> = {
  used: "Usado",
  new: "Nuevo con etiqueta",
};

const COLOR_MAP: Record<string, string> = {
  black: "Negro",
  pink: "Rosa",
  blue: "Azul",
  green: "Verde",
  white: "Blanco",
  navy: "Azul marino",
};

// ── Types ─────────────────────────────────────────────────────────────
interface ManifestItem {
  internal_code: string;
  path: string;
  photo: string;
  source: { previous_path: string };
}

interface Manifest {
  fixture_id: string;
  items: ManifestItem[];
}

interface ItemFrontmatter {
  internal_code: string;
  status: string;
  brand: string;
  category: string;
  product_name?: string;
  condition: string;
  size?: string;
  color?: string;
  physical_location?: string;
  cost: {
    original_currency: string;
    original_amount: number;
    mxn_equivalent: number | null;
    exchange_rate: number | null;
  };
  pricing: {
    target_price_mxn: number | null;
    minimum_price_mxn: number | null;
  };
  photos: { main: string };
}

// ── YAML frontmatter parser ───────────────────────────────────────────
function parseFrontmatter(content: string): Record<string, unknown> {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error("No frontmatter found");
  const yaml = match[1];

  const result: Record<string, unknown> = {};
  const lines = yaml.split("\n");
  let currentKey: string | null = null;
  let currentObj: Record<string, unknown> | null = null;

  for (const line of lines) {
    if (line.trim() === "") continue;
    const trimmed = line.trim();
    const leadingSpaces = line.length - line.trimStart().length;

    if (leadingSpaces === 0) {
      currentObj = null;
      currentKey = null;
      const colonIdx = trimmed.indexOf(":");
      if (colonIdx === -1) continue;
      const key = trimmed.slice(0, colonIdx).trim();
      const value = trimmed.slice(colonIdx + 1).trim();
      if (value === "" || value === "null") {
        // Nested object start (e.g. "cost:", "pricing:")
        currentKey = key;
        currentObj = {};
        result[key] = currentObj;
      } else if (value === "TODO") {
        // Scalar TODO → null
        result[key] = null;
      } else {
        result[key] = parseValue(value);
      }
    } else if (currentObj !== null && currentKey !== null) {
      const colonIdx = trimmed.indexOf(":");
      if (colonIdx === -1) continue;
      const key = trimmed.slice(0, colonIdx).trim();
      const value = trimmed.slice(colonIdx + 1).trim();
      currentObj[key] = value === "" || value === "TODO" ? null : parseValue(value);
    }
  }

  return result;
}

function parseValue(value: string): string | number | boolean | null {
  if (value === "null" || value === "TODO") return null;
  if (value === "true") return true;
  if (value === "false") return false;
  const num = Number(value);
  if (!isNaN(num) && value !== "") return num;
  return value.replace(/^["']|["']$/g, "");
}

// ── Storage adapter factory ───────────────────────────────────────────
function createStorage(): FileStoragePort {
  const provider = process.env["STORAGE_PROVIDER"] ?? "azure";
  if (provider === "local") {
    console.log("[seed:inventory] Using LOCAL storage adapter");
    return new LocalStorageAdapter();
  }
  console.log("[seed:inventory] Using AZURE storage adapter");
  return new AzureBlobStorageAdapter();
}

// ── Main ──────────────────────────────────────────────────────────────
async function seed() {
  const prisma = new PrismaClient();
  const storage = createStorage();

  const manifestPath = join(FIXTURE_DIR, "manifest.json");
  if (!existsSync(manifestPath)) {
    console.error(`[seed:inventory] Manifest not found: ${manifestPath}`);
    await prisma.$disconnect();
    process.exit(1);
  }

  const manifest: Manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  console.log(`[seed:inventory] Processing ${manifest.items.length} items from ${manifest.fixture_id}`);
  console.log("");

  let itemsCreated = 0;
  let itemsUpdated = 0;
  let photosUploaded = 0;
  let photosExisting = 0;
  let skipped = 0;

  for (const mi of manifest.items) {
    const mdPath = join(FIXTURE_DIR, mi.path);
    if (!existsSync(mdPath)) {
      console.warn(`  SKIP ${mi.internal_code} — file not found: ${mi.path}`);
      skipped++;
      continue;
    }

    const mdContent = readFileSync(mdPath, "utf8");
    const fm = parseFrontmatter(mdContent) as unknown as ItemFrontmatter;

    // ── Resolve brand ──────────────────────────────────────────
    const brandName = fm.brand;
    if (!brandName || brandName === "TODO") {
      console.warn(`  SKIP ${fm.internal_code} — brand is TODO. Fix the fixture item first.`);
      skipped++;
      continue;
    }

    const brand = await prisma.brand.findFirst({
      where: { name: { contains: brandName, mode: "insensitive" } },
    });
    if (!brand) {
      console.warn(`  SKIP ${fm.internal_code} — brand "${brandName}" not found in DB.`);
      skipped++;
      continue;
    }

    // ── Resolve category ───────────────────────────────────────
    const categoryName = CATEGORY_MAP[fm.category] ?? fm.category;
    const category = await prisma.category.findFirst({
      where: { name: { contains: categoryName, mode: "insensitive" } },
    });
    if (!category) {
      console.warn(`  SKIP ${fm.internal_code} — category "${categoryName}" not found.`);
      skipped++;
      continue;
    }

    // ── Resolve condition ──────────────────────────────────────
    // Items with TODO condition default to "Por revisar" (auto-created)
    let conditionName = CONDITION_MAP[fm.condition] ?? fm.condition;
    if (!conditionName || conditionName === "TODO") {
      conditionName = "Por revisar";
    }
    let condition = await prisma.condition.findFirst({
      where: { name: { contains: conditionName, mode: "insensitive" } },
    });
    if (!condition) {
      // Auto-create "Por revisar" condition if missing
      condition = await prisma.condition.create({
        data: { name: conditionName, active: true, displayOrder: 99, metadata: {} },
      });
      console.log(`    ℹ created condition: "${conditionName}"`);
    }

    // ── Resolve size (optional) ────────────────────────────────
    let sizeId: string | null = null;
    const effectiveSize = fm.size && fm.size !== "TODO" ? fm.size : null;
    if (effectiveSize) {
      const size = await prisma.size.findFirst({
        where: { name: { equals: effectiveSize } },
      });
      sizeId = size?.id ?? null;
      if (!size) {
        console.warn(`  ${fm.internal_code} — size "${effectiveSize}" not found, will set null.`);
      }
    }

    // ── Resolve color (optional) ───────────────────────────────
    let colorId: string | null = null;
    const effectiveColor = fm.color && fm.color !== "TODO" ? (COLOR_MAP[fm.color] ?? fm.color) : null;
    if (effectiveColor) {
      const color = await prisma.color.findFirst({
        where: { name: { contains: effectiveColor, mode: "insensitive" } },
      });
      colorId = color?.id ?? null;
      if (!color) {
        console.warn(`  ${fm.internal_code} — color "${effectiveColor}" not found, will set null.`);
      }
    }

    // ── Status ─────────────────────────────────────────────────
    const status = fm.status === "acquired_stock" ? "ACQUIRED_STOCK" : fm.status.toUpperCase() as any;

    // ── Upsert item ────────────────────────────────────────────
    const itemData = {
      productName: fm.product_name ?? null,
      brandId: brand.id,
      categoryId: category.id,
      conditionId: condition.id,
      sizeId,
      colorId,
      purchaseId: null,
      status,
      physicalLocation: fm.physical_location && fm.physical_location !== "TODO" ? fm.physical_location : null,
      costCurrency: fm.cost?.original_currency ?? "USD",
      costAmount: fm.cost?.original_amount ?? 0,
      costMxnEq: fm.cost?.mxn_equivalent ?? null,
      exchangeRate: fm.cost?.exchange_rate ?? null,
      targetPriceMxn: fm.pricing?.target_price_mxn ?? null,
      minPriceMxn: fm.pricing?.minimum_price_mxn ?? null,
      notes: null,
    };

    const item = await prisma.item.upsert({
      where: { internalCode: fm.internal_code },
      create: { ...itemData, internalCode: fm.internal_code },
      update: itemData,
    });

    if (item.createdAt.getTime() === item.updatedAt.getTime()) {
      itemsCreated++;
    } else {
      itemsUpdated++;
    }

    const productLabel = item.productName || `${brandName} ${categoryName}`;
    console.log(`  ${item.internal_code}  ${productLabel}  [${item.status}]`);

    // ── Upload photo to Azure ─────────────────────────────────
    if (fm.photos?.main) {
      const localPhotoPath = join(FIXTURE_DIR, mi.photo);
      if (!existsSync(localPhotoPath)) {
        console.warn(`    ⚠ photo not on disk: ${mi.photo}`);
        continue;
      }

      const ext = extname(localPhotoPath).toLowerCase();
      const mimeMap: Record<string, string> = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
      };
      const mimeType = mimeMap[ext] ?? "image/jpeg";

      // Azure path: items/{itemUUID}/main.{ext}
      const blobPath = `items/${item.id}/main${ext}`;

      // Check if photo already exists in ItemPhoto table
      const existingPhoto = await prisma.itemPhoto.findFirst({
        where: { itemId: item.id, isMain: true },
      });

      if (existingPhoto) {
        // Update existing photo path to full URL if it still has a relative path
        if (existingPhoto.path.startsWith("http")) {
          console.log(`    📸 photo already has URL: ${existingPhoto.path.substring(0, 80)}...`);
        } else {
          try {
            const freshUrl = await storage.getUrl(existingPhoto.path);
            await prisma.itemPhoto.update({
              where: { id: existingPhoto.id },
              data: { path: freshUrl },
            });
            console.log(`    📸 path updated → ${freshUrl.substring(0, 80)}...`);
          } catch (err) {
            console.warn(`    ⚠ could not refresh URL for ${existingPhoto.path}: ${(err as Error).message}`);
          }
        }
        photosExisting++;
      } else {
        try {
          const buffer = readFileSync(localPhotoPath);
          const storedFile = await storage.upload(
            { buffer, originalName: basename(localPhotoPath), mimeType, size: buffer.length },
            blobPath,
          );

          await prisma.itemPhoto.create({
            data: {
              itemId: item.id,
              path: storedFile.url,
              isMain: true,
              displayOrder: 0,
            },
          });

          console.log(`    📸 uploaded → ${storedFile.url.substring(0, 80)}...`);
          photosUploaded++;
        } catch (err) {
          console.error(`    ❌ upload failed: ${(err as Error).message}`);
        }
      }
    }
  }

  await prisma.$disconnect();

  // ── Summary ─────────────────────────────────────────────────
  console.log("");
  console.log("═══════════════════════════════════════");
  console.log(`  Items:      ${itemsCreated} created, ${itemsUpdated} updated, ${skipped} skipped`);
  console.log(`  Photos:     ${photosUploaded} uploaded, ${photosExisting} already linked`);
  console.log(`  Azure URL:   ⬆ valid for 7 days (SAS token)`);
  console.log("═══════════════════════════════════════");
  console.log("[seed:inventory] Done.");
}

seed().catch((error) => {
  console.error("[seed:inventory] Error:", error);
  process.exit(1);
});
