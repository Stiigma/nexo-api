-- CreateTable
CREATE TABLE "clothing_sections" (
    "id" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameEs" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clothing_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clothing_types" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameEs" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clothing_types_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "clothing_sections_nameEn_key" ON "clothing_sections"("nameEn");

-- CreateIndex
CREATE UNIQUE INDEX "clothing_types_sectionId_nameEn_key" ON "clothing_types"("sectionId", "nameEn");

-- AddForeignKey
ALTER TABLE "clothing_types" ADD CONSTRAINT "clothing_types_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "clothing_sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
