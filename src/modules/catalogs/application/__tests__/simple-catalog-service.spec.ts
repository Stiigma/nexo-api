import { describe, it, expect, vi, beforeEach } from "vitest";
import { SimpleCatalogService } from "../simple-catalog.service";
import { PrismaService } from "../../../../common/prisma/prisma.service";

function createMockPrisma(): PrismaService {
  const mockDelegate = {
    create: vi.fn(),
    update: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
  };

  return {
    brand: mockDelegate,
    category: mockDelegate,
    size: mockDelegate,
    condition: mockDelegate,
    color: mockDelegate,
    paymentMethod: mockDelegate,
    expenseType: mockDelegate,
    differenceReason: mockDelegate,
    clothingType: mockDelegate,
    clothingSection: mockDelegate,
    store: mockDelegate,
  } as unknown as PrismaService;
}

describe("SimpleCatalogService", () => {
  let service: SimpleCatalogService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = createMockPrisma();
    service = new SimpleCatalogService(prisma);
  });

  describe("create()", () => {
    it("calls prisma[delegateKey].create with the provided data", async () => {
      const delegate = prisma["brand"] as unknown as { create: ReturnType<typeof vi.fn> };
      const data = { name: "Nike", displayOrder: 1 };
      const expected = { id: "1", ...data, active: true };
      delegate.create.mockResolvedValue(expected);

      const result = await service.create("brand", data);

      expect(delegate.create).toHaveBeenCalledWith({ data });
      expect(result).toEqual(expected);
    });
  });

  describe("update()", () => {
    it("calls prisma[delegateKey].update with where and data", async () => {
      const delegate = prisma["brand"] as unknown as { update: ReturnType<typeof vi.fn> };
      const data = { name: "Nike Updated" };
      const expected = { id: "1", name: "Nike Updated", active: true };
      delegate.update.mockResolvedValue(expected);

      const result = await service.update("brand", "1", data);

      expect(delegate.update).toHaveBeenCalledWith({ where: { id: "1" }, data });
      expect(result).toEqual(expected);
    });
  });

  describe("toggleActive()", () => {
    it("sets active to the given value", async () => {
      const delegate = prisma["brand"] as unknown as { update: ReturnType<typeof vi.fn> };
      const expected = { id: "1", name: "Nike", active: false };
      delegate.update.mockResolvedValue(expected);

      const result = await service.toggleActive("brand", "1", false);

      expect(delegate.update).toHaveBeenCalledWith({ where: { id: "1" }, data: { active: false } });
      expect(result).toEqual(expected);
    });

    it("sets active to true when toggling on", async () => {
      const delegate = prisma["brand"] as unknown as { update: ReturnType<typeof vi.fn> };
      const expected = { id: "1", name: "Nike", active: true };
      delegate.update.mockResolvedValue(expected);

      const result = await service.toggleActive("brand", "1", true);

      expect(delegate.update).toHaveBeenCalledWith({ where: { id: "1" }, data: { active: true } });
      expect(result).toEqual(expected);
    });
  });

  describe("remove()", () => {
    it("soft-deletes by setting active=false", async () => {
      const delegate = prisma["brand"] as unknown as { update: ReturnType<typeof vi.fn> };
      const expected = { id: "1", name: "Nike", active: false };
      delegate.update.mockResolvedValue(expected);

      const result = await service.remove("brand", "1");

      expect(delegate.update).toHaveBeenCalledWith({ where: { id: "1" }, data: { active: false } });
      expect(result).toEqual(expected);
    });
  });

  describe("findAll()", () => {
    it("uses paginate with where and orderBy", async () => {
      const delegate = prisma["brand"] as unknown as {
        findMany: ReturnType<typeof vi.fn>;
        count: ReturnType<typeof vi.fn>;
      };
      const items = [{ id: "1", name: "Nike", active: true, displayOrder: 1, metadata: {}, createdAt: new Date(), updatedAt: new Date() }];
      delegate.findMany.mockResolvedValue(items);
      delegate.count.mockResolvedValue(1);

      const result = await service.findAll("brand", ["name"], { page: 1, limit: 20, sortBy: "displayOrder", sortOrder: "asc" });

      expect(delegate.findMany).toHaveBeenCalled();
      expect(delegate.count).toHaveBeenCalled();
      expect(result.data).toEqual(items);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
    });

    it("applies search with OR ILIKE condition", async () => {
      const delegate = prisma["brand"] as unknown as {
        findMany: ReturnType<typeof vi.fn>;
        count: ReturnType<typeof vi.fn>;
      };
      delegate.findMany.mockResolvedValue([]);
      delegate.count.mockResolvedValue(0);

      await service.findAll("brand", ["name"], { page: 1, limit: 20, search: "nik" });

      const findManyCall = delegate.findMany.mock.calls[0][0];
      expect(findManyCall.where.OR).toBeDefined();
      expect(findManyCall.where.OR[0]).toEqual({ name: { contains: "nik", mode: "insensitive" } });
    });

    it("filters by active status", async () => {
      const delegate = prisma["brand"] as unknown as {
        findMany: ReturnType<typeof vi.fn>;
        count: ReturnType<typeof vi.fn>;
      };
      delegate.findMany.mockResolvedValue([]);
      delegate.count.mockResolvedValue(0);

      await service.findAll("brand", ["name"], { page: 1, limit: 20, active: true });

      const findManyCall = delegate.findMany.mock.calls[0][0];
      expect(findManyCall.where.active).toBe(true);
    });
  });
});
