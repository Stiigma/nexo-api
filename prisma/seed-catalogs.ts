import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

interface SeedType {
  name_en: string;
  name_es: string;
}

interface SeedSection {
  name_en: string;
  name_es: string;
  display_order: number;
  types: SeedType[];
}

interface SeedData {
  source: string;
  source_url: string;
  sections: SeedSection[];
  totals: { sections: number; types: number };
}

async function seedCatalogs() {
  const prisma = new PrismaClient();

  const fixturePath = path.resolve(
    __dirname,
    "..",
    "..",
    "harness",
    "fixtures",
    "clothing-types-seed.json",
  );

  console.log(`[seed:catalogs] Leyendo fixture: ${fixturePath}`);

  const raw = fs.readFileSync(fixturePath, "utf-8");
  const data: SeedData = JSON.parse(raw);

  let sectionsCreated = 0;
  let sectionsUpdated = 0;
  let typesCreated = 0;
  let typesUpdated = 0;

  for (const sectionData of data.sections) {
    const section = await prisma.clothingSection.upsert({
      where: { nameEn: sectionData.name_en },
      update: {
        nameEs: sectionData.name_es,
        displayOrder: sectionData.display_order,
      },
      create: {
        nameEn: sectionData.name_en,
        nameEs: sectionData.name_es,
        displayOrder: sectionData.display_order,
        active: true,
      },
    });

    if (section.createdAt.getTime() === section.updatedAt.getTime()) {
      sectionsCreated++;
    } else {
      sectionsUpdated++;
    }

    for (const typeData of sectionData.types) {
      const type = await prisma.clothingType.upsert({
        where: {
          sectionId_nameEn: {
            sectionId: section.id,
            nameEn: typeData.name_en,
          },
        },
        update: {
          nameEs: typeData.name_es,
        },
        create: {
          sectionId: section.id,
          nameEn: typeData.name_en,
          nameEs: typeData.name_es,
          displayOrder: 0,
          active: true,
          metadata: {},
        },
      });

      if (type.createdAt.getTime() === type.updatedAt.getTime()) {
        typesCreated++;
      } else {
        typesUpdated++;
      }
    }
  }

  // ── Seed: catálogos simples (8 entidades) ──────────────────────
  const simpleCatalogCounts: Record<string, { created: number; updated: number }> = {};

  async function seedSimple(
    label: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delegate: any,
    items: { name: string; [key: string]: unknown }[],
  ) {
    let created = 0;
    let updated = 0;
    for (const item of items) {
      const row = await delegate.upsert({
        where: { name: item.name },
        update: {},
        create: { ...item, active: true, metadata: {} },
      });
      if (row.createdAt.getTime() === row.updatedAt.getTime()) {
        created++;
      } else {
        updated++;
      }
    }
    simpleCatalogCounts[label] = { created, updated };
    console.log(`[seed:catalogs] ${label}: ${created} creados, ${updated} existentes.`);
  }

  await seedSimple("Tiendas", prisma.store, [
    { name: "Walmart", city: "San Diego", state: "CA", defaultTaxRate: 0.0775, address: "3030 Plaza Bonita Rd", displayOrder: 1 },
    { name: "Target", city: "San Diego", state: "CA", defaultTaxRate: 0.0775, address: "3351 Sports Arena Blvd", displayOrder: 2 },
    { name: "Goodwill", city: "San Diego", state: "CA", defaultTaxRate: 0.0775, displayOrder: 3 },
    { name: "Ross Dress for Less", city: "Chula Vista", state: "CA", defaultTaxRate: 0.0875, displayOrder: 4 },
    { name: "Gap", city: "San Diego", state: "CA", defaultTaxRate: 0.0775, displayOrder: 5 },
    { name: "Marshalls", city: "San Diego", state: "CA", defaultTaxRate: 0.0775, displayOrder: 6 },
  ]);

  await seedSimple("Marcas", prisma.brand, [
    "Nike", "Adidas", "Levi's", "Gap", "Old Navy", "Target", "H&M", "Zara",
    "Calvin Klein", "Tommy Hilfiger", "Ralph Lauren", "Carhartt", "Under Armour",
    "The North Face", "Vans", "Converse", "Forever 21", "Abercrombie & Fitch",
  ].map((name, i) => ({ name, displayOrder: i + 1 })));

  await seedSimple("Categorías", prisma.category, [
    "Camisa", "Pantalón", "Vestido", "Falda", "Suéter", "Chamarra",
    "Zapatos", "Accesorios", "Ropa interior", "Pijama",
  ].map((name, i) => ({ name, displayOrder: i + 1 })));

  await seedSimple("Tallas", prisma.size, [
    "XS", "S", "M", "L", "XL", "XXL", "XXXL",
    "26", "28", "30", "32", "34", "36", "38", "40", "42",
  ].map((name, i) => ({ name, displayOrder: i + 1 })));

  await seedSimple("Condiciones", prisma.condition, [
    "Nuevo con etiqueta", "Nuevo sin etiqueta", "Como nuevo", "Usado", "Dañado",
  ].map((name, i) => ({ name, displayOrder: i + 1 })));

  await seedSimple("Colores", prisma.color, [
    { name: "Negro", hex: "#000000", displayOrder: 1 },
    { name: "Blanco", hex: "#FFFFFF", displayOrder: 2 },
    { name: "Gris", hex: "#808080", displayOrder: 3 },
    { name: "Azul marino", hex: "#1B2A4A", displayOrder: 4 },
    { name: "Azul", hex: "#1D4ED8", displayOrder: 5 },
    { name: "Rojo", hex: "#DC2626", displayOrder: 6 },
    { name: "Verde", hex: "#16A34A", displayOrder: 7 },
    { name: "Café", hex: "#78350F", displayOrder: 8 },
    { name: "Beige", hex: "#D4B996", displayOrder: 9 },
    { name: "Rosa", hex: "#EC4899", displayOrder: 10 },
    { name: "Morado", hex: "#7C3AED", displayOrder: 11 },
    { name: "Amarillo", hex: "#EAB308", displayOrder: 12 },
    { name: "Naranja", hex: "#EA580C", displayOrder: 13 },
    { name: "Estampado", hex: "#C0C0C0", displayOrder: 14 },
  ]);

  await seedSimple("Métodos de pago", prisma.paymentMethod, [
    "Efectivo", "Tarjeta de débito", "Tarjeta de crédito", "Transferencia", "PayPal", "Venmo",
  ].map((name, i) => ({ name, displayOrder: i + 1 })));

  await seedSimple("Tipos de gasto", prisma.expenseType, [
    "Gasolina", "Caseta", "Comida", "Estacionamiento", "Materiales", "Otro",
  ].map((name, i) => ({ name, displayOrder: i + 1 })));

  await seedSimple("Motivos de diferencia", prisma.differenceReason, [
    "Daño", "Precio", "Talla", "Color", "Error de captura", "Otro",
  ].map((name, i) => ({ name, displayOrder: i + 1 })));

  await prisma.$disconnect();

  console.log(
    `[seed:catalogs] Secciones: ${sectionsCreated} creadas, ${sectionsUpdated} actualizadas.`,
  );
  console.log(
    `[seed:catalogs] Tipos: ${typesCreated} creados, ${typesUpdated} actualizados.`,
  );
  console.log(
    `[seed:catalogs] Total: ${data.sections.length} secciones, ${data.totals.types} tipos.`,
  );
  console.log("[seed:catalogs] Completado.");
}

seedCatalogs().catch((error) => {
  console.error("[seed:catalogs] Error:", error);
  process.exit(1);
});
