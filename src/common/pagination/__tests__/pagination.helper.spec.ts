import { describe, it, expect, vi } from "vitest";
import { paginate } from "../pagination.helper";

describe("paginate()", () => {
  it("returns paginated response with data and meta", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([{ id: "1", name: "Test" }]),
      count: vi.fn().mockResolvedValue(25),
    };

    const result = await paginate({
      delegate,
      query: { page: 1, limit: 10 },
      where: { active: true },
      orderBy: { name: "asc" },
    });

    expect(delegate.findMany).toHaveBeenCalledWith({
      skip: 0,
      take: 10,
      where: { active: true },
      orderBy: { name: "asc" },
    });

    expect(delegate.count).toHaveBeenCalledWith({ where: { active: true } });

    expect(result.data).toEqual([{ id: "1", name: "Test" }]);
    expect(result.meta.total).toBe(25);
    expect(result.meta.page).toBe(1);
    expect(result.meta.limit).toBe(10);
    expect(result.meta.totalPages).toBe(3);
    expect(result.meta.hasNext).toBe(true);
    expect(result.meta.hasPrevious).toBe(false);
  });

  it("coerces string page/limit to numbers", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    };

    await paginate({
      delegate,
      query: { page: "2" as unknown as number, limit: "5" as unknown as number },
    });

    const findManyCall = delegate.findMany.mock.calls[0][0];
    expect(findManyCall.skip).toBe(5);
    expect(findManyCall.take).toBe(5);
  });

  it("applies hard limit of 100 items per page", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    };

    await paginate({
      delegate,
      query: { page: 1, limit: 500 },
    });

    const findManyCall = delegate.findMany.mock.calls[0][0];
    expect(findManyCall.take).toBe(100);
  });

  it("defaults page to 1 and limit to 20 when not provided", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    };

    await paginate({
      delegate,
      query: {},
    });

    const findManyCall = delegate.findMany.mock.calls[0][0];
    expect(findManyCall.skip).toBe(0);
    expect(findManyCall.take).toBe(20);
  });

  it("sets hasNext correctly on last page", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([{ id: "1" }]),
      count: vi.fn().mockResolvedValue(1),
    };

    const result = await paginate({
      delegate,
      query: { page: 1, limit: 10 },
    });

    expect(result.meta.hasNext).toBe(false);
    expect(result.meta.hasPrevious).toBe(false);
  });

  it("sets hasPrevious correctly when not on first page", async () => {
    const delegate = {
      findMany: vi.fn().mockResolvedValue([{ id: "1" }]),
      count: vi.fn().mockResolvedValue(25),
    };

    const result = await paginate({
      delegate,
      query: { page: 2, limit: 10 },
    });

    expect(result.meta.hasNext).toBe(true);
    expect(result.meta.hasPrevious).toBe(true);
  });
});
